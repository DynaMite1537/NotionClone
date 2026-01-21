"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  GripVertical,
  Calendar,
  Tag,
  Users,
  FileText,
  Clock,
  BookOpen,
  MapPin,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { withStatusColor } from "@/lib/design-tokens";
import { formatDateTime, formatEntryDate } from "@/lib/stores/database-store";
import { PropertyRow, PropertyValue, PropertyGrid, PropertySection } from "./PropertyRow";
import { TemplateSection } from "./TemplateSection";
import type { DatabaseEntry, StatusValue, Tag as TagType, Weekday } from "@/lib/types";

interface PropertyCardProps {
  entry: DatabaseEntry;
  statusOptions: StatusValue[];
  tagOptions: TagType[];
  bbTeacherOptions: TagType[];
  onUpdate: (id: string, updates: Partial<DatabaseEntry>) => void;
  onNavigate: (entry: DatabaseEntry) => void;
  isDragging?: boolean;
  dragHandleProps?: Record<string, unknown>;
  className?: string;
}

/**
 * PropertyCard Component
 * ======================
 * Expandable card showing entry summary and full properties.
 *
 * Collapsed Specs:
 * - Padding: 20px
 * - Background: #FFFFFF
 * - Shadow: 0 1px 3px rgba(0, 0, 0, 0.08)
 * - Border radius: 8px
 * - Title: Bold, 18px, entry icon left (20px)
 *
 * Expanded Specs:
 * - Shadow: 0 2px 8px rgba(0, 0, 0, 0.12) (elevated)
 *
 * Drag Handle:
 * - Size: 24px height
 * - Cursor: Move cursor on hover
 */
export function PropertyCard({
  entry,
  statusOptions,
  tagOptions,
  bbTeacherOptions,
  onUpdate,
  onNavigate,
  isDragging = false,
  dragHandleProps,
  className,
}: PropertyCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleNavigate = (e: React.MouseEvent) => {
    e.stopPropagation();
    onNavigate(entry);
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{
        opacity: 1,
        y: 0,
        scale: isDragging ? 1.02 : 1,
      }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.2, ease: [0, 0, 0.2, 1] }}
      className={cn(
        "relative bg-bg-primary rounded-lg",
        "transition-shadow duration-normal",
        isExpanded ? "shadow-card-hover" : "shadow-card",
        isHovered && !isExpanded && "shadow-card-hover",
        isDragging && "shadow-card-drag z-50",
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Drag Handle - 24px height */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isHovered || isDragging ? 1 : 0 }}
        className={cn(
          "absolute -left-3 top-5 p-1 rounded h-6",
          "text-text-subtle hover:text-text-muted hover:bg-bg-hover",
          "cursor-grab active:cursor-grabbing",
          "transition-colors duration-fast",
          "flex items-center justify-center"
        )}
        {...dragHandleProps}
      >
        <GripVertical size={20} />
      </motion.div>

      {/* Card Content */}
      <div className="p-5">
        {/* Header */}
        <div
          className="flex items-start justify-between gap-3 cursor-pointer"
          onClick={toggleExpanded}
        >
          {/* Title - Bold, 18px, icon 20px */}
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <span className="text-xl leading-none flex-shrink-0">{entry.emoji}</span>
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-text-primary truncate">
                {entry.title}
              </h3>
              {!isExpanded && (
                <p className="text-xs text-text-muted mt-0.5">
                  Last updated {formatEntryDate(entry.updatedAt)}
                </p>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 flex-shrink-0">
            {/* Open in Editor */}
            <button
              onClick={handleNavigate}
              className={cn(
                "p-1.5 rounded",
                "text-text-muted hover:text-status-blue",
                "hover:bg-status-blue-bg",
                "transition-colors duration-fast"
              )}
              title="Open in editor"
            >
              <ExternalLink size={16} />
            </button>

            {/* Expand/Collapse */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleExpanded();
              }}
              className={cn(
                "p-1.5 rounded",
                "text-text-muted hover:text-text-secondary",
                "hover:bg-bg-hover",
                "transition-colors duration-fast"
              )}
              title={isExpanded ? "Collapse" : "Expand"}
            >
              {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          </div>
        </div>

        {/* Summary Properties (Always Visible) */}
        <div className="mt-4 space-y-2">
          <PropertyGrid columns={2}>
            {/* Status */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-text-muted w-16">Status</span>
              <span
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium"
                style={withStatusColor(entry.status.color)}
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: "var(--status-color)" }}
                />
                <span style={{ color: "var(--status-text)" }}>
                  {entry.status.label}
                </span>
              </span>
            </div>

            {/* Sickle */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-text-muted w-16">Sickle</span>
              <span className="text-sm text-text-secondary font-medium">
                {entry.sickle || "—"}
              </span>
            </div>

            {/* Tags */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-text-muted w-16">Tags</span>
              <div className="flex gap-1 flex-wrap">
                {entry.tags.length > 0 ? (
                  entry.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag.id}
                      className="px-1.5 py-0 rounded text-xs font-medium"
                      style={withStatusColor(tag.color)}
                    >
                      <span style={{ color: "var(--status-text)" }}>
                        {tag.label}
                      </span>
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-text-subtle">—</span>
                )}
                {entry.tags.length > 2 && (
                  <span className="text-xs text-text-muted">
                    +{entry.tags.length - 2}
                  </span>
                )}
              </div>
            </div>

            {/* Last Interaction */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-text-muted w-16">Last</span>
              <span className="text-sm text-text-secondary">
                {entry.lastInteraction
                  ? formatEntryDate(entry.lastInteraction)
                  : "—"}
              </span>
            </div>
          </PropertyGrid>
        </div>

        {/* Expanded Content */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: [0, 0, 0.2, 1] }}
              className="overflow-hidden"
            >
              <div className="pt-4 mt-4 border-t border-border space-y-6">
                {/* Full Properties Panel */}
                <PropertySection title="Properties" icon={FileText}>
                  <PropertyGrid columns={2}>
                    <PropertyRow icon={FileText} label="Sickle" editable>
                      <PropertyValue value={entry.sickle} placeholder="Add sickle" />
                    </PropertyRow>

                    <PropertyRow icon={Users} label="BB Teacher(s)" editable>
                      <div className="flex gap-1 flex-wrap">
                        {entry.bbTeachers.length > 0 ? (
                          entry.bbTeachers.map((teacher) => (
                            <span
                              key={teacher.id}
                              className="px-1.5 py-0 rounded text-xs font-medium"
                              style={withStatusColor(teacher.color)}
                            >
                              <span style={{ color: "var(--status-text)" }}>
                                {teacher.label}
                              </span>
                            </span>
                          ))
                        ) : (
                          <PropertyValue value={null} placeholder="Add teachers" />
                        )}
                      </div>
                    </PropertyRow>

                    <PropertyRow icon={Tag} label="Status" editable>
                      <span
                        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium"
                        style={withStatusColor(entry.status.color)}
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: "var(--status-color)" }}
                        />
                        <span style={{ color: "var(--status-text)" }}>
                          {entry.status.label}
                        </span>
                      </span>
                    </PropertyRow>

                    <PropertyRow icon={Tag} label="Tags" editable>
                      <div className="flex gap-1 flex-wrap">
                        {entry.tags.length > 0 ? (
                          entry.tags.map((tag) => (
                            <span
                              key={tag.id}
                              className="px-1.5 py-0 rounded text-xs font-medium"
                              style={withStatusColor(tag.color)}
                            >
                              <span style={{ color: "var(--status-text)" }}>
                                {tag.label}
                              </span>
                            </span>
                          ))
                        ) : (
                          <PropertyValue value={null} placeholder="Add tags" />
                        )}
                      </div>
                    </PropertyRow>

                    <PropertyRow icon={Calendar} label="Last Interaction" editable>
                      <PropertyValue
                        value={entry.lastInteraction ? formatDateTime(entry.lastInteraction) : null}
                        placeholder="Set date"
                      />
                    </PropertyRow>

                    <PropertyRow icon={MapPin} label="Center Days" editable>
                      <div className="flex gap-1 flex-wrap">
                        {entry.centerDays.length > 0 ? (
                          entry.centerDays.map((day) => (
                            <span
                              key={day}
                              className="px-1.5 py-0 rounded text-xs font-medium bg-bg-muted text-text-secondary"
                            >
                              {day}
                            </span>
                          ))
                        ) : (
                          <PropertyValue value={null} placeholder="Set days" />
                        )}
                      </div>
                    </PropertyRow>

                    <PropertyRow icon={BookOpen} label="Completed Lessons" editable>
                      <PropertyValue value={entry.completedLessons} />
                    </PropertyRow>

                    <PropertyRow icon={Clock} label="Created" editable={false}>
                      <PropertyValue value={formatDateTime(entry.createdAt)} />
                    </PropertyRow>
                  </PropertyGrid>
                </PropertySection>

                {/* Template Sections */}
                <TemplateSection
                  title="Fruit Profile"
                  emoji="🥭"
                  content={entry.templates.fruitProfile}
                  onEdit={() => onNavigate(entry)}
                />

                <TemplateSection
                  title="Mannam Report"
                  emoji="📝"
                  content={entry.templates.mannamReport}
                  onEdit={() => onNavigate(entry)}
                />

                <TemplateSection
                  title="Edu Report"
                  emoji="🎓"
                  content={entry.templates.eduReport}
                  onEdit={() => onNavigate(entry)}
                />

                <TemplateSection
                  title="MN Plan"
                  emoji="📋"
                  content={entry.templates.mnPlan}
                  onEdit={() => onNavigate(entry)}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/**
 * PropertyCardSkeleton Component
 * ==============================
 * Loading skeleton for property card.
 */
export function PropertyCardSkeleton() {
  return (
    <div className="bg-bg-primary rounded-lg shadow-card p-5">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 bg-bg-muted rounded animate-pulse" />
        <div className="flex-1 space-y-2">
          <div className="h-5 w-48 bg-bg-muted rounded animate-pulse" />
          <div className="h-3 w-32 bg-bg-muted rounded animate-pulse" />
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="h-6 bg-bg-muted rounded animate-pulse" />
        <div className="h-6 bg-bg-muted rounded animate-pulse" />
        <div className="h-6 bg-bg-muted rounded animate-pulse" />
        <div className="h-6 bg-bg-muted rounded animate-pulse" />
      </div>
    </div>
  );
}
