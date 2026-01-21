/**
 * APPLICATION TYPES
 * =================
 * Core type definitions for the Notion Clone application.
 */

import { StatusColor } from "./design-tokens";

// Re-export StatusColor for convenience
export type { StatusColor } from "./design-tokens";

// ========================================
// VIEW TYPES
// ========================================

export type ViewType = "table" | "properties";

export type EditorOrigin = "table" | "properties" | null;

export interface ViewState {
  currentView: ViewType;
  editorOpen: boolean;
  editorOrigin: EditorOrigin;
  activeEntryId: string | null;
}

// ========================================
// DATABASE ENTRY TYPES
// ========================================

export interface DatabaseEntry {
  id: string;
  title: string;
  emoji: string;
  status: StatusValue;
  tags: Tag[];
  date: string | null;
  done: boolean;
  // Extended properties for Properties View
  sickle: string;
  bbTeachers: Tag[];
  lastInteraction: string | null;
  centerDays: Weekday[];
  completedLessons: number;
  // Templates
  templates: EntryTemplates;
  // Timestamps
  createdAt: string;
  updatedAt: string;
  content: BlockContent[];
}

export type Weekday = "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun";

export const WEEKDAYS: Weekday[] = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export interface EntryTemplates {
  fruitProfile: BlockContent[];
  mannamReport: BlockContent[];
  eduReport: BlockContent[];
  mnPlan: BlockContent[];
}

export interface StatusValue {
  id: string;
  label: string;
  color: StatusColor;
}

export interface Tag {
  id: string;
  label: string;
  color: StatusColor;
}

// ========================================
// BLOCK TYPES
// ========================================

export type BlockType =
  | "paragraph"
  | "heading1"
  | "heading2"
  | "heading3"
  | "bulletList"
  | "numberedList"
  | "todo"
  | "toggle"
  | "quote"
  | "divider"
  | "code";

export interface BlockContent {
  id: string;
  type: BlockType;
  content: string;
  checked?: boolean; // For todo blocks
  collapsed?: boolean; // For toggle blocks
  children?: BlockContent[]; // For nested blocks (toggle, lists)
  language?: string; // For code blocks
}

// ========================================
// PROPERTY TYPES
// ========================================

export type PropertyType = "status" | "tags" | "date" | "text";

export interface PropertyDefinition {
  id: string;
  name: string;
  type: PropertyType;
  options?: StatusValue[] | Tag[]; // For status and tags
}

// ========================================
// KANBAN TYPES
// ========================================

export interface KanbanColumn {
  id: string;
  status: StatusValue;
  entries: DatabaseEntry[];
}

// ========================================
// TABLE TYPES
// ========================================

export type SortDirection = "asc" | "desc";

export interface SortConfig {
  column: keyof DatabaseEntry | null;
  direction: SortDirection;
}

export interface TableColumn {
  id: string;
  key: keyof DatabaseEntry;
  label: string;
  width: number;
  sortable: boolean;
  editable: boolean;
}

// ========================================
// MENU TYPES
// ========================================

export interface MenuItem {
  id: string;
  label: string;
  icon?: string;
  shortcut?: string;
  disabled?: boolean;
  danger?: boolean;
  action?: () => void;
  children?: MenuItem[];
}

export interface CommandMenuItem {
  id: string;
  label: string;
  description: string;
  icon: string;
  blockType?: BlockType;
  template?: BlockContent[];
  keywords: string[];
}

// ========================================
// WIKI LINK TYPES
// ========================================

export interface WikiLink {
  id: string;
  entryId: string;
  entryTitle: string;
  emoji: string;
}

// ========================================
// SEARCH TYPES
// ========================================

export interface SearchMatch {
  blockId: string;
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

// ========================================
// STORAGE TYPES
// ========================================

export interface DatabaseStore {
  entries: DatabaseEntry[];
  statusOptions: StatusValue[];
  tagOptions: Tag[];
  lastModified: string;
}

export interface AppPreferences {
  currentView: ViewType;
  tableSortConfig: SortConfig;
  tableColumnWidths: Record<string, number>;
  sidebarCollapsed: boolean;
}

// ========================================
// EVENT TYPES
// ========================================

export interface BlockChangeEvent {
  blockId: string;
  entryId: string;
  previousContent: string;
  newContent: string;
  type: "update" | "delete" | "create" | "move";
}

export interface EntryChangeEvent {
  entryId: string;
  field: keyof DatabaseEntry;
  previousValue: unknown;
  newValue: unknown;
}
