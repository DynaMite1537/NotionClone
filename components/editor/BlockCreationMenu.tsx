"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Type,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  CheckSquare,
  ChevronRight,
  Quote,
  Code,
  Minus,
  Search,
  FileText,
  ClipboardList,
  GraduationCap,
  LayoutList,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { BlockContent, BlockType } from "@/lib/types";

// ========================================
// TYPES
// ========================================

interface MenuPosition {
  top: number;
  left: number;
}

interface BlockCreationMenuProps {
  isOpen: boolean;
  position: MenuPosition;
  onClose: () => void;
  onSelect: (item: MenuItemData) => void;
  className?: string;
}

interface MenuItemData {
  id: string;
  type: "block" | "template";
  blockType?: BlockType;
  label: string;
  description: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  emoji?: string;
  shortcut?: string;
  keywords: string[];
  templateBlocks?: BlockContent[];
}

interface MenuSection {
  id: string;
  label: string;
  items: MenuItemData[];
}

// ========================================
// MENU DATA
// ========================================

// Template definitions with pre-built block content
const TEMPLATE_ITEMS: MenuItemData[] = [
  {
    id: "template-fruit-profile",
    type: "template",
    label: "Fruit Profile",
    description: "Profile template for fruits",
    icon: FileText,
    emoji: "🥭",
    shortcut: "F1",
    keywords: ["fruit", "profile", "mango", "template"],
    templateBlocks: [
      { id: "fp-1", type: "heading2", content: "Basic Information" },
      { id: "fp-2", type: "bulletList", content: "Name: " },
      { id: "fp-3", type: "bulletList", content: "Origin: " },
      { id: "fp-4", type: "bulletList", content: "Season: " },
      { id: "fp-5", type: "heading2", content: "Characteristics" },
      { id: "fp-6", type: "paragraph", content: "Describe the fruit's appearance, taste, and texture..." },
      { id: "fp-7", type: "heading2", content: "Nutritional Value" },
      { id: "fp-8", type: "bulletList", content: "Calories: " },
      { id: "fp-9", type: "bulletList", content: "Vitamins: " },
    ],
  },
  {
    id: "template-mannam-report",
    type: "template",
    label: "Mannam Report",
    description: "Weekly meeting report template",
    icon: ClipboardList,
    emoji: "📝",
    shortcut: "F2",
    keywords: ["mannam", "report", "meeting", "weekly", "template"],
    templateBlocks: [
      { id: "mr-1", type: "heading2", content: "Meeting Summary" },
      { id: "mr-2", type: "paragraph", content: "Brief overview of the meeting..." },
      { id: "mr-3", type: "heading2", content: "Attendees" },
      { id: "mr-4", type: "bulletList", content: "" },
      { id: "mr-5", type: "heading2", content: "Discussion Points" },
      { id: "mr-6", type: "numberedList", content: "" },
      { id: "mr-7", type: "heading2", content: "Action Items" },
      { id: "mr-8", type: "todo", content: "", checked: false },
      { id: "mr-9", type: "heading2", content: "Next Steps" },
      { id: "mr-10", type: "paragraph", content: "" },
    ],
  },
  {
    id: "template-edu-report",
    type: "template",
    label: "Education Report",
    description: "Student progress report template",
    icon: GraduationCap,
    emoji: "🎓",
    shortcut: "F3",
    keywords: ["education", "report", "student", "progress", "template"],
    templateBlocks: [
      { id: "er-1", type: "heading2", content: "Student Information" },
      { id: "er-2", type: "bulletList", content: "Name: " },
      { id: "er-3", type: "bulletList", content: "Level: " },
      { id: "er-4", type: "bulletList", content: "Date: " },
      { id: "er-5", type: "heading2", content: "Lesson Summary" },
      { id: "er-6", type: "paragraph", content: "Topics covered in this session..." },
      { id: "er-7", type: "heading2", content: "Progress" },
      { id: "er-8", type: "bulletList", content: "Strengths: " },
      { id: "er-9", type: "bulletList", content: "Areas for improvement: " },
      { id: "er-10", type: "heading2", content: "Homework" },
      { id: "er-11", type: "todo", content: "", checked: false },
    ],
  },
  {
    id: "template-mn-plan",
    type: "template",
    label: "MN Plan",
    description: "Monthly/weekly planning template",
    icon: LayoutList,
    emoji: "📋",
    shortcut: "F4",
    keywords: ["mn", "plan", "planning", "monthly", "weekly", "template"],
    templateBlocks: [
      { id: "mp-1", type: "heading2", content: "Goals" },
      { id: "mp-2", type: "todo", content: "Goal 1: ", checked: false },
      { id: "mp-3", type: "todo", content: "Goal 2: ", checked: false },
      { id: "mp-4", type: "todo", content: "Goal 3: ", checked: false },
      { id: "mp-5", type: "heading2", content: "Schedule" },
      { id: "mp-6", type: "bulletList", content: "Monday: " },
      { id: "mp-7", type: "bulletList", content: "Tuesday: " },
      { id: "mp-8", type: "bulletList", content: "Wednesday: " },
      { id: "mp-9", type: "bulletList", content: "Thursday: " },
      { id: "mp-10", type: "bulletList", content: "Friday: " },
      { id: "mp-11", type: "heading2", content: "Notes" },
      { id: "mp-12", type: "paragraph", content: "" },
    ],
  },
];

// Block type items
const TEXT_ITEMS: MenuItemData[] = [
  {
    id: "block-text",
    type: "block",
    blockType: "paragraph",
    label: "Text",
    description: "Just start writing with plain text",
    icon: Type,
    keywords: ["text", "paragraph", "plain"],
  },
  {
    id: "block-h1",
    type: "block",
    blockType: "heading1",
    label: "Heading 1",
    description: "Big section heading",
    icon: Heading1,
    shortcut: "#",
    keywords: ["heading", "h1", "title", "big"],
  },
  {
    id: "block-h2",
    type: "block",
    blockType: "heading2",
    label: "Heading 2",
    description: "Medium section heading",
    icon: Heading2,
    shortcut: "##",
    keywords: ["heading", "h2", "subtitle", "medium"],
  },
  {
    id: "block-h3",
    type: "block",
    blockType: "heading3",
    label: "Heading 3",
    description: "Small section heading",
    icon: Heading3,
    shortcut: "###",
    keywords: ["heading", "h3", "small"],
  },
];

const LIST_ITEMS: MenuItemData[] = [
  {
    id: "block-todo",
    type: "block",
    blockType: "todo",
    label: "To-do list",
    description: "Track tasks with a to-do list",
    icon: CheckSquare,
    shortcut: "[]",
    keywords: ["todo", "task", "checkbox", "checklist"],
  },
  {
    id: "block-bullet",
    type: "block",
    blockType: "bulletList",
    label: "Bulleted list",
    description: "Create a simple bulleted list",
    icon: List,
    shortcut: "-",
    keywords: ["bullet", "list", "unordered"],
  },
  {
    id: "block-numbered",
    type: "block",
    blockType: "numberedList",
    label: "Numbered list",
    description: "Create a numbered list",
    icon: ListOrdered,
    shortcut: "1.",
    keywords: ["numbered", "list", "ordered"],
  },
];

const TOGGLE_ITEMS: MenuItemData[] = [
  {
    id: "block-toggle",
    type: "block",
    blockType: "toggle",
    label: "Toggle list",
    description: "Toggles can hide and show content",
    icon: ChevronRight,
    shortcut: ">",
    keywords: ["toggle", "collapse", "expand", "accordion"],
  },
];

const ADVANCED_ITEMS: MenuItemData[] = [
  {
    id: "block-quote",
    type: "block",
    blockType: "quote",
    label: "Quote",
    description: "Capture a quote",
    icon: Quote,
    shortcut: '"',
    keywords: ["quote", "blockquote", "citation"],
  },
  {
    id: "block-code",
    type: "block",
    blockType: "code",
    label: "Code",
    description: "Capture a code snippet",
    icon: Code,
    shortcut: "```",
    keywords: ["code", "snippet", "programming"],
  },
  {
    id: "block-divider",
    type: "block",
    blockType: "divider",
    label: "Divider",
    description: "Visually divide content",
    icon: Minus,
    shortcut: "---",
    keywords: ["divider", "line", "separator", "hr"],
  },
];

// All sections
const MENU_SECTIONS: MenuSection[] = [
  { id: "templates", label: "Templates", items: TEMPLATE_ITEMS },
  { id: "text", label: "Text", items: TEXT_ITEMS },
  { id: "lists", label: "Lists", items: LIST_ITEMS },
  { id: "toggle", label: "Toggle", items: TOGGLE_ITEMS },
  { id: "advanced", label: "Advanced", items: ADVANCED_ITEMS },
];

// All items flat for searching
const ALL_ITEMS = [
  ...TEMPLATE_ITEMS,
  ...TEXT_ITEMS,
  ...LIST_ITEMS,
  ...TOGGLE_ITEMS,
  ...ADVANCED_ITEMS,
];

// ========================================
// COMPONENT
// ========================================

/**
 * BlockCreationMenu Component
 * ===========================
 * Command menu for inserting blocks and templates.
 * Triggered by "/" key or "+" button.
 */
export function BlockCreationMenu({
  isOpen,
  position,
  onClose,
  onSelect,
  className,
}: BlockCreationMenuProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Map<number, HTMLButtonElement>>(new Map());

  // Filter items based on search
  const filteredSections = useMemo(() => {
    if (!searchQuery.trim()) {
      return MENU_SECTIONS;
    }

    const query = searchQuery.toLowerCase();
    const filtered: MenuSection[] = [];

    MENU_SECTIONS.forEach((section) => {
      const matchingItems = section.items.filter(
        (item) =>
          item.label.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query) ||
          item.keywords.some((kw) => kw.toLowerCase().includes(query))
      );

      if (matchingItems.length > 0) {
        filtered.push({ ...section, items: matchingItems });
      }
    });

    return filtered;
  }, [searchQuery]);

  // Get flat list of filtered items for keyboard navigation
  const flatFilteredItems = useMemo(() => {
    return filteredSections.flatMap((section) => section.items);
  }, [filteredSections]);

  // Reset state when menu opens/closes
  useEffect(() => {
    if (isOpen) {
      setSearchQuery("");
      setSelectedIndex(0);
      // Focus search after a short delay
      setTimeout(() => searchRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Reset selection when search changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [searchQuery]);

  // Scroll selected item into view
  useEffect(() => {
    const selectedRef = itemRefs.current.get(selectedIndex);
    if (selectedRef) {
      selectedRef.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [selectedIndex]);

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex((i) =>
            i < flatFilteredItems.length - 1 ? i + 1 : 0
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex((i) =>
            i > 0 ? i - 1 : flatFilteredItems.length - 1
          );
          break;
        case "Enter":
          e.preventDefault();
          if (flatFilteredItems[selectedIndex]) {
            handleSelect(flatFilteredItems[selectedIndex]);
          }
          break;
        case "Escape":
          e.preventDefault();
          onClose();
          break;
        case "Tab":
          e.preventDefault();
          if (e.shiftKey) {
            setSelectedIndex((i) =>
              i > 0 ? i - 1 : flatFilteredItems.length - 1
            );
          } else {
            setSelectedIndex((i) =>
              i < flatFilteredItems.length - 1 ? i + 1 : 0
            );
          }
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, flatFilteredItems, selectedIndex, onClose]);

  const handleSelect = useCallback(
    (item: MenuItemData) => {
      onSelect(item);
      onClose();
    },
    [onSelect, onClose]
  );

  // Track global index for keyboard navigation
  let globalIndex = 0;

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        ref={menuRef}
        initial={{ opacity: 0, y: -8, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.98 }}
        transition={{ duration: 0.15 }}
        className={cn(
          "fixed z-dropdown",
          "w-[280px] max-h-[400px]",
          "bg-bg-elevated rounded-lg",
          "shadow-dropdown border border-border-subtle",
          "overflow-hidden flex flex-col",
          className
        )}
        style={{
          top: position.top,
          left: position.left,
        }}
      >
        {/* Search input */}
        <div className="p-2 border-b border-border-subtle flex-shrink-0">
          <div className="relative">
            <Search
              size={14}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted"
            />
            <input
              ref={searchRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter options..."
              className={cn(
                "w-full pl-8 pr-3 py-1.5",
                "text-sm text-text-primary",
                "bg-bg-muted rounded-md",
                "border border-transparent",
                "focus:outline-none focus:border-border-focus",
                "placeholder:text-text-subtle"
              )}
            />
          </div>
        </div>

        {/* Menu content */}
        <div className="flex-1 overflow-y-auto py-1">
          {filteredSections.length > 0 ? (
            filteredSections.map((section) => (
              <div key={section.id} className="mb-1">
                {/* Section label */}
                <div className="px-3 py-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                    {section.label}
                  </span>
                </div>

                {/* Section items */}
                {section.items.map((item) => {
                  const currentIndex = globalIndex++;
                  const isSelected = currentIndex === selectedIndex;
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.id}
                      ref={(el) => {
                        if (el) itemRefs.current.set(currentIndex, el);
                      }}
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setSelectedIndex(currentIndex)}
                      className={cn(
                        "w-full flex items-center gap-3 px-3 py-2",
                        "text-left",
                        "transition-colors duration-fast",
                        isSelected
                          ? "bg-bg-subtle"
                          : "hover:bg-bg-hover"
                      )}
                    >
                      {/* Icon or emoji */}
                      <div
                        className={cn(
                          "w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0",
                          "border border-border-subtle",
                          isSelected ? "bg-bg-primary" : "bg-bg-muted"
                        )}
                      >
                        {item.emoji ? (
                          <span className="text-lg">{item.emoji}</span>
                        ) : (
                          <Icon
                            size={18}
                            className={cn(
                              isSelected
                                ? "text-text-primary"
                                : "text-text-muted"
                            )}
                          />
                        )}
                      </div>

                      {/* Label and description */}
                      <div className="flex-1 min-w-0">
                        <p
                          className={cn(
                            "text-sm font-medium truncate",
                            isSelected
                              ? "text-text-primary"
                              : "text-text-secondary"
                          )}
                        >
                          {item.label}
                        </p>
                        <p className="text-xs text-text-muted truncate">
                          {item.description}
                        </p>
                      </div>

                      {/* Shortcut hint */}
                      {item.shortcut && (
                        <kbd
                          className={cn(
                            "px-1.5 py-0.5 rounded text-[10px] font-mono flex-shrink-0",
                            "bg-bg-muted border border-border-subtle",
                            "text-text-muted"
                          )}
                        >
                          {item.shortcut}
                        </kbd>
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          ) : (
            <div className="py-8 text-center">
              <p className="text-sm text-text-muted">No matching options</p>
              <p className="text-xs text-text-subtle mt-1">
                Try a different search term
              </p>
            </div>
          )}
        </div>

        {/* Footer hint */}
        <div className="px-3 py-2 border-t border-border-subtle bg-bg-subtle/50 flex-shrink-0">
          <div className="flex items-center justify-between text-[10px] text-text-muted">
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 rounded bg-bg-muted border border-border-subtle">
                  ↑↓
                </kbd>
                navigate
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 rounded bg-bg-muted border border-border-subtle">
                  ↵
                </kbd>
                select
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 rounded bg-bg-muted border border-border-subtle">
                  esc
                </kbd>
                close
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// ========================================
// HOOK FOR MENU STATE
// ========================================

interface UseBlockCreationMenuOptions {
  onInsertBlock: (type: BlockType) => void;
  onInsertTemplate: (blocks: BlockContent[]) => void;
}

/**
 * useBlockCreationMenu Hook
 * =========================
 * Manages block creation menu state and handlers.
 */
export function useBlockCreationMenu({
  onInsertBlock,
  onInsertTemplate,
}: UseBlockCreationMenuOptions) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<MenuPosition>({ top: 0, left: 0 });

  const openMenu = useCallback((pos: MenuPosition) => {
    setPosition(pos);
    setIsOpen(true);
  }, []);

  const closeMenu = useCallback(() => {
    setIsOpen(false);
  }, []);

  const handleSelect = useCallback(
    (item: MenuItemData) => {
      if (item.type === "template" && item.templateBlocks) {
        // Generate new IDs for template blocks
        const blocksWithNewIds = item.templateBlocks.map((block) => ({
          ...block,
          id: crypto.randomUUID(),
          children: block.children?.map((child) => ({
            ...child,
            id: crypto.randomUUID(),
          })),
        }));
        onInsertTemplate(blocksWithNewIds);
      } else if (item.type === "block" && item.blockType) {
        onInsertBlock(item.blockType);
      }
    },
    [onInsertBlock, onInsertTemplate]
  );

  return {
    isOpen,
    position,
    openMenu,
    closeMenu,
    handleSelect,
  };
}

// Export types and data for external use
export type { MenuItemData, MenuPosition };
export { TEMPLATE_ITEMS, ALL_ITEMS, MENU_SECTIONS };
