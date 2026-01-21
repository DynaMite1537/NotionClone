"use client";

import { ReactNode, createContext, useContext } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useViewState, type UseViewStateReturn } from "@/lib/hooks/use-view-state";
import { ViewToggle } from "./ViewToggle";
import { EditorBreadcrumb } from "./Breadcrumb";
import type { DatabaseEntry } from "@/lib/types";

// ========================================
// VIEW CONTEXT
// ========================================

const ViewContext = createContext<UseViewStateReturn | null>(null);

export function useView() {
  const context = useContext(ViewContext);
  if (!context) {
    throw new Error("useView must be used within AppShell");
  }
  return context;
}

// ========================================
// APPSHELL COMPONENT
// ========================================

interface AppShellProps {
  children: ReactNode;
  /** Currently active entry for breadcrumb display */
  activeEntry?: DatabaseEntry | null;
  className?: string;
}

/**
 * AppShell Component
 * ==================
 * Main application layout shell that wraps all views.
 * Provides view state context and renders navigation components.
 */
export function AppShell({ children, activeEntry, className }: AppShellProps) {
  const viewState = useViewState();
  const { currentView, editorOpen, editorOrigin, isHydrated, closeEditor, setView } =
    viewState;

  // Prevent flash of wrong state during hydration
  if (!isHydrated) {
    return (
      <div className={cn("min-h-screen bg-bg-primary", className)}>
        <AppShellSkeleton />
      </div>
    );
  }

  return (
    <ViewContext.Provider value={viewState}>
      <div className={cn("min-h-screen bg-bg-primary", className)}>
        {/* Header */}
        <header
          className={cn(
            "sticky top-0 z-sticky",
            "bg-bg-primary/95 backdrop-blur-sm",
            "border-b border-border"
          )}
        >
          <div className="max-w-[1200px] mx-auto px-8">
            <AnimatePresence mode="wait">
              {editorOpen ? (
                // Editor mode: Show breadcrumb
                <motion.div
                  key="breadcrumb"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="h-14 flex items-center"
                >
                  <EditorBreadcrumb
                    entryTitle={activeEntry?.title || "Untitled"}
                    entryEmoji={activeEntry?.emoji}
                    editorOrigin={editorOrigin}
                    onNavigateBack={closeEditor}
                  />
                </motion.div>
              ) : (
                // List mode: Show view toggle
                <motion.div
                  key="toggle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="h-14 flex items-center"
                >
                  <ViewToggle currentView={currentView} onViewChange={setView} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* Main Content - 32px padding on desktop */}
        <main className="max-w-[1200px] mx-auto px-8 py-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={editorOpen ? "editor" : currentView}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0, 0, 0.2, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </ViewContext.Provider>
  );
}

// ========================================
// SKELETON LOADER
// ========================================

function AppShellSkeleton() {
  return (
    <>
      {/* Header skeleton */}
      <header className="sticky top-0 z-sticky bg-bg-primary border-b border-border">
        <div className="max-w-[1200px] mx-auto px-8">
          <div className="h-14 flex items-center">
            <div className="flex gap-1 p-1 rounded-lg bg-bg-subtle">
              <div className="w-[200px] h-10 rounded-md bg-bg-muted animate-pulse" />
              <div className="w-[200px] h-10 rounded-md bg-bg-muted animate-pulse" />
            </div>
          </div>
        </div>
      </header>

      {/* Content skeleton */}
      <main className="max-w-[1200px] mx-auto px-8 py-8">
        <div className="space-y-4">
          <div className="h-8 w-48 bg-bg-muted rounded animate-pulse" />
          <div className="h-64 w-full bg-bg-subtle rounded-lg animate-pulse" />
        </div>
      </main>
    </>
  );
}

// ========================================
// VIEW PANELS
// ========================================

interface ViewPanelProps {
  children: ReactNode;
  className?: string;
}

/**
 * Panel wrapper for Table view content
 */
export function TableViewPanel({ children, className }: ViewPanelProps) {
  const { currentView, editorOpen } = useView();

  if (editorOpen || currentView !== "table") return null;

  return (
    <div
      id="table-view"
      role="tabpanel"
      aria-labelledby="table-tab"
      className={className}
    >
      {children}
    </div>
  );
}

/**
 * Panel wrapper for Properties (Kanban) view content
 */
export function PropertiesViewPanel({ children, className }: ViewPanelProps) {
  const { currentView, editorOpen } = useView();

  if (editorOpen || currentView !== "properties") return null;

  return (
    <div
      id="properties-view"
      role="tabpanel"
      aria-labelledby="properties-tab"
      className={className}
    >
      {children}
    </div>
  );
}

/**
 * Panel wrapper for Editor view content
 */
export function EditorViewPanel({ children, className }: ViewPanelProps) {
  const { editorOpen } = useView();

  if (!editorOpen) return null;

  return (
    <div id="editor-view" className={className}>
      {children}
    </div>
  );
}

// ========================================
// RE-EXPORTS
// ========================================

export { ViewToggle, ViewToggleCompact } from "./ViewToggle";
export { Breadcrumb, EditorBreadcrumb, BreadcrumbSkeleton } from "./Breadcrumb";
