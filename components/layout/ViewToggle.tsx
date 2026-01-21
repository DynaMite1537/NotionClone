"use client";

import { motion } from "framer-motion";
import { Table2, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ViewType } from "@/lib/types";

interface ViewToggleProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  className?: string;
}

interface TabConfig {
  id: ViewType;
  label: string;
  icon: typeof Table2;
}

const tabs: TabConfig[] = [
  { id: "table", label: "Table View", icon: Table2 },
  { id: "properties", label: "Properties View", icon: LayoutGrid },
];

/**
 * ViewToggle Component
 * ====================
 * Tab-style toggle for switching between Table and Properties views.
 *
 * Specs:
 * - Width: 200px each tab
 * - Height: 40px
 * - Gap: 4px between tabs
 * - Active: Bold text, blue underline, background #F7F7F5
 * - Inactive: Normal text, no underline, transparent background
 * - Hover: Gray background, cursor pointer
 */
export function ViewToggle({
  currentView,
  onViewChange,
  className,
}: ViewToggleProps) {
  return (
    <div
      className={cn("relative inline-flex items-center gap-1", className)}
      role="tablist"
      aria-label="View selection"
    >
      {tabs.map((tab) => {
        const isActive = currentView === tab.id;
        const Icon = tab.icon;

        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            aria-controls={`${tab.id}-view`}
            onClick={() => onViewChange(tab.id)}
            className={cn(
              "relative flex items-center justify-center gap-2 h-10 w-[200px]",
              "text-sm transition-colors duration-fast ease-out cursor-pointer",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus focus-visible:ring-offset-2",
              isActive
                ? "bg-bg-subtle text-text-primary font-bold"
                : "bg-transparent text-text-muted font-normal hover:bg-bg-hover hover:text-text-secondary"
            )}
          >
            {/* Tab content */}
            <span className="relative z-10 flex items-center gap-2">
              <Icon
                size={16}
                className={cn(
                  "transition-colors duration-fast",
                  isActive ? "text-status-blue" : "text-text-subtle"
                )}
              />
              <span>{tab.label}</span>
            </span>

            {/* Active underline indicator */}
            {isActive && (
              <motion.div
                layoutId="activeUnderline"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-status-blue"
                initial={false}
                transition={{
                  type: "spring",
                  stiffness: 500,
                  damping: 35,
                }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Compact version of ViewToggle for smaller spaces
 */
export function ViewToggleCompact({
  currentView,
  onViewChange,
  className,
}: ViewToggleProps) {
  return (
    <div
      className={cn(
        "relative inline-flex items-center gap-0.5 p-0.5 rounded-md bg-bg-subtle",
        className
      )}
      role="tablist"
      aria-label="View selection"
    >
      {tabs.map((tab) => {
        const isActive = currentView === tab.id;
        const Icon = tab.icon;

        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            aria-controls={`${tab.id}-view`}
            onClick={() => onViewChange(tab.id)}
            title={tab.label}
            className={cn(
              "relative flex items-center justify-center p-2 rounded",
              "transition-colors duration-fast ease-out",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus",
              isActive
                ? "text-status-blue bg-bg-primary shadow-xs"
                : "text-text-muted hover:text-text-secondary hover:bg-bg-hover"
            )}
          >
            <Icon size={18} />
          </button>
        );
      })}
    </div>
  );
}
