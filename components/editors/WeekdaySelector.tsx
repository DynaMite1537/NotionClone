"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Weekday } from "@/lib/types";
import { WEEKDAYS } from "@/lib/types";

interface WeekdaySelectorProps {
  value: Weekday[];
  onChange: (value: Weekday[]) => void;
  className?: string;
}

/**
 * WeekdaySelector Component
 * =========================
 * Multi-select editor for weekday/center days.
 */
export function WeekdaySelector({
  value,
  onChange,
  className,
}: WeekdaySelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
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
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  const handleToggleDay = useCallback(
    (day: Weekday) => {
      const isSelected = value.includes(day);
      if (isSelected) {
        onChange(value.filter((d) => d !== day));
      } else {
        // Keep days sorted by weekday order
        const newValue = [...value, day].sort(
          (a, b) => WEEKDAYS.indexOf(a) - WEEKDAYS.indexOf(b)
        );
        onChange(newValue);
      }
    },
    [value, onChange]
  );

  const displayValue = value.length > 0 ? value.join(", ") : "Select days...";

  return (
    <div ref={dropdownRef} className={cn("relative", className)}>
      {/* Trigger button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-2 px-2 py-1 rounded",
          "text-sm",
          "hover:bg-bg-hover",
          "transition-colors duration-fast",
          "focus:outline-none focus:ring-2 focus:ring-border-focus"
        )}
      >
        <Calendar size={14} className="text-text-muted flex-shrink-0" />
        <span className={value.length > 0 ? "text-text-primary" : "text-text-muted"}>
          {displayValue}
        </span>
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
              "p-2"
            )}
          >
            <p className="text-xs text-text-muted mb-2 px-1">
              Select days (click to toggle)
            </p>

            {/* Weekday chips */}
            <div className="flex flex-wrap gap-1.5">
              {WEEKDAYS.map((day) => {
                const isSelected = value.includes(day);
                return (
                  <button
                    key={day}
                    onClick={() => handleToggleDay(day)}
                    className={cn(
                      "px-3 py-1.5 rounded-md",
                      "text-sm font-medium",
                      "transition-all duration-fast",
                      "focus:outline-none focus:ring-2 focus:ring-border-focus",
                      isSelected
                        ? "bg-status-blue text-white"
                        : "bg-bg-muted text-text-secondary hover:bg-bg-hover"
                    )}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            {/* Quick actions */}
            <div className="flex gap-2 mt-3 pt-2 border-t border-border-subtle">
              <button
                onClick={() => onChange([...WEEKDAYS])}
                className={cn(
                  "flex-1 px-2 py-1 rounded",
                  "text-xs text-text-muted",
                  "hover:bg-bg-hover hover:text-text-secondary",
                  "transition-colors duration-fast"
                )}
              >
                Select all
              </button>
              <button
                onClick={() => onChange([])}
                className={cn(
                  "flex-1 px-2 py-1 rounded",
                  "text-xs text-text-muted",
                  "hover:bg-bg-hover hover:text-text-secondary",
                  "transition-colors duration-fast"
                )}
              >
                Clear all
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * WeekdayBadges Component
 * =======================
 * Read-only display of selected weekdays.
 */
interface WeekdayBadgesProps {
  value: Weekday[];
  className?: string;
}

export function WeekdayBadges({ value, className }: WeekdayBadgesProps) {
  if (value.length === 0) {
    return <span className="text-sm text-text-subtle">None</span>;
  }

  return (
    <div className={cn("flex flex-wrap gap-1", className)}>
      {value.map((day) => (
        <span
          key={day}
          className={cn(
            "px-1.5 py-0.5 rounded",
            "text-xs font-medium",
            "bg-bg-muted text-text-secondary"
          )}
        >
          {day}
        </span>
      ))}
    </div>
  );
}
