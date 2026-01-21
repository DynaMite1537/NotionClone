"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatEntryDate } from "@/lib/stores/database-store";

interface DateCellProps {
  date: string | null;
  onChange: (date: string | null) => void;
  className?: string;
}

type DateFormat = "short" | "iso" | "long";

/**
 * DateCell Component
 * ==================
 * Displays formatted date with popup calendar for editing.
 */
export function DateCell({ date, onChange, className }: DateCellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [dateFormat, setDateFormat] = useState<DateFormat>("short");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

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

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    onChange(newDate || null);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
    setIsOpen(false);
  };

  const formattedDate = date ? formatEntryDate(date, dateFormat) : null;

  return (
    <div
      ref={containerRef}
      className={cn("relative flex items-center px-3 h-full", className)}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Date display button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center gap-1.5",
          "text-sm",
          "focus:outline-none focus:ring-2 focus:ring-border-focus/20 rounded px-1 -mx-1",
          "transition-colors duration-fast",
          date ? "text-text-secondary" : "text-text-subtle hover:text-text-muted"
        )}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
      >
        <Calendar size={14} className="flex-shrink-0" />
        <span>{formattedDate || "Add date"}</span>
      </button>

      {/* Date picker dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            transition={{ duration: 0.15, ease: [0, 0, 0.2, 1] }}
            className={cn(
              "absolute top-full left-3 mt-1 z-dropdown",
              "w-[240px] p-3",
              "bg-bg-primary rounded-lg border border-border shadow-dropdown"
            )}
            role="dialog"
            aria-label="Date picker"
          >
            {/* Date input */}
            <div className="mb-3">
              <label className="block text-xs font-medium text-text-muted mb-1.5">
                Date
              </label>
              <input
                ref={inputRef}
                type="date"
                value={date || ""}
                onChange={handleDateChange}
                className={cn(
                  "w-full px-2.5 py-1.5",
                  "text-sm text-text-secondary",
                  "bg-bg-primary border border-border rounded-md",
                  "focus:outline-none focus:border-border-focus focus:ring-2 focus:ring-border-focus/20"
                )}
              />
            </div>

            {/* Format selector */}
            <div className="mb-3">
              <label className="block text-xs font-medium text-text-muted mb-1.5">
                Format
              </label>
              <div className="flex gap-1">
                {(["short", "iso", "long"] as DateFormat[]).map((format) => (
                  <button
                    key={format}
                    onClick={() => setDateFormat(format)}
                    className={cn(
                      "flex-1 px-2 py-1 text-xs rounded",
                      "transition-colors duration-fast",
                      dateFormat === format
                        ? "bg-status-blue text-white"
                        : "bg-bg-subtle text-text-muted hover:bg-bg-hover"
                    )}
                  >
                    {format === "short" && "Jan 15"}
                    {format === "iso" && "2024-01-15"}
                    {format === "long" && "15 Jan"}
                  </button>
                ))}
              </div>
            </div>

            {/* Preview */}
            {date && (
              <div className="pt-3 border-t border-border">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-muted">Preview:</span>
                  <span className="text-sm font-medium text-text-secondary">
                    {formatEntryDate(date, dateFormat)}
                  </span>
                </div>
              </div>
            )}

            {/* Clear button */}
            {date && (
              <button
                onClick={handleClear}
                className={cn(
                  "w-full mt-3 px-3 py-1.5",
                  "flex items-center justify-center gap-1.5",
                  "text-xs text-status-red",
                  "bg-status-red-bg rounded-md",
                  "hover:bg-status-red/10 transition-colors duration-fast"
                )}
              >
                <X size={12} />
                Clear date
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
