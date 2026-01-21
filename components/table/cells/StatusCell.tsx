"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { withStatusColor } from "@/lib/design-tokens";
import type { StatusValue } from "@/lib/types";

interface StatusCellProps {
  status: StatusValue;
  options: StatusValue[];
  onChange: (status: StatusValue) => void;
  className?: string;
}

/**
 * StatusCell Component
 * ====================
 * Displays status badge with dropdown for editing.
 *
 * Specs:
 * - Shows colored dot (12px circle) + label
 * - Click to edit → dropdown with status options and color swatches
 * - Colors from palette: Blue, Orange, Green, Red, Purple, Gray, Yellow, Pink
 */
export function StatusCell({
  status,
  options,
  onChange,
  className,
}: StatusCellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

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

  const handleSelect = (option: StatusValue) => {
    onChange(option);
    setIsOpen(false);
  };

  return (
    <div
      ref={containerRef}
      className={cn("relative flex items-center px-3 h-full", className)}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Status badge button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "inline-flex items-center gap-1.5 px-2 py-0.5 rounded",
          "text-xs font-medium",
          "transition-all duration-fast",
          "hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-border-focus/20"
        )}
        style={withStatusColor(status.color)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span
          className="w-3 h-3 rounded-full flex-shrink-0"
          style={{ backgroundColor: "var(--status-color)" }}
        />
        <span style={{ color: "var(--status-text)" }}>{status.label}</span>
        <ChevronDown
          size={12}
          className={cn(
            "transition-transform duration-fast",
            isOpen && "rotate-180"
          )}
          style={{ color: "var(--status-text)" }}
        />
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            ref={dropdownRef}
            initial={{ opacity: 0, y: -4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            transition={{ duration: 0.15, ease: [0, 0, 0.2, 1] }}
            className={cn(
              "absolute top-full left-3 mt-1 z-dropdown",
              "min-w-[160px] py-1",
              "bg-bg-primary rounded-lg border border-border shadow-dropdown"
            )}
            role="listbox"
          >
            {options.map((option) => {
              const isSelected = option.id === status.id;

              return (
                <button
                  key={option.id}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(option)}
                  className={cn(
                    "w-full flex items-center gap-2 px-3 py-1.5",
                    "text-sm text-left",
                    "transition-colors duration-fast",
                    "hover:bg-bg-hover",
                    isSelected && "bg-bg-subtle"
                  )}
                >
                  {/* Color dot */}
                  <span
                    className="w-3 h-3 rounded-full flex-shrink-0"
                    style={withStatusColor(option.color)}
                  >
                    <span
                      className="block w-full h-full rounded-full"
                      style={{ backgroundColor: "var(--status-color)" }}
                    />
                  </span>

                  {/* Label */}
                  <span className="flex-1 text-text-secondary">
                    {option.label}
                  </span>

                  {/* Check mark */}
                  {isSelected && (
                    <Check size={14} className="text-status-blue flex-shrink-0" />
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
