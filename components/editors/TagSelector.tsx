"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { STATUS_COLORS } from "./StatusDropdown";
import type { Tag, StatusColor } from "@/lib/types";

interface TagSelectorProps {
  value: Tag[];
  options: Tag[];
  onChange: (value: Tag[]) => void;
  onAddOption?: (option: Tag) => void;
  maxTags?: number;
  className?: string;
}

/**
 * TagSelector Component
 * =====================
 * Multi-select tag editor with pill-shaped chips.
 */
export function TagSelector({
  value,
  options,
  onChange,
  onAddOption,
  maxTags = 10,
  className,
}: TagSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddingNew, setIsAddingNew] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Filter options based on search
  const filteredOptions = useMemo(() => {
    if (!searchQuery) return options;
    return options.filter((tag) =>
      tag.label.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [options, searchQuery]);

  // Check if search query matches an existing tag
  const queryMatchesExisting = useMemo(() => {
    return options.some(
      (tag) => tag.label.toLowerCase() === searchQuery.toLowerCase()
    );
  }, [options, searchQuery]);

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        handleClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setSearchQuery("");
    setIsAddingNew(false);
  }, []);

  const handleToggleTag = useCallback(
    (tag: Tag) => {
      const isSelected = value.some((t) => t.id === tag.id);
      if (isSelected) {
        onChange(value.filter((t) => t.id !== tag.id));
      } else if (value.length < maxTags) {
        onChange([...value, tag]);
      }
    },
    [value, onChange, maxTags]
  );

  const handleRemoveTag = useCallback(
    (tagId: string, e: React.MouseEvent) => {
      e.stopPropagation();
      onChange(value.filter((t) => t.id !== tagId));
    },
    [value, onChange]
  );

  const handleAddNew = useCallback(() => {
    if (!searchQuery.trim() || queryMatchesExisting) return;

    // Auto-assign color deterministically based on label hash
    const colorIndex = Math.abs(
      searchQuery.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)
    ) % STATUS_COLORS.length;
    const color = STATUS_COLORS[colorIndex].color as StatusColor;

    const newTag: Tag = {
      id: crypto.randomUUID(),
      label: searchQuery.trim(),
      color,
    };

    onAddOption?.(newTag);
    onChange([...value, newTag]);
    setSearchQuery("");
  }, [searchQuery, queryMatchesExisting, onAddOption, onChange, value]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && searchQuery.trim() && !queryMatchesExisting) {
        e.preventDefault();
        handleAddNew();
      }
    },
    [searchQuery, queryMatchesExisting, handleAddNew]
  );

  return (
    <div ref={dropdownRef} className={cn("relative", className)}>
      {/* Trigger button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-2 px-2 py-1 rounded min-w-0",
          "text-sm",
          "hover:bg-bg-hover",
          "transition-colors duration-fast",
          "focus:outline-none focus:ring-2 focus:ring-border-focus"
        )}
      >
        {value.length > 0 ? (
          <div className="flex flex-wrap gap-1 max-w-[160px]">
            {value.slice(0, 3).map((tag) => (
              <TagChip key={tag.id} tag={tag} size="sm" />
            ))}
            {value.length > 3 && (
              <span className="text-xs text-text-muted">+{value.length - 3}</span>
            )}
          </div>
        ) : (
          <span className="text-text-muted">Select tags...</span>
        )}
        <ChevronDown
          size={14}
          className={cn(
            "text-text-muted flex-shrink-0 transition-transform duration-fast",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className={cn(
              "absolute z-dropdown top-full left-0 mt-1",
              "w-52",
              "bg-bg-elevated rounded-lg shadow-dropdown",
              "border border-border-subtle",
              "overflow-hidden"
            )}
          >
            {/* Search input */}
            <div className="p-2 border-b border-border-subtle">
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search or create tag..."
                className={cn(
                  "w-full px-2 py-1.5",
                  "text-sm text-text-primary",
                  "bg-bg-muted rounded",
                  "border border-transparent",
                  "focus:outline-none focus:border-border-focus",
                  "placeholder:text-text-subtle"
                )}
              />
            </div>

            {/* Selected tags */}
            {value.length > 0 && (
              <div className="p-2 border-b border-border-subtle">
                <p className="text-xs text-text-muted mb-1.5">Selected</p>
                <div className="flex flex-wrap gap-1">
                  {value.map((tag) => (
                    <TagChip
                      key={tag.id}
                      tag={tag}
                      onRemove={(e) => handleRemoveTag(tag.id, e)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Options list */}
            <div className="max-h-48 overflow-y-auto p-1">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((tag) => {
                  const isSelected = value.some((t) => t.id === tag.id);
                  return (
                    <button
                      key={tag.id}
                      onClick={() => handleToggleTag(tag)}
                      className={cn(
                        "w-full flex items-center gap-2 px-2 py-1.5 rounded",
                        "text-sm text-left",
                        "hover:bg-bg-hover",
                        "transition-colors duration-fast",
                        isSelected && "bg-bg-subtle"
                      )}
                    >
                      <TagChip tag={tag} size="sm" />
                      <span className="flex-1" />
                      {isSelected && (
                        <Check size={14} className="text-status-blue flex-shrink-0" />
                      )}
                    </button>
                  );
                })
              ) : searchQuery && !queryMatchesExisting ? (
                <button
                  onClick={handleAddNew}
                  className={cn(
                    "w-full flex items-center gap-2 px-2 py-2 rounded",
                    "text-sm text-left",
                    "hover:bg-bg-hover",
                    "transition-colors duration-fast"
                  )}
                >
                  <Plus size={14} className="text-text-muted" />
                  <span className="text-text-secondary">
                    Create &quot;{searchQuery}&quot;
                  </span>
                </button>
              ) : (
                <p className="px-2 py-4 text-center text-sm text-text-muted">
                  No tags found
                </p>
              )}
            </div>

            {/* Add new tag hint */}
            {onAddOption && searchQuery && !queryMatchesExisting && filteredOptions.length > 0 && (
              <div className="p-2 border-t border-border-subtle">
                <button
                  onClick={handleAddNew}
                  className={cn(
                    "w-full flex items-center gap-2 px-2 py-1.5 rounded",
                    "text-sm text-text-muted",
                    "hover:bg-bg-hover hover:text-text-secondary",
                    "transition-colors duration-fast"
                  )}
                >
                  <Plus size={14} />
                  <span>Create &quot;{searchQuery}&quot;</span>
                </button>
              </div>
            )}

            {/* Max tags warning */}
            {value.length >= maxTags && (
              <div className="px-2 py-1.5 bg-status-yellow-bg text-center">
                <p className="text-xs text-status-yellow-text">
                  Maximum {maxTags} tags allowed
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * TagChip Component
 * =================
 * Individual tag pill display.
 */
interface TagChipProps {
  tag: Tag;
  size?: "sm" | "md";
  onRemove?: (e: React.MouseEvent) => void;
  className?: string;
}

export function TagChip({ tag, size = "md", onRemove, className }: TagChipProps) {
  const colorHex = STATUS_COLORS.find((c) => c.color === tag.color)?.hex || "#868E96";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full",
        "font-medium",
        size === "sm" ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-xs",
        "transition-colors duration-fast",
        onRemove && "pr-1",
        className
      )}
      style={{
        backgroundColor: `${colorHex}20`,
        color: colorHex,
      }}
    >
      {tag.label}
      {onRemove && (
        <button
          onClick={onRemove}
          className={cn(
            "p-0.5 rounded-full",
            "hover:bg-black/10",
            "transition-colors duration-fast"
          )}
        >
          <X size={10} />
        </button>
      )}
    </span>
  );
}
