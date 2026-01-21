/**
 * DESIGN TOKENS
 * =============
 * TypeScript definitions for programmatic access to design tokens.
 * These values mirror the CSS custom properties in globals.css.
 */

// ========================================
// COLOR TOKENS
// ========================================

export const colors = {
  bg: {
    primary: "#FFFFFF",
    subtle: "#F7F7F5",
    muted: "#F0F0EF",
    hover: "#F0F0EF",
    active: "#E9E9E8",
    elevated: "#FFFFFF",
    overlay: "rgba(0, 0, 0, 0.04)",
  },
  text: {
    primary: "#37352F",
    secondary: "#37352F",
    muted: "#787774",
    subtle: "#9B9A97",
    disabled: "#B4B4B2",
    inverse: "#FFFFFF",
  },
  border: {
    default: "#E9E9E8",
    subtle: "#E9E9E8",
    strong: "#C1C1C0",
    focus: "#228BE6",
  },
  status: {
    blue: {
      DEFAULT: "#228BE6",
      bg: "#E7F5FF",
      text: "#1971C2",
    },
    orange: {
      DEFAULT: "#FD7E14",
      bg: "#FFF4E6",
      text: "#E8590C",
    },
    green: {
      DEFAULT: "#40C057",
      bg: "#EBFBEE",
      text: "#2F9E44",
    },
    red: {
      DEFAULT: "#FA5252",
      bg: "#FFF5F5",
      text: "#E03131",
    },
    purple: {
      DEFAULT: "#7950F2",
      bg: "#F3F0FF",
      text: "#6741D9",
    },
    gray: {
      DEFAULT: "#868E96",
      bg: "#F1F3F5",
      text: "#495057",
    },
    yellow: {
      DEFAULT: "#FCC419",
      bg: "#FFF9DB",
      text: "#F08C00",
    },
    pink: {
      DEFAULT: "#E64980",
      bg: "#FFF0F6",
      text: "#C2255C",
    },
  },
} as const;

// ========================================
// STATUS COLOR ARRAY
// ========================================

export type StatusColor =
  | "blue"
  | "orange"
  | "green"
  | "red"
  | "purple"
  | "gray"
  | "yellow"
  | "pink";

export const statusColors: StatusColor[] = [
  "blue",
  "orange",
  "green",
  "red",
  "purple",
  "gray",
  "yellow",
  "pink",
];

export const statusColorMap: Record<
  StatusColor,
  { color: string; bg: string; text: string }
> = {
  blue: {
    color: colors.status.blue.DEFAULT,
    bg: colors.status.blue.bg,
    text: colors.status.blue.text,
  },
  orange: {
    color: colors.status.orange.DEFAULT,
    bg: colors.status.orange.bg,
    text: colors.status.orange.text,
  },
  green: {
    color: colors.status.green.DEFAULT,
    bg: colors.status.green.bg,
    text: colors.status.green.text,
  },
  red: {
    color: colors.status.red.DEFAULT,
    bg: colors.status.red.bg,
    text: colors.status.red.text,
  },
  purple: {
    color: colors.status.purple.DEFAULT,
    bg: colors.status.purple.bg,
    text: colors.status.purple.text,
  },
  gray: {
    color: colors.status.gray.DEFAULT,
    bg: colors.status.gray.bg,
    text: colors.status.gray.text,
  },
  yellow: {
    color: colors.status.yellow.DEFAULT,
    bg: colors.status.yellow.bg,
    text: colors.status.yellow.text,
  },
  pink: {
    color: colors.status.pink.DEFAULT,
    bg: colors.status.pink.bg,
    text: colors.status.pink.text,
  },
};

// Helper to get next color in rotation
export function getNextStatusColor(currentIndex: number): StatusColor {
  return statusColors[(currentIndex + 1) % statusColors.length];
}

// ========================================
// TYPOGRAPHY TOKENS
// ========================================

export const typography = {
  fontFamily: {
    sans: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    display: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    mono: "'Fira Code', 'SF Mono', Consolas, monospace",
  },
  fontSize: {
    xs: "0.6875rem",   // 11px - micro text
    sm: "0.8125rem",   // 13px - small text
    base: "1rem",      // 16px - base text
    lg: "1.125rem",    // 18px
    xl: "1.25rem",     // 20px - H3
    "2xl": "1.5rem",   // 24px - H2
    "3xl": "2rem",     // 32px - H1
    "4xl": "2.5rem",   // 40px
  },
  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
  },
  lineHeight: {
    none: 1,
    tight: 1.2,        // Headings
    snug: 1.4,         // Table cells
    normal: 1.5,       // Blocks
    relaxed: 1.625,
  },
  letterSpacing: {
    tighter: "-0.03em",
    tight: "-0.015em",
    normal: "0",
    wide: "0.015em",
  },
} as const;

// ========================================
// SPACING TOKENS (4px base unit)
// ========================================

export const spacing = {
  0: "0",
  px: "1px",
  0.5: "0.125rem",   // 2px
  1: "0.25rem",      // 4px - XS
  1.5: "0.375rem",   // 6px
  2: "0.5rem",       // 8px - SM
  2.5: "0.625rem",   // 10px
  3: "0.75rem",      // 12px - MD
  4: "1rem",         // 16px - LG
  5: "1.25rem",      // 20px
  6: "1.5rem",       // 24px - XL
  8: "2rem",         // 32px - 2XL
  10: "2.5rem",      // 40px
  12: "3rem",        // 48px - 3XL
  16: "4rem",        // 64px
  20: "5rem",        // 80px
} as const;

// Named spacing for semantic usage
export const namedSpacing = {
  xs: spacing[1],      // 4px
  sm: spacing[2],      // 8px
  md: spacing[3],      // 12px
  lg: spacing[4],      // 16px
  xl: spacing[6],      // 24px
  "2xl": spacing[8],   // 32px
  "3xl": spacing[12],  // 48px
} as const;

// ========================================
// BORDER TOKENS
// ========================================

export const borders = {
  radius: {
    none: "0",
    sm: "0.25rem",     // 4px
    md: "0.375rem",    // 6px
    lg: "0.5rem",      // 8px
    xl: "0.75rem",     // 12px
    "2xl": "1rem",     // 16px
    full: "9999px",
  },
  width: {
    thin: "1px",       // Subtle separators
    medium: "2px",     // Focus rings
    thick: "3px",
  },
} as const;

// ========================================
// SHADOW TOKENS
// ========================================

export const shadows = {
  none: "none",
  xs: "0 1px 2px rgba(0, 0, 0, 0.04)",
  sm: "0 1px 3px rgba(0, 0, 0, 0.08)",
  md: "0 4px 6px rgba(0, 0, 0, 0.08)",
  lg: "0 10px 15px rgba(0, 0, 0, 0.10)",
  xl: "0 20px 25px rgba(0, 0, 0, 0.12)",
  "2xl": "0 25px 50px rgba(0, 0, 0, 0.16)",
  // Contextual shadows
  dropdown: "0 2px 8px rgba(0, 0, 0, 0.12)",
  modal: "0 4px 16px rgba(0, 0, 0, 0.16)",
  card: "0 1px 3px rgba(0, 0, 0, 0.08)",
  cardHover: "0 4px 12px rgba(0, 0, 0, 0.12)",
  cardDrag: "0 8px 24px rgba(0, 0, 0, 0.16)",
  floating: "0 2px 4px rgba(0, 0, 0, 0.08)",
  focus: "0 0 0 2px #228BE6",
} as const;

// ========================================
// TRANSITION TOKENS
// ========================================

export const transitions = {
  duration: {
    instant: "0ms",
    fast: "100ms",
    normal: "200ms",
    slow: "300ms",
    slower: "400ms",
    slowest: "500ms",
  },
  easing: {
    linear: "linear",
    in: "cubic-bezier(0.4, 0, 1, 1)",
    out: "cubic-bezier(0, 0, 0.2, 1)",
    inOut: "cubic-bezier(0.4, 0, 0.2, 1)",
    bounce: "cubic-bezier(0.34, 1.56, 0.64, 1)",
    smooth: "cubic-bezier(0.25, 0.1, 0.25, 1)",
  },
} as const;

// ========================================
// Z-INDEX TOKENS
// ========================================

export const zIndex = {
  base: 0,
  elevated: 1,
  dropdown: 100,
  sticky: 200,
  overlay: 300,
  modal: 400,
  popover: 500,
  tooltip: 600,
  toast: 700,
  max: 9999,
} as const;

// ========================================
// COMPONENT DIMENSION TOKENS
// ========================================

export const componentDimensions = {
  table: {
    headerHeight: "36px",
    rowHeight: "42px",
    cellPaddingX: "10px",
    cellPaddingY: "8px",
  },
  kanban: {
    columnWidth: "280px",
    columnGap: "12px",
    cardPadding: "12px",
  },
  editor: {
    maxWidth: "900px",
    paddingX: "96px",
    blockSpacing: "4px",
  },
  sidebar: {
    width: "240px",
    collapsedWidth: "48px",
  },
  menu: {
    itemHeight: "32px",
    padding: "6px",
  },
} as const;

// ========================================
// CSS VARIABLE HELPERS
// ========================================

/**
 * Get a CSS variable reference
 */
export function cssVar(name: string): string {
  return `var(--${name})`;
}

/**
 * Create inline style object with CSS variables
 */
export function withStatusColor(color: StatusColor) {
  return {
    "--status-color": statusColorMap[color].color,
    "--status-bg": statusColorMap[color].bg,
    "--status-text": statusColorMap[color].text,
  } as React.CSSProperties;
}

// ========================================
// FRAMER MOTION VARIANTS
// ========================================

export const motionVariants = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  slideUp: {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 8 },
  },
  slideDown: {
    initial: { opacity: 0, y: -8 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -8 },
  },
  scaleIn: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  },
  stagger: {
    animate: {
      transition: {
        staggerChildren: 0.05,
      },
    },
  },
} as const;

export const motionTransition = {
  fast: { duration: 0.1, ease: [0, 0, 0.2, 1] },
  normal: { duration: 0.2, ease: [0, 0, 0.2, 1] },
  slow: { duration: 0.3, ease: [0, 0, 0.2, 1] },
  bounce: { duration: 0.4, ease: [0.34, 1.56, 0.64, 1] },
  smooth: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] },
} as const;
