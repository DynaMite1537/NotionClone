"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface CheckboxCellProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
}

/**
 * CheckboxCell Component
 * ======================
 * Simple checkbox for boolean properties.
 * Click to toggle immediately.
 */
export function CheckboxCell({
  checked,
  onChange,
  className,
}: CheckboxCellProps) {
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(!checked);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      e.stopPropagation();
      onChange(!checked);
    }
  };

  return (
    <div
      className={cn(
        "flex items-center justify-center px-3 h-full",
        className
      )}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        role="checkbox"
        aria-checked={checked}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className={cn(
          "relative w-5 h-5 rounded border-2",
          "transition-all duration-fast",
          "focus:outline-none focus:ring-2 focus:ring-border-focus/30 focus:ring-offset-1",
          checked
            ? "bg-status-blue border-status-blue"
            : "bg-bg-primary border-border-strong hover:border-status-blue/50"
        )}
      >
        <motion.span
          initial={false}
          animate={{
            scale: checked ? 1 : 0,
            opacity: checked ? 1 : 0,
          }}
          transition={{
            duration: 0.15,
            ease: [0.34, 1.56, 0.64, 1],
          }}
          className="absolute inset-0 flex items-center justify-center"
        >
          <Check size={14} className="text-white" strokeWidth={3} />
        </motion.span>
      </button>
    </div>
  );
}
