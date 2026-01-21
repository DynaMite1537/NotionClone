"use client";

import { useRef, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { Check, Circle } from "lucide-react";
import { cn } from "@/lib/utils";

interface TodoBlockProps {
  content: string;
  checked: boolean;
  isEditing: boolean;
  onChange: (content: string) => void;
  onToggleCheck: () => void;
  onStartEdit: () => void;
  onEndEdit: () => void;
  className?: string;
}

/**
 * TodoBlock Component
 * ===================
 * Checkbox block with strikethrough when checked.
 *
 * States:
 * - Unchecked: Circle icon, normal text
 * - Checked: Check icon, strikethrough text
 *
 * Styles:
 * - Checkbox: 16px Lucide icon
 * - Text on same line as checkbox
 */
export function TodoBlock({
  content,
  checked,
  isEditing,
  onChange,
  onToggleCheck,
  onStartEdit,
  onEndEdit,
  className,
}: TodoBlockProps) {
  const contentRef = useRef<HTMLSpanElement>(null);

  // Focus when editing starts
  useEffect(() => {
    if (isEditing && contentRef.current) {
      contentRef.current.focus();
      // Move cursor to end
      const range = document.createRange();
      const selection = window.getSelection();
      range.selectNodeContents(contentRef.current);
      range.collapse(false);
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  }, [isEditing]);

  const handleBlur = useCallback(() => {
    if (contentRef.current) {
      const newContent = contentRef.current.textContent || "";
      if (newContent !== content) {
        onChange(newContent);
      }
    }
    onEndEdit();
  }, [content, onChange, onEndEdit]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        contentRef.current?.blur();
      }
      if (e.key === "Escape") {
        e.preventDefault();
        contentRef.current?.blur();
      }
    },
    []
  );

  const handleTextClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!isEditing) {
        onStartEdit();
      }
    },
    [isEditing, onStartEdit]
  );

  const handleCheckboxClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onToggleCheck();
    },
    [onToggleCheck]
  );

  return (
    <div className={cn("flex items-start gap-2", className)}>
      {/* Checkbox */}
      <button
        onClick={handleCheckboxClick}
        className={cn(
          "flex-shrink-0 w-4 h-4 mt-1 rounded",
          "border-2 flex items-center justify-center",
          "transition-all duration-fast",
          checked
            ? "bg-status-blue border-status-blue"
            : "border-border-strong hover:border-status-blue"
        )}
        aria-checked={checked}
        role="checkbox"
        aria-label={checked ? "Mark as incomplete" : "Mark as complete"}
      >
        <motion.div
          initial={false}
          animate={{
            scale: checked ? 1 : 0,
            opacity: checked ? 1 : 0,
          }}
          transition={{ duration: 0.15 }}
        >
          <Check size={12} className="text-white" strokeWidth={3} />
        </motion.div>
      </button>

      {/* Content text */}
      <span
        ref={contentRef}
        contentEditable={isEditing}
        suppressContentEditableWarning
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        onClick={handleTextClick}
        spellCheck={false}
        className={cn(
          // Typography
          "text-base leading-relaxed flex-1",
          // State-based styles
          checked
            ? "text-text-muted line-through"
            : "text-text-primary",
          // Editing styles
          "outline-none",
          isEditing && "ring-0",
          // Placeholder
          "empty:before:content-['To-do'] empty:before:text-text-subtle empty:before:no-underline"
        )}
      >
        {content}
      </span>
    </div>
  );
}
