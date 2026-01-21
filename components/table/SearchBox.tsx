"use client";

import { useState, useEffect, useRef } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface SearchBoxProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  debounceMs?: number;
  className?: string;
}

/**
 * SearchBox Component
 * ===================
 * Search input with debounced updates and clear button.
 *
 * Specs:
 * - Width: 320px
 * - Height: 36px
 * - Border: 1px solid #E9E9E8
 * - Placeholder: "Search by title or tags..."
 * - Icon: Search icon on left, 16px
 * - Focus: Blue border ring (2px solid #228BE6)
 */
export function SearchBox({
  value,
  onChange,
  placeholder = "Search by title or tags...",
  debounceMs = 150,
  className,
}: SearchBoxProps) {
  const [localValue, setLocalValue] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync local value when external value changes
  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  // Debounced onChange
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      if (localValue !== value) {
        onChange(localValue);
      }
    }, debounceMs);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [localValue, value, onChange, debounceMs]);

  const handleClear = () => {
    setLocalValue("");
    onChange("");
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      handleClear();
    }
  };

  return (
    <div className={cn("relative", className)}>
      {/* Search icon */}
      <Search
        size={16}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
      />

      {/* Input */}
      <input
        ref={inputRef}
        type="text"
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className={cn(
          "w-[320px] h-9 pl-9 pr-9",
          "text-sm text-text-secondary placeholder:text-text-subtle",
          "bg-bg-primary border border-border rounded-md",
          "transition-all duration-fast",
          "hover:border-border-strong",
          "focus:outline-none focus:border-border-focus focus:ring-2 focus:ring-border-focus/20"
        )}
      />

      {/* Clear button */}
      {localValue && (
        <button
          onClick={handleClear}
          className={cn(
            "absolute right-2 top-1/2 -translate-y-1/2",
            "p-1 rounded",
            "text-text-muted hover:text-text-secondary hover:bg-bg-hover",
            "transition-colors duration-fast"
          )}
          aria-label="Clear search"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
