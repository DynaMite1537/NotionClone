"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { FileText, Command } from "lucide-react";
import { cn } from "@/lib/utils";

interface MenuPosition {
  top: number;
  left: number;
}

interface EmptyEditorStateProps {
  onAddBlock: () => void;
  onOpenBlockMenu?: (position: MenuPosition) => void;
  className?: string;
}

/**
 * EmptyEditorState Component
 * ==========================
 * Shown when the editor has no content blocks.
 * Provides guidance and quick action to start editing.
 */
export function EmptyEditorState({
  onAddBlock,
  onOpenBlockMenu,
  className,
}: EmptyEditorStateProps) {
  const slashButtonRef = useRef<HTMLButtonElement>(null);

  const handleOpenMenu = () => {
    if (onOpenBlockMenu && slashButtonRef.current) {
      const rect = slashButtonRef.current.getBoundingClientRect();
      onOpenBlockMenu({
        top: rect.bottom + 4,
        left: rect.left,
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, delay: 0.1 }}
      className={cn(
        "flex flex-col items-center justify-center py-16",
        className
      )}
    >
      {/* Icon */}
      <div className="w-16 h-16 mb-6 flex items-center justify-center rounded-2xl bg-bg-subtle border border-border-subtle">
        <FileText
          size={28}
          className="text-text-subtle"
          strokeWidth={1.5}
        />
      </div>

      {/* Text */}
      <h3 className="text-lg font-semibold text-text-primary mb-2">
        Start writing
      </h3>
      <p className="text-sm text-text-muted text-center max-w-xs mb-6">
        This page is empty. Click below or use keyboard shortcuts to add content.
      </p>

      {/* Quick Actions */}
      <div className="flex flex-col items-center gap-3">
        {/* Click to add */}
        <button
          onClick={onAddBlock}
          className={cn(
            "px-4 py-2.5 rounded-lg",
            "bg-status-blue text-text-inverse",
            "text-sm font-medium",
            "hover:bg-status-blue-text",
            "transition-colors duration-fast",
            "focus:outline-none focus:ring-2 focus:ring-border-focus focus:ring-offset-2"
          )}
        >
          Add a block
        </button>

        {/* Keyboard hint - clickable to open menu */}
        <button
          ref={slashButtonRef}
          onClick={handleOpenMenu}
          className="flex items-center gap-2 text-xs text-text-muted hover:text-text-secondary transition-colors"
        >
          <span>or type</span>
          <kbd className={cn(
            "px-2 py-1 rounded",
            "bg-bg-muted border border-border-subtle",
            "font-mono text-text-secondary"
          )}>
            /
          </kbd>
          <span>for commands</span>
        </button>
      </div>

      {/* Keyboard Shortcuts Reference */}
      <div className="mt-10 pt-6 border-t border-border-subtle">
        <p className="text-xs text-text-subtle mb-3 uppercase tracking-wide font-medium">
          Keyboard shortcuts
        </p>
        <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-xs">
          <ShortcutHint keys={["/"]} description="Open block menu" />
          <ShortcutHint keys={["#"]} description="Heading 1" />
          <ShortcutHint keys={["##"]} description="Heading 2" />
          <ShortcutHint keys={["###"]} description="Heading 3" />
          <ShortcutHint keys={["-"]} description="Bullet list" />
          <ShortcutHint keys={["1."]} description="Numbered list" />
          <ShortcutHint keys={["[]"]} description="To-do" />
          <ShortcutHint keys={[">"]} description="Quote" />
        </div>
      </div>
    </motion.div>
  );
}

/**
 * ShortcutHint Component
 * ======================
 * Displays a keyboard shortcut with description.
 */
interface ShortcutHintProps {
  keys: string[];
  description: string;
}

function ShortcutHint({ keys, description }: ShortcutHintProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-0.5">
        {keys.map((key, i) => (
          <kbd
            key={i}
            className={cn(
              "px-1.5 py-0.5 rounded",
              "bg-bg-muted border border-border-subtle",
              "font-mono text-text-secondary text-[10px]"
            )}
          >
            {key}
          </kbd>
        ))}
      </div>
      <span className="text-text-muted">{description}</span>
    </div>
  );
}
