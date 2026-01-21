"use client";

import { ArrowUp, ArrowDown, ArrowUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SortConfig, DatabaseEntry } from "@/lib/types";

interface ColumnDef {
  key: keyof DatabaseEntry | "checkbox" | "actions";
  label: string;
  width: string;
  sortable: boolean;
  align?: "left" | "center" | "right";
}

export const tableColumns: ColumnDef[] = [
  { key: "title", label: "Title", width: "flex-1 min-w-[200px]", sortable: true, align: "left" },
  { key: "status", label: "Status", width: "w-[120px]", sortable: true, align: "left" },
  { key: "tags", label: "Tags", width: "w-[180px]", sortable: false, align: "left" },
  { key: "date", label: "Date", width: "w-[140px]", sortable: true, align: "left" },
  { key: "checkbox", label: "Done", width: "w-[80px]", sortable: false, align: "center" },
  { key: "actions", label: "", width: "w-[80px]", sortable: false, align: "center" },
];

interface TableHeaderProps {
  sortConfig: SortConfig;
  onSort: (column: keyof DatabaseEntry) => void;
  className?: string;
}

/**
 * TableHeader Component
 * =====================
 * Sticky table header with sortable columns.
 *
 * Specs:
 * - Font: Semibold, 13px, uppercase, color #37352F
 * - Background: #F7F7F5
 * - Border bottom: 1px solid #E9E9E8
 * - Sort icon: 16px SVG, gray default, blue on active
 * - Hover: #F0F0EF background, cursor pointer
 */
export function TableHeader({ sortConfig, onSort, className }: TableHeaderProps) {
  return (
    <div
      className={cn(
        "sticky top-0 z-elevated",
        "flex items-center h-9",
        "bg-bg-subtle border-b border-border",
        className
      )}
      role="row"
    >
      {tableColumns.map((column) => {
        const isSorted = sortConfig.column === column.key;
        const canSort = column.sortable;

        return (
          <div
            key={column.key}
            role="columnheader"
            aria-sort={
              isSorted
                ? sortConfig.direction === "asc"
                  ? "ascending"
                  : "descending"
                : undefined
            }
            className={cn(
              column.width,
              "flex items-center gap-1.5 px-3 h-full",
              "text-[13px] font-semibold uppercase tracking-wide text-text-primary",
              canSort && "cursor-pointer hover:bg-bg-muted transition-colors duration-fast",
              column.align === "center" && "justify-center",
              column.align === "right" && "justify-end"
            )}
            onClick={() => canSort && onSort(column.key as keyof DatabaseEntry)}
          >
            <span>{column.label}</span>

            {/* Sort icon - 16px */}
            {canSort && (
              <span
                className={cn(
                  "transition-colors duration-fast",
                  isSorted ? "text-status-blue" : "text-text-subtle"
                )}
              >
                {isSorted ? (
                  sortConfig.direction === "asc" ? (
                    <ArrowUp size={16} />
                  ) : (
                    <ArrowDown size={16} />
                  )
                ) : (
                  <ArrowUpDown size={16} className="opacity-0 group-hover:opacity-100" />
                )}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Get column width class by key
 */
export function getColumnWidth(key: string): string {
  const column = tableColumns.find((c) => c.key === key);
  return column?.width || "";
}
