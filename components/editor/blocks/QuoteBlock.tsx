"use client";

import { useRef, useCallback, useEffect } from "react";
import { cn } from "@/lib/utils";

interface QuoteBlockProps {
  content: string;
  isEditing: boolean;
  onChange: (content: string) => void;
  onStartEdit: () => void;
  onEndEdit: () => void;
  className?: string;
}

/**
 * QuoteBlock Component
 * ====================
 * Blockquote with left border styling.
 *
 * Styles:
 * - Left border: 4px solid blue
 * - Padding: left indented
 * - Text: italic
 */
export function QuoteBlock({
  content,
  isEditing,
  onChange,
  onStartEdit,
  onEndEdit,
  className,
}: QuoteBlockProps) {
  const contentRef = useRef<HTMLQuoteElement>(null);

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
      if (e.key === "Escape") {
        e.preventDefault();
        contentRef.current?.blur();
      }
    },
    []
  );

  const handleClick = useCallback(() => {
    if (!isEditing) {
      onStartEdit();
    }
  }, [isEditing, onStartEdit]);

  return (
    <blockquote
      ref={contentRef}
      contentEditable={isEditing}
      suppressContentEditableWarning
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      onClick={handleClick}
      spellCheck={false}
      className={cn(
        // Visual styling
        "border-l-4 border-status-blue pl-4 py-1",
        // Typography
        "text-base text-text-secondary italic leading-relaxed",
        // Editing styles
        "outline-none",
        isEditing && "ring-0",
        // Placeholder
        "empty:before:content-['Quote'] empty:before:text-text-subtle empty:before:not-italic",
        className
      )}
    >
      {content}
    </blockquote>
  );
}
