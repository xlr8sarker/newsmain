import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#0F4CFF",
          50: "#EEF2FF",
          100: "#DCE5FF",
          500: "#0F4CFF",
          600: "#0C3ED1",
          700: "#0A32A8",
        },
        ink: {
          DEFAULT: "#111111",
          soft: "#222222",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem",
      },
      boxShadow: {
        soft: "0 4px 24px -4px rgba(17,17,17,0.08)",
        card: "0 2px 12px -2px rgba(17,17,17,0.06)",
      },
      typography: {
        DEFAULT: {
          css: {
            maxWidth: "none",
            a: { color: "#0F4CFF" },
          },
        },
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};

export default config;
