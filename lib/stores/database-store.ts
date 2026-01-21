"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { v4 as uuid } from "uuid";
import type {
  DatabaseEntry,
  StatusValue,
  Tag,
  SortConfig,
  Weekday,
  EntryTemplates,
  BlockContent,
} from "@/lib/types";
import { statusColors, type StatusColor } from "@/lib/design-tokens";

// ========================================
// STORAGE KEY
// ========================================

const STORAGE_KEY = "notion-clone-database";

// ========================================
// DEFAULT STATUS OPTIONS
// ========================================

export const defaultStatusOptions: StatusValue[] = [
  { id: "status-1", label: "To Do", color: "gray" },
  { id: "status-2", label: "In Progress", color: "blue" },
  { id: "status-3", label: "In Review", color: "purple" },
  { id: "status-4", label: "Done", color: "green" },
  { id: "status-5", label: "Blocked", color: "red" },
];

// ========================================
// DEFAULT TAGS
// ========================================

export const defaultTags: Tag[] = [
  { id: "tag-1", label: "Important", color: "red" },
  { id: "tag-2", label: "Meeting", color: "purple" },
  { id: "tag-3", label: "Research", color: "blue" },
  { id: "tag-4", label: "Design", color: "pink" },
  { id: "tag-5", label: "Development", color: "green" },
  { id: "tag-6", label: "Bug", color: "orange" },
  { id: "tag-7", label: "Feature", color: "blue" },
  { id: "tag-8", label: "Documentation", color: "yellow" },
];

// ========================================
// DEFAULT BB TEACHERS
// ========================================

export const defaultBBTeachers: Tag[] = [
  { id: "teacher-1", label: "Sarah Kim", color: "blue" },
  { id: "teacher-2", label: "James Park", color: "green" },
  { id: "teacher-3", label: "Emily Chen", color: "purple" },
  { id: "teacher-4", label: "Michael Lee", color: "orange" },
  { id: "teacher-5", label: "Jessica Wang", color: "pink" },
];

// ========================================
// DEFAULT TEMPLATES
// ========================================

export const defaultTemplates: EntryTemplates = {
  fruitProfile: [],
  mannamReport: [],
  eduReport: [],
  mnPlan: [],
};

// ========================================
// SAMPLE DATA
// ========================================

const sampleEmojis = ["🚀", "📝", "💡", "🎯", "📊", "🔧", "✨", "📅", "🎨", "🔍"];
const sampleSickles = ["Apple", "Banana", "Cherry", "Dragon", "Elder", "Fig", "Grape", "Honey"];

function generateSampleTemplateContent(title: string): BlockContent[] {
  return [
    {
      id: uuid(),
      type: "paragraph",
      content: `This is the ${title} content. Click to edit or expand in the full editor.`,
    },
  ];
}

export function generateSampleEntries(): DatabaseEntry[] {
  const now = new Date();

  return [
    {
      id: uuid(),
      title: "Project Kickoff Meeting",
      emoji: "🚀",
      status: defaultStatusOptions[1], // In Progress
      tags: [defaultTags[0], defaultTags[1]], // Important, Meeting
      date: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      done: false,
      sickle: "Apple",
      bbTeachers: [defaultBBTeachers[0], defaultBBTeachers[1]],
      lastInteraction: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      centerDays: ["Mon", "Wed", "Fri"],
      completedLessons: 12,
      templates: {
        fruitProfile: generateSampleTemplateContent("Fruit Profile"),
        mannamReport: generateSampleTemplateContent("Mannam Report"),
        eduReport: generateSampleTemplateContent("Edu Report"),
        mnPlan: generateSampleTemplateContent("MN Plan"),
      },
      createdAt: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      content: [],
    },
    {
      id: uuid(),
      title: "Design System Documentation",
      emoji: "🎨",
      status: defaultStatusOptions[3], // Done
      tags: [defaultTags[3], defaultTags[7]], // Design, Documentation
      date: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      done: true,
      sickle: "Banana",
      bbTeachers: [defaultBBTeachers[2]],
      lastInteraction: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      centerDays: ["Tue", "Thu"],
      completedLessons: 24,
      templates: {
        fruitProfile: generateSampleTemplateContent("Fruit Profile"),
        mannamReport: generateSampleTemplateContent("Mannam Report"),
        eduReport: generateSampleTemplateContent("Edu Report"),
        mnPlan: generateSampleTemplateContent("MN Plan"),
      },
      createdAt: new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      content: [],
    },
    {
      id: uuid(),
      title: "API Integration Research",
      emoji: "🔍",
      status: defaultStatusOptions[2], // In Review
      tags: [defaultTags[2], defaultTags[4]], // Research, Development
      date: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      done: false,
      sickle: "Cherry",
      bbTeachers: [defaultBBTeachers[0], defaultBBTeachers[3]],
      lastInteraction: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      centerDays: ["Mon", "Tue", "Wed", "Thu", "Fri"],
      completedLessons: 8,
      templates: {
        fruitProfile: generateSampleTemplateContent("Fruit Profile"),
        mannamReport: generateSampleTemplateContent("Mannam Report"),
        eduReport: generateSampleTemplateContent("Edu Report"),
        mnPlan: generateSampleTemplateContent("MN Plan"),
      },
      createdAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      content: [],
    },
    {
      id: uuid(),
      title: "Fix Authentication Bug",
      emoji: "🔧",
      status: defaultStatusOptions[4], // Blocked
      tags: [defaultTags[0], defaultTags[5]], // Important, Bug
      date: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      done: false,
      sickle: "Dragon",
      bbTeachers: [defaultBBTeachers[1]],
      lastInteraction: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      centerDays: ["Sat"],
      completedLessons: 3,
      templates: {
        fruitProfile: generateSampleTemplateContent("Fruit Profile"),
        mannamReport: generateSampleTemplateContent("Mannam Report"),
        eduReport: generateSampleTemplateContent("Edu Report"),
        mnPlan: generateSampleTemplateContent("MN Plan"),
      },
      createdAt: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      content: [],
    },
    {
      id: uuid(),
      title: "User Dashboard Feature",
      emoji: "📊",
      status: defaultStatusOptions[0], // To Do
      tags: [defaultTags[6], defaultTags[3]], // Feature, Design
      date: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      done: false,
      sickle: "Elder",
      bbTeachers: [defaultBBTeachers[2], defaultBBTeachers[4]],
      lastInteraction: null,
      centerDays: ["Mon", "Wed"],
      completedLessons: 0,
      templates: {
        fruitProfile: generateSampleTemplateContent("Fruit Profile"),
        mannamReport: generateSampleTemplateContent("Mannam Report"),
        eduReport: generateSampleTemplateContent("Edu Report"),
        mnPlan: generateSampleTemplateContent("MN Plan"),
      },
      createdAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      content: [],
    },
    {
      id: uuid(),
      title: "Weekly Team Sync",
      emoji: "📅",
      status: defaultStatusOptions[1], // In Progress
      tags: [defaultTags[1]], // Meeting
      date: new Date(now.getTime()).toISOString().split("T")[0],
      done: false,
      sickle: "Fig",
      bbTeachers: [defaultBBTeachers[0], defaultBBTeachers[1], defaultBBTeachers[2]],
      lastInteraction: new Date().toISOString(),
      centerDays: ["Tue", "Thu", "Sat"],
      completedLessons: 45,
      templates: {
        fruitProfile: generateSampleTemplateContent("Fruit Profile"),
        mannamReport: generateSampleTemplateContent("Mannam Report"),
        eduReport: generateSampleTemplateContent("Edu Report"),
        mnPlan: generateSampleTemplateContent("MN Plan"),
      },
      createdAt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date().toISOString(),
      content: [],
    },
    {
      id: uuid(),
      title: "Performance Optimization",
      emoji: "✨",
      status: defaultStatusOptions[0], // To Do
      tags: [defaultTags[4], defaultTags[2]], // Development, Research
      date: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      done: false,
      sickle: "Grape",
      bbTeachers: [defaultBBTeachers[3]],
      lastInteraction: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      centerDays: ["Mon", "Fri"],
      completedLessons: 5,
      templates: {
        fruitProfile: generateSampleTemplateContent("Fruit Profile"),
        mannamReport: generateSampleTemplateContent("Mannam Report"),
        eduReport: generateSampleTemplateContent("Edu Report"),
        mnPlan: generateSampleTemplateContent("MN Plan"),
      },
      createdAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      content: [],
    },
    {
      id: uuid(),
      title: "Mobile App Wireframes",
      emoji: "💡",
      status: defaultStatusOptions[3], // Done
      tags: [defaultTags[3], defaultTags[6]], // Design, Feature
      date: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      done: true,
      sickle: "Honey",
      bbTeachers: [defaultBBTeachers[4]],
      lastInteraction: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      centerDays: ["Wed", "Sun"],
      completedLessons: 18,
      templates: {
        fruitProfile: generateSampleTemplateContent("Fruit Profile"),
        mannamReport: generateSampleTemplateContent("Mannam Report"),
        eduReport: generateSampleTemplateContent("Edu Report"),
        mnPlan: generateSampleTemplateContent("MN Plan"),
      },
      createdAt: new Date(now.getTime() - 21 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString(),
      content: [],
    },
  ];
}

// ========================================
// DATABASE HOOK
// ========================================

export interface UseDatabaseOptions {
  initialSort?: SortConfig;
}

export function useDatabase(options: UseDatabaseOptions = {}) {
  const [entries, setEntries] = useState<DatabaseEntry[]>([]);
  const [statusOptions] = useState<StatusValue[]>(defaultStatusOptions);
  const [tagOptions] = useState<Tag[]>(defaultTags);
  const [bbTeacherOptions] = useState<Tag[]>(defaultBBTeachers);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortConfig, setSortConfig] = useState<SortConfig>(
    options.initialSort ?? { column: null, direction: "asc" }
  );
  const [isHydrated, setIsHydrated] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.entries && parsed.entries.length > 0) {
          // Ensure all entries have new properties (migration)
          const migratedEntries = parsed.entries.map((entry: Partial<DatabaseEntry>) => ({
            ...entry,
            sickle: entry.sickle ?? "",
            bbTeachers: entry.bbTeachers ?? [],
            lastInteraction: entry.lastInteraction ?? null,
            centerDays: entry.centerDays ?? [],
            completedLessons: entry.completedLessons ?? 0,
            templates: entry.templates ?? defaultTemplates,
          }));
          setEntries(migratedEntries);
        } else {
          setEntries(generateSampleEntries());
        }
      } else {
        setEntries(generateSampleEntries());
      }
    } catch (error) {
      console.error("Failed to load database:", error);
      setEntries(generateSampleEntries());
    }
    setIsHydrated(true);
  }, []);

  // Persist to localStorage
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          entries,
          lastModified: new Date().toISOString(),
        })
      );
    } catch (error) {
      console.error("Failed to save database:", error);
    }
  }, [entries, isHydrated]);

  // ========================================
  // FILTERING
  // ========================================

  const filteredEntries = useMemo(() => {
    if (!searchQuery.trim()) return entries;

    const query = searchQuery.toLowerCase().trim();
    return entries.filter((entry) => {
      const titleMatch = entry.title.toLowerCase().includes(query);
      const tagMatch = entry.tags.some((tag) =>
        tag.label.toLowerCase().includes(query)
      );
      const statusMatch = entry.status.label.toLowerCase().includes(query);
      const sickleMatch = entry.sickle?.toLowerCase().includes(query);
      const teacherMatch = entry.bbTeachers?.some((t) =>
        t.label.toLowerCase().includes(query)
      );
      return titleMatch || tagMatch || statusMatch || sickleMatch || teacherMatch;
    });
  }, [entries, searchQuery]);

  // ========================================
  // SORTING
  // ========================================

  const sortedEntries = useMemo(() => {
    if (!sortConfig.column) return filteredEntries;

    return [...filteredEntries].sort((a, b) => {
      const { column, direction } = sortConfig;
      let comparison = 0;

      switch (column) {
        case "title":
          comparison = a.title.localeCompare(b.title);
          break;
        case "status":
          comparison = a.status.label.localeCompare(b.status.label);
          break;
        case "date":
          const dateA = a.date ? new Date(a.date).getTime() : 0;
          const dateB = b.date ? new Date(b.date).getTime() : 0;
          comparison = dateA - dateB;
          break;
        case "updatedAt":
          comparison =
            new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
          break;
        case "createdAt":
          comparison =
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          break;
        case "completedLessons":
          comparison = (a.completedLessons || 0) - (b.completedLessons || 0);
          break;
        default:
          comparison = 0;
      }

      return direction === "asc" ? comparison : -comparison;
    });
  }, [filteredEntries, sortConfig]);

  // ========================================
  // ACTIONS
  // ========================================

  const updateEntry = useCallback(
    (id: string, updates: Partial<DatabaseEntry>) => {
      setEntries((prev) =>
        prev.map((entry) =>
          entry.id === id
            ? { ...entry, ...updates, updatedAt: new Date().toISOString() }
            : entry
        )
      );
    },
    []
  );

  const deleteEntry = useCallback((id: string) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
  }, []);

  const duplicateEntry = useCallback((id: string) => {
    setEntries((prev) => {
      const original = prev.find((entry) => entry.id === id);
      if (!original) return prev;

      const duplicate: DatabaseEntry = {
        ...original,
        id: uuid(),
        title: `${original.title} (Copy)`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const index = prev.findIndex((entry) => entry.id === id);
      const newEntries = [...prev];
      newEntries.splice(index + 1, 0, duplicate);
      return newEntries;
    });
  }, []);

  const createEntry = useCallback(
    (entry: Partial<DatabaseEntry> = {}) => {
      const newEntry: DatabaseEntry = {
        id: uuid(),
        title: entry.title || "Untitled",
        emoji: entry.emoji || sampleEmojis[Math.floor(Math.random() * sampleEmojis.length)],
        status: entry.status || statusOptions[0],
        tags: entry.tags || [],
        date: entry.date || new Date().toISOString().split("T")[0],
        done: entry.done ?? false,
        sickle: entry.sickle || "",
        bbTeachers: entry.bbTeachers || [],
        lastInteraction: entry.lastInteraction || null,
        centerDays: entry.centerDays || [],
        completedLessons: entry.completedLessons ?? 0,
        templates: entry.templates || { ...defaultTemplates },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        content: entry.content || [],
      };

      setEntries((prev) => [newEntry, ...prev]);
      return newEntry;
    },
    [statusOptions]
  );

  const getEntry = useCallback(
    (id: string) => {
      return entries.find((entry) => entry.id === id) || null;
    },
    [entries]
  );

  const reorderEntries = useCallback((fromIndex: number, toIndex: number) => {
    setEntries((prev) => {
      const newEntries = [...prev];
      const [removed] = newEntries.splice(fromIndex, 1);
      newEntries.splice(toIndex, 0, removed);
      return newEntries;
    });
  }, []);

  const toggleSort = useCallback((column: keyof DatabaseEntry) => {
    setSortConfig((prev) => {
      if (prev.column === column) {
        if (prev.direction === "asc") {
          return { column, direction: "desc" };
        } else {
          return { column: null, direction: "asc" };
        }
      }
      return { column, direction: "asc" };
    });
  }, []);

  const clearSort = useCallback(() => {
    setSortConfig({ column: null, direction: "asc" });
  }, []);

  return {
    // Data
    entries: sortedEntries,
    allEntries: entries,
    statusOptions,
    tagOptions,
    bbTeacherOptions,
    isHydrated,

    // Search
    searchQuery,
    setSearchQuery,

    // Sort
    sortConfig,
    toggleSort,
    clearSort,

    // Actions
    updateEntry,
    deleteEntry,
    duplicateEntry,
    createEntry,
    getEntry,
    reorderEntries,
  };
}

export type UseDatabaseReturn = ReturnType<typeof useDatabase>;

// ========================================
// HELPER FUNCTIONS
// ========================================

export function getNextTagColor(existingTags: Tag[]): StatusColor {
  const usedColors = new Set(existingTags.map((t) => t.color));
  const availableColor = statusColors.find((c) => !usedColors.has(c));
  return availableColor || statusColors[existingTags.length % statusColors.length];
}

export function formatEntryDate(
  dateString: string | null,
  format: "short" | "iso" | "long" = "short"
): string {
  if (!dateString) return "";

  const date = new Date(dateString);

  switch (format) {
    case "iso":
      return dateString;
    case "long":
      return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    case "short":
    default:
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
  }
}

export function formatDateTime(dateString: string | null): string {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}
