import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--color-background)",
        surface: "var(--color-surface)",
        sidebar: "var(--color-sidebar)",
        "sidebar-text": "var(--color-sidebar-text)",
        "sidebar-active": "var(--color-sidebar-active)",
        primary: "var(--color-primary)",
        secondary: "var(--color-secondary)",
        warning: "var(--color-warning)",
        danger: "var(--color-danger)",
        success: "var(--color-success)",
        border: "var(--color-border)",
        muted: "var(--color-muted)",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        sans: ["var(--font-plex-sans)", "sans-serif"],
        mono: ["var(--font-plex-mono)", "monospace"],
      },
      borderRadius: {
        card: "8px",
        input: "6px",
        badge: "4px",
      },
      boxShadow: {
        card: "0 1px 3px rgba(0,0,0,0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
