import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      /* ========================================
       * COLORS
       * ======================================== */
      colors: {
        // Background colors
        bg: {
          primary: "var(--color-bg-primary)",
          subtle: "var(--color-bg-subtle)",
          muted: "var(--color-bg-muted)",
          hover: "var(--color-bg-hover)",
          active: "var(--color-bg-active)",
          elevated: "var(--color-bg-elevated)",
          overlay: "var(--color-bg-overlay)",
        },
        // Text colors
        text: {
          primary: "var(--color-text-primary)",
          secondary: "var(--color-text-secondary)",
          muted: "var(--color-text-muted)",
          subtle: "var(--color-text-subtle)",
          disabled: "var(--color-text-disabled)",
          inverse: "var(--color-text-inverse)",
        },
        // Border colors
        border: {
          DEFAULT: "var(--color-border-default)",
          subtle: "var(--color-border-subtle)",
          strong: "var(--color-border-strong)",
          focus: "var(--color-border-focus)",
        },
        // Status colors (8 color palette)
        status: {
          blue: {
            DEFAULT: "var(--color-status-blue)",
            bg: "var(--color-status-blue-bg)",
            text: "var(--color-status-blue-text)",
          },
          orange: {
            DEFAULT: "var(--color-status-orange)",
            bg: "var(--color-status-orange-bg)",
            text: "var(--color-status-orange-text)",
          },
          green: {
            DEFAULT: "var(--color-status-green)",
            bg: "var(--color-status-green-bg)",
            text: "var(--color-status-green-text)",
          },
          red: {
            DEFAULT: "var(--color-status-red)",
            bg: "var(--color-status-red-bg)",
            text: "var(--color-status-red-text)",
          },
          purple: {
            DEFAULT: "var(--color-status-purple)",
            bg: "var(--color-status-purple-bg)",
            text: "var(--color-status-purple-text)",
          },
          gray: {
            DEFAULT: "var(--color-status-gray)",
            bg: "var(--color-status-gray-bg)",
            text: "var(--color-status-gray-text)",
          },
          yellow: {
            DEFAULT: "var(--color-status-yellow)",
            bg: "var(--color-status-yellow-bg)",
            text: "var(--color-status-yellow-text)",
          },
          pink: {
            DEFAULT: "var(--color-status-pink)",
            bg: "var(--color-status-pink-bg)",
            text: "var(--color-status-pink-text)",
          },
        },
      },

      /* ========================================
       * TYPOGRAPHY
       * ======================================== */
      fontFamily: {
        sans: ["var(--font-sans)"],
        display: ["var(--font-display)"],
        mono: ["var(--font-mono)"],
      },
      fontSize: {
        xs: ["var(--text-xs)", { lineHeight: "var(--leading-normal)" }],
        sm: ["var(--text-sm)", { lineHeight: "var(--leading-normal)" }],
        base: ["var(--text-base)", { lineHeight: "var(--leading-normal)" }],
        lg: ["var(--text-lg)", { lineHeight: "var(--leading-normal)" }],
        xl: ["var(--text-xl)", { lineHeight: "var(--leading-snug)" }],
        "2xl": ["var(--text-2xl)", { lineHeight: "var(--leading-tight)" }],
        "3xl": ["var(--text-3xl)", { lineHeight: "var(--leading-tight)" }],
        "4xl": ["var(--text-4xl)", { lineHeight: "var(--leading-tight)" }],
      },
      fontWeight: {
        normal: "var(--font-normal)",
        medium: "var(--font-medium)",
        semibold: "var(--font-semibold)",
        bold: "var(--font-bold)",
        extrabold: "var(--font-extrabold)",
      },
      lineHeight: {
        none: "var(--leading-none)",
        tight: "var(--leading-tight)",
        snug: "var(--leading-snug)",
        normal: "var(--leading-normal)",
        relaxed: "var(--leading-relaxed)",
      },
      letterSpacing: {
        tighter: "var(--tracking-tighter)",
        tight: "var(--tracking-tight)",
        normal: "var(--tracking-normal)",
        wide: "var(--tracking-wide)",
      },

      /* ========================================
       * SPACING (4px base unit)
       * ======================================== */
      spacing: {
        px: "var(--space-px)",
        "0.5": "var(--space-0-5)",
        "1": "var(--space-1)",
        "1.5": "var(--space-1-5)",
        "2": "var(--space-2)",
        "2.5": "var(--space-2-5)",
        "3": "var(--space-3)",
        "4": "var(--space-4)",
        "5": "var(--space-5)",
        "6": "var(--space-6)",
        "8": "var(--space-8)",
        "10": "var(--space-10)",
        "12": "var(--space-12)",
        "16": "var(--space-16)",
        "20": "var(--space-20)",
      },

      /* ========================================
       * BORDERS
       * ======================================== */
      borderRadius: {
        none: "var(--radius-none)",
        sm: "var(--radius-sm)",
        DEFAULT: "var(--radius-md)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
        "2xl": "var(--radius-2xl)",
        full: "var(--radius-full)",
      },
      borderWidth: {
        DEFAULT: "var(--border-thin)",
        thin: "var(--border-thin)",
        medium: "var(--border-medium)",
        thick: "var(--border-thick)",
      },

      /* ========================================
       * SHADOWS
       * ======================================== */
      boxShadow: {
        none: "var(--shadow-none)",
        xs: "var(--shadow-xs)",
        sm: "var(--shadow-sm)",
        DEFAULT: "var(--shadow-md)",
        md: "var(--shadow-md)",
        lg: "var(--shadow-lg)",
        xl: "var(--shadow-xl)",
        "2xl": "var(--shadow-2xl)",
        dropdown: "var(--shadow-dropdown)",
        modal: "var(--shadow-modal)",
        card: "var(--shadow-card)",
        "card-hover": "var(--shadow-card-hover)",
        "card-drag": "var(--shadow-card-drag)",
        floating: "var(--shadow-floating)",
        focus: "var(--shadow-focus)",
      },

      /* ========================================
       * TRANSITIONS
       * ======================================== */
      transitionDuration: {
        instant: "var(--duration-instant)",
        fast: "var(--duration-fast)",
        DEFAULT: "var(--duration-normal)",
        normal: "var(--duration-normal)",
        slow: "var(--duration-slow)",
        slower: "var(--duration-slower)",
        slowest: "var(--duration-slowest)",
      },
      transitionTimingFunction: {
        linear: "var(--ease-linear)",
        in: "var(--ease-in)",
        out: "var(--ease-out)",
        "in-out": "var(--ease-in-out)",
        bounce: "var(--ease-bounce)",
        smooth: "var(--ease-smooth)",
      },

      /* ========================================
       * Z-INDEX
       * ======================================== */
      zIndex: {
        base: "var(--z-base)",
        elevated: "var(--z-elevated)",
        dropdown: "var(--z-dropdown)",
        sticky: "var(--z-sticky)",
        overlay: "var(--z-overlay)",
        modal: "var(--z-modal)",
        popover: "var(--z-popover)",
        tooltip: "var(--z-tooltip)",
        toast: "var(--z-toast)",
        max: "var(--z-max)",
      },

      /* ========================================
       * LAYOUT
       * ======================================== */
      width: {
        sidebar: "var(--sidebar-width)",
        "sidebar-collapsed": "var(--sidebar-collapsed-width)",
        "kanban-column": "var(--kanban-column-width)",
      },
      maxWidth: {
        editor: "var(--editor-max-width)",
      },
      height: {
        "table-header": "var(--table-header-height)",
        "table-row": "var(--table-row-height)",
        "menu-item": "var(--menu-item-height)",
      },
      gap: {
        "kanban-column": "var(--kanban-column-gap)",
      },
      padding: {
        "table-cell-x": "var(--table-cell-padding-x)",
        "table-cell-y": "var(--table-cell-padding-y)",
        kanban: "var(--kanban-card-padding)",
        "editor-x": "var(--editor-padding-x)",
        menu: "var(--menu-padding)",
      },

      /* ========================================
       * ANIMATIONS
       * ======================================== */
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "fade-out": {
          "0%": { opacity: "1" },
          "100%": { opacity: "0" },
        },
        "slide-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-down": {
          "0%": { opacity: "0", transform: "translateY(-8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in-right": {
          "0%": { opacity: "0", transform: "translateX(-8px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        "scale-in": {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "scale-out": {
          "0%": { opacity: "1", transform: "scale(1)" },
          "100%": { opacity: "0", transform: "scale(0.95)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        pulse: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
        bounce: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-4px)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "25%": { transform: "translateX(-4px)" },
          "75%": { transform: "translateX(4px)" },
        },
        spin: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
      },
      animation: {
        "fade-in": "fade-in var(--duration-normal) var(--ease-out)",
        "fade-out": "fade-out var(--duration-normal) var(--ease-out)",
        "slide-up": "slide-up var(--duration-normal) var(--ease-out)",
        "slide-down": "slide-down var(--duration-normal) var(--ease-out)",
        "slide-in-right": "slide-in-right var(--duration-normal) var(--ease-out)",
        "scale-in": "scale-in var(--duration-fast) var(--ease-out)",
        "scale-out": "scale-out var(--duration-fast) var(--ease-out)",
        shimmer: "shimmer 2s infinite linear",
        pulse: "pulse 2s infinite var(--ease-in-out)",
        bounce: "bounce 0.5s infinite var(--ease-bounce)",
        shake: "shake 0.3s var(--ease-out)",
        spin: "spin 1s infinite linear",
      },
    },
  },
  plugins: [],
};

export default config;
