"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  multiline?: boolean;
  rows?: number;
  showClear?: boolean;
  showCharCount?: boolean;
  validation?: (value: string) => string | null;
  className?: string;
}

/**
 * TextInput Component
 * ===================
 * Text input with validation, character count, and clear button.
 */
export function TextInput({
  value,
  onChange,
  placeholder = "Enter text...",
  maxLength = 500,
  multiline = false,
  rows = 3,
  showClear = false,
  showCharCount = false,
  validation,
  className,
}: TextInputProps) {
  const [localValue, setLocalValue] = useState(value);
  const [isFocused, setIsFocused] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  // Sync local value when external value changes
  useEffect(() => {
    if (!isFocused) {
      setLocalValue(value);
    }
  }, [value, isFocused]);

  const validate = useCallback(
    (newValue: string): boolean => {
      setError(null);

      if (maxLength && newValue.length > maxLength) {
        setError(`Maximum ${maxLength} characters`);
        return false;
      }

      if (validation) {
        const validationError = validation(newValue);
        if (validationError) {
          setError(validationError);
          return false;
        }
      }

      return true;
    },
    [maxLength, validation]
  );

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const newValue = e.target.value;
      setLocalValue(newValue);
      validate(newValue);
    },
    [validate]
  );

  const handleBlur = useCallback(() => {
    setIsFocused(false);

    if (validate(localValue) && localValue !== value) {
      onChange(localValue);
    } else if (!validate(localValue)) {
      // Revert to previous value on invalid
      setLocalValue(value);
      setError(null);
    }
  }, [localValue, value, onChange, validate]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter" && !multiline) {
        e.preventDefault();
        inputRef.current?.blur();
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setLocalValue(value);
        setError(null);
        inputRef.current?.blur();
      }
    },
    [value, multiline]
  );

  const handleClear = useCallback(() => {
    setLocalValue("");
    onChange("");
    inputRef.current?.focus();
  }, [onChange]);

  const charCount = localValue.length;
  const isOverLimit = maxLength ? charCount > maxLength : false;

  const inputClasses = cn(
    "w-full px-3 py-2",
    "text-sm text-text-primary",
    "bg-bg-primary rounded-md",
    "border",
    "transition-all duration-fast",
    "placeholder:text-text-subtle",
    isFocused
      ? "border-border-focus ring-2 ring-border-focus/20"
      : error
      ? "border-status-red"
      : "border-border hover:border-border-strong",
    "focus:outline-none"
  );

  return (
    <div className={cn("relative", className)}>
      {/* Input wrapper */}
      <div className="relative">
        {multiline ? (
          <textarea
            ref={inputRef as React.RefObject<HTMLTextAreaElement>}
            value={localValue}
            onChange={handleChange}
            onFocus={() => setIsFocused(true)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            rows={rows}
            maxLength={maxLength ? maxLength + 10 : undefined} // Allow a bit over for UX
            className={cn(inputClasses, "resize-none", showClear && "pr-8")}
          />
        ) : (
          <input
            ref={inputRef as React.RefObject<HTMLInputElement>}
            type="text"
            value={localValue}
            onChange={handleChange}
            onFocus={() => setIsFocused(true)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            maxLength={maxLength ? maxLength + 10 : undefined}
            className={cn(inputClasses, showClear && "pr-8")}
          />
        )}

        {/* Clear button */}
        {showClear && localValue && (
          <button
            type="button"
            onClick={handleClear}
            className={cn(
              "absolute right-2 top-1/2 -translate-y-1/2",
              "p-1 rounded",
              "text-text-muted hover:text-text-secondary",
              "hover:bg-bg-hover",
              "transition-colors duration-fast"
            )}
            tabIndex={-1}
          >
            <X size={14} />
          </button>
        )}
      </div>

      {/* Footer: error or char count */}
      <div className="flex items-center justify-between mt-1 min-h-[16px]">
        {/* Error message */}
        {error && (
          <p className="text-[10px] text-status-red-text">{error}</p>
        )}

        {/* Spacer if no error */}
        {!error && <span />}

        {/* Character count */}
        {showCharCount && maxLength && (
          <p
            className={cn(
              "text-[10px]",
              isOverLimit ? "text-status-red-text" : "text-text-muted"
            )}
          >
            {charCount}/{maxLength}
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * InlineTextInput Component
 * =========================
 * Minimal inline text input that looks like text until focused.
 */
interface InlineTextInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  className?: string;
}

export function InlineTextInput({
  value,
  onChange,
  placeholder = "Enter text...",
  maxLength = 500,
  className,
}: InlineTextInputProps) {
  const [localValue, setLocalValue] = useState(value);
  const [isEditing, setIsEditing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync local value
  useEffect(() => {
    if (!isEditing) {
      setLocalValue(value);
    }
  }, [value, isEditing]);

  // Focus input when editing starts
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleBlur = useCallback(() => {
    setIsEditing(false);
    if (localValue !== value) {
      onChange(localValue);
    }
  }, [localValue, value, onChange]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        inputRef.current?.blur();
      }
      if (e.key === "Escape") {
        e.preventDefault();
        setLocalValue(value);
        inputRef.current?.blur();
      }
    },
    [value]
  );

  if (!isEditing) {
    return (
      <button
        onClick={() => setIsEditing(true)}
        className={cn(
          "px-2 py-1 rounded",
          "text-sm text-left",
          "hover:bg-bg-hover",
          "transition-colors duration-fast",
          !value && "text-text-muted",
          className
        )}
      >
        {value || placeholder}
      </button>
    );
  }

  return (
    <input
      ref={inputRef}
      type="text"
      value={localValue}
      onChange={(e) => setLocalValue(e.target.value)}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
      maxLength={maxLength}
      className={cn(
        "px-2 py-1 -my-px",
        "text-sm text-text-primary",
        "bg-bg-primary rounded",
        "border border-border-focus",
        "ring-2 ring-border-focus/20",
        "focus:outline-none",
        "placeholder:text-text-subtle",
        className
      )}
    />
  );
}
