"use client";

import { useState, useEffect, useCallback } from "react";
import type { ViewType, ViewState, EditorOrigin } from "@/lib/types";

const STORAGE_KEY = "notion-clone-view-state";

const defaultViewState: ViewState = {
  currentView: "table",
  editorOpen: false,
  editorOrigin: null,
  activeEntryId: null,
};

/**
 * Hook for managing view state with localStorage persistence.
 * Handles switching between Table, Properties, and Editor views.
 */
export function useViewState() {
  const [viewState, setViewState] = useState<ViewState>(defaultViewState);
  const [isHydrated, setIsHydrated] = useState(false);

  // Load state from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<ViewState>;
        setViewState((prev) => ({
          ...prev,
          currentView: parsed.currentView ?? prev.currentView,
          // Don't restore editor state - always start fresh
          editorOpen: false,
          editorOrigin: null,
          activeEntryId: null,
        }));
      }
    } catch (error) {
      console.error("Failed to load view state:", error);
    }
    setIsHydrated(true);
  }, []);

  // Persist view preference to localStorage
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          currentView: viewState.currentView,
        })
      );
    } catch (error) {
      console.error("Failed to save view state:", error);
    }
  }, [viewState.currentView, isHydrated]);

  /**
   * Switch to Table view
   */
  const switchToTable = useCallback(() => {
    setViewState((prev) => ({
      ...prev,
      currentView: "table",
      editorOpen: false,
      editorOrigin: null,
      activeEntryId: null,
    }));
  }, []);

  /**
   * Switch to Properties (Kanban) view
   */
  const switchToProperties = useCallback(() => {
    setViewState((prev) => ({
      ...prev,
      currentView: "properties",
      editorOpen: false,
      editorOrigin: null,
      activeEntryId: null,
    }));
  }, []);

  /**
   * Open editor for a specific entry
   */
  const openEditor = useCallback(
    (entryId: string, origin: EditorOrigin = null) => {
      setViewState((prev) => ({
        ...prev,
        editorOpen: true,
        editorOrigin: origin ?? prev.currentView,
        activeEntryId: entryId,
      }));
    },
    []
  );

  /**
   * Close editor and return to previous view
   */
  const closeEditor = useCallback(() => {
    setViewState((prev) => ({
      ...prev,
      editorOpen: false,
      editorOrigin: null,
      activeEntryId: null,
    }));
  }, []);

  /**
   * Toggle between Table and Properties views
   */
  const toggleView = useCallback(() => {
    setViewState((prev) => ({
      ...prev,
      currentView: prev.currentView === "table" ? "properties" : "table",
      editorOpen: false,
      editorOrigin: null,
      activeEntryId: null,
    }));
  }, []);

  /**
   * Set a specific view
   */
  const setView = useCallback((view: ViewType) => {
    setViewState((prev) => ({
      ...prev,
      currentView: view,
      editorOpen: false,
      editorOrigin: null,
      activeEntryId: null,
    }));
  }, []);

  return {
    // State
    viewState,
    isHydrated,
    currentView: viewState.currentView,
    editorOpen: viewState.editorOpen,
    editorOrigin: viewState.editorOrigin,
    activeEntryId: viewState.activeEntryId,

    // Actions
    switchToTable,
    switchToProperties,
    openEditor,
    closeEditor,
    toggleView,
    setView,
  };
}

export type UseViewStateReturn = ReturnType<typeof useViewState>;
