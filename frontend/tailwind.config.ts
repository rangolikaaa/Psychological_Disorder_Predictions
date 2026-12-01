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
        canvas: "var(--bg-canvas)",
        surface: "var(--bg-surface)",
        tint: "var(--bg-tint)",
        brand: {
          primary: "var(--brand-primary)",
          hover: "var(--brand-primary-hover)",
          active: "var(--brand-primary-active)",
        },
        serenity: {
          DEFAULT: "var(--accent-secondary)",
          hover: "var(--accent-secondary-hover)",
        },
        terracotta: {
          warm: "var(--accent-warm)",
          crisis: "var(--crisis-urgent)",
          "crisis-hover": "var(--crisis-urgent-hover)",
        },
        charcoal: "var(--text-primary)",
        slateText: "var(--text-muted)",
        subtle: "var(--border-subtle)",
      },
      borderRadius: {
        btn: "var(--radius-btn)",
      },
    },
  },
  plugins: [],
};
export default config;
