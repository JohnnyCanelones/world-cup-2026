import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        pitch: {
          50: "#eafff4",
          100: "#c9ffe2",
          500: "#18c97a",
          600: "#10a765",
          950: "#06251a"
        },
        neon: {
          400: "#8cff5f",
          500: "#55f047"
        },
        surface: {
          900: "#0b1014",
          800: "#101820",
          700: "#17222c"
        }
      },
      boxShadow: {
        glow: "0 0 32px rgba(85, 240, 71, 0.24)"
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"]
      }
    }
  },
  plugins: []
};

export default config;
