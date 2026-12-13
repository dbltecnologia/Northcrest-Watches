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
        obsidian: "#0b1418",
        "obsidian-deep": "#070e11",
        "obsidian-light": "#121f26",
        "obsidian-elevated": "#192a33",
        ivory: "#f4f0e8",
        "ivory-soft": "#b8c3c1",
        gold: "#dfba83",
        "gold-bright": "#edd0a3",
        "gold-muted": "#a68452",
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
        boutique: "0 28px 64px -24px rgba(0, 0, 0, 0.82)",
        "gold-glow":
          "0 0 0 1px rgba(223, 186, 131, 0.42), 0 14px 36px -12px rgba(223, 186, 131, 0.24)",
        "gold-soft": "0 18px 44px -24px rgba(223, 186, 131, 0.22)",
      },
    },
  },
  plugins: [],
};

export default config;
