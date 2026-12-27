/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        office: {
          dark: "#0f172a",
          card: "#1e293b",
          border: "#334155",
          accent: "#3b82f6",
          green: "#10b981",
          amber: "#f59e0b",
        },
      },
    },
  },
  plugins: [],
};
