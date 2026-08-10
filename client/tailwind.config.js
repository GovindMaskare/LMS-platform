/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Primary: deep indigo — focus, depth, trust (dashboards, nav, primary actions)
        primary: {
          50: "#eef1fc",
          100: "#d9defa",
          200: "#b3bdf4",
          300: "#8d9ced",
          400: "#6779e3",
          500: "#4553d6",
          600: "#3540b3",
          700: "#2b3390",
          800: "#22296f",
          900: "#1a2054",
        },
        // Accent: warm amber — progress, achievement, certificates, streaks
        accent: {
          50: "#fff8eb",
          100: "#ffedc2",
          200: "#ffdb8a",
          300: "#ffc24d",
          400: "#ffab1f",
          500: "#f28c0f",
          600: "#c96b08",
          700: "#9e500c",
          800: "#7a3f10",
          900: "#5c3110",
        },
        // Success / progress bars
        success: {
          500: "#1f9d6e",
          600: "#17805a",
        },
        surface: {
          light: "#fafafa",
          dark: "#0f1115",
        },
      },
      fontFamily: {
        display: ["'Sora'", "system-ui", "sans-serif"],
        body: ["'Inter'", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.25rem",
      },
    },
  },
  plugins: [],
};
