"use client";

import { useState, useRef, useCallback } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface BlockWrapperProps {
  id: string;
  level: number;
  isSelected: boolean;
  onSelect: () => void;
  onDeselect: () => void;
  children: React.ReactNode;
  className?: string;
}

/**
 * BlockWrapper Component
 * ======================
 * Provides common hover/selection states and nesting indentation for all blocks.
 *
 * States:
 * - Default: No border
 * - Hover: Left border 2px #E9E9E8
 * - Active/Selected: Left border 2px #228BE6, background #F7F7F5
 */
export function BlockWrapper({
  id,
  level,
  isSelected,
  onSelect,
  onDeselect,
  children,
  className,
}: BlockWrapperProps) {
  const [isHovered, setIsHovered] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Show nesting warning at level 10+
  const showNestingWarning = level >= 10;
  const isOverNestingLimit = level >= 15;

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      // Don't select if clicking on interactive elements
      const target = e.target as HTMLElement;
      if (
        target.tagName === "BUTTON" ||
        target.tagName === "INPUT" ||
        target.closest("button") ||
        target.closest("input")
      ) {
        return;
      }
      onSelect();
    },
    [onSelect]
  );

  return (
    <motion.div
      ref={wrapperRef}
      data-block-id={id}
      data-nesting-level={level}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      className={cn(
        "relative group",
        "transition-all duration-fast",
        className
      )}
      style={{
        paddingLeft: level * 24,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleClick}
    >
      {/* Nesting level indicators */}
      {level > 0 && (
        <div className="absolute left-0 top-0 bottom-0 flex">
          {Array.from({ length: level }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "w-6 h-full",
                "border-l-2 border-transparent",
                isHovered && "border-border-subtle"
              )}
              style={{ marginLeft: i * 24 }}
            />
          ))}
        </div>
      )}

      {/* Block content with states */}
      <div
        className={cn(
          "relative py-1 px-2 -mx-2 rounded-sm",
          "border-l-2 border-transparent",
          "transition-all duration-fast",
          // Hover state
          isHovered && !isSelected && "border-l-border-subtle",
          // Selected state
          isSelected && "border-l-status-blue bg-bg-subtle",
          // Cursor
          "cursor-text"
        )}
      >
        {children}
      </div>

      {/* Nesting warning */}
      {showNestingWarning && (
        <div
          className={cn(
            "absolute -right-2 top-1/2 -translate-y-1/2",
            "px-1.5 py-0.5 rounded text-[10px] font-medium",
            isOverNestingLimit
              ? "bg-status-red-bg text-status-red-text"
              : "bg-status-yellow-bg text-status-yellow-text"
          )}
        >
          {isOverNestingLimit ? "Max depth" : `Level ${level}`}
        </div>
      )}
    </motion.div>
  );
}

/**
 * useBlockSelection Hook
 * ======================
 * Manages block selection state.
 */
export function useBlockSelection() {
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);

  const selectBlock = useCallback((id: string) => {
    setSelectedBlockId(id);
  }, []);

  const deselectBlock = useCallback(() => {
    setSelectedBlockId(null);
  }, []);

  const isBlockSelected = useCallback(
    (id: string) => selectedBlockId === id,
    [selectedBlockId]
  );

  return {
    selectedBlockId,
    selectBlock,
    deselectBlock,
    isBlockSelected,
  };
}
