"use client";

import { cn } from "@/lib/utils";

interface DividerBlockProps {
  className?: string;
}

/**
 * DividerBlock Component
 * ======================
 * Horizontal rule/divider block.
 *
 * Styles:
 * - Simple horizontal line
 * - Vertical margin for spacing
 */
export function DividerBlock({ className }: DividerBlockProps) {
  return (
    <div className={cn("py-2", className)}>
      <hr className="border-t border-border" />
    </div>
  );
}
