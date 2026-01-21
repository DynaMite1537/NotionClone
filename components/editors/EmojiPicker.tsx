"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Smile, Dog, Apple, Gamepad2, Car, Lightbulb, Flag, Hash } from "lucide-react";
import { cn } from "@/lib/utils";

// Emoji categories with icons
const EMOJI_CATEGORIES = [
  {
    id: "smileys",
    name: "Smileys",
    icon: Smile,
    emojis: [
      "😀", "😃", "😄", "😁", "😆", "😅", "🤣", "😂", "🙂", "😊",
      "😇", "🥰", "😍", "🤩", "😘", "😗", "😚", "😋", "😛", "🤪",
      "😝", "🤑", "🤗", "🤭", "🤫", "🤔", "🤐", "🤨", "😐", "😑",
      "😶", "😏", "😒", "🙄", "😬", "🤥", "😌", "😔", "😪", "🤤",
      "😴", "😷", "🤒", "🤕", "🤢", "🤮", "🤧", "🥵",
    ],
  },
  {
    id: "animals",
    name: "Animals",
    icon: Dog,
    emojis: [
      "🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯",
      "🦁", "🐮", "🐷", "🐸", "🐵", "🙈", "🙉", "🙊", "🐒", "🐔",
      "🐧", "🐦", "🐤", "🐣", "🐥", "🦆", "🦅", "🦉", "🦇", "🐺",
      "🐗", "🐴", "🦄", "🐝", "🐛", "🦋", "🐌", "🐞", "🐜", "🦟",
      "🦗", "🕷️", "🦂", "🐢", "🐍", "🦎", "🦖", "🦕",
    ],
  },
  {
    id: "food",
    name: "Food",
    icon: Apple,
    emojis: [
      "🍎", "🍐", "🍊", "🍋", "🍌", "🍉", "🍇", "🍓", "🫐", "🍈",
      "🍒", "🍑", "🥭", "🍍", "🥥", "🥝", "🍅", "🍆", "🥑", "🥦",
      "🥬", "🥒", "🌶️", "🫑", "🌽", "🥕", "🫒", "🧄", "🧅", "🥔",
      "🍠", "🥐", "🥖", "🥨", "🧀", "🥚", "🍳", "🧈", "🥞", "🧇",
      "🥓", "🥩", "🍗", "🍖", "🦴", "🌭", "🍔", "🍟",
    ],
  },
  {
    id: "activities",
    name: "Activities",
    icon: Gamepad2,
    emojis: [
      "⚽", "🏀", "🏈", "⚾", "🥎", "🎾", "🏐", "🏉", "🥏", "🎱",
      "🏓", "🏸", "🏒", "🥅", "⛳", "🏹", "🎣", "🤿", "🥊", "🥋",
      "🎽", "🛹", "🛼", "🛷", "⛸️", "🥌", "🎿", "⛷️", "🏂", "🎮",
      "🎯", "🎲", "🧩", "🎰", "🎳", "🎪", "🎭", "🎨", "🎬", "🎤",
      "🎧", "🎼", "🎹", "🥁", "🎷", "🎺", "🎸", "🪕",
    ],
  },
  {
    id: "travel",
    name: "Travel",
    icon: Car,
    emojis: [
      "🚗", "🚕", "🚙", "🚌", "🚎", "🏎️", "🚓", "🚑", "🚒", "🚐",
      "🛻", "🚚", "🚛", "🚜", "🛵", "🏍️", "🚲", "🛴", "🚨", "🚔",
      "🚍", "🚘", "🚖", "🚡", "🚠", "🚟", "🚃", "🚋", "🚞", "🚝",
      "🚄", "🚅", "🚈", "🚂", "🚆", "🚇", "🚊", "🚉", "✈️", "🛩️",
      "🛫", "🛬", "🪂", "💺", "🚀", "🛸", "🚁", "🛶",
    ],
  },
  {
    id: "objects",
    name: "Objects",
    icon: Lightbulb,
    emojis: [
      "⌚", "📱", "📲", "💻", "⌨️", "🖥️", "🖨️", "🖱️", "🖲️", "🕹️",
      "🗜️", "💽", "💾", "💿", "📀", "📼", "📷", "📸", "📹", "🎥",
      "📽️", "🎞️", "📞", "☎️", "📟", "📠", "📺", "📻", "🎙️", "🎚️",
      "🎛️", "🧭", "⏱️", "⏲️", "⏰", "🕰️", "⌛", "⏳", "📡", "🔋",
      "🔌", "💡", "🔦", "🕯️", "🪔", "🧯", "🛢️", "💸",
    ],
  },
  {
    id: "symbols",
    name: "Symbols",
    icon: Hash,
    emojis: [
      "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "🤎", "💔",
      "❣️", "💕", "💞", "💓", "💗", "💖", "💘", "💝", "💟", "☮️",
      "✝️", "☪️", "🕉️", "☸️", "✡️", "🔯", "🕎", "☯️", "☦️", "🛐",
      "⛎", "♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐",
      "♑", "♒", "♓", "🆔", "⚛️", "🉑", "☢️", "☣️",
    ],
  },
  {
    id: "flags",
    name: "Flags",
    icon: Flag,
    emojis: [
      "🏁", "🚩", "🎌", "🏴", "🏳️", "🏳️‍🌈", "🏳️‍⚧️", "🏴‍☠️",
      "🇺🇸", "🇬🇧", "🇨🇦", "🇦🇺", "🇯🇵", "🇰🇷", "🇨🇳", "🇮🇳",
      "🇫🇷", "🇩🇪", "🇮🇹", "🇪🇸", "🇧🇷", "🇲🇽", "🇷🇺", "🇿🇦",
      "🇳🇬", "🇪🇬", "🇸🇦", "🇦🇪", "🇮🇱", "🇹🇷", "🇬🇷", "🇵🇱",
      "🇳🇱", "🇧🇪", "🇦🇹", "🇨🇭", "🇸🇪", "🇳🇴", "🇩🇰", "🇫🇮",
    ],
  },
];

interface EmojiPickerProps {
  value: string;
  onChange: (emoji: string) => void;
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

/**
 * EmojiPicker Component
 * =====================
 * Grid-based emoji picker with categories and search.
 */
export function EmojiPicker({
  value,
  onChange,
  isOpen,
  onClose,
  className,
}: EmojiPickerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("smileys");
  const pickerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Focus search on open
  useEffect(() => {
    if (isOpen && searchRef.current) {
      searchRef.current.focus();
    }
  }, [isOpen]);

  // Reset state when closed
  useEffect(() => {
    if (!isOpen) {
      setSearchQuery("");
      setActiveCategory("smileys");
    }
  }, [isOpen]);

  // Filter emojis by search
  const filteredEmojis = useMemo(() => {
    if (!searchQuery) return null;

    const allEmojis: string[] = [];
    EMOJI_CATEGORIES.forEach((cat) => {
      allEmojis.push(...cat.emojis);
    });

    // Simple emoji filtering - in a real app you'd search emoji names
    return allEmojis.slice(0, 48);
  }, [searchQuery]);

  const handleSelect = useCallback(
    (emoji: string) => {
      onChange(emoji);
      onClose();
    },
    [onChange, onClose]
  );

  const currentCategory = EMOJI_CATEGORIES.find((c) => c.id === activeCategory);

  if (!isOpen) return null;

  return (
    <motion.div
      ref={pickerRef}
      initial={{ opacity: 0, scale: 0.95, y: -4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: -4 }}
      transition={{ duration: 0.15 }}
      className={cn(
        "absolute z-dropdown",
        "bg-bg-elevated rounded-xl shadow-dropdown",
        "border border-border-subtle",
        "w-72 overflow-hidden",
        className
      )}
    >
      {/* Search */}
      <div className="p-2 border-b border-border-subtle">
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
            placeholder="Search emoji..."
            className={cn(
              "w-full pl-8 pr-3 py-1.5",
              "text-sm text-text-primary",
              "bg-bg-muted rounded-lg",
              "border border-transparent",
              "focus:outline-none focus:border-border-focus",
              "placeholder:text-text-subtle"
            )}
          />
        </div>
      </div>

      {/* Category tabs */}
      {!searchQuery && (
        <div className="flex gap-0.5 px-2 py-1.5 border-b border-border-subtle overflow-x-auto scrollbar-hide">
          {EMOJI_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  "p-1.5 rounded",
                  "transition-colors duration-fast",
                  activeCategory === cat.id
                    ? "bg-bg-subtle text-text-primary"
                    : "text-text-muted hover:text-text-secondary hover:bg-bg-hover"
                )}
                title={cat.name}
              >
                <Icon size={16} />
              </button>
            );
          })}
        </div>
      )}

      {/* Emoji grid */}
      <div className="p-2 max-h-52 overflow-y-auto">
        {searchQuery ? (
          filteredEmojis && filteredEmojis.length > 0 ? (
            <div className="grid grid-cols-8 gap-0.5">
              {filteredEmojis.map((emoji, index) => (
                <button
                  key={`${emoji}-${index}`}
                  onClick={() => handleSelect(emoji)}
                  className={cn(
                    "w-8 h-8 flex items-center justify-center",
                    "text-lg rounded",
                    "hover:bg-bg-hover",
                    "transition-colors duration-fast",
                    emoji === value && "bg-status-blue-bg"
                  )}
                >
                  {emoji}
                </button>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-text-muted">
              No emojis found
            </p>
          )
        ) : currentCategory ? (
          <>
            <p className="text-xs text-text-muted mb-1.5 px-1">
              {currentCategory.name}
            </p>
            <div className="grid grid-cols-8 gap-0.5">
              {currentCategory.emojis.map((emoji, index) => (
                <button
                  key={`${emoji}-${index}`}
                  onClick={() => handleSelect(emoji)}
                  className={cn(
                    "w-8 h-8 flex items-center justify-center",
                    "text-lg rounded",
                    "hover:bg-bg-hover",
                    "transition-colors duration-fast",
                    emoji === value && "bg-status-blue-bg"
                  )}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </>
        ) : null}
      </div>

      {/* Footer - current selection */}
      <div className="px-3 py-2 border-t border-border-subtle bg-bg-subtle/50 flex items-center justify-between">
        <span className="text-xs text-text-muted">Current:</span>
        <span className="text-2xl">{value}</span>
      </div>
    </motion.div>
  );
}

/**
 * EmojiButton Component
 * =====================
 * Button that triggers emoji picker.
 */
interface EmojiButtonProps {
  value: string;
  onChange: (emoji: string) => void;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function EmojiButton({
  value,
  onChange,
  size = "md",
  className,
}: EmojiButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const sizeClasses = {
    sm: "text-lg p-1",
    md: "text-2xl p-1.5",
    lg: "text-4xl p-2",
  };

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "rounded-lg",
          "hover:bg-bg-hover",
          "transition-colors duration-fast",
          "focus:outline-none focus:ring-2 focus:ring-border-focus",
          sizeClasses[size],
          className
        )}
      >
        {value}
      </button>

      <AnimatePresence>
        {isOpen && (
          <EmojiPicker
            value={value}
            onChange={onChange}
            isOpen={isOpen}
            onClose={() => setIsOpen(false)}
            className="top-full left-0 mt-2"
          />
        )}
      </AnimatePresence>
    </div>
  );
}
