"use client";

import { motion } from "framer-motion";
import { Table2, LayoutGrid, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EditorOrigin } from "@/lib/types";

interface BreadcrumbItem {
  id: string;
  label: string;
  emoji?: string;
  icon?: typeof Table2;
  href?: string;
  isCurrentPage?: boolean;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  onNavigate?: (itemId: string) => void;
  className?: string;
}

/**
 * Breadcrumb Component
 * ====================
 * Navigation breadcrumb for the editor view.
 * Shows path back to originating view (Table or Properties).
 *
 * Specs:
 * - Height: 32px
 * - Font: Normal, 14px, gray (#787774)
 * - Separator: " / " (slash with spaces)
 * - Links: Blue (#228BE6) on hover, underline
 * - Current page: Bold, primary color (#37352F)
 */
export function Breadcrumb({ items, onNavigate, className }: BreadcrumbProps) {
  if (items.length === 0) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className={cn("flex items-center h-8", className)}
    >
      <ol className="flex items-center">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const Icon = item.icon;

          return (
            <li key={item.id} className="flex items-center">
              {/* Separator - " / " with spaces */}
              {index > 0 && (
                <span
                  className="text-text-muted mx-1 text-sm"
                  aria-hidden="true"
                >
                  /
                </span>
              )}

              {/* Breadcrumb item */}
              {isLast || item.isCurrentPage ? (
                // Current page - non-clickable, bold, primary color
                <span
                  className="flex items-center gap-1.5 text-sm font-bold text-text-primary"
                  aria-current="page"
                >
                  {item.emoji && (
                    <span className="text-base leading-none">{item.emoji}</span>
                  )}
                  {Icon && !item.emoji && (
                    <Icon size={14} className="text-text-muted" />
                  )}
                  <span className="truncate max-w-[200px]">{item.label}</span>
                </span>
              ) : (
                // Clickable link - gray, blue on hover with underline
                <motion.button
                  onClick={() => onNavigate?.(item.id)}
                  className={cn(
                    "flex items-center gap-1.5",
                    "text-sm font-normal text-text-muted",
                    "transition-colors duration-fast",
                    "hover:text-status-blue hover:underline",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus focus-visible:rounded"
                  )}
                  whileTap={{ scale: 0.98 }}
                >
                  {item.emoji && (
                    <span className="text-base leading-none">{item.emoji}</span>
                  )}
                  {Icon && !item.emoji && <Icon size={14} />}
                  <span className="truncate max-w-[160px]">{item.label}</span>
                </motion.button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * EditorBreadcrumb Component
 * ==========================
 * Specialized breadcrumb for the editor view.
 * Automatically builds path based on editor origin.
 */
interface EditorBreadcrumbProps {
  entryTitle: string;
  entryEmoji?: string;
  editorOrigin: EditorOrigin;
  onNavigateBack: () => void;
  className?: string;
}

export function EditorBreadcrumb({
  entryTitle,
  entryEmoji,
  editorOrigin,
  onNavigateBack,
  className,
}: EditorBreadcrumbProps) {
  // Build breadcrumb items based on origin
  const originConfig = {
    table: {
      id: "table",
      label: "Database",
      icon: Table2,
    },
    properties: {
      id: "properties",
      label: "Properties",
      icon: LayoutGrid,
    },
  };

  const origin = editorOrigin ? originConfig[editorOrigin] : originConfig.table;

  const items: BreadcrumbItem[] = [
    {
      id: origin.id,
      label: origin.label,
      icon: origin.icon,
    },
    {
      id: "current",
      label: entryTitle || "Untitled",
      emoji: entryEmoji,
      icon: FileText,
      isCurrentPage: true,
    },
  ];

  const handleNavigate = (itemId: string) => {
    if (itemId === origin.id) {
      onNavigateBack();
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2, ease: [0, 0, 0.2, 1] }}
      className={className}
    >
      <Breadcrumb items={items} onNavigate={handleNavigate} />
    </motion.div>
  );
}

/**
 * BreadcrumbSkeleton Component
 * ============================
 * Loading skeleton for breadcrumb.
 */
export function BreadcrumbSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center h-8", className)}>
      <div className="h-4 w-20 bg-bg-muted rounded animate-pulse" />
      <span className="text-text-muted mx-1 text-sm">/</span>
      <div className="h-4 w-32 bg-bg-muted rounded animate-pulse" />
    </div>
  );
}
