"use client";

import { useRef, useCallback, useEffect } from "react";
import { cn } from "@/lib/utils";

type HeadingLevel = 1 | 2 | 3;

interface HeadingBlockProps {
  level: HeadingLevel;
  content: string;
  isEditing: boolean;
  onChange: (content: string) => void;
  onStartEdit: () => void;
  onEndEdit: () => void;
  className?: string;
}

/**
 * HeadingBlock Component
 * ======================
 * Heading block with three levels (H1, H2, H3).
 *
 * H1 Styles:
 * - Font: 32px, semibold (600)
 * - Margin: 24px 0 12px
 *
 * H2 Styles:
 * - Font: 24px, semibold (600)
 * - Margin: 20px 0 10px
 *
 * H3 Styles:
 * - Font: 20px, medium (500)
 * - Margin: 16px 0 8px
 */
export function HeadingBlock({
  level,
  content,
  isEditing,
  onChange,
  onStartEdit,
  onEndEdit,
  className,
}: HeadingBlockProps) {
  const contentRef = useRef<HTMLHeadingElement>(null);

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
      if (e.key === "Enter") {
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

  const headingStyles = {
    1: {
      className: "text-[32px] font-semibold mt-6 mb-3 tracking-tight",
      placeholder: "Heading 1",
    },
    2: {
      className: "text-2xl font-semibold mt-5 mb-2.5",
      placeholder: "Heading 2",
    },
    3: {
      className: "text-xl font-medium mt-4 mb-2",
      placeholder: "Heading 3",
    },
  };

  const style = headingStyles[level];
  const Tag = `h${level}` as "h1" | "h2" | "h3";

  return (
    <Tag
      ref={contentRef as React.RefObject<HTMLHeadingElement>}
      contentEditable={isEditing}
      suppressContentEditableWarning
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      onClick={handleClick}
      spellCheck={false}
      className={cn(
        // Base styles
        "font-display text-text-primary leading-tight",
        style.className,
        // Editing styles
        "outline-none",
        isEditing && "ring-0",
        // Placeholder
        "empty:before:content-[attr(data-placeholder)] empty:before:text-text-subtle empty:before:font-normal",
        // First heading shouldn't have top margin
        "first:mt-0",
        className
      )}
      data-placeholder={style.placeholder}
    >
      {content}
    </Tag>
  );
}

/**
 * Heading1Block - Convenience wrapper
 */
export function Heading1Block(
  props: Omit<HeadingBlockProps, "level">
) {
  return <HeadingBlock level={1} {...props} />;
}

/**
 * Heading2Block - Convenience wrapper
 */
export function Heading2Block(
  props: Omit<HeadingBlockProps, "level">
) {
  return <HeadingBlock level={2} {...props} />;
}

/**
 * Heading3Block - Convenience wrapper
 */
export function Heading3Block(
  props: Omit<HeadingBlockProps, "level">
) {
  return <HeadingBlock level={3} {...props} />;
}
