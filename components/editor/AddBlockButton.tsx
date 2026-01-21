"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Type,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  Code,
  Minus,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { BlockContent } from "@/lib/types";

interface AddBlockButtonProps {
  onAdd: (type: BlockContent["type"]) => void;
  variant?: "inline" | "floating";
  className?: string;
}

/**
 * AddBlockButton Component
 * ========================
 * Button that opens a menu to select block type.
 */
export function AddBlockButton({
  onAdd,
  variant = "inline",
  className,
}: AddBlockButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const filteredBlocks = BLOCK_TYPES.filter(
    (block) =>
      block.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      block.keywords?.some((kw) =>
        kw.toLowerCase().includes(searchQuery.toLowerCase())
      )
  );

  // Reset selection when search changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [searchQuery]);

  // Focus search when menu opens
  useEffect(() => {
    if (isOpen && searchRef.current) {
      searchRef.current.focus();
    }
  }, [isOpen]);

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
        setSearchQuery("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex((i) =>
            i < filteredBlocks.length - 1 ? i + 1 : 0
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex((i) =>
            i > 0 ? i - 1 : filteredBlocks.length - 1
          );
          break;
        case "Enter":
          e.preventDefault();
          if (filteredBlocks[selectedIndex]) {
            handleSelect(filteredBlocks[selectedIndex].type);
          }
          break;
        case "Escape":
          setIsOpen(false);
          setSearchQuery("");
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, filteredBlocks, selectedIndex]);

  const handleSelect = (type: BlockContent["type"]) => {
    onAdd(type);
    setIsOpen(false);
    setSearchQuery("");
  };

  return (
    <div className={cn("relative", className)}>
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "group flex items-center gap-1.5",
          "text-text-subtle hover:text-text-secondary",
          "transition-colors duration-fast",
          variant === "inline" && [
            "py-1 px-2 -ml-2 rounded",
            "hover:bg-bg-hover",
          ],
          variant === "floating" && [
            "p-2 rounded-full",
            "bg-bg-elevated shadow-card",
            "border border-border-subtle",
            "hover:border-border",
          ]
        )}
        aria-label="Add block"
        aria-expanded={isOpen}
      >
        <Plus size={16} />
        {variant === "inline" && (
          <span className="text-sm">Add a block</span>
        )}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={menuRef}
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className={cn(
              "absolute z-dropdown",
              variant === "inline" && "top-full left-0 mt-1",
              variant === "floating" && "bottom-full left-0 mb-2",
              "bg-bg-elevated rounded-xl shadow-dropdown",
              "border border-border-subtle",
              "w-72 overflow-hidden"
            )}
          >
            {/* Search */}
            <div className="p-2 border-b border-border-subtle">
              <input
                ref={searchRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for a block type..."
                className={cn(
                  "w-full px-3 py-2",
                  "text-sm text-text-primary",
                  "bg-bg-muted rounded-lg",
                  "border border-transparent",
                  "focus:outline-none focus:border-border-focus",
                  "placeholder:text-text-subtle"
                )}
              />
            </div>

            {/* Block Types */}
            <div className="max-h-64 overflow-y-auto p-1">
              {filteredBlocks.length > 0 ? (
                <>
                  {/* Group: Basic */}
                  <BlockGroup label="Basic">
                    {filteredBlocks
                      .filter((b) => b.group === "basic")
                      .map((block, i) => {
                        const globalIndex = filteredBlocks.findIndex(
                          (fb) => fb.type === block.type
                        );
                        return (
                          <BlockTypeItem
                            key={block.type}
                            block={block}
                            isSelected={selectedIndex === globalIndex}
                            onSelect={() => handleSelect(block.type)}
                            onHover={() => setSelectedIndex(globalIndex)}
                          />
                        );
                      })}
                  </BlockGroup>

                  {/* Group: Lists */}
                  <BlockGroup label="Lists">
                    {filteredBlocks
                      .filter((b) => b.group === "lists")
                      .map((block) => {
                        const globalIndex = filteredBlocks.findIndex(
                          (fb) => fb.type === block.type
                        );
                        return (
                          <BlockTypeItem
                            key={block.type}
                            block={block}
                            isSelected={selectedIndex === globalIndex}
                            onSelect={() => handleSelect(block.type)}
                            onHover={() => setSelectedIndex(globalIndex)}
                          />
                        );
                      })}
                  </BlockGroup>

                  {/* Group: Media */}
                  <BlockGroup label="Advanced">
                    {filteredBlocks
                      .filter((b) => b.group === "advanced")
                      .map((block) => {
                        const globalIndex = filteredBlocks.findIndex(
                          (fb) => fb.type === block.type
                        );
                        return (
                          <BlockTypeItem
                            key={block.type}
                            block={block}
                            isSelected={selectedIndex === globalIndex}
                            onSelect={() => handleSelect(block.type)}
                            onHover={() => setSelectedIndex(globalIndex)}
                          />
                        );
                      })}
                  </BlockGroup>
                </>
              ) : (
                <div className="py-8 text-center">
                  <p className="text-sm text-text-muted">No blocks found</p>
                </div>
              )}
            </div>

            {/* Footer hint */}
            <div className="p-2 border-t border-border-subtle bg-bg-subtle/50">
              <div className="flex items-center justify-between text-xs text-text-muted">
                <div className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-bg-muted border border-border-subtle text-[10px]">
                    ↑↓
                  </kbd>
                  <span>navigate</span>
                </div>
                <div className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-bg-muted border border-border-subtle text-[10px]">
                    ↵
                  </kbd>
                  <span>select</span>
                </div>
                <div className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 rounded bg-bg-muted border border-border-subtle text-[10px]">
                    esc
                  </kbd>
                  <span>close</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * BlockGroup Component
 * ====================
 * Groups related block types.
 */
interface BlockGroupProps {
  label: string;
  children: React.ReactNode;
}

function BlockGroup({ label, children }: BlockGroupProps) {
  const hasChildren = React.Children.count(children) > 0;
  if (!hasChildren) return null;

  return (
    <div className="mb-1">
      <p className="px-2 py-1 text-xs font-medium text-text-muted uppercase tracking-wider">
        {label}
      </p>
      {children}
    </div>
  );
}


/**
 * BlockTypeItem Component
 * =======================
 * Individual block type option.
 */
interface BlockTypeItemProps {
  block: BlockTypeDefinition;
  isSelected: boolean;
  onSelect: () => void;
  onHover: () => void;
}

function BlockTypeItem({
  block,
  isSelected,
  onSelect,
  onHover,
}: BlockTypeItemProps) {
  const Icon = block.icon;

  return (
    <button
      onClick={onSelect}
      onMouseEnter={onHover}
      className={cn(
        "w-full flex items-center gap-3 px-2 py-2 rounded-lg",
        "text-left",
        "transition-colors duration-fast",
        isSelected
          ? "bg-status-blue-bg text-status-blue-text"
          : "text-text-secondary hover:bg-bg-hover"
      )}
    >
      <div
        className={cn(
          "w-10 h-10 flex items-center justify-center rounded-lg",
          "border",
          isSelected
            ? "bg-status-blue-bg border-status-blue/20"
            : "bg-bg-muted border-border-subtle"
        )}
      >
        <Icon size={18} strokeWidth={1.5} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{block.label}</p>
        <p
          className={cn(
            "text-xs truncate",
            isSelected ? "text-status-blue-text/70" : "text-text-muted"
          )}
        >
          {block.description}
        </p>
      </div>
    </button>
  );
}

/**
 * Block Type Definitions
 * ======================
 */
interface BlockTypeDefinition {
  type: BlockContent["type"];
  label: string;
  description: string;
  icon: typeof Type;
  group: "basic" | "lists" | "advanced";
  keywords?: string[];
}

const BLOCK_TYPES: BlockTypeDefinition[] = [
  {
    type: "paragraph",
    label: "Text",
    description: "Just start writing with plain text",
    icon: Type,
    group: "basic",
    keywords: ["text", "paragraph", "p"],
  },
  {
    type: "heading1",
    label: "Heading 1",
    description: "Large section heading",
    icon: Heading1,
    group: "basic",
    keywords: ["h1", "header", "title"],
  },
  {
    type: "heading2",
    label: "Heading 2",
    description: "Medium section heading",
    icon: Heading2,
    group: "basic",
    keywords: ["h2", "header", "subtitle"],
  },
  {
    type: "heading3",
    label: "Heading 3",
    description: "Small section heading",
    icon: Heading3,
    group: "basic",
    keywords: ["h3", "header"],
  },
  {
    type: "bulletList",
    label: "Bullet List",
    description: "Create a simple bullet list",
    icon: List,
    group: "lists",
    keywords: ["ul", "unordered", "bullet", "list"],
  },
  {
    type: "numberedList",
    label: "Numbered List",
    description: "Create a numbered list",
    icon: ListOrdered,
    group: "lists",
    keywords: ["ol", "ordered", "number", "list"],
  },
  {
    type: "todo",
    label: "To-do",
    description: "Track tasks with a to-do list",
    icon: CheckSquare,
    group: "lists",
    keywords: ["checkbox", "task", "todo", "checklist"],
  },
  {
    type: "toggle",
    label: "Toggle",
    description: "Collapsible content section",
    icon: ChevronRight,
    group: "lists",
    keywords: ["collapse", "expand", "accordion"],
  },
  {
    type: "quote",
    label: "Quote",
    description: "Capture a quote",
    icon: Quote,
    group: "advanced",
    keywords: ["blockquote", "quotation"],
  },
  {
    type: "code",
    label: "Code",
    description: "Capture a code snippet",
    icon: Code,
    group: "advanced",
    keywords: ["code", "snippet", "programming"],
  },
  {
    type: "divider",
    label: "Divider",
    description: "Visually divide content",
    icon: Minus,
    group: "advanced",
    keywords: ["hr", "line", "separator"],
  },
];
