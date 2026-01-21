"use client";

import { useRef, useCallback, useEffect } from "react";
import { cn } from "@/lib/utils";
import {
  detectWikiLinkTrigger,
  parseWikiLinks,
  type WikiLinkResult,
} from "../WikiLinkPopup";

interface WikiLinkTriggerInfo {
  position: { top: number; left: number };
  searchText: string;
  startIndex: number;
}

interface TextBlockProps {
  content: string;
  isEditing: boolean;
  onChange: (content: string) => void;
  onStartEdit: () => void;
  onEndEdit: () => void;
  onWikiLinkTrigger?: (info: WikiLinkTriggerInfo) => void;
  onNavigateToEntry?: (entryId: string) => void;
  placeholder?: string;
  className?: string;
}

/**
 * TextBlock Component
 * ===================
 * Basic text/paragraph block with WYSIWYG editing.
 *
 * Styles:
 * - Font: 16px, normal weight (400)
 * - Line height: 1.5
 * - Color: #37352F (text-primary)
 */
export function TextBlock({
  content,
  isEditing,
  onChange,
  onStartEdit,
  onEndEdit,
  onWikiLinkTrigger,
  onNavigateToEntry,
  placeholder = "Type '/' for commands...",
  className,
}: TextBlockProps) {
  const contentRef = useRef<HTMLParagraphElement>(null);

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

  // Handle input for wiki link detection
  const handleInput = useCallback(() => {
    if (!contentRef.current || !onWikiLinkTrigger) return;

    const text = contentRef.current.textContent || "";
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    const cursorPosition = range.startOffset;

    // Check for wiki link trigger
    const trigger = detectWikiLinkTrigger(text, cursorPosition);
    if (trigger.triggered) {
      // Get cursor position for popup placement
      const rect = range.getBoundingClientRect();
      onWikiLinkTrigger({
        position: {
          top: rect.bottom + 4,
          left: rect.left,
        },
        searchText: trigger.searchText,
        startIndex: trigger.startIndex,
      });
    }
  }, [onWikiLinkTrigger]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        contentRef.current?.blur();
      }
    },
    []
  );

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      // Check if clicked on a wiki link
      const target = e.target as HTMLElement;
      if (target.dataset.wikilink) {
        e.preventDefault();
        const entryId = target.dataset.entryId;
        if (entryId && onNavigateToEntry) {
          onNavigateToEntry(entryId);
        }
        return;
      }

      if (!isEditing) {
        onStartEdit();
      }
    },
    [isEditing, onStartEdit, onNavigateToEntry]
  );

  // Render content with wiki links
  const renderContent = useCallback(() => {
    if (!content) return null;

    const wikiLinks = parseWikiLinks(content);
    if (wikiLinks.length === 0) {
      return content;
    }

    // Build segments with wiki links rendered as styled spans
    const segments: React.ReactNode[] = [];
    let lastIndex = 0;

    wikiLinks.forEach((link, i) => {
      // Add text before this link
      if (link.startIndex > lastIndex) {
        segments.push(
          <span key={`text-${i}`}>
            {content.slice(lastIndex, link.startIndex)}
          </span>
        );
      }

      // Add the wiki link
      segments.push(
        <span
          key={`link-${i}`}
          data-wikilink="true"
          data-entry-id={link.entryId}
          className="text-status-blue hover:underline cursor-pointer"
        >
          {link.title}
        </span>
      );

      lastIndex = link.endIndex;
    });

    // Add remaining text
    if (lastIndex < content.length) {
      segments.push(
        <span key="text-end">{content.slice(lastIndex)}</span>
      );
    }

    return segments;
  }, [content]);

  return (
    <p
      ref={contentRef}
      contentEditable={isEditing}
      suppressContentEditableWarning
      onBlur={handleBlur}
      onInput={handleInput}
      onKeyDown={handleKeyDown}
      onClick={handleClick}
      spellCheck={false}
      className={cn(
        // Typography
        "text-base font-normal leading-relaxed",
        "text-text-primary",
        // Editing styles
        "outline-none",
        isEditing && "ring-0",
        // Placeholder
        "empty:before:content-[attr(data-placeholder)] empty:before:text-text-subtle",
        className
      )}
      data-placeholder={placeholder}
    >
      {isEditing ? content : renderContent()}
    </p>
  );
}
