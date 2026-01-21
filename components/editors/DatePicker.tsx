"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  X,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

type DateFormat = "long" | "iso" | "short";

interface DatePickerProps {
  value: string | null; // ISO date string or null
  onChange: (value: string | null) => void;
  includeTime?: boolean;
  format?: DateFormat;
  onFormatChange?: (format: DateFormat) => void;
  placeholder?: string;
  className?: string;
}

const DATE_FORMATS: { value: DateFormat; label: string; example: string }[] = [
  { value: "long", label: "Long", example: "Jan 15, 2026" },
  { value: "iso", label: "ISO", example: "2026-01-15" },
  { value: "short", label: "Short", example: "15 Jan 2026" },
];

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DAY_NAMES = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

/**
 * DatePicker Component
 * ====================
 * Calendar-based date picker with optional time and format selection.
 */
export function DatePicker({
  value,
  onChange,
  includeTime = false,
  format = "long",
  onFormatChange,
  placeholder = "Select date...",
  className,
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => {
    if (value) return new Date(value);
    return new Date();
  });
  const [timeValue, setTimeValue] = useState(() => {
    if (value) {
      const date = new Date(value);
      return `${date.getHours().toString().padStart(2, "0")}:${date.getMinutes().toString().padStart(2, "0")}`;
    }
    return "12:00";
  });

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

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const days: (Date | null)[] = [];

    // Add empty slots for days before the first of the month
    for (let i = 0; i < firstDay.getDay(); i++) {
      days.push(null);
    }

    // Add days of the month
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(new Date(year, month, i));
    }

    return days;
  }, [viewDate]);

  const handleSelectDate = useCallback(
    (date: Date) => {
      let newDate = new Date(date);

      if (includeTime && timeValue) {
        const [hours, minutes] = timeValue.split(":").map(Number);
        newDate.setHours(hours, minutes, 0, 0);
      } else {
        newDate.setHours(12, 0, 0, 0);
      }

      onChange(newDate.toISOString());
      if (!includeTime) {
        setIsOpen(false);
      }
    },
    [onChange, includeTime, timeValue]
  );

  const handleTimeChange = useCallback(
    (newTime: string) => {
      setTimeValue(newTime);

      if (value) {
        const date = new Date(value);
        const [hours, minutes] = newTime.split(":").map(Number);
        date.setHours(hours, minutes, 0, 0);
        onChange(date.toISOString());
      }
    },
    [value, onChange]
  );

  const handleClear = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onChange(null);
      setIsOpen(false);
    },
    [onChange]
  );

  const handlePrevMonth = useCallback(() => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  }, [viewDate]);

  const handleNextMonth = useCallback(() => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  }, [viewDate]);

  const handleToday = useCallback(() => {
    const today = new Date();
    setViewDate(today);
    handleSelectDate(today);
  }, [handleSelectDate]);

  const displayValue = useMemo(() => {
    if (!value) return null;
    return formatDate(new Date(value), format, includeTime);
  }, [value, format, includeTime]);

  const selectedDate = value ? new Date(value) : null;

  return (
    <div ref={dropdownRef} className={cn("relative", className)}>
      {/* Trigger button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-2 px-2 py-1 rounded min-w-[120px]",
          "text-sm",
          "hover:bg-bg-hover",
          "transition-colors duration-fast",
          "focus:outline-none focus:ring-2 focus:ring-border-focus"
        )}
      >
        <Calendar size={14} className="text-text-muted flex-shrink-0" />
        <span className={displayValue ? "text-text-primary" : "text-text-muted"}>
          {displayValue || placeholder}
        </span>
        {displayValue && (
          <button
            onClick={handleClear}
            className={cn(
              "ml-auto p-0.5 rounded",
              "text-text-muted hover:text-text-secondary",
              "hover:bg-bg-hover",
              "transition-colors duration-fast"
            )}
          >
            <X size={12} />
          </button>
        )}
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
              "bg-bg-elevated rounded-lg shadow-dropdown",
              "border border-border-subtle",
              "p-3 w-64"
            )}
          >
            {/* Month navigation */}
            <div className="flex items-center justify-between mb-3">
              <button
                onClick={handlePrevMonth}
                className={cn(
                  "p-1 rounded",
                  "text-text-muted hover:text-text-secondary",
                  "hover:bg-bg-hover",
                  "transition-colors duration-fast"
                )}
              >
                <ChevronLeft size={16} />
              </button>

              <span className="text-sm font-medium text-text-primary">
                {MONTH_NAMES[viewDate.getMonth()]} {viewDate.getFullYear()}
              </span>

              <button
                onClick={handleNextMonth}
                className={cn(
                  "p-1 rounded",
                  "text-text-muted hover:text-text-secondary",
                  "hover:bg-bg-hover",
                  "transition-colors duration-fast"
                )}
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Day names */}
            <div className="grid grid-cols-7 gap-1 mb-1">
              {DAY_NAMES.map((day) => (
                <div
                  key={day}
                  className="text-center text-xs font-medium text-text-muted py-1"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((date, index) => {
                if (!date) {
                  return <div key={`empty-${index}`} />;
                }

                const isSelected =
                  selectedDate &&
                  date.toDateString() === selectedDate.toDateString();
                const isToday = date.toDateString() === new Date().toDateString();

                return (
                  <button
                    key={date.toISOString()}
                    onClick={() => handleSelectDate(date)}
                    className={cn(
                      "w-8 h-8 rounded-full",
                      "text-sm",
                      "transition-colors duration-fast",
                      "focus:outline-none focus:ring-2 focus:ring-border-focus",
                      isSelected
                        ? "bg-status-blue text-white"
                        : isToday
                        ? "bg-bg-subtle text-text-primary font-medium"
                        : "text-text-secondary hover:bg-bg-hover"
                    )}
                  >
                    {date.getDate()}
                  </button>
                );
              })}
            </div>

            {/* Time picker */}
            {includeTime && (
              <div className="mt-3 pt-3 border-t border-border-subtle">
                <div className="flex items-center gap-2">
                  <Clock size={14} className="text-text-muted" />
                  <input
                    type="time"
                    value={timeValue}
                    onChange={(e) => handleTimeChange(e.target.value)}
                    className={cn(
                      "flex-1 px-2 py-1",
                      "text-sm text-text-primary",
                      "bg-bg-muted rounded",
                      "border border-transparent",
                      "focus:outline-none focus:border-border-focus"
                    )}
                  />
                </div>
              </div>
            )}

            {/* Format selector */}
            {onFormatChange && (
              <div className="mt-3 pt-3 border-t border-border-subtle">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-text-muted">Format:</span>
                  <select
                    value={format}
                    onChange={(e) => onFormatChange(e.target.value as DateFormat)}
                    className={cn(
                      "flex-1 px-2 py-1",
                      "text-xs text-text-secondary",
                      "bg-bg-muted rounded",
                      "border border-transparent",
                      "focus:outline-none focus:border-border-focus"
                    )}
                  >
                    {DATE_FORMATS.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label} ({f.example})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="mt-3 pt-3 border-t border-border-subtle flex justify-between">
              <button
                onClick={handleToday}
                className={cn(
                  "px-2 py-1 rounded",
                  "text-xs text-status-blue",
                  "hover:bg-status-blue-bg",
                  "transition-colors duration-fast"
                )}
              >
                Today
              </button>
              <button
                onClick={handleClear}
                className={cn(
                  "px-2 py-1 rounded",
                  "text-xs text-text-muted",
                  "hover:bg-bg-hover hover:text-text-secondary",
                  "transition-colors duration-fast"
                )}
              >
                Clear
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Format date based on selected format
 */
function formatDate(date: Date, format: DateFormat, includeTime: boolean): string {
  let dateStr: string;

  switch (format) {
    case "iso":
      dateStr = date.toISOString().split("T")[0];
      break;
    case "short":
      dateStr = `${date.getDate()} ${MONTH_NAMES[date.getMonth()].slice(0, 3)} ${date.getFullYear()}`;
      break;
    case "long":
    default:
      dateStr = date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
  }

  if (includeTime) {
    const timeStr = date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    dateStr += ` ${timeStr}`;
  }

  return dateStr;
}

/**
 * DateDisplay Component
 * =====================
 * Read-only display of a date value.
 */
interface DateDisplayProps {
  value: string | null;
  format?: DateFormat;
  includeTime?: boolean;
  placeholder?: string;
  className?: string;
}

export function DateDisplay({
  value,
  format = "long",
  includeTime = false,
  placeholder = "No date",
  className,
}: DateDisplayProps) {
  if (!value) {
    return <span className={cn("text-sm text-text-subtle", className)}>{placeholder}</span>;
  }

  const displayValue = formatDate(new Date(value), format, includeTime);

  return (
    <span className={cn("text-sm text-text-secondary", className)}>
      {displayValue}
    </span>
  );
}

export type { DateFormat };
