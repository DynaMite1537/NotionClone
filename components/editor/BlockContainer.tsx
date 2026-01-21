"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence, Reorder } from "framer-motion";
import {
  GripVertical,
  Plus,
  Trash2,
  Copy,
  MoreHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AddBlockButton } from "./AddBlockButton";
import {
  TextBlock,
  Heading1Block,
  Heading2Block,
  Heading3Block,
  ToggleBlock,
  TodoBlock,
  BulletListBlock,
  NumberedListBlock,
  QuoteBlock,
  CodeBlock,
  DividerBlock,
} from "./blocks";
import type { BlockContent } from "@/lib/types";

interface MenuPosition {
  top: number;
  left: number;
}

interface WikiLinkPosition {
  top: number;
  left: number;
}

interface BlockContainerProps {
  blocks: BlockContent[];
  onChange: (blocks: BlockContent[]) => void;
  onAddBlock: (type: BlockContent["type"], afterId?: string) => string | undefined;
  onOpenBlockMenu?: (position: MenuPosition, afterBlockId?: string) => void;
  onWikiLinkTrigger?: (blockId: string, position: WikiLinkPosition, startIndex: number) => void;
  onNavigateToEntry?: (entryId: string) => void;
  level?: number;
  className?: string;
}

// Maximum nesting level before warning
const MAX_NESTING_LEVEL = 15;
const NESTING_WARNING_LEVEL = 10;

/**
 * BlockContainer Component
 * ========================
 * Container for blocks with drag-and-drop reordering and nesting support.
 * Supports up to 15 nesting levels with visual warnings.
 */
export function BlockContainer({
  blocks,
  onChange,
  onAddBlock,
  onOpenBlockMenu,
  onWikiLinkTrigger,
  onNavigateToEntry,
  level = 0,
  className,
}: BlockContainerProps) {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [editingBlockId, setEditingBlockId] = useState<string | null>(null);

  const handleReorder = useCallback(
    (newOrder: BlockContent[]) => {
      onChange(newOrder);
    },
    [onChange]
  );

  const handleBlockChange = useCallback(
    (id: string, updates: Partial<BlockContent>) => {
      onChange(
        blocks.map((block) =>
          block.id === id ? { ...block, ...updates } : block
        )
      );
    },
    [blocks, onChange]
  );

  const handleBlockDelete = useCallback(
    (id: string) => {
      onChange(blocks.filter((block) => block.id !== id));
      if (selectedBlockId === id) setSelectedBlockId(null);
      if (editingBlockId === id) setEditingBlockId(null);
    },
    [blocks, onChange, selectedBlockId, editingBlockId]
  );

  const handleBlockDuplicate = useCallback(
    (id: string) => {
      const index = blocks.findIndex((b) => b.id === id);
      if (index === -1) return;

      const blockToDupe = blocks[index];
      const duplicatedBlock: BlockContent = {
        ...blockToDupe,
        id: crypto.randomUUID(),
        children: blockToDupe.children?.map((child) => ({
          ...child,
          id: crypto.randomUUID(),
        })),
      };

      const newBlocks = [
        ...blocks.slice(0, index + 1),
        duplicatedBlock,
        ...blocks.slice(index + 1),
      ];
      onChange(newBlocks);
    },
    [blocks, onChange]
  );

  const handleChildrenChange = useCallback(
    (parentId: string, children: BlockContent[]) => {
      onChange(
        blocks.map((block) =>
          block.id === parentId ? { ...block, children } : block
        )
      );
    },
    [blocks, onChange]
  );

  // Click outside to deselect
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest("[data-block-container]")) {
        setSelectedBlockId(null);
        setEditingBlockId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (blocks.length === 0) {
    return (
      <div className={cn("py-2", className)} data-block-container>
        <AddBlockButton onAdd={(type) => onAddBlock(type)} />
      </div>
    );
  }

  return (
    <div className={cn("space-y-0.5", className)} data-block-container>
      <Reorder.Group
        axis="y"
        values={blocks}
        onReorder={handleReorder}
        className="space-y-0.5"
      >
        <AnimatePresence initial={false}>
          {blocks.map((block, index) => (
            <Reorder.Item
              key={block.id}
              value={block}
              onDragStart={() => setDraggedId(block.id)}
              onDragEnd={() => setDraggedId(null)}
              className="list-none"
            >
              <BlockItem
                block={block}
                index={index}
                level={level}
                isDragging={draggedId === block.id}
                isSelected={selectedBlockId === block.id}
                isEditing={editingBlockId === block.id}
                onSelect={() => setSelectedBlockId(block.id)}
                onStartEdit={() => {
                  setSelectedBlockId(block.id);
                  setEditingBlockId(block.id);
                }}
                onEndEdit={() => setEditingBlockId(null)}
                onChange={(updates) => handleBlockChange(block.id, updates)}
                onDelete={() => handleBlockDelete(block.id)}
                onDuplicate={() => handleBlockDuplicate(block.id)}
                onAddBlock={onAddBlock}
                onChildrenChange={(children) =>
                  handleChildrenChange(block.id, children)
                }
                onWikiLinkTrigger={onWikiLinkTrigger}
                onNavigateToEntry={onNavigateToEntry}
              />
            </Reorder.Item>
          ))}
        </AnimatePresence>
      </Reorder.Group>

      {/* Add block button at end */}
      <div className="pt-2">
        <AddBlockButton
          onAdd={(type) => onAddBlock(type, blocks[blocks.length - 1]?.id)}
        />
      </div>
    </div>
  );
}

/**
 * BlockItem Component
 * ===================
 * Individual block with controls, hover/selection states, and content rendering.
 */
interface BlockItemProps {
  block: BlockContent;
  index: number;
  level: number;
  isDragging: boolean;
  isSelected: boolean;
  isEditing: boolean;
  onSelect: () => void;
  onStartEdit: () => void;
  onEndEdit: () => void;
  onChange: (updates: Partial<BlockContent>) => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onAddBlock: (type: BlockContent["type"], afterId?: string) => string | undefined;
  onChildrenChange: (children: BlockContent[]) => void;
  onWikiLinkTrigger?: (blockId: string, position: WikiLinkPosition, startIndex: number) => void;
  onNavigateToEntry?: (entryId: string) => void;
}

function BlockItem({
  block,
  index,
  level,
  isDragging,
  isSelected,
  isEditing,
  onSelect,
  onStartEdit,
  onEndEdit,
  onChange,
  onDelete,
  onDuplicate,
  onAddBlock,
  onChildrenChange,
  onWikiLinkTrigger,
  onNavigateToEntry,
}: BlockItemProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);

  const showNestingWarning = level >= NESTING_WARNING_LEVEL;
  const isOverNestingLimit = level >= MAX_NESTING_LEVEL;

  const hasNestedChildren = block.type === "toggle";
  const showChildren = hasNestedChildren && isExpanded && block.children && block.children.length > 0;

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === "BUTTON" ||
        target.tagName === "INPUT" ||
        target.closest("button") ||
        target.closest("input")
      ) {
        return;
      }
      onSelect();
    },
    [onSelect]
  );

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -4 }}
      transition={{ duration: 0.15 }}
      className={cn(
        "group relative",
        isDragging && "opacity-50"
      )}
      style={{ paddingLeft: level * 24 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
      data-block-id={block.id}
    >
      {/* Nesting level indicators */}
      {level > 0 && (
        <div className="absolute left-0 top-0 bottom-0 flex pointer-events-none">
          {Array.from({ length: level }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "w-6 h-full",
                "border-l-2",
                isHovered ? "border-border-subtle" : "border-transparent",
                "transition-colors duration-fast"
              )}
              style={{ position: "absolute", left: i * 24 }}
            />
          ))}
        </div>
      )}

      <div className="flex items-start gap-1">
        {/* Block Controls */}
        <div
          className={cn(
            "flex items-center gap-0.5 py-1",
            "opacity-0 group-hover:opacity-100",
            "transition-opacity duration-fast"
          )}
        >
          {/* Add Block Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAddBlock("paragraph", block.id);
            }}
            className={cn(
              "p-1 rounded",
              "text-text-subtle hover:text-text-secondary",
              "hover:bg-bg-hover",
              "transition-colors duration-fast"
            )}
            aria-label="Add block below"
          >
            <Plus size={14} />
          </button>

          {/* Drag Handle */}
          <button
            className={cn(
              "p-1 rounded cursor-grab active:cursor-grabbing",
              "text-text-subtle hover:text-text-secondary",
              "hover:bg-bg-hover",
              "transition-colors duration-fast"
            )}
            aria-label="Drag to reorder"
          >
            <GripVertical size={14} />
          </button>

          {/* More Options */}
          <div className="relative">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsMenuOpen(!isMenuOpen);
              }}
              className={cn(
                "p-1 rounded",
                "text-text-subtle hover:text-text-secondary",
                "hover:bg-bg-hover",
                "transition-colors duration-fast"
              )}
              aria-label="Block options"
            >
              <MoreHorizontal size={14} />
            </button>

            <AnimatePresence>
              {isMenuOpen && (
                <BlockMenu
                  onDelete={() => {
                    onDelete();
                    setIsMenuOpen(false);
                  }}
                  onDuplicate={() => {
                    onDuplicate();
                    setIsMenuOpen(false);
                  }}
                  onClose={() => setIsMenuOpen(false)}
                />
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Block Content with states */}
        <div
          className={cn(
            "flex-1 min-w-0 py-1 px-2 -mx-2 rounded-sm",
            "border-l-2 border-transparent",
            "transition-all duration-fast",
            // Hover state
            isHovered && !isSelected && "border-l-border-subtle",
            // Selected state
            isSelected && "border-l-status-blue bg-bg-subtle"
          )}
        >
          <BlockContentRenderer
            block={block}
            index={index}
            isEditing={isEditing}
            isExpanded={isExpanded}
            onChange={onChange}
            onStartEdit={onStartEdit}
            onEndEdit={onEndEdit}
            onToggleExpand={() => setIsExpanded(!isExpanded)}
            onChildrenChange={onChildrenChange}
            level={level}
            onWikiLinkTrigger={onWikiLinkTrigger ? (pos, startIndex) => onWikiLinkTrigger(block.id, pos, startIndex) : undefined}
            onNavigateToEntry={onNavigateToEntry}
          />
        </div>

        {/* Nesting warning */}
        {showNestingWarning && (
          <div
            className={cn(
              "flex-shrink-0 px-1.5 py-0.5 rounded text-[10px] font-medium self-center",
              isOverNestingLimit
                ? "bg-status-red-bg text-status-red-text"
                : "bg-status-yellow-bg text-status-yellow-text"
            )}
          >
            {isOverNestingLimit ? "Max depth" : `L${level}`}
          </div>
        )}
      </div>

      {/* Nested Children */}
      {showChildren && (
        <div className="ml-6 mt-0.5 border-l-2 border-border-subtle pl-2">
          <BlockContainer
            blocks={block.children || []}
            onChange={onChildrenChange}
            onAddBlock={(type, afterId) => {
              if (isOverNestingLimit) return undefined;
              const newId = crypto.randomUUID();
              const newBlock: BlockContent = { id: newId, type, content: "" };
              const children = block.children || [];

              if (afterId) {
                const idx = children.findIndex((c) => c.id === afterId);
                onChildrenChange([
                  ...children.slice(0, idx + 1),
                  newBlock,
                  ...children.slice(idx + 1),
                ]);
              } else {
                onChildrenChange([...children, newBlock]);
              }
              return newId;
            }}
            level={level + 1}
          />
        </div>
      )}
    </motion.div>
  );
}

/**
 * BlockContentRenderer Component
 * ==============================
 * Renders the appropriate block component based on type.
 */
interface BlockContentRendererProps {
  block: BlockContent;
  index: number;
  isEditing: boolean;
  isExpanded: boolean;
  onChange: (updates: Partial<BlockContent>) => void;
  onStartEdit: () => void;
  onEndEdit: () => void;
  onToggleExpand: () => void;
  onChildrenChange: (children: BlockContent[]) => void;
  level: number;
  onWikiLinkTrigger?: (position: WikiLinkPosition, startIndex: number) => void;
  onNavigateToEntry?: (entryId: string) => void;
}

function BlockContentRenderer({
  block,
  index,
  isEditing,
  isExpanded,
  onChange,
  onStartEdit,
  onEndEdit,
  onToggleExpand,
  onChildrenChange,
  level,
  onWikiLinkTrigger,
  onNavigateToEntry,
}: BlockContentRendererProps) {
  const handleContentChange = useCallback(
    (content: string) => {
      onChange({ content });
    },
    [onChange]
  );

  switch (block.type) {
    case "heading1":
      return (
        <Heading1Block
          content={block.content}
          isEditing={isEditing}
          onChange={handleContentChange}
          onStartEdit={onStartEdit}
          onEndEdit={onEndEdit}
        />
      );

    case "heading2":
      return (
        <Heading2Block
          content={block.content}
          isEditing={isEditing}
          onChange={handleContentChange}
          onStartEdit={onStartEdit}
          onEndEdit={onEndEdit}
        />
      );

    case "heading3":
      return (
        <Heading3Block
          content={block.content}
          isEditing={isEditing}
          onChange={handleContentChange}
          onStartEdit={onStartEdit}
          onEndEdit={onEndEdit}
        />
      );

    case "bulletList":
      return (
        <BulletListBlock
          content={block.content}
          isEditing={isEditing}
          onChange={handleContentChange}
          onStartEdit={onStartEdit}
          onEndEdit={onEndEdit}
        />
      );

    case "numberedList":
      return (
        <NumberedListBlock
          content={block.content}
          index={index + 1}
          isEditing={isEditing}
          onChange={handleContentChange}
          onStartEdit={onStartEdit}
          onEndEdit={onEndEdit}
        />
      );

    case "todo":
      return (
        <TodoBlock
          content={block.content}
          checked={block.checked || false}
          isEditing={isEditing}
          onChange={handleContentChange}
          onToggleCheck={() => onChange({ checked: !block.checked })}
          onStartEdit={onStartEdit}
          onEndEdit={onEndEdit}
        />
      );

    case "toggle":
      return (
        <ToggleBlock
          content={block.content}
          isExpanded={isExpanded}
          isEditing={isEditing}
          children={block.children}
          onChange={handleContentChange}
          onToggleExpand={onToggleExpand}
          onStartEdit={onStartEdit}
          onEndEdit={onEndEdit}
        />
      );

    case "quote":
      return (
        <QuoteBlock
          content={block.content}
          isEditing={isEditing}
          onChange={handleContentChange}
          onStartEdit={onStartEdit}
          onEndEdit={onEndEdit}
        />
      );

    case "code":
      return (
        <CodeBlock
          content={block.content}
          isEditing={isEditing}
          onChange={handleContentChange}
          onStartEdit={onStartEdit}
          onEndEdit={onEndEdit}
        />
      );

    case "divider":
      return <DividerBlock />;

    case "paragraph":
    default:
      return (
        <TextBlock
          content={block.content}
          isEditing={isEditing}
          onChange={handleContentChange}
          onStartEdit={onStartEdit}
          onEndEdit={onEndEdit}
          onWikiLinkTrigger={onWikiLinkTrigger ? (info) => onWikiLinkTrigger(info.position, info.startIndex) : undefined}
          onNavigateToEntry={onNavigateToEntry}
        />
      );
  }
}

/**
 * BlockMenu Component
 * ===================
 * Context menu for block actions.
 */
interface BlockMenuProps {
  onDelete: () => void;
  onDuplicate: () => void;
  onClose: () => void;
}

function BlockMenu({ onDelete, onDuplicate, onClose }: BlockMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  // Close on escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <motion.div
      ref={menuRef}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.1 }}
      className={cn(
        "absolute z-dropdown top-full right-0 mt-1",
        "bg-bg-elevated rounded-lg shadow-dropdown",
        "border border-border-subtle",
        "py-1 min-w-[140px]"
      )}
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDuplicate();
        }}
        className={cn(
          "w-full flex items-center gap-2 px-3 py-1.5",
          "text-sm text-text-secondary",
          "hover:bg-bg-hover",
          "transition-colors duration-fast"
        )}
      >
        <Copy size={14} />
        Duplicate
      </button>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className={cn(
          "w-full flex items-center gap-2 px-3 py-1.5",
          "text-sm text-status-red-text",
          "hover:bg-status-red-bg",
          "transition-colors duration-fast"
        )}
      >
        <Trash2 size={14} />
        Delete
      </button>
    </motion.div>
  );
}
