"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BlockContent } from "@/lib/types";

interface ToggleBlockProps {
  content: string;
  isExpanded: boolean;
  isEditing: boolean;
  children?: BlockContent[];
  onChange: (content: string) => void;
  onToggleExpand: () => void;
  onStartEdit: () => void;
  onEndEdit: () => void;
  renderChildren?: () => React.ReactNode;
  className?: string;
}

/**
 * ToggleBlock Component
 * =====================
 * Collapsible block with chevron icon and nested children.
 *
 * States:
 * - Expanded: Chevron points down, children visible
 * - Collapsed: Chevron points right, children hidden
 *
 * Styles:
 * - Chevron: 16px Lucide icon
 * - Text: Normal weight, bold content text
 * - Children: Indented 24px with nested support
 */
export function ToggleBlock({
  content,
  isExpanded,
  isEditing,
  children,
  onChange,
  onToggleExpand,
  onStartEdit,
  onEndEdit,
  renderChildren,
  className,
}: ToggleBlockProps) {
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

  const handleChevronClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onToggleExpand();
    },
    [onToggleExpand]
  );

  const hasChildren = children && children.length > 0;

  return (
    <div className={cn("", className)}>
      {/* Toggle header */}
      <div className="flex items-start gap-1">
        {/* Chevron button */}
        <button
          onClick={handleChevronClick}
          className={cn(
            "flex-shrink-0 p-0.5 rounded",
            "text-text-muted hover:text-text-secondary",
            "hover:bg-bg-hover",
            "transition-all duration-fast",
            "mt-0.5"
          )}
          aria-expanded={isExpanded}
          aria-label={isExpanded ? "Collapse" : "Expand"}
        >
          <motion.div
            animate={{ rotate: isExpanded ? 90 : 0 }}
            transition={{ duration: 0.15 }}
          >
            <ChevronRight size={16} />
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
            "text-base font-medium leading-relaxed",
            "text-text-primary",
            // Editing styles
            "outline-none flex-1",
            isEditing && "ring-0",
            // Placeholder
            "empty:before:content-['Toggle'] empty:before:text-text-subtle empty:before:font-normal"
          )}
        >
          {content}
        </span>
      </div>

      {/* Children (when expanded) */}
      <AnimatePresence initial={false}>
        {isExpanded && hasChildren && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="ml-6 mt-1 border-l-2 border-border-subtle pl-2">
              {renderChildren?.()}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty children placeholder (when expanded but no children) */}
      <AnimatePresence initial={false}>
        {isExpanded && !hasChildren && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="ml-6 mt-1 border-l-2 border-border-subtle pl-2 py-2">
              <p className="text-sm text-text-subtle italic">
                Empty toggle. Add content inside...
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
