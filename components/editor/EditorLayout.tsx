"use client";

import { useCallback, useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useDatabase } from "@/lib/stores/database-store";
import { EntryHeader } from "./EntryHeader";
import { BlockContainer } from "./BlockContainer";
import { EmptyEditorState } from "./EmptyEditorState";
import {
  BlockCreationMenu,
  useBlockCreationMenu,
  type MenuPosition,
} from "./BlockCreationMenu";
import {
  WikiLinkPopup,
  useWikiLink,
  createWikiLinkMarkup,
  type WikiLinkResult,
  type WikiLinkPopupPosition,
} from "./WikiLinkPopup";
import {
  FindReplaceModal,
  useFindReplace,
  type SearchMatch,
} from "./FindReplaceModal";
import type { DatabaseEntry, BlockContent, BlockType } from "@/lib/types";

interface EditorLayoutProps {
  entry: DatabaseEntry | null;
  className?: string;
}

/**
 * EditorLayout Component
 * ======================
 * Full-page editor layout with max-width 900px centered.
 * Contains entry header with emoji picker, properties bar, and block content.
 */
export function EditorLayout({ entry, className }: EditorLayoutProps) {
  const { updateEntry } = useDatabase();
  const editorRef = useRef<HTMLDivElement>(null);
  const [insertAfterBlockId, setInsertAfterBlockId] = useState<string | null>(null);
  const [wikiLinkBlockId, setWikiLinkBlockId] = useState<string | null>(null);
  const [wikiLinkStartIndex, setWikiLinkStartIndex] = useState<number>(0);
  const [currentSearchMatch, setCurrentSearchMatch] = useState<SearchMatch | null>(null);
  const [searchMatches, setSearchMatches] = useState<SearchMatch[]>([]);
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);

  const handleTitleChange = useCallback(
    (title: string) => {
      if (entry) {
        updateEntry(entry.id, { title });
      }
    },
    [entry, updateEntry]
  );

  const handleEmojiChange = useCallback(
    (emoji: string) => {
      if (entry) {
        updateEntry(entry.id, { emoji });
      }
    },
    [entry, updateEntry]
  );

  const handleContentChange = useCallback(
    (content: BlockContent[]) => {
      if (entry) {
        updateEntry(entry.id, { content });
      }
    },
    [entry, updateEntry]
  );

  const handleAddBlock = useCallback(
    (type: BlockContent["type"], afterId?: string) => {
      if (!entry) return;

      const newBlock: BlockContent = {
        id: crypto.randomUUID(),
        type,
        content: "",
      };

      let updatedContent: BlockContent[];
      const targetAfterId = afterId || insertAfterBlockId;

      if (targetAfterId) {
        const index = entry.content.findIndex((b) => b.id === targetAfterId);
        if (index !== -1) {
          updatedContent = [
            ...entry.content.slice(0, index + 1),
            newBlock,
            ...entry.content.slice(index + 1),
          ];
        } else {
          updatedContent = [...entry.content, newBlock];
        }
      } else {
        updatedContent = [...entry.content, newBlock];
      }

      updateEntry(entry.id, { content: updatedContent });
      setInsertAfterBlockId(null);
      return newBlock.id;
    },
    [entry, updateEntry, insertAfterBlockId]
  );

  // Handler for inserting template blocks
  const handleInsertTemplate = useCallback(
    (blocks: BlockContent[]) => {
      if (!entry) return;

      let updatedContent: BlockContent[];

      if (insertAfterBlockId) {
        const index = entry.content.findIndex((b) => b.id === insertAfterBlockId);
        if (index !== -1) {
          updatedContent = [
            ...entry.content.slice(0, index + 1),
            ...blocks,
            ...entry.content.slice(index + 1),
          ];
        } else {
          updatedContent = [...entry.content, ...blocks];
        }
      } else {
        updatedContent = [...entry.content, ...blocks];
      }

      updateEntry(entry.id, { content: updatedContent });
      setInsertAfterBlockId(null);
    },
    [entry, updateEntry, insertAfterBlockId]
  );

  // Block creation menu hook
  const blockMenu = useBlockCreationMenu({
    onInsertBlock: (type: BlockType) => handleAddBlock(type),
    onInsertTemplate: handleInsertTemplate,
  });

  // Handle opening menu from BlockContainer
  const handleOpenBlockMenu = useCallback(
    (position: MenuPosition, afterBlockId?: string) => {
      setInsertAfterBlockId(afterBlockId || null);
      blockMenu.openMenu(position);
    },
    [blockMenu]
  );

  // Wiki link insertion handler
  const handleInsertWikiLink = useCallback(
    (result: WikiLinkResult) => {
      if (!entry || !wikiLinkBlockId) return;

      const blockIndex = entry.content.findIndex((b) => b.id === wikiLinkBlockId);
      if (blockIndex === -1) return;

      const block = entry.content[blockIndex];
      const linkMarkup = createWikiLinkMarkup(result);

      // Replace "[[searchText" with the link markup
      const beforeTrigger = block.content.slice(0, wikiLinkStartIndex);
      const afterCursor = block.content.slice(
        block.content.indexOf("[[", wikiLinkStartIndex) + 2
      );
      // Find where the search text ends (at cursor position)
      const closingIndex = afterCursor.indexOf("]]");
      const remainingText = closingIndex !== -1
        ? afterCursor.slice(closingIndex + 2)
        : afterCursor;

      const newContent = beforeTrigger + linkMarkup + remainingText;

      const updatedContent = [...entry.content];
      updatedContent[blockIndex] = { ...block, content: newContent };
      updateEntry(entry.id, { content: updatedContent });

      setWikiLinkBlockId(null);
      setWikiLinkStartIndex(0);
    },
    [entry, wikiLinkBlockId, wikiLinkStartIndex, updateEntry]
  );

  // Wiki link cancellation handler - removes "[["
  const handleCancelWikiLink = useCallback(() => {
    if (!entry || !wikiLinkBlockId) return;

    const blockIndex = entry.content.findIndex((b) => b.id === wikiLinkBlockId);
    if (blockIndex === -1) {
      setWikiLinkBlockId(null);
      return;
    }

    const block = entry.content[blockIndex];
    // Remove "[[" and any typed search text
    const beforeTrigger = block.content.slice(0, wikiLinkStartIndex);
    const afterTrigger = block.content.slice(wikiLinkStartIndex);
    const bracketIndex = afterTrigger.indexOf("[[");

    if (bracketIndex !== -1) {
      // Find end of search text (next space or end)
      let endIndex = bracketIndex + 2;
      while (endIndex < afterTrigger.length && afterTrigger[endIndex] !== " " && afterTrigger[endIndex] !== "\n") {
        endIndex++;
      }
      const newContent = beforeTrigger + afterTrigger.slice(0, bracketIndex) + afterTrigger.slice(endIndex);

      const updatedContent = [...entry.content];
      updatedContent[blockIndex] = { ...block, content: newContent };
      updateEntry(entry.id, { content: updatedContent });
    }

    setWikiLinkBlockId(null);
    setWikiLinkStartIndex(0);
  }, [entry, wikiLinkBlockId, wikiLinkStartIndex, updateEntry]);

  // Wiki link hook
  const wikiLink = useWikiLink({
    onInsertLink: handleInsertWikiLink,
    onCancelLink: handleCancelWikiLink,
  });

  // Handle wiki link trigger from blocks
  const handleWikiLinkTrigger = useCallback(
    (blockId: string, position: WikiLinkPopupPosition, startIndex: number) => {
      setWikiLinkBlockId(blockId);
      setWikiLinkStartIndex(startIndex);
      wikiLink.openPopup(position);
    },
    [wikiLink]
  );

  // Handle navigation to entry
  const handleNavigateToEntry = useCallback(
    (entryId: string) => {
      // This would typically update the view state to show the selected entry
      // For now, we'll just log it - integration with view state would go here
      console.log("Navigate to entry:", entryId);
    },
    []
  );

  // Update block content handler for find/replace
  const handleUpdateBlockContent = useCallback(
    (blockId: string, newContent: string) => {
      if (!entry) return;

      const updatedContent = entry.content.map((block) =>
        block.id === blockId ? { ...block, content: newContent } : block
      );
      updateEntry(entry.id, { content: updatedContent });
    },
    [entry, updateEntry]
  );

  // Find/Replace hook
  const findReplace = useFindReplace({
    blocks: entry?.content || [],
    onUpdateBlock: handleUpdateBlockContent,
  });

  // Handle highlighting search match
  const handleHighlightMatch = useCallback((match: SearchMatch | null) => {
    setCurrentSearchMatch(match);
  }, []);

  // Handle replace single
  const handleReplace = useCallback(
    (blockId: string, startIndex: number, endIndex: number, newText: string) => {
      findReplace.handleReplace(blockId, startIndex, endIndex, newText);
    },
    [findReplace]
  );

  // Handle replace all
  const handleReplaceAll = useCallback(
    (searchTerm: string, replaceTerm: string) => {
      findReplace.handleReplaceAll(searchTerm, replaceTerm);
    },
    [findReplace]
  );

  if (!entry) {
    return (
      <div className={cn("flex items-center justify-center h-full", className)}>
        <NoEntrySelected />
      </div>
    );
  }

  const hasContent = entry.content && entry.content.length > 0;

  return (
    <motion.div
      ref={editorRef}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className={cn("max-w-editor mx-auto py-8 px-4", className)}
    >
      {/* Entry Header - Emoji + Title */}
      <EntryHeader
        emoji={entry.emoji}
        title={entry.title}
        onEmojiChange={handleEmojiChange}
        onTitleChange={handleTitleChange}
      />

      {/* Properties Bar */}
      <PropertiesBar entry={entry} />

      {/* Block Content Area */}
      <div className="mt-8">
        {hasContent ? (
          <BlockContainer
            blocks={entry.content}
            onChange={handleContentChange}
            onAddBlock={handleAddBlock}
            onOpenBlockMenu={handleOpenBlockMenu}
            onWikiLinkTrigger={handleWikiLinkTrigger}
            onNavigateToEntry={handleNavigateToEntry}
          />
        ) : (
          <EmptyEditorState
            onAddBlock={() => handleAddBlock("paragraph")}
            onOpenBlockMenu={(pos) => handleOpenBlockMenu(pos)}
          />
        )}
      </div>

      {/* Block Creation Menu */}
      <BlockCreationMenu
        isOpen={blockMenu.isOpen}
        position={blockMenu.position}
        onClose={blockMenu.closeMenu}
        onSelect={blockMenu.handleSelect}
      />

      {/* Wiki Link Popup */}
      <WikiLinkPopup
        isOpen={wikiLink.isOpen}
        position={wikiLink.position}
        onClose={wikiLink.closePopup}
        onSelect={wikiLink.handleSelect}
      />

      {/* Find/Replace Modal */}
      <FindReplaceModal
        isOpen={findReplace.isOpen}
        blocks={entry.content}
        onClose={findReplace.closeModal}
        onReplace={handleReplace}
        onReplaceAll={handleReplaceAll}
        onHighlightMatch={handleHighlightMatch}
      />
    </motion.div>
  );
}

/**
 * NoEntrySelected Component
 * =========================
 * Placeholder shown when no entry is selected.
 */
function NoEntrySelected() {
  return (
    <div className="text-center py-16">
      <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center rounded-2xl bg-bg-subtle">
        <span className="text-3xl">📝</span>
      </div>
      <h3 className="text-lg font-semibold text-text-primary mb-1">
        No entry selected
      </h3>
      <p className="text-sm text-text-muted max-w-xs mx-auto">
        Select an entry from the table or properties view to start editing
      </p>
    </div>
  );
}

/**
 * PropertiesBar Component
 * =======================
 * Displays entry properties in a horizontal bar.
 */
interface PropertiesBarProps {
  entry: DatabaseEntry;
}

function PropertiesBar({ entry }: PropertiesBarProps) {
  return (
    <div className="flex flex-wrap gap-4 mt-6 pb-4 border-b border-border">
      {/* Status */}
      <PropertyChip label="Status">
        <span className={`status-${entry.status.color}`}>
          <span className="status-badge">{entry.status.label}</span>
        </span>
      </PropertyChip>

      {/* Tags */}
      <PropertyChip label="Tags">
        {entry.tags.length > 0 ? (
          <div className="flex flex-wrap gap-1">
            {entry.tags.map((tag) => (
              <span key={tag.id} className={`status-${tag.color}`}>
                <span className="status-badge text-xs">{tag.label}</span>
              </span>
            ))}
          </div>
        ) : (
          <span className="text-sm text-text-subtle">None</span>
        )}
      </PropertyChip>

      {/* Date */}
      {entry.date && (
        <PropertyChip label="Date">
          <span className="text-sm text-text-secondary">
            {new Date(entry.date).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        </PropertyChip>
      )}

      {/* Sickle */}
      {entry.sickle && (
        <PropertyChip label="Sickle">
          <span className="text-sm text-text-secondary font-medium">
            {entry.sickle}
          </span>
        </PropertyChip>
      )}

      {/* Center Days */}
      {entry.centerDays && entry.centerDays.length > 0 && (
        <PropertyChip label="Center Days">
          <div className="flex gap-1">
            {entry.centerDays.map((day) => (
              <span
                key={day}
                className="text-xs px-1.5 py-0.5 bg-bg-muted rounded text-text-secondary"
              >
                {day}
              </span>
            ))}
          </div>
        </PropertyChip>
      )}

      {/* Completed Lessons */}
      {entry.completedLessons !== undefined && entry.completedLessons > 0 && (
        <PropertyChip label="Lessons">
          <span className="text-sm text-text-secondary">
            {entry.completedLessons} completed
          </span>
        </PropertyChip>
      )}
    </div>
  );
}

/**
 * PropertyChip Component
 * ======================
 * Individual property display chip.
 */
interface PropertyChipProps {
  label: string;
  children: React.ReactNode;
}

function PropertyChip({ label, children }: PropertyChipProps) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm text-text-muted">{label}</span>
      {children}
    </div>
  );
}
