"use client";

import { ReactNode } from "react";
import { LucideIcon, Pencil } from "lucide-react";
import { cn } from "@/lib/utils";

interface PropertyRowProps {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
  onEdit?: () => void;
  editable?: boolean;
  className?: string;
}

/**
 * PropertyRow Component
 * =====================
 * Displays a property with icon, label, and value.
 * Shows edit affordance on hover when editable.
 *
 * Specs:
 * - Icon + Name: 16px icon, normal text 14px, gray label (#787774)
 * - Value: Bold text 14px (left-aligned)
 * - Hover on property: Shows edit affordance (pencil icon)
 */
export function PropertyRow({
  icon: Icon,
  label,
  children,
  onEdit,
  editable = true,
  className,
}: PropertyRowProps) {
  return (
    <div
      className={cn(
        "group flex items-start gap-3 py-2 px-2 -mx-2 rounded-md",
        "transition-colors duration-fast",
        editable && "hover:bg-bg-subtle cursor-pointer",
        className
      )}
      onClick={editable ? onEdit : undefined}
      role={editable ? "button" : undefined}
      tabIndex={editable ? 0 : undefined}
      onKeyDown={(e) => {
        if (editable && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onEdit?.();
        }
      }}
    >
      {/* Icon and Label */}
      <div className="flex items-center gap-2 min-w-[140px] flex-shrink-0">
        <Icon size={16} className="text-text-muted flex-shrink-0" />
        <span className="text-sm text-text-muted">{label}</span>
      </div>

      {/* Value */}
      <div className="flex-1 min-w-0 flex items-center gap-2">
        <div className="flex-1 min-w-0">{children}</div>

        {/* Edit indicator */}
        {editable && (
          <Pencil
            size={12}
            className={cn(
              "flex-shrink-0 text-text-subtle",
              "opacity-0 group-hover:opacity-100",
              "transition-opacity duration-fast"
            )}
          />
        )}
      </div>
    </div>
  );
}

/**
 * PropertyValue Component
 * =======================
 * Simple text value display for properties.
 *
 * Specs:
 * - Value: Bold text 14px (left-aligned)
 */
interface PropertyValueProps {
  value: string | number | null | undefined;
  placeholder?: string;
  className?: string;
}

export function PropertyValue({
  value,
  placeholder = "Empty",
  className,
}: PropertyValueProps) {
  const displayValue = value !== null && value !== undefined && value !== ""
    ? String(value)
    : null;

  return (
    <span
      className={cn(
        "text-sm",
        displayValue ? "text-text-secondary font-bold" : "text-text-subtle italic",
        className
      )}
    >
      {displayValue || placeholder}
    </span>
  );
}

/**
 * PropertyGrid Component
 * ======================
 * 2-column grid layout for property rows.
 */
interface PropertyGridProps {
  children: ReactNode;
  columns?: 1 | 2;
  className?: string;
}

export function PropertyGrid({
  children,
  columns = 2,
  className,
}: PropertyGridProps) {
  return (
    <div
      className={cn(
        "grid gap-x-6 gap-y-1",
        columns === 2 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1",
        className
      )}
    >
      {children}
    </div>
  );
}

/**
 * PropertySection Component
 * =========================
 * Section wrapper with header for grouping properties.
 *
 * Specs:
 * - Section header: H3, semibold, 18px, color #37352F
 */
interface PropertySectionProps {
  title: string;
  icon?: LucideIcon;
  children: ReactNode;
  className?: string;
}

export function PropertySection({
  title,
  icon: Icon,
  children,
  className,
}: PropertySectionProps) {
  return (
    <div className={cn("space-y-3", className)}>
      {/* Section header - H3, semibold, 18px */}
      <div className="flex items-center gap-2">
        {Icon && <Icon size={18} className="text-text-muted" />}
        <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
      </div>
      {children}
    </div>
  );
}
