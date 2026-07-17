import type { Config } from "tailwindcss";
import defaultTheme from "tailwindcss/defaultTheme";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "var(--color-bg)",
        surface: "var(--color-surface)",
        ink: {
          DEFAULT: "var(--color-text-primary)",
          light: "var(--color-text-secondary)",
        },
        pastel: {
          pink: "var(--color-pink)",
          "pink-deep": "var(--color-pink-deep)",
          yellow: "var(--color-yellow)",
          "yellow-deep": "var(--color-yellow-deep)",
          orange: "var(--color-orange)",
          "orange-deep": "var(--color-orange-deep)",
          green: "var(--color-green)",
          "green-deep": "var(--color-green-deep)",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", ...defaultTheme.fontFamily.sans],
        heading: ["var(--font-poppins)", ...defaultTheme.fontFamily.sans],
        rounded: ["var(--font-quicksand)", ...defaultTheme.fontFamily.sans],
      },
      backgroundImage: {
        "gradient-primary": "var(--gradient-primary)",
      },
      boxShadow: {
        soft: "0 8px 30px rgba(45, 42, 38, 0.08)",
        "soft-lg": "0 20px 60px rgba(45, 42, 38, 0.12)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-16px)" },
        },
        blob: {
          "0%, 100%": { transform: "translate(0px, 0px) scale(1)" },
          "33%": { transform: "translate(16px, -20px) scale(1.08)" },
          "66%": { transform: "translate(-14px, 14px) scale(0.94)" },
        },
        twinkle: {
          "0%, 100%": { opacity: "0.25", transform: "scale(0.85)" },
          "50%": { opacity: "1", transform: "scale(1.15)" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
        blob: "blob 11s ease-in-out infinite",
        twinkle: "twinkle 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
export default config;
