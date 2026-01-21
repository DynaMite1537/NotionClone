"use client";

import { AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { useDatabase } from "@/lib/stores/database-store";
import { SearchBox } from "./SearchBox";
import { TableHeader } from "./TableHeader";
import { TableRow, TableRowSkeleton } from "./TableRow";
import { EmptyState, TableLoadingSkeleton } from "./EmptyState";
import type { DatabaseEntry } from "@/lib/types";

interface DataTableProps {
  onEntrySelect: (entry: DatabaseEntry) => void;
  className?: string;
}

/**
 * DataTable Component
 * ===================
 * Full database table view with search, sort, and inline editing.
 */
export function DataTable({ onEntrySelect, className }: DataTableProps) {
  const {
    entries,
    statusOptions,
    tagOptions,
    isHydrated,
    searchQuery,
    setSearchQuery,
    sortConfig,
    toggleSort,
    updateEntry,
    deleteEntry,
    duplicateEntry,
    createEntry,
  } = useDatabase();

  const handleNavigate = (id: string) => {
    const entry = entries.find((e) => e.id === id);
    if (entry) {
      onEntrySelect(entry);
    }
  };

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
      <div className={cn("space-y-4", className)}>
        <div className="flex items-center justify-between">
          <div className="h-9 w-80 bg-bg-muted rounded-md animate-pulse" />
          <div className="h-9 w-28 bg-bg-muted rounded-md animate-pulse" />
        </div>
        <TableLoadingSkeleton />
      </div>
    );
  }

  const isEmpty = entries.length === 0;
  const isSearchEmpty = searchQuery && entries.length === 0;

  return (
    <div className={cn("space-y-4", className)}>
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4">
        {/* Search */}
        <SearchBox
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search by title, tags, or status..."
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

      {/* Table */}
      <div
        className={cn(
          "border border-border rounded-lg overflow-hidden",
          "bg-bg-primary"
        )}
        role="table"
        aria-label="Database entries"
      >
        {/* Header */}
        <TableHeader sortConfig={sortConfig} onSort={toggleSort} />

        {/* Body */}
        <div className="divide-y divide-border-subtle" role="rowgroup">
          <AnimatePresence mode="popLayout">
            {isEmpty || isSearchEmpty ? (
              <EmptyState
                type={isSearchEmpty ? "no-results" : "no-entries"}
                searchQuery={searchQuery}
                onClearSearch={handleClearSearch}
              />
            ) : (
              entries.map((entry) => (
                <TableRow
                  key={entry.id}
                  entry={entry}
                  statusOptions={statusOptions}
                  tagOptions={tagOptions}
                  onUpdate={updateEntry}
                  onDelete={deleteEntry}
                  onDuplicate={duplicateEntry}
                  onNavigate={handleNavigate}
                />
              ))
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Footer info */}
      {!isEmpty && !isSearchEmpty && (
        <div className="flex items-center justify-between text-xs text-text-muted">
          <span>
            {entries.length} {entries.length === 1 ? "entry" : "entries"}
            {searchQuery && " (filtered)"}
          </span>
          {sortConfig.column && (
            <span>
              Sorted by {sortConfig.column} ({sortConfig.direction})
            </span>
          )}
        </div>
      )}
    </div>
  );
}
