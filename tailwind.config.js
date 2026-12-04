/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./components/**/*.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],

  presets: [require("nativewind/preset")],

  theme: {
    extend: {
      colors: {
        100: "var(--text-100)",
        200: "var(--text-200)",
        300: "var(--text-300)",
        static: "var(--text-static)",
        inverted: "var(--text-inverted)",
      },
      backgroundColor: {
        base: "var(--bg-base)",
        100: "var(--bg-100)",
        200: "var(--bg-200)",
        300: "var(--bg-300)",
        400: "var(--bg-400)",
        white: "var(--bg-white)",
        black: "var(--bg-black)",
      },
    },
  },

  plugins: [],
};
