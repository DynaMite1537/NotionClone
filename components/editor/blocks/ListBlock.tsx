"use client";

import { useRef, useCallback, useEffect } from "react";
import { cn } from "@/lib/utils";

type ListType = "bullet" | "numbered";

interface ListBlockProps {
  type: ListType;
  content: string;
  index?: number; // For numbered lists
  isEditing: boolean;
  onChange: (content: string) => void;
  onStartEdit: () => void;
  onEndEdit: () => void;
  className?: string;
}

/**
 * ListBlock Component
 * ===================
 * Bullet or numbered list item block.
 *
 * Bullet Styles:
 * - Bullet: 8px circle, filled with #37352F
 * - Indented 24px from left
 *
 * Numbered Styles:
 * - Number: Same color as text
 * - Indented to align with content
 */
export function ListBlock({
  type,
  content,
  index = 1,
  isEditing,
  onChange,
  onStartEdit,
  onEndEdit,
  className,
}: ListBlockProps) {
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

  const handleClick = useCallback(() => {
    if (!isEditing) {
      onStartEdit();
    }
  }, [isEditing, onStartEdit]);

  return (
    <div className={cn("flex items-start gap-2", className)}>
      {/* Bullet or Number */}
      {type === "bullet" ? (
        <span className="flex-shrink-0 w-6 flex justify-center mt-2.5">
          <span className="w-1.5 h-1.5 rounded-full bg-text-primary" />
        </span>
      ) : (
        <span className="flex-shrink-0 w-6 text-right text-text-primary text-base leading-relaxed">
          {index}.
        </span>
      )}

      {/* Content text */}
      <span
        ref={contentRef}
        contentEditable={isEditing}
        suppressContentEditableWarning
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        onClick={handleClick}
        spellCheck={false}
        className={cn(
          // Typography
          "text-base text-text-primary leading-relaxed flex-1",
          // Editing styles
          "outline-none",
          isEditing && "ring-0",
          // Placeholder
          "empty:before:content-['List_item'] empty:before:text-text-subtle"
        )}
      >
        {content}
      </span>
    </div>
  );
}

/**
 * BulletListBlock - Convenience wrapper
 */
export function BulletListBlock(
  props: Omit<ListBlockProps, "type" | "index">
) {
  return <ListBlock type="bullet" {...props} />;
}

/**
 * NumberedListBlock - Convenience wrapper
 */
export function NumberedListBlock(
  props: Omit<ListBlockProps, "type"> & { index: number }
) {
  return <ListBlock type="numbered" {...props} />;
}
