export { EditorLayout } from "./EditorLayout";
export { EntryHeader } from "./EntryHeader";
export { BlockContainer } from "./BlockContainer";
export { EmptyEditorState } from "./EmptyEditorState";
export { AddBlockButton } from "./AddBlockButton";

// Block components
export {
  BlockWrapper,
  useBlockSelection,
  TextBlock,
  HeadingBlock,
  Heading1Block,
  Heading2Block,
  Heading3Block,
  ToggleBlock,
  TodoBlock,
  ListBlock,
  BulletListBlock,
  NumberedListBlock,
  QuoteBlock,
  CodeBlock,
  DividerBlock,
} from "./blocks";

// Block creation menu
export {
  BlockCreationMenu,
  useBlockCreationMenu,
} from "./BlockCreationMenu";
export type { MenuPosition } from "./BlockCreationMenu";

// Wiki link popup
export {
  WikiLinkPopup,
  WikiLink,
  useWikiLink,
  detectWikiLinkTrigger,
  createWikiLinkMarkup,
  parseWikiLinks,
} from "./WikiLinkPopup";
export type {
  WikiLinkPopupPosition,
  WikiLinkResult,
  ParsedWikiLink,
} from "./WikiLinkPopup";

// Find/Replace modal
export {
  FindReplaceModal,
  useFindReplace,
  HighlightedContent,
} from "./FindReplaceModal";
export type { SearchMatch, FindReplaceState } from "./FindReplaceModal";
