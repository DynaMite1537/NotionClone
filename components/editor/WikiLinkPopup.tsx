"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import Fuse from "fuse.js";
import { Search, FileText, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDatabase } from "@/lib/stores/database-store";
import type { DatabaseEntry } from "@/lib/types";

// ========================================
// TYPES
// ========================================

export interface WikiLinkPopupPosition {
  top: number;
  left: number;
}

export interface WikiLinkResult {
  entryId: string;
  entryTitle: string;
  emoji: string;
}

interface WikiLinkPopupProps {
  isOpen: boolean;
  position: WikiLinkPopupPosition;
  onClose: () => void;
  onSelect: (result: WikiLinkResult) => void;
}

interface HighlightedTextProps {
  text: string;
  matches?: ReadonlyArray<readonly [number, number]>;
}

// ========================================
// WIKI LINK POPUP COMPONENT
// ========================================

/**
 * WikiLinkPopup Component
 * =======================
 * Search popup for creating wiki-style links between entries.
 * Appears when user types "[[" in the editor.
 */
export function WikiLinkPopup({
  isOpen,
  position,
  onClose,
  onSelect,
}: WikiLinkPopupProps) {
  const { entries } = useDatabase();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Configure Fuse.js for fuzzy search
  const fuse = useMemo(() => {
    return new Fuse(entries, {
      keys: [
        { name: "title", weight: 0.7 },
        { name: "tags.label", weight: 0.3 },
      ],
      threshold: 0.4,
      includeMatches: true,
      minMatchCharLength: 1,
    });
  }, [entries]);

  // Search results
  const results = useMemo(() => {
    if (!searchTerm.trim()) {
      // Return all entries when no search term
      return entries.map((entry) => ({
        item: entry,
        matches: undefined,
      }));
    }
    return fuse.search(searchTerm);
  }, [fuse, entries, searchTerm]);

  // Reset state when popup opens
  useEffect(() => {
    if (isOpen) {
      setSearchTerm("");
      setSelectedIndex(0);
      // Focus input after a small delay to ensure popup is rendered
      setTimeout(() => {
        inputRef.current?.focus();
      }, 10);
    }
  }, [isOpen]);

  // Scroll selected item into view
  useEffect(() => {
    if (listRef.current && results.length > 0) {
      const selectedItem = listRef.current.children[selectedIndex] as HTMLElement;
      if (selectedItem) {
        selectedItem.scrollIntoView({ block: "nearest" });
      }
    }
  }, [selectedIndex, results.length]);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex((prev) =>
            prev < results.length - 1 ? prev + 1 : prev
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex((prev) => (prev > 0 ? prev - 1 : 0));
          break;
        case "Enter":
          e.preventDefault();
          if (results[selectedIndex]) {
            const entry = results[selectedIndex].item;
            onSelect({
              entryId: entry.id,
              entryTitle: entry.title,
              emoji: entry.emoji,
            });
          }
          break;
        case "Escape":
          e.preventDefault();
          onClose();
          break;
      }
    },
    [results, selectedIndex, onSelect, onClose]
  );

  // Handle item click
  const handleItemClick = useCallback(
    (entry: DatabaseEntry) => {
      onSelect({
        entryId: entry.id,
        entryTitle: entry.title,
        emoji: entry.emoji,
      });
    },
    [onSelect]
  );

  // Reset selected index when search changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [searchTerm]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -4, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -4, scale: 0.98 }}
        transition={{ duration: 0.15 }}
        className="fixed z-50"
        style={{
          top: position.top,
          left: position.left,
        }}
      >
        <div
          className={cn(
            "w-80 max-h-80 overflow-hidden",
            "bg-bg-primary rounded-lg",
            "border border-border",
            "shadow-lg"
          )}
          style={{
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.12)",
          }}
        >
          {/* Search Input */}
          <div className="relative border-b border-border">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
            />
            <input
              ref={inputRef}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search entries..."
              className={cn(
                "w-full h-9 pl-9 pr-3 py-2",
                "bg-transparent",
                "text-sm text-text-primary",
                "placeholder:text-text-muted",
                "border-none outline-none",
                "focus:ring-2 focus:ring-border-focus focus:ring-inset"
              )}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className={cn(
                  "absolute right-2 top-1/2 -translate-y-1/2",
                  "p-1 rounded",
                  "text-text-muted hover:text-text-secondary",
                  "hover:bg-bg-muted",
                  "transition-colors"
                )}
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Results List */}
          <div
            ref={listRef}
            className="overflow-y-auto"
            style={{ maxHeight: "calc(320px - 36px)" }}
          >
            {results.length > 0 ? (
              results.map((result, index) => {
                const entry = result.item;
                const titleMatches = result.matches?.find(
                  (m) => m.key === "title"
                )?.indices;

                return (
                  <button
                    key={entry.id}
                    onClick={() => handleItemClick(entry)}
                    onMouseEnter={() => setSelectedIndex(index)}
                    className={cn(
                      "w-full h-9 px-3 py-2",
                      "flex items-center gap-2",
                      "text-left text-sm",
                      "transition-colors",
                      index === selectedIndex
                        ? "bg-status-blue/10"
                        : "hover:bg-bg-subtle"
                    )}
                  >
                    {/* Entry Emoji/Icon */}
                    <span className="flex-shrink-0 w-4 h-4 flex items-center justify-center text-sm">
                      {entry.emoji || (
                        <FileText size={16} className="text-text-muted" />
                      )}
                    </span>

                    {/* Entry Title with Highlight */}
                    <span className="flex-1 truncate text-text-primary">
                      <HighlightedText
                        text={entry.title}
                        matches={titleMatches}
                      />
                    </span>
                  </button>
                );
              })
            ) : (
              <EmptyState searchTerm={searchTerm} />
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// ========================================
// HIGHLIGHTED TEXT COMPONENT
// ========================================

/**
 * HighlightedText Component
 * =========================
 * Renders text with matching portions highlighted.
 */
function HighlightedText({ text, matches }: HighlightedTextProps) {
  if (!matches || matches.length === 0) {
    return <>{text}</>;
  }

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;

  // Sort matches by start index
  const sortedMatches = [...matches].sort((a, b) => a[0] - b[0]);

  sortedMatches.forEach(([start, end], i) => {
    // Add non-matching text before this match
    if (start > lastIndex) {
      parts.push(
        <span key={`text-${i}`}>{text.slice(lastIndex, start)}</span>
      );
    }

    // Add matching text with highlight
    parts.push(
      <span
        key={`match-${i}`}
        className="font-semibold bg-yellow-200"
        style={{ backgroundColor: "#FFE066" }}
      >
        {text.slice(start, end + 1)}
      </span>
    );

    lastIndex = end + 1;
  });

  // Add remaining text after last match
  if (lastIndex < text.length) {
    parts.push(<span key="text-end">{text.slice(lastIndex)}</span>);
  }

  return <>{parts}</>;
}

// ========================================
// EMPTY STATE COMPONENT
// ========================================

interface EmptyStateProps {
  searchTerm: string;
}

function EmptyState({ searchTerm }: EmptyStateProps) {
  return (
    <div className="py-8 px-4 text-center">
      <FileText size={32} className="mx-auto mb-3 text-text-subtle" />
      <p className="text-sm text-text-muted font-medium mb-1">
        No entries found
      </p>
      {searchTerm && (
        <p className="text-xs text-text-subtle">
          Try a different search term
        </p>
      )}
    </div>
  );
}

// ========================================
// USE WIKI LINK HOOK
// ========================================

interface UseWikiLinkOptions {
  onInsertLink: (result: WikiLinkResult) => void;
  onCancelLink: () => void;
}

interface UseWikiLinkReturn {
  isOpen: boolean;
  position: WikiLinkPopupPosition;
  openPopup: (position: WikiLinkPopupPosition) => void;
  closePopup: () => void;
  handleSelect: (result: WikiLinkResult) => void;
}

/**
 * useWikiLink Hook
 * ================
 * Manages wiki link popup state and interactions.
 */
export function useWikiLink({
  onInsertLink,
  onCancelLink,
}: UseWikiLinkOptions): UseWikiLinkReturn {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<WikiLinkPopupPosition>({
    top: 0,
    left: 0,
  });

  const openPopup = useCallback((pos: WikiLinkPopupPosition) => {
    setPosition(pos);
    setIsOpen(true);
  }, []);

  const closePopup = useCallback(() => {
    setIsOpen(false);
    onCancelLink();
  }, [onCancelLink]);

  const handleSelect = useCallback(
    (result: WikiLinkResult) => {
      setIsOpen(false);
      onInsertLink(result);
    },
    [onInsertLink]
  );

  return {
    isOpen,
    position,
    openPopup,
    closePopup,
    handleSelect,
  };
}

// ========================================
// WIKI LINK INLINE COMPONENT
// ========================================

interface WikiLinkProps {
  entryId: string;
  entryTitle: string;
  emoji?: string;
  onNavigate?: (entryId: string) => void;
  className?: string;
}

/**
 * WikiLink Component
 * ==================
 * Renders an inline wiki-style link to another entry.
 */
export function WikiLink({
  entryId,
  entryTitle,
  emoji,
  onNavigate,
  className,
}: WikiLinkProps) {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onNavigate?.(entryId);
  };

  return (
    <button
      onClick={handleClick}
      className={cn(
        "inline-flex items-center gap-1",
        "text-status-blue",
        "hover:underline",
        "cursor-pointer",
        "transition-colors",
        className
      )}
    >
      {emoji && <span className="text-sm">{emoji}</span>}
      <span>{entryTitle}</span>
    </button>
  );
}

// ========================================
// WIKI LINK DETECTOR UTILITIES
// ========================================

/**
 * Detects if the user has typed "[[" to trigger wiki link popup.
 * Returns the position where the popup should appear.
 */
export function detectWikiLinkTrigger(
  text: string,
  cursorPosition: number
): { triggered: boolean; searchText: string; startIndex: number } {
  // Look for "[[" before cursor
  const textBeforeCursor = text.slice(0, cursorPosition);
  const lastDoubleBracket = textBeforeCursor.lastIndexOf("[[");

  if (lastDoubleBracket === -1) {
    return { triggered: false, searchText: "", startIndex: -1 };
  }

  // Check if there's a closing "]]" between "[["  and cursor
  const textAfterBracket = textBeforeCursor.slice(lastDoubleBracket + 2);
  if (textAfterBracket.includes("]]")) {
    return { triggered: false, searchText: "", startIndex: -1 };
  }

  // Get the search text after "[["
  const searchText = textAfterBracket;

  return {
    triggered: true,
    searchText,
    startIndex: lastDoubleBracket,
  };
}

/**
 * Creates the wiki link markup to insert into content.
 */
export function createWikiLinkMarkup(result: WikiLinkResult): string {
  return `[[${result.entryTitle}|${result.entryId}]]`;
}

/**
 * Parses wiki link markup from content.
 * Returns array of link data with positions.
 */
export interface ParsedWikiLink {
  fullMatch: string;
  title: string;
  entryId: string;
  startIndex: number;
  endIndex: number;
}

export function parseWikiLinks(text: string): ParsedWikiLink[] {
  const regex = /\[\[([^|\]]+)\|([^\]]+)\]\]/g;
  const links: ParsedWikiLink[] = [];
  let match;

  while ((match = regex.exec(text)) !== null) {
    links.push({
      fullMatch: match[0],
      title: match[1],
      entryId: match[2],
      startIndex: match.index,
      endIndex: match.index + match[0].length,
    });
  }

  return links;
}
