import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#133A2C",
          dark: "#0D2B20",
          light: "#1E5440",
          soft: "#E6EFE8",
          lime: "#DDE8C9",
        },
        cream: { DEFAULT: "#F6F4EF", dark: "#EFE9DD" },
        sale: { DEFAULT: "#C8453F", soft: "#FCE3DF" },
      },
      fontFamily: {
        sans: ['"KH Digits"', '"Hind Siliguri"', "system-ui", "sans-serif"],
        serif: ['"KH Digits"', '"Noto Serif Bengali"', "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,24,40,.04), 0 1px 3px rgba(16,24,40,.06)",
      },
    },
  },
  plugins: [],
} satisfies Config;
