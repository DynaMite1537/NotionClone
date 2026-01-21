"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Smile } from "lucide-react";
import { cn } from "@/lib/utils";

interface EntryHeaderProps {
  emoji: string;
  title: string;
  onEmojiChange: (emoji: string) => void;
  onTitleChange: (title: string) => void;
  className?: string;
}

/**
 * EntryHeader Component
 * =====================
 * Entry title with clickable emoji picker button.
 * Title is editable inline with contentEditable.
 */
export function EntryHeader({
  emoji,
  title,
  onEmojiChange,
  onTitleChange,
  className,
}: EntryHeaderProps) {
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const handleTitleBlur = useCallback(() => {
    if (titleRef.current) {
      const newTitle = titleRef.current.textContent || "";
      if (newTitle !== title) {
        onTitleChange(newTitle);
      }
    }
  }, [title, onTitleChange]);

  const handleTitleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        titleRef.current?.blur();
      }
    },
    []
  );

  return (
    <div className={cn("mb-4", className)}>
      {/* Emoji Button */}
      <div className="flex items-center gap-3 mb-4">
        <EmojiButton
          emoji={emoji}
          isOpen={isEmojiPickerOpen}
          onToggle={() => setIsEmojiPickerOpen(!isEmojiPickerOpen)}
          onSelect={(newEmoji) => {
            onEmojiChange(newEmoji);
            setIsEmojiPickerOpen(false);
          }}
          onClose={() => setIsEmojiPickerOpen(false)}
        />
      </div>

      {/* Title */}
      <h1
        ref={titleRef}
        className={cn(
          "font-display text-4xl font-bold tracking-tighter text-text-primary",
          "outline-none cursor-text",
          "empty:before:content-['Untitled'] empty:before:text-text-subtle",
          "focus:ring-0"
        )}
        contentEditable
        suppressContentEditableWarning
        onBlur={handleTitleBlur}
        onKeyDown={handleTitleKeyDown}
        spellCheck={false}
      >
        {title}
      </h1>
    </div>
  );
}

/**
 * EmojiButton Component
 * =====================
 * Clickable emoji with picker popover.
 */
interface EmojiButtonProps {
  emoji: string;
  isOpen: boolean;
  onToggle: () => void;
  onSelect: (emoji: string) => void;
  onClose: () => void;
}

function EmojiButton({
  emoji,
  isOpen,
  onToggle,
  onSelect,
  onClose,
}: EmojiButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pickerRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        pickerRef.current &&
        !pickerRef.current.contains(e.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  // Close on escape
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={onToggle}
        className={cn(
          "text-5xl p-2 rounded-xl",
          "hover:bg-bg-hover",
          "transition-colors duration-fast",
          "focus:outline-none focus:ring-2 focus:ring-border-focus"
        )}
        aria-label="Change emoji"
        aria-expanded={isOpen}
      >
        {emoji}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={pickerRef}
            initial={{ opacity: 0, scale: 0.95, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -4 }}
            transition={{ duration: 0.15 }}
            className={cn(
              "absolute z-dropdown top-full left-0 mt-2",
              "bg-bg-elevated rounded-xl shadow-dropdown",
              "border border-border-subtle",
              "p-3 min-w-[280px]"
            )}
          >
            <EmojiPicker onSelect={onSelect} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * EmojiPicker Component
 * =====================
 * Grid of emoji categories with search.
 */
interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
}

const EMOJI_CATEGORIES = [
  {
    name: "Smileys",
    emojis: ["😀", "😃", "😄", "😁", "😆", "😅", "🤣", "😂", "🙂", "😊", "😇", "🥰", "😍", "🤩", "😘", "😗"],
  },
  {
    name: "People",
    emojis: ["👋", "🤚", "🖐️", "✋", "🖖", "👌", "🤌", "🤏", "✌️", "🤞", "🤟", "🤘", "🤙", "👈", "👉", "👆"],
  },
  {
    name: "Nature",
    emojis: ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯", "🦁", "🐮", "🐷", "🐸", "🐵", "🌸"],
  },
  {
    name: "Food",
    emojis: ["🍎", "🍐", "🍊", "🍋", "🍌", "🍉", "🍇", "🍓", "🫐", "🍈", "🍒", "🍑", "🥭", "🍍", "🥥", "🥝"],
  },
  {
    name: "Activities",
    emojis: ["⚽", "🏀", "🏈", "⚾", "🥎", "🎾", "🏐", "🏉", "🥏", "🎱", "🏓", "🏸", "🏒", "🥅", "⛳", "🎯"],
  },
  {
    name: "Objects",
    emojis: ["📝", "📚", "📖", "📓", "📒", "📃", "📜", "📰", "🗞️", "📑", "🔖", "🏷️", "💰", "💎", "⚙️", "🔧"],
  },
  {
    name: "Symbols",
    emojis: ["❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "🤎", "💔", "❣️", "💕", "💞", "💓", "💗", "💖"],
  },
  {
    name: "Flags",
    emojis: ["🏁", "🚩", "🎌", "🏴", "🏳️", "🏳️‍🌈", "🏳️‍⚧️", "🏴‍☠️", "🇺🇸", "🇬🇧", "🇨🇦", "🇦🇺", "🇯🇵", "🇰🇷", "🇫🇷", "🇩🇪"],
  },
];

function EmojiPicker({ onSelect }: EmojiPickerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState(0);

  const filteredCategories = searchQuery
    ? EMOJI_CATEGORIES.map((cat) => ({
        ...cat,
        emojis: cat.emojis.filter(() =>
          // Simple search - in a real app, you'd search emoji names
          true
        ),
      })).filter((cat) => cat.emojis.length > 0)
    : EMOJI_CATEGORIES;

  return (
    <div className="space-y-3">
      {/* Search */}
      <div className="relative">
        <Smile
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search emoji..."
          className={cn(
            "w-full pl-9 pr-3 py-2",
            "text-sm text-text-primary",
            "bg-bg-muted rounded-lg",
            "border border-transparent",
            "focus:outline-none focus:border-border-focus",
            "placeholder:text-text-subtle"
          )}
        />
      </div>

      {/* Category Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide">
        {EMOJI_CATEGORIES.map((cat, index) => (
          <button
            key={cat.name}
            onClick={() => setActiveCategory(index)}
            className={cn(
              "px-2 py-1 text-xs font-medium rounded-md whitespace-nowrap",
              "transition-colors duration-fast",
              activeCategory === index
                ? "bg-status-blue-bg text-status-blue-text"
                : "text-text-muted hover:text-text-secondary hover:bg-bg-hover"
            )}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Emoji Grid */}
      <div className="max-h-48 overflow-y-auto">
        {(searchQuery ? filteredCategories : [filteredCategories[activeCategory]]).map(
          (category) => (
            <div key={category.name} className="mb-3">
              {searchQuery && (
                <p className="text-xs text-text-muted mb-1">{category.name}</p>
              )}
              <div className="grid grid-cols-8 gap-1">
                {category.emojis.map((emojiChar, index) => (
                  <button
                    key={`${emojiChar}-${index}`}
                    onClick={() => onSelect(emojiChar)}
                    className={cn(
                      "w-8 h-8 flex items-center justify-center",
                      "text-lg rounded-md",
                      "hover:bg-bg-hover",
                      "transition-colors duration-fast"
                    )}
                  >
                    {emojiChar}
                  </button>
                ))}
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
