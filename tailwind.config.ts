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
        obsidian: "#ffffff",
        "obsidian-deep": "#faf9f6",
        "obsidian-light": "#f5f3ee",
        "obsidian-elevated": "#ece9e2",
        ivory: "#1a1a1a",
        "ivory-soft": "#5a5a5a",
        gold: "#8a682c",
        "gold-bright": "#6e5220",
        "gold-muted": "#b3945c",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "Cambria", "Times New Roman", "serif"],
        sans: [
          "var(--font-sans)",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      boxShadow: {
        boutique: "0 24px 48px -28px rgba(0, 0, 0, 0.22)",
        "gold-glow":
          "0 0 0 1px rgba(138, 104, 44, 0.42), 0 14px 36px -12px rgba(138, 104, 44, 0.24)",
        "gold-soft": "0 18px 44px -24px rgba(138, 104, 44, 0.22)",
      },
    },
  },
  plugins: [],
};

export default config;
