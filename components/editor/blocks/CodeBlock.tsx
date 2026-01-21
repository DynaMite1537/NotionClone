"use client";

import { useRef, useCallback, useEffect } from "react";
import { cn } from "@/lib/utils";

interface CodeBlockProps {
  content: string;
  language?: string;
  isEditing: boolean;
  onChange: (content: string) => void;
  onStartEdit: () => void;
  onEndEdit: () => void;
  className?: string;
}

/**
 * CodeBlock Component
 * ===================
 * Code snippet block with monospace font.
 *
 * Styles:
 * - Background: muted
 * - Font: monospace
 * - Padding: generous
 * - Border radius: rounded
 */
export function CodeBlock({
  content,
  language,
  isEditing,
  onChange,
  onStartEdit,
  onEndEdit,
  className,
}: CodeBlockProps) {
  const contentRef = useRef<HTMLElement>(null);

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
      // Allow Tab for indentation in code
      if (e.key === "Tab") {
        e.preventDefault();
        document.execCommand("insertText", false, "  ");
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
    <div className={cn("relative", className)}>
      {/* Language label */}
      {language && (
        <div className="absolute top-2 right-2 px-2 py-0.5 rounded text-xs font-medium text-text-muted bg-bg-primary">
          {language}
        </div>
      )}

      <pre
        className={cn(
          "p-4 bg-bg-muted rounded-lg",
          "overflow-x-auto"
        )}
      >
        <code
          ref={contentRef}
          contentEditable={isEditing}
          suppressContentEditableWarning
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          onClick={handleClick}
          spellCheck={false}
          className={cn(
            // Typography
            "font-mono text-sm text-text-secondary leading-relaxed",
            "whitespace-pre-wrap break-words",
            // Editing styles
            "outline-none block",
            isEditing && "ring-0",
            // Placeholder
            "empty:before:content-['Code'] empty:before:text-text-subtle"
          )}
        >
          {content}
        </code>
      </pre>
    </div>
  );
}
