"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Trash2, Copy, MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { TitleCell, StatusCell, TagsCell, DateCell, CheckboxCell } from "./cells";
import type { DatabaseEntry, StatusValue, Tag } from "@/lib/types";

interface TableRowProps {
  entry: DatabaseEntry;
  statusOptions: StatusValue[];
  tagOptions: Tag[];
  onUpdate: (id: string, updates: Partial<DatabaseEntry>) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onNavigate: (id: string) => void;
  className?: string;
}

/**
 * TableRow Component
 * ==================
 * Table row with inline editing cells and action buttons.
 *
 * Specs:
 * - Row height: 44px (h-11)
 * - Font: Normal, 14px, color #37352F
 * - Border bottom: 1px solid #F0F0EF
 * - Hover: #F7F7F5 background, cursor pointer
 * - Actions: Icons with 16px padding, hover shows gray
 */
export function TableRow({
  entry,
  statusOptions,
  tagOptions,
  onUpdate,
  onDelete,
  onDuplicate,
  onNavigate,
  className,
}: TableRowProps) {
  const [isHovered, setIsHovered] = useState(false);

  const handleTitleChange = (title: string) => {
    onUpdate(entry.id, { title });
  };

  const handleEmojiChange = (emoji: string) => {
    onUpdate(entry.id, { emoji });
  };

  const handleStatusChange = (status: StatusValue) => {
    onUpdate(entry.id, { status });
  };

  const handleTagsChange = (tags: Tag[]) => {
    onUpdate(entry.id, { tags });
  };

  const handleDateChange = (date: string | null) => {
    onUpdate(entry.id, { date });
  };

  const handleDoneChange = (done: boolean) => {
    onUpdate(entry.id, { done });
  };

  const handleNavigate = () => {
    onNavigate(entry.id);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.2, ease: [0, 0, 0.2, 1] }}
      className={cn(
        "flex items-center h-11",
        "border-b border-bg-muted",
        "transition-colors duration-fast",
        "hover:bg-bg-subtle cursor-pointer",
        className
      )}
      role="row"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Title Cell */}
      <div className="flex-1 min-w-[200px]" role="cell">
        <TitleCell
          title={entry.title}
          emoji={entry.emoji}
          onTitleChange={handleTitleChange}
          onEmojiChange={handleEmojiChange}
          onNavigate={handleNavigate}
        />
      </div>

      {/* Status Cell */}
      <div className="w-[120px]" role="cell">
        <StatusCell
          status={entry.status}
          options={statusOptions}
          onChange={handleStatusChange}
        />
      </div>

      {/* Tags Cell */}
      <div className="w-[180px]" role="cell">
        <TagsCell
          tags={entry.tags}
          options={tagOptions}
          onChange={handleTagsChange}
        />
      </div>

      {/* Date Cell */}
      <div className="w-[140px]" role="cell">
        <DateCell date={entry.date} onChange={handleDateChange} />
      </div>

      {/* Checkbox Cell */}
      <div className="w-[80px]" role="cell">
        <CheckboxCell checked={entry.done} onChange={handleDoneChange} />
      </div>

      {/* Actions Cell */}
      <div
        className="w-[80px] flex items-center justify-center gap-1 px-2"
        role="cell"
        onClick={(e) => e.stopPropagation()}
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ duration: 0.1 }}
          className="flex items-center gap-0.5"
        >
          {/* Duplicate button */}
          <button
            onClick={() => onDuplicate(entry.id)}
            className={cn(
              "p-2 rounded",
              "text-text-muted hover:text-text-secondary",
              "hover:bg-bg-hover",
              "transition-colors duration-fast",
              "focus:outline-none focus:ring-2 focus:ring-border-focus/20"
            )}
            title="Duplicate entry"
            aria-label={`Duplicate ${entry.title}`}
          >
            <Copy size={16} />
          </button>

          {/* Delete button */}
          <button
            onClick={() => onDelete(entry.id)}
            className={cn(
              "p-2 rounded",
              "text-text-muted hover:text-status-red",
              "hover:bg-status-red-bg",
              "transition-colors duration-fast",
              "focus:outline-none focus:ring-2 focus:ring-border-focus/20"
            )}
            title="Delete entry"
            aria-label={`Delete ${entry.title}`}
          >
            <Trash2 size={16} />
          </button>
        </motion.div>

        {/* More menu placeholder (visible when not hovered) */}
        {!isHovered && (
          <button
            className={cn(
              "p-2 rounded opacity-0",
              "text-text-muted"
            )}
            aria-hidden="true"
            tabIndex={-1}
          >
            <MoreHorizontal size={16} />
          </button>
        )}
      </div>
    </motion.div>
  );
}

/**
 * TableRowSkeleton Component
 * ==========================
 * Loading skeleton for table row.
 */
export function TableRowSkeleton() {
  return (
    <div className="flex items-center h-11 border-b border-border-subtle">
      {/* Title */}
      <div className="flex-1 min-w-[200px] px-3 flex items-center gap-2">
        <div className="w-5 h-5 bg-bg-muted rounded animate-pulse" />
        <div className="h-4 w-40 bg-bg-muted rounded animate-pulse" />
      </div>
      {/* Status */}
      <div className="w-[120px] px-3">
        <div className="h-5 w-20 bg-bg-muted rounded animate-pulse" />
      </div>
      {/* Tags */}
      <div className="w-[180px] px-3 flex gap-1">
        <div className="h-5 w-16 bg-bg-muted rounded animate-pulse" />
        <div className="h-5 w-14 bg-bg-muted rounded animate-pulse" />
      </div>
      {/* Date */}
      <div className="w-[140px] px-3">
        <div className="h-4 w-24 bg-bg-muted rounded animate-pulse" />
      </div>
      {/* Checkbox */}
      <div className="w-[80px] flex justify-center">
        <div className="w-5 h-5 bg-bg-muted rounded animate-pulse" />
      </div>
      {/* Actions */}
      <div className="w-[80px]" />
    </div>
  );
}
