"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface TitleCellProps {
  title: string;
  emoji: string;
  onTitleChange: (title: string) => void;
  onEmojiChange: (emoji: string) => void;
  onNavigate: () => void;
  className?: string;
}

const MAX_TITLE_LENGTH = 500;

/**
 * TitleCell Component
 * ===================
 * Displays entry title with emoji icon (20px).
 * Single-click to navigate to editor.
 * Double-click to edit title inline.
 *
 * Specs:
 * - Bold text, underlined on hover, pointer cursor
 * - Max 500 characters
 */
export function TitleCell({
  title,
  emoji,
  onTitleChange,
  onNavigate,
  className,
}: TitleCellProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(title);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when editing starts
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  // Sync edit value with title
  useEffect(() => {
    if (!isEditing) {
      setEditValue(title);
    }
  }, [title, isEditing]);

  const handleSave = () => {
    const trimmed = editValue.trim();
    if (trimmed && trimmed !== title) {
      onTitleChange(trimmed);
    } else {
      setEditValue(title);
    }
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditValue(title);
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSave();
    } else if (e.key === "Escape") {
      handleCancel();
    }
  };

  const handleTitleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsEditing(true);
  };

  const handleNavigateClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isEditing) {
      onNavigate();
    }
  };

  return (
    <div
      className={cn(
        "flex items-center gap-2 px-3 h-full min-w-0",
        className
      )}
    >
      {/* Emoji - 20px */}
      <span
        className="text-xl leading-none flex-shrink-0 cursor-default"
        onClick={(e) => e.stopPropagation()}
      >
        {emoji}
      </span>

      {/* Title */}
      <AnimatePresence mode="wait" initial={false}>
        {isEditing ? (
          <motion.div
            key="input"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.1 }}
            className="flex-1 min-w-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={editValue}
              onChange={(e) =>
                setEditValue(e.target.value.slice(0, MAX_TITLE_LENGTH))
              }
              onBlur={handleSave}
              onKeyDown={handleKeyDown}
              onClick={(e) => e.stopPropagation()}
              className={cn(
                "w-full px-1.5 py-0.5 -mx-1.5",
                "text-sm font-medium text-text-secondary",
                "bg-bg-primary border border-border-focus rounded",
                "focus:outline-none focus:ring-2 focus:ring-border-focus/20"
              )}
              maxLength={MAX_TITLE_LENGTH}
            />
          </motion.div>
        ) : (
          <motion.button
            key="display"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.1 }}
            onClick={handleNavigateClick}
            onDoubleClick={handleTitleClick}
            className={cn(
              "flex-1 min-w-0 text-left",
              "text-sm font-bold text-text-primary truncate",
              "hover:text-status-blue hover:underline",
              "focus:outline-none focus:text-status-blue focus:underline",
              "transition-colors duration-fast cursor-pointer"
            )}
            title={`${title} (Double-click to edit, single-click to open)`}
          >
            {title || "Untitled"}
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
