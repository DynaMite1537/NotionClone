"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface NumberInputProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  showStepper?: boolean;
  className?: string;
}

/**
 * NumberInput Component
 * =====================
 * Number input with optional stepper buttons.
 */
export function NumberInput({
  value,
  onChange,
  min = 0,
  max = 999,
  step = 1,
  placeholder = "0",
  showStepper = true,
  className,
}: NumberInputProps) {
  const [localValue, setLocalValue] = useState(value.toString());
  const [isFocused, setIsFocused] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync local value when external value changes
  useEffect(() => {
    if (!isFocused) {
      setLocalValue(value.toString());
    }
  }, [value, isFocused]);

  const validateAndUpdate = useCallback(
    (newValue: string) => {
      setError(null);

      if (newValue === "" || newValue === "-") {
        setLocalValue(newValue);
        return;
      }

      const numValue = parseInt(newValue, 10);

      if (isNaN(numValue)) {
        setError("Invalid number");
        return;
      }

      if (numValue < min) {
        setError(`Minimum is ${min}`);
        setLocalValue(newValue);
        return;
      }

      if (numValue > max) {
        setError(`Maximum is ${max}`);
        setLocalValue(newValue);
        return;
      }

      setLocalValue(newValue);
    },
    [min, max]
  );

  const handleBlur = useCallback(() => {
    setIsFocused(false);
    setError(null);

    const numValue = parseInt(localValue, 10);
    if (isNaN(numValue) || localValue === "") {
      setLocalValue(value.toString());
      return;
    }

    // Clamp value within bounds
    const clampedValue = Math.max(min, Math.min(max, numValue));
    setLocalValue(clampedValue.toString());

    if (clampedValue !== value) {
      onChange(clampedValue);
    }
  }, [localValue, value, min, max, onChange]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        inputRef.current?.blur();
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setLocalValue(value.toString());
        setError(null);
        inputRef.current?.blur();
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        const newValue = Math.min(max, value + step);
        onChange(newValue);
        setLocalValue(newValue.toString());
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        const newValue = Math.max(min, value - step);
        onChange(newValue);
        setLocalValue(newValue.toString());
      }
    },
    [value, min, max, step, onChange]
  );

  const handleIncrement = useCallback(() => {
    const newValue = Math.min(max, value + step);
    onChange(newValue);
    setLocalValue(newValue.toString());
  }, [value, max, step, onChange]);

  const handleDecrement = useCallback(() => {
    const newValue = Math.max(min, value - step);
    onChange(newValue);
    setLocalValue(newValue.toString());
  }, [value, min, step, onChange]);

  return (
    <div className={cn("relative", className)}>
      <div
        className={cn(
          "flex items-center",
          "border rounded-md",
          "transition-all duration-fast",
          isFocused
            ? "border-border-focus ring-2 ring-border-focus/20"
            : error
            ? "border-status-red"
            : "border-border hover:border-border-strong"
        )}
      >
        {/* Decrement button */}
        {showStepper && (
          <button
            type="button"
            onClick={handleDecrement}
            disabled={value <= min}
            className={cn(
              "px-2 py-1.5",
              "text-text-muted hover:text-text-secondary",
              "hover:bg-bg-hover",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              "transition-colors duration-fast",
              "border-r border-border"
            )}
            tabIndex={-1}
          >
            <Minus size={14} />
          </button>
        )}

        {/* Input */}
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={localValue}
          onChange={(e) => validateAndUpdate(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={cn(
            "w-16 px-2 py-1.5 text-center",
            "text-sm text-text-primary",
            "bg-transparent",
            "focus:outline-none",
            "placeholder:text-text-subtle",
            !showStepper && "w-24"
          )}
        />

        {/* Increment button */}
        {showStepper && (
          <button
            type="button"
            onClick={handleIncrement}
            disabled={value >= max}
            className={cn(
              "px-2 py-1.5",
              "text-text-muted hover:text-text-secondary",
              "hover:bg-bg-hover",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              "transition-colors duration-fast",
              "border-l border-border"
            )}
            tabIndex={-1}
          >
            <Plus size={14} />
          </button>
        )}
      </div>

      {/* Error message */}
      {error && (
        <p className="absolute -bottom-5 left-0 text-[10px] text-status-red-text">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * NumberDisplay Component
 * =======================
 * Read-only display of a number value.
 */
interface NumberDisplayProps {
  value: number;
  suffix?: string;
  className?: string;
}

export function NumberDisplay({ value, suffix, className }: NumberDisplayProps) {
  return (
    <span className={cn("text-sm text-text-secondary", className)}>
      {value}
      {suffix && <span className="text-text-muted ml-1">{suffix}</span>}
    </span>
  );
}
