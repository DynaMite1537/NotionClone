"use client";

import {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  X,
  ArrowUp,
  ArrowDown,
  Replace,
  ReplaceAll,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { BlockContent } from "@/lib/types";

// ========================================
// TYPES
// ========================================

export interface SearchMatch {
  blockId: string;
  blockIndex: number;
  startIndex: number;
  endIndex: number;
  text: string;
}

export interface FindReplaceState {
  isOpen: boolean;
  searchTerm: string;
  replaceTerm: string;
  matches: SearchMatch[];
  currentMatchIndex: number;
  caseSensitive: boolean;
}

interface FindReplaceModalProps {
  isOpen: boolean;
  blocks: BlockContent[];
  onClose: () => void;
  onReplace: (blockId: string, startIndex: number, endIndex: number, newText: string) => void;
  onReplaceAll: (searchTerm: string, replaceTerm: string) => void;
  onHighlightMatch: (match: SearchMatch | null) => void;
  className?: string;
}

// ========================================
// FIND REPLACE MODAL COMPONENT
// ========================================

/**
 * FindReplaceModal Component
 * ==========================
 * Modal for finding and replacing text in the editor.
 * Appears when user presses Cmd/Ctrl+F.
 */
export function FindReplaceModal({
  isOpen,
  blocks,
  onClose,
  onReplace,
  onReplaceAll,
  onHighlightMatch,
  className,
}: FindReplaceModalProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [replaceTerm, setReplaceTerm] = useState("");
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const [caseSensitive, setCaseSensitive] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Find all matches in blocks
  const matches = useMemo(() => {
    if (!searchTerm.trim()) return [];

    const foundMatches: SearchMatch[] = [];
    const searchFor = caseSensitive ? searchTerm : searchTerm.toLowerCase();

    blocks.forEach((block, blockIndex) => {
      if (!block.content) return;

      const content = caseSensitive ? block.content : block.content.toLowerCase();
      let startIndex = 0;

      while (true) {
        const foundIndex = content.indexOf(searchFor, startIndex);
        if (foundIndex === -1) break;

        foundMatches.push({
          blockId: block.id,
          blockIndex,
          startIndex: foundIndex,
          endIndex: foundIndex + searchTerm.length,
          text: block.content.slice(foundIndex, foundIndex + searchTerm.length),
        });

        startIndex = foundIndex + 1;
      }
    });

    return foundMatches;
  }, [blocks, searchTerm, caseSensitive]);

  // Reset current match index when matches change
  useEffect(() => {
    if (matches.length > 0) {
      setCurrentMatchIndex(0);
    }
  }, [matches.length, searchTerm]);

  // Focus search input when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }, 10);
    } else {
      // Reset state when closing
      setSearchTerm("");
      setReplaceTerm("");
      setCurrentMatchIndex(0);
      onHighlightMatch(null);
    }
  }, [isOpen, onHighlightMatch]);

  // Update highlighted match
  useEffect(() => {
    if (matches.length > 0 && currentMatchIndex < matches.length) {
      onHighlightMatch(matches[currentMatchIndex]);
    } else {
      onHighlightMatch(null);
    }
  }, [matches, currentMatchIndex, onHighlightMatch]);

  // Navigate to next match
  const goToNextMatch = useCallback(() => {
    if (matches.length === 0) return;
    setCurrentMatchIndex((prev) => (prev + 1) % matches.length);
  }, [matches.length]);

  // Navigate to previous match
  const goToPreviousMatch = useCallback(() => {
    if (matches.length === 0) return;
    setCurrentMatchIndex((prev) =>
      prev === 0 ? matches.length - 1 : prev - 1
    );
  }, [matches.length]);

  // Replace current match
  const handleReplace = useCallback(() => {
    if (matches.length === 0 || !matches[currentMatchIndex]) return;

    const match = matches[currentMatchIndex];
    onReplace(match.blockId, match.startIndex, match.endIndex, replaceTerm);

    // Move to next match (or stay at current if it's the last one)
    if (currentMatchIndex >= matches.length - 1) {
      setCurrentMatchIndex(Math.max(0, matches.length - 2));
    }
  }, [matches, currentMatchIndex, replaceTerm, onReplace]);

  // Replace all matches
  const handleReplaceAll = useCallback(() => {
    if (matches.length === 0 || !searchTerm) return;
    onReplaceAll(searchTerm, replaceTerm);
    setCurrentMatchIndex(0);
  }, [matches.length, searchTerm, replaceTerm, onReplaceAll]);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (e.shiftKey) {
          goToPreviousMatch();
        } else {
          goToNextMatch();
        }
      } else if (e.key === "F3") {
        e.preventDefault();
        if (e.shiftKey) {
          goToPreviousMatch();
        } else {
          goToNextMatch();
        }
      }
    },
    [onClose, goToNextMatch, goToPreviousMatch]
  );

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -8, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.98 }}
        transition={{ duration: 0.15 }}
        className={cn(
          "fixed z-modal",
          "top-4 right-4",
          "w-[400px]",
          "bg-bg-primary rounded-lg",
          "border border-border",
          className
        )}
        style={{
          boxShadow: "0 4px 16px rgba(0, 0, 0, 0.16)",
        }}
        onKeyDown={handleKeyDown}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <div className="flex items-center gap-2">
            <Search size={16} className="text-text-muted" />
            <span className="text-sm font-medium text-text-primary">
              Find and Replace
            </span>
          </div>
          <button
            onClick={onClose}
            className={cn(
              "p-1 rounded",
              "text-text-muted hover:text-text-secondary",
              "hover:bg-bg-hover",
              "transition-colors"
            )}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          {/* Search Input */}
          <div className="relative">
            <input
              ref={searchInputRef}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Find..."
              className={cn(
                "w-full h-9 px-3 py-2",
                "bg-bg-primary rounded-md",
                "text-sm text-text-primary",
                "placeholder:text-text-muted",
                "border border-border",
                "outline-none",
                "focus:border-border-focus focus:ring-2 focus:ring-border-focus/20",
                "transition-colors"
              )}
            />
            {/* Case sensitivity toggle */}
            <button
              onClick={() => setCaseSensitive(!caseSensitive)}
              className={cn(
                "absolute right-2 top-1/2 -translate-y-1/2",
                "px-1.5 py-0.5 rounded text-xs font-medium",
                "transition-colors",
                caseSensitive
                  ? "bg-status-blue text-white"
                  : "bg-bg-muted text-text-muted hover:text-text-secondary"
              )}
              title="Match case"
            >
              Aa
            </button>
          </div>

          {/* Replace Input */}
          <div className="relative">
            <input
              type="text"
              value={replaceTerm}
              onChange={(e) => setReplaceTerm(e.target.value)}
              placeholder="Replace with..."
              className={cn(
                "w-full h-9 px-3 py-2",
                "bg-bg-primary rounded-md",
                "text-sm text-text-primary",
                "placeholder:text-text-muted",
                "border border-border",
                "outline-none",
                "focus:border-border-focus focus:ring-2 focus:ring-border-focus/20",
                "transition-colors"
              )}
            />
          </div>

          {/* Match Count & Navigation */}
          <div className="flex items-center justify-between">
            {/* Match Count */}
            <span className="text-[13px] text-text-muted">
              {matches.length > 0
                ? `${currentMatchIndex + 1} of ${matches.length} matches`
                : searchTerm
                ? "No matches"
                : "Type to search"}
            </span>

            {/* Navigation Buttons */}
            <div className="flex items-center gap-1">
              <button
                onClick={goToPreviousMatch}
                disabled={matches.length === 0}
                className={cn(
                  "w-8 h-8 flex items-center justify-center rounded",
                  "text-text-secondary",
                  "hover:bg-bg-hover",
                  "disabled:opacity-40 disabled:cursor-not-allowed",
                  "transition-colors"
                )}
                aria-label="Previous match"
                title="Previous match (Shift+Enter)"
              >
                <ArrowUp size={16} />
              </button>
              <button
                onClick={goToNextMatch}
                disabled={matches.length === 0}
                className={cn(
                  "w-8 h-8 flex items-center justify-center rounded",
                  "text-text-secondary",
                  "hover:bg-bg-hover",
                  "disabled:opacity-40 disabled:cursor-not-allowed",
                  "transition-colors"
                )}
                aria-label="Next match"
                title="Next match (Enter)"
              >
                <ArrowDown size={16} />
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 pt-2 border-t border-border">
            <button
              onClick={handleReplace}
              disabled={matches.length === 0}
              className={cn(
                "flex-1 h-8 px-4 rounded",
                "text-sm font-medium",
                "bg-status-blue text-white",
                "hover:bg-status-blue-text",
                "disabled:opacity-40 disabled:cursor-not-allowed",
                "transition-colors"
              )}
            >
              Replace
            </button>
            <button
              onClick={handleReplaceAll}
              disabled={matches.length === 0}
              className={cn(
                "flex-1 h-8 px-4 rounded",
                "text-sm font-medium",
                "bg-status-blue text-white",
                "hover:bg-status-blue-text",
                "disabled:opacity-40 disabled:cursor-not-allowed",
                "transition-colors"
              )}
            >
              Replace all
            </button>
          </div>
        </div>

        {/* Keyboard Shortcuts Help */}
        <div className="px-4 py-2 border-t border-border bg-bg-subtle rounded-b-lg">
          <div className="flex items-center gap-4 text-[11px] text-text-muted">
            <span>
              <kbd className="px-1 py-0.5 bg-bg-muted rounded text-[10px]">Enter</kbd>{" "}
              Next
            </span>
            <span>
              <kbd className="px-1 py-0.5 bg-bg-muted rounded text-[10px]">Shift+Enter</kbd>{" "}
              Previous
            </span>
            <span>
              <kbd className="px-1 py-0.5 bg-bg-muted rounded text-[10px]">Esc</kbd>{" "}
              Close
            </span>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// ========================================
// USE FIND REPLACE HOOK
// ========================================

interface UseFindReplaceOptions {
  blocks: BlockContent[];
  onUpdateBlock: (blockId: string, content: string) => void;
}

interface UseFindReplaceReturn {
  isOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  currentMatch: SearchMatch | null;
  allMatches: SearchMatch[];
  searchTerm: string;
  handleReplace: (blockId: string, startIndex: number, endIndex: number, newText: string) => void;
  handleReplaceAll: (searchTerm: string, replaceTerm: string) => void;
  setCurrentMatch: (match: SearchMatch | null) => void;
}

/**
 * useFindReplace Hook
 * ===================
 * Manages find/replace modal state and operations.
 */
export function useFindReplace({
  blocks,
  onUpdateBlock,
}: UseFindReplaceOptions): UseFindReplaceReturn {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMatch, setCurrentMatch] = useState<SearchMatch | null>(null);
  const [allMatches, setAllMatches] = useState<SearchMatch[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  const openModal = useCallback(() => {
    setIsOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setIsOpen(false);
    setCurrentMatch(null);
    setAllMatches([]);
    setSearchTerm("");
  }, []);

  // Replace a single match
  const handleReplace = useCallback(
    (blockId: string, startIndex: number, endIndex: number, newText: string) => {
      const block = blocks.find((b) => b.id === blockId);
      if (!block) return;

      const newContent =
        block.content.slice(0, startIndex) +
        newText +
        block.content.slice(endIndex);

      onUpdateBlock(blockId, newContent);
    },
    [blocks, onUpdateBlock]
  );

  // Replace all matches
  const handleReplaceAll = useCallback(
    (searchFor: string, replaceWith: string) => {
      if (!searchFor) return;

      // Process blocks in reverse order to avoid index shifting issues
      const blockUpdates = new Map<string, string>();

      blocks.forEach((block) => {
        if (!block.content) return;

        // Replace all occurrences in this block
        const regex = new RegExp(escapeRegExp(searchFor), "gi");
        const newContent = block.content.replace(regex, replaceWith);

        if (newContent !== block.content) {
          blockUpdates.set(block.id, newContent);
        }
      });

      // Apply all updates
      blockUpdates.forEach((newContent, blockId) => {
        onUpdateBlock(blockId, newContent);
      });
    },
    [blocks, onUpdateBlock]
  );

  // Global keyboard shortcut handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + F to open
      if ((e.metaKey || e.ctrlKey) && e.key === "f") {
        e.preventDefault();
        openModal();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [openModal]);

  return {
    isOpen,
    openModal,
    closeModal,
    currentMatch,
    allMatches,
    searchTerm,
    handleReplace,
    handleReplaceAll,
    setCurrentMatch,
  };
}

// ========================================
// HIGHLIGHT COMPONENT
// ========================================

interface HighlightedContentProps {
  content: string;
  matches: SearchMatch[];
  currentMatchIndex: number;
  blockId: string;
}

/**
 * HighlightedContent Component
 * ============================
 * Renders content with search matches highlighted.
 */
export function HighlightedContent({
  content,
  matches,
  currentMatchIndex,
  blockId,
}: HighlightedContentProps) {
  // Filter matches for this block
  const blockMatches = matches.filter((m) => m.blockId === blockId);

  if (blockMatches.length === 0) {
    return <>{content}</>;
  }

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;

  // Sort matches by start index
  const sortedMatches = [...blockMatches].sort(
    (a, b) => a.startIndex - b.startIndex
  );

  sortedMatches.forEach((match, i) => {
    // Find the global index of this match
    const globalIndex = matches.findIndex(
      (m) => m.blockId === match.blockId && m.startIndex === match.startIndex
    );
    const isCurrentMatch = globalIndex === currentMatchIndex;

    // Add text before this match
    if (match.startIndex > lastIndex) {
      parts.push(
        <span key={`text-${i}`}>{content.slice(lastIndex, match.startIndex)}</span>
      );
    }

    // Add highlighted match
    parts.push(
      <span
        key={`match-${i}`}
        className={cn(
          "rounded-sm",
          isCurrentMatch
            ? "bg-orange-400 animate-pulse"
            : "bg-yellow-200"
        )}
        style={{
          backgroundColor: isCurrentMatch ? "#FF8C00" : "#FFE066",
        }}
      >
        {content.slice(match.startIndex, match.endIndex)}
      </span>
    );

    lastIndex = match.endIndex;
  });

  // Add remaining text
  if (lastIndex < content.length) {
    parts.push(<span key="text-end">{content.slice(lastIndex)}</span>);
  }

  return <>{parts}</>;
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Escapes special regex characters in a string.
 */
function escapeRegExp(string: string): string {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
