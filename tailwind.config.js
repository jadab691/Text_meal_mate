/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./components/**/*.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],

  presets: [require("nativewind/preset")],

  // Required so the theme can be switched manually (setColorScheme) from the app
  darkMode: "class",

  theme: {
    extend: {
      colors: {
        100: "var(--text-100)",
        "100-light": "var(--text-100-light)",
        200: "var(--text-200)",
        300: "var(--text-300)",
        static: "var(--text-static)",
        inverted: "var(--text-inverted)",
        "inverted-v2": "var(--text-inverted-v2)",
      },
      borderColor: {
        100: "var(--border-100)",
        "200-input": "var(--border-200-input)",
        "300-tiny": "var(--border-300-tiny)",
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
