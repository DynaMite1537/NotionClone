"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { StatusValue, StatusColor } from "@/lib/types";

// Status color palette
const STATUS_COLORS: { color: StatusColor; hex: string; label: string }[] = [
  { color: "blue", hex: "#228BE6", label: "Blue" },
  { color: "orange", hex: "#FD7E14", label: "Orange" },
  { color: "green", hex: "#40C057", label: "Green" },
  { color: "red", hex: "#FA5252", label: "Red" },
  { color: "purple", hex: "#7950F2", label: "Purple" },
  { color: "gray", hex: "#868E96", label: "Gray" },
  { color: "yellow", hex: "#FCC419", label: "Yellow" },
  { color: "pink", hex: "#E64980", label: "Pink" },
];

interface StatusDropdownProps {
  value: StatusValue;
  options: StatusValue[];
  onChange: (value: StatusValue) => void;
  onAddOption?: (option: StatusValue) => void;
  className?: string;
}

/**
 * StatusDropdown Component
 * ========================
 * Dropdown editor for status properties with color swatches.
 */
export function StatusDropdown({
  value,
  options,
  onChange,
  onAddOption,
  className,
}: StatusDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newStatusLabel, setNewStatusLabel] = useState("");
  const [newStatusColor, setNewStatusColor] = useState<StatusColor>("blue");
  const [showColorPicker, setShowColorPicker] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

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

  // Focus input when adding new
  useEffect(() => {
    if (isAddingNew && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isAddingNew]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setIsAddingNew(false);
    setNewStatusLabel("");
    setNewStatusColor("blue");
    setShowColorPicker(false);
  }, []);

  const handleSelect = useCallback(
    (option: StatusValue) => {
      onChange(option);
      handleClose();
    },
    [onChange, handleClose]
  );

  const handleAddNew = useCallback(() => {
    if (!newStatusLabel.trim()) return;

    const newStatus: StatusValue = {
      id: crypto.randomUUID(),
      label: newStatusLabel.trim(),
      color: newStatusColor,
    };

    onAddOption?.(newStatus);
    onChange(newStatus);
    handleClose();
  }, [newStatusLabel, newStatusColor, onAddOption, onChange, handleClose]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        handleAddNew();
      }
    },
    [handleAddNew]
  );

  const currentColorHex = STATUS_COLORS.find((c) => c.color === value.color)?.hex || "#868E96";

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
        <span
          className="w-3 h-3 rounded-full flex-shrink-0"
          style={{ backgroundColor: currentColorHex }}
        />
        <span className="text-text-primary">{value.label}</span>
        <ChevronDown
          size={14}
          className={cn(
            "text-text-muted transition-transform duration-fast",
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
              "w-40",
              "bg-bg-elevated rounded-lg shadow-dropdown",
              "border border-border-subtle",
              "py-1 overflow-hidden"
            )}
          >
            {/* Options list */}
            <div className="max-h-48 overflow-y-auto">
              {options.map((option) => {
                const colorHex = STATUS_COLORS.find((c) => c.color === option.color)?.hex || "#868E96";
                const isSelected = option.id === value.id;

                return (
                  <button
                    key={option.id}
                    onClick={() => handleSelect(option)}
                    className={cn(
                      "w-full flex items-center gap-2 px-3 py-1.5",
                      "text-sm text-left",
                      "hover:bg-bg-hover",
                      "transition-colors duration-fast",
                      isSelected && "bg-bg-subtle"
                    )}
                  >
                    <span
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: colorHex }}
                    />
                    <span className="flex-1 text-text-primary truncate">
                      {option.label}
                    </span>
                    {isSelected && (
                      <Check size={14} className="text-status-blue flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Divider */}
            {onAddOption && <div className="border-t border-border-subtle my-1" />}

            {/* Add new status */}
            {onAddOption && !isAddingNew && (
              <button
                onClick={() => setIsAddingNew(true)}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-1.5",
                  "text-sm text-text-muted",
                  "hover:bg-bg-hover hover:text-text-secondary",
                  "transition-colors duration-fast"
                )}
              >
                <Plus size={14} />
                <span>Add status</span>
              </button>
            )}

            {/* New status form */}
            {onAddOption && isAddingNew && (
              <div className="px-2 py-2 space-y-2">
                <div className="flex items-center gap-2">
                  {/* Color picker button */}
                  <button
                    onClick={() => setShowColorPicker(!showColorPicker)}
                    className={cn(
                      "w-6 h-6 rounded flex items-center justify-center",
                      "border border-border-subtle",
                      "hover:border-border",
                      "transition-colors duration-fast"
                    )}
                  >
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{
                        backgroundColor:
                          STATUS_COLORS.find((c) => c.color === newStatusColor)?.hex,
                      }}
                    />
                  </button>

                  {/* Label input */}
                  <input
                    ref={inputRef}
                    type="text"
                    value={newStatusLabel}
                    onChange={(e) => setNewStatusLabel(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Status name"
                    className={cn(
                      "flex-1 px-2 py-1",
                      "text-sm text-text-primary",
                      "bg-bg-muted rounded",
                      "border border-transparent",
                      "focus:outline-none focus:border-border-focus",
                      "placeholder:text-text-subtle"
                    )}
                    maxLength={50}
                  />
                </div>

                {/* Color picker grid */}
                <AnimatePresence>
                  {showColorPicker && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-4 gap-1 pt-1">
                        {STATUS_COLORS.map((colorOption) => (
                          <button
                            key={colorOption.color}
                            onClick={() => {
                              setNewStatusColor(colorOption.color);
                              setShowColorPicker(false);
                            }}
                            className={cn(
                              "w-6 h-6 rounded flex items-center justify-center",
                              "hover:ring-2 hover:ring-border-focus",
                              "transition-all duration-fast",
                              newStatusColor === colorOption.color &&
                                "ring-2 ring-border-focus"
                            )}
                            style={{ backgroundColor: colorOption.hex }}
                            title={colorOption.label}
                          >
                            {newStatusColor === colorOption.color && (
                              <Check size={12} className="text-white" />
                            )}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Action buttons */}
                <div className="flex justify-end gap-1">
                  <button
                    onClick={() => setIsAddingNew(false)}
                    className={cn(
                      "px-2 py-1 text-xs",
                      "text-text-muted hover:text-text-secondary",
                      "rounded hover:bg-bg-hover",
                      "transition-colors duration-fast"
                    )}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddNew}
                    disabled={!newStatusLabel.trim()}
                    className={cn(
                      "px-2 py-1 text-xs",
                      "text-text-inverse bg-status-blue",
                      "rounded",
                      "hover:bg-status-blue-text",
                      "disabled:opacity-50 disabled:cursor-not-allowed",
                      "transition-colors duration-fast"
                    )}
                  >
                    Add
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * StatusBadge Component
 * =====================
 * Read-only display of a status value.
 */
interface StatusBadgeProps {
  value: StatusValue;
  className?: string;
}

export function StatusBadge({ value, className }: StatusBadgeProps) {
  const colorHex = STATUS_COLORS.find((c) => c.color === value.color)?.hex || "#868E96";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2 py-0.5 rounded",
        "text-xs font-medium",
        className
      )}
      style={{
        backgroundColor: `${colorHex}20`,
        color: colorHex,
      }}
    >
      <span
        className="w-2 h-2 rounded-full"
        style={{ backgroundColor: colorHex }}
      />
      {value.label}
    </span>
  );
}

// Export color palette for use in other components
export { STATUS_COLORS };
