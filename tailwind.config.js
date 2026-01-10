/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        bg: "#0D0D0D",
        surface: "#222224",
        primary: "#9F67E9",
        accent: "#5AD589",
        secondary: "#F17E4B",
        text: "#F8F8F8",
        muted: "#A1A1A1",
        border: "#2E2E30",
      },
      borderRadius: {
        xl: "16px",
        lg: "12px",
      },
    },
  },
  plugins: [],
};
