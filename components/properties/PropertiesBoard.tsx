"use client";

import { useState, useCallback } from "react";
import { AnimatePresence, Reorder } from "framer-motion";
import { Plus, Database } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDatabase } from "@/lib/stores/database-store";
import { SearchBox } from "@/components/table/SearchBox";
import { PropertyCard, PropertyCardSkeleton } from "./PropertyCard";
import type { DatabaseEntry } from "@/lib/types";

interface PropertiesBoardProps {
  onEntrySelect: (entry: DatabaseEntry) => void;
  className?: string;
}

/**
 * PropertiesBoard Component
 * =========================
 * Grid-based board view showing all entries as expandable cards.
 *
 * Specs:
 * - Card width: 400px (fixed or flexible)
 * - Gap between cards: 24px
 * - Background: #F7F7F5 (light gray board)
 * - Padding: 32px around board
 */
export function PropertiesBoard({ onEntrySelect, className }: PropertiesBoardProps) {
  const {
    entries,
    allEntries,
    statusOptions,
    tagOptions,
    bbTeacherOptions,
    isHydrated,
    searchQuery,
    setSearchQuery,
    updateEntry,
    createEntry,
    reorderEntries,
  } = useDatabase();

  const [draggedEntry, setDraggedEntry] = useState<string | null>(null);

  const handleReorder = useCallback(
    (newOrder: DatabaseEntry[]) => {
      // Find the moved item and its new position
      const oldIndex = allEntries.findIndex((e) => e.id === draggedEntry);
      const newIndex = newOrder.findIndex((e) => e.id === draggedEntry);

      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        reorderEntries(oldIndex, newIndex);
      }
    },
    [allEntries, draggedEntry, reorderEntries]
  );

  const handleCreateEntry = () => {
    const entry = createEntry();
    onEntrySelect(entry);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
  };

  // Show loading skeleton during hydration
  if (!isHydrated) {
    return (
      <div className={cn("space-y-6", className)}>
        <div className="flex items-center justify-between">
          <div className="h-9 w-80 bg-bg-muted rounded-md animate-pulse" />
          <div className="h-9 w-28 bg-bg-muted rounded-md animate-pulse" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <PropertyCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  const isEmpty = entries.length === 0;
  const isSearchEmpty = searchQuery && entries.length === 0;

  return (
    <div className={cn("space-y-6", className)}>
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4">
        {/* Search */}
        <SearchBox
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search entries..."
        />

        {/* New entry button */}
        <button
          onClick={handleCreateEntry}
          className={cn(
            "inline-flex items-center gap-2 px-4 py-2",
            "text-sm font-medium text-text-inverse",
            "bg-status-blue rounded-md",
            "hover:bg-status-blue-text",
            "transition-colors duration-fast",
            "focus:outline-none focus:ring-2 focus:ring-border-focus focus:ring-offset-2"
          )}
        >
          <Plus size={16} />
          New Entry
        </button>
      </div>

      {/* Board - 32px padding, #F7F7F5 background */}
      <div className="p-8 -mx-8 bg-bg-subtle rounded-xl min-h-[400px]">
        <AnimatePresence mode="popLayout">
          {isEmpty || isSearchEmpty ? (
            <BoardEmptyState
              type={isSearchEmpty ? "no-results" : "no-entries"}
              searchQuery={searchQuery}
              onClearSearch={handleClearSearch}
            />
          ) : (
            <Reorder.Group
              axis="y"
              values={entries}
              onReorder={handleReorder}
              className="grid gap-6"
              style={{
                gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
              }}
            >
              {entries.map((entry) => (
                <Reorder.Item
                  key={entry.id}
                  value={entry}
                  onDragStart={() => setDraggedEntry(entry.id)}
                  onDragEnd={() => setDraggedEntry(null)}
                  className="list-none"
                >
                  <PropertyCard
                    entry={entry}
                    statusOptions={statusOptions}
                    tagOptions={tagOptions}
                    bbTeacherOptions={bbTeacherOptions}
                    onUpdate={updateEntry}
                    onNavigate={onEntrySelect}
                    isDragging={draggedEntry === entry.id}
                  />
                </Reorder.Item>
              ))}
            </Reorder.Group>
          )}
        </AnimatePresence>
      </div>

      {/* Footer info */}
      {!isEmpty && !isSearchEmpty && (
        <div className="text-xs text-text-muted text-center">
          {entries.length} {entries.length === 1 ? "entry" : "entries"}
          {searchQuery && " (filtered)"} • Drag cards to reorder
        </div>
      )}
    </div>
  );
}

/**
 * BoardEmptyState Component
 * =========================
 * Empty state for the properties board.
 *
 * Specs:
 * - Icon: Large, muted gray (64px)
 * - Centered message: "No entries yet"
 * - Subtext: "Database will be pre-populated with sample data"
 */
interface BoardEmptyStateProps {
  type: "no-entries" | "no-results";
  searchQuery?: string;
  onClearSearch?: () => void;
}

function BoardEmptyState({
  type,
  searchQuery,
  onClearSearch,
}: BoardEmptyStateProps) {
  const config = {
    "no-entries": {
      icon: Database,
      title: "No entries yet",
      description: "Database will be pre-populated with sample data",
      showAction: false,
    },
    "no-results": {
      icon: Database,
      title: "No results found",
      description: `No entries match "${searchQuery}"`,
      showAction: true,
    },
  };

  const { icon: Icon, title, description, showAction } = config[type];

  return (
    <div className="flex flex-col items-center justify-center py-16">
      {/* Icon - 64px, muted gray */}
      <div className="w-24 h-24 mb-4 flex items-center justify-center rounded-2xl bg-bg-primary shadow-card">
        <Icon size={64} className="text-text-subtle" strokeWidth={1} />
      </div>
      <h3 className="text-lg font-semibold text-text-primary mb-1">{title}</h3>
      <p className="text-sm text-text-muted text-center max-w-xs mb-4">
        {description}
      </p>
      {showAction && onClearSearch && (
        <button
          onClick={onClearSearch}
          className={cn(
            "px-4 py-2 text-sm font-medium",
            "text-status-blue bg-bg-primary",
            "rounded-md shadow-sm",
            "hover:bg-status-blue-bg",
            "transition-colors duration-fast"
          )}
        >
          Clear search
        </button>
      )}
    </div>
  );
}
