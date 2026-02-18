/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#6C5CE7",     // Electric Violet
        accent: "#00F5D4",      // Neon Aqua
        darkbg: "#0B0F1A",      // Main background
        surface: "#141A2E",     // Navbar / sidebar
        card: "#1E2746",        // Cards
        muted: "#94A3B8",       // Secondary text
      }
    },
  },
  plugins: [
    require('@tailwindcss/aspect-ratio'),
  ],
}

