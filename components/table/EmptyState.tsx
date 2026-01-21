"use client";

import { motion } from "framer-motion";
import { Database, Search, FileX } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  type: "no-entries" | "no-results";
  searchQuery?: string;
  onClearSearch?: () => void;
  className?: string;
}

/**
 * EmptyState Component
 * ====================
 * Empty state display for table when there are no entries or no search results.
 *
 * Specs:
 * - Icon: Large, muted gray (64px)
 * - Centered message: "No entries yet"
 * - Subtext: "Database will be pre-populated with sample data"
 */
export function EmptyState({
  type,
  searchQuery,
  onClearSearch,
  className,
}: EmptyStateProps) {
  const config = {
    "no-entries": {
      icon: Database,
      title: "No entries yet",
      description: "Database will be pre-populated with sample data",
      showAction: false,
    },
    "no-results": {
      icon: Search,
      title: "No results found",
      description: `No entries match "${searchQuery}"`,
      showAction: true,
    },
  };

  const { icon: Icon, title, description, showAction } = config[type];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.2, ease: [0, 0, 0.2, 1] }}
      className={cn(
        "flex flex-col items-center justify-center py-16 px-8",
        className
      )}
    >
      {/* Icon - 64px, muted gray */}
      <motion.div
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.3, ease: [0.34, 1.56, 0.64, 1] }}
        className={cn(
          "w-24 h-24 mb-4",
          "flex items-center justify-center",
          "rounded-2xl bg-bg-subtle"
        )}
      >
        <Icon size={64} className="text-text-subtle" strokeWidth={1} />
      </motion.div>

      {/* Title */}
      <h3 className="text-lg font-semibold text-text-primary mb-1">
        {title}
      </h3>

      {/* Description */}
      <p className="text-sm text-text-muted text-center max-w-xs mb-4">
        {description}
      </p>

      {/* Action */}
      {showAction && onClearSearch && (
        <button
          onClick={onClearSearch}
          className={cn(
            "px-4 py-2 text-sm font-medium",
            "text-status-blue bg-status-blue-bg",
            "rounded-md",
            "hover:bg-status-blue/10",
            "transition-colors duration-fast",
            "focus:outline-none focus:ring-2 focus:ring-border-focus"
          )}
        >
          Clear search
        </button>
      )}
    </motion.div>
  );
}

/**
 * TableLoadingSkeleton Component
 * ==============================
 * Full table loading skeleton.
 */
export function TableLoadingSkeleton() {
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      {/* Header skeleton */}
      <div className="flex items-center h-9 bg-bg-subtle border-b border-border">
        <div className="flex-1 min-w-[200px] px-3">
          <div className="h-3 w-12 bg-bg-muted rounded animate-pulse" />
        </div>
        <div className="w-[120px] px-3">
          <div className="h-3 w-14 bg-bg-muted rounded animate-pulse" />
        </div>
        <div className="w-[180px] px-3">
          <div className="h-3 w-10 bg-bg-muted rounded animate-pulse" />
        </div>
        <div className="w-[140px] px-3">
          <div className="h-3 w-10 bg-bg-muted rounded animate-pulse" />
        </div>
        <div className="w-[80px] px-3">
          <div className="h-3 w-10 bg-bg-muted rounded animate-pulse" />
        </div>
        <div className="w-[80px]" />
      </div>

      {/* Row skeletons */}
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center h-11 border-b border-border-subtle last:border-b-0"
        >
          <div className="flex-1 min-w-[200px] px-3 flex items-center gap-2">
            <div className="w-5 h-5 bg-bg-muted rounded animate-pulse" />
            <div
              className="h-4 bg-bg-muted rounded animate-pulse"
              style={{ width: `${100 + Math.random() * 100}px` }}
            />
          </div>
          <div className="w-[120px] px-3">
            <div className="h-5 w-20 bg-bg-muted rounded animate-pulse" />
          </div>
          <div className="w-[180px] px-3 flex gap-1">
            <div className="h-5 w-16 bg-bg-muted rounded animate-pulse" />
            {Math.random() > 0.5 && (
              <div className="h-5 w-14 bg-bg-muted rounded animate-pulse" />
            )}
          </div>
          <div className="w-[140px] px-3">
            <div className="h-4 w-24 bg-bg-muted rounded animate-pulse" />
          </div>
          <div className="w-[80px] flex justify-center">
            <div className="w-5 h-5 bg-bg-muted rounded animate-pulse" />
          </div>
          <div className="w-[80px]" />
        </div>
      ))}
    </div>
  );
}
