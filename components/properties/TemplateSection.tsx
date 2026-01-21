"use client";

import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BlockContent } from "@/lib/types";

interface TemplateSectionProps {
  title: string;
  emoji: string;
  content: BlockContent[];
  onEdit: () => void;
  className?: string;
}

/**
 * TemplateSection Component
 * =========================
 * Displays template content with header and edit action.
 *
 * Specs:
 * - Template headers: H3, semibold, 18px, with template icon (emoji)
 * - Templates shown in order: Fruit Profile 🥭, Mannam Report 📝, Edu Report 🎓, MN Plan 📋
 */
export function TemplateSection({
  title,
  emoji,
  content,
  onEdit,
  className,
}: TemplateSectionProps) {
  const hasContent = content.length > 0;

  return (
    <div className={cn("space-y-2", className)}>
      {/* Header - H3, semibold, 18px */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl leading-none">{emoji}</span>
          <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
        </div>
        <button
          onClick={onEdit}
          className={cn(
            "flex items-center gap-1.5 px-2 py-1 rounded",
            "text-xs font-medium text-text-muted",
            "hover:text-status-blue hover:bg-status-blue-bg",
            "transition-colors duration-fast"
          )}
        >
          <ExternalLink size={12} />
          Edit in editor
        </button>
      </div>

      {/* Content */}
      <div
        className={cn(
          "p-3 rounded-lg border border-border-subtle",
          "bg-bg-subtle/50"
        )}
      >
        {hasContent ? (
          <div className="space-y-2">
            {content.map((block) => (
              <BlockRenderer key={block.id} block={block} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-text-subtle italic">
            No content yet. Click &quot;Edit in editor&quot; to add content.
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * BlockRenderer Component
 * =======================
 * Renders a single block of content.
 */
interface BlockRendererProps {
  block: BlockContent;
}

function BlockRenderer({ block }: BlockRendererProps) {
  switch (block.type) {
    case "heading1":
      return (
        <h1 className="text-2xl font-bold text-text-primary">{block.content}</h1>
      );
    case "heading2":
      return (
        <h2 className="text-xl font-semibold text-text-primary">
          {block.content}
        </h2>
      );
    case "heading3":
      return (
        <h3 className="text-lg font-semibold text-text-primary">
          {block.content}
        </h3>
      );
    case "paragraph":
      return (
        <p className="text-sm text-text-secondary leading-relaxed">
          {block.content || <span className="text-text-subtle">Empty</span>}
        </p>
      );
    case "bulletList":
      return (
        <ul className="list-disc list-inside text-sm text-text-secondary space-y-1">
          <li>{block.content}</li>
          {block.children?.map((child) => (
            <li key={child.id}>{child.content}</li>
          ))}
        </ul>
      );
    case "numberedList":
      return (
        <ol className="list-decimal list-inside text-sm text-text-secondary space-y-1">
          <li>{block.content}</li>
          {block.children?.map((child) => (
            <li key={child.id}>{child.content}</li>
          ))}
        </ol>
      );
    case "todo":
      return (
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={block.checked}
            readOnly
            className="w-4 h-4 rounded border-border-strong"
          />
          <span
            className={cn(
              "text-sm",
              block.checked
                ? "text-text-muted line-through"
                : "text-text-secondary"
            )}
          >
            {block.content}
          </span>
        </div>
      );
    case "toggle":
      return (
        <details className="text-sm text-text-secondary">
          <summary className="cursor-pointer font-medium">
            {block.content}
          </summary>
          {block.children && (
            <div className="pl-4 mt-2 space-y-1">
              {block.children.map((child) => (
                <BlockRenderer key={child.id} block={child} />
              ))}
            </div>
          )}
        </details>
      );
    case "quote":
      return (
        <blockquote className="border-l-4 border-status-blue pl-4 py-1 text-sm text-text-secondary italic">
          {block.content}
        </blockquote>
      );
    case "divider":
      return <hr className="border-border" />;
    case "code":
      return (
        <pre className="p-3 bg-bg-muted rounded-md text-xs font-mono text-text-secondary overflow-x-auto">
          <code>{block.content}</code>
        </pre>
      );
    default:
      return (
        <p className="text-sm text-text-secondary">{block.content}</p>
      );
  }
}

/**
 * TemplateSectionSkeleton Component
 * =================================
 * Loading skeleton for template section.
 */
export function TemplateSectionSkeleton() {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 bg-bg-muted rounded animate-pulse" />
        <div className="h-5 w-32 bg-bg-muted rounded animate-pulse" />
      </div>
      <div className="p-3 rounded-lg border border-border-subtle bg-bg-subtle/50">
        <div className="space-y-2">
          <div className="h-4 w-full bg-bg-muted rounded animate-pulse" />
          <div className="h-4 w-3/4 bg-bg-muted rounded animate-pulse" />
        </div>
      </div>
    </div>
  );
}
