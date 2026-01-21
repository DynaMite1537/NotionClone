"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { withStatusColor } from "@/lib/design-tokens";
import type { Tag } from "@/lib/types";

interface TagsCellProps {
  tags: Tag[];
  options: Tag[];
  onChange: (tags: Tag[]) => void;
  className?: string;
}

/**
 * TagsCell Component
 * ==================
 * Displays tag pills with multi-select dropdown for editing.
 */
export function TagsCell({
  tags,
  options,
  onChange,
  className,
}: TagsCellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  // Close on escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const toggleTag = (tag: Tag) => {
    const isSelected = tags.some((t) => t.id === tag.id);
    if (isSelected) {
      onChange(tags.filter((t) => t.id !== tag.id));
    } else {
      onChange([...tags, tag]);
    }
  };

  const removeTag = (tagId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(tags.filter((t) => t.id !== tagId));
  };

  return (
    <div
      ref={containerRef}
      className={cn("relative flex items-center px-3 h-full", className)}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Tags display */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-1 flex-wrap min-h-[24px] -my-0.5",
          "focus:outline-none focus:ring-2 focus:ring-border-focus/20 rounded"
        )}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        {tags.length > 0 ? (
          <>
            {tags.slice(0, 2).map((tag) => (
              <span
                key={tag.id}
                className={cn(
                  "inline-flex items-center gap-1 px-1.5 py-0 rounded",
                  "text-xs font-medium"
                )}
                style={withStatusColor(tag.color)}
              >
                <span style={{ color: "var(--status-text)" }}>{tag.label}</span>
                <button
                  onClick={(e) => removeTag(tag.id, e)}
                  className="hover:opacity-70 transition-opacity"
                  aria-label={`Remove ${tag.label}`}
                >
                  <X size={10} style={{ color: "var(--status-text)" }} />
                </button>
              </span>
            ))}
            {tags.length > 2 && (
              <span className="text-xs text-text-muted">
                +{tags.length - 2}
              </span>
            )}
          </>
        ) : (
          <span className="flex items-center gap-1 text-xs text-text-subtle hover:text-text-muted transition-colors">
            <Plus size={12} />
            <span>Add tag</span>
          </span>
        )}
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            transition={{ duration: 0.15, ease: [0, 0, 0.2, 1] }}
            className={cn(
              "absolute top-full left-3 mt-1 z-dropdown",
              "min-w-[180px] max-h-[240px] overflow-y-auto py-1",
              "bg-bg-primary rounded-lg border border-border shadow-dropdown"
            )}
            role="listbox"
            aria-multiselectable="true"
          >
            {options.map((option) => {
              const isSelected = tags.some((t) => t.id === option.id);

              return (
                <button
                  key={option.id}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => toggleTag(option)}
                  className={cn(
                    "w-full flex items-center gap-2 px-3 py-1.5",
                    "text-sm text-left",
                    "transition-colors duration-fast",
                    "hover:bg-bg-hover",
                    isSelected && "bg-bg-subtle"
                  )}
                >
                  {/* Checkbox */}
                  <span
                    className={cn(
                      "w-4 h-4 rounded border flex items-center justify-center flex-shrink-0",
                      "transition-colors duration-fast",
                      isSelected
                        ? "bg-status-blue border-status-blue"
                        : "border-border-strong"
                    )}
                  >
                    {isSelected && <Check size={12} className="text-white" />}
                  </span>

                  {/* Tag pill preview */}
                  <span
                    className="px-1.5 py-0 rounded text-xs font-medium"
                    style={withStatusColor(option.color)}
                  >
                    <span style={{ color: "var(--status-text)" }}>
                      {option.label}
                    </span>
                  </span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
