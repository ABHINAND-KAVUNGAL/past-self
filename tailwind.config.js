/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "-apple-system",
          "BlinkMacSystemFont",
          '"SF Pro Text"',
          '"SF Pro Display"',
          "system-ui",
          "-apple-system-subheadline",
          "sans-serif",
        ],
        serif: ['"New York"', 'Georgia', 'Cambria', 'serif'],
        mono: ['"SF Mono"', 'Menlo', 'Monaco', 'Courier New', 'monospace'],
      },
      colors: {
        apple: {
          canvas: "#FBFBFD",
          darkcanvas: "#000000",
          card: "#FFFFFF",
          darkcard: "#121214",
          border: "#E5E5EA",
          darkborder: "#242426",
          subtle: "#86868B",
          text: "#1D1D1F",
          darktext: "#F5F5F7",
          blue: "#0071E3",
          hoverblue: "#0077ED",
          accent: "#2997FF",
        }
      },
      letterSpacing: {
        tightest: '-0.045em',
        tighter: '-0.03em',
        tight: '-0.015em',
      },
      boxShadow: {
        'apple-sm': '0 2px 8px -2px rgba(0, 0, 0, 0.04), 0 1px 2px -1px rgba(0, 0, 0, 0.02)',
        'apple-md': '0 12px 32px -4px rgba(0, 0, 0, 0.06), 0 4px 12px -2px rgba(0, 0, 0, 0.03)',
        'apple-lg': '0 24px 64px -12px rgba(0, 0, 0, 0.08), 0 8px 24px -4px rgba(0, 0, 0, 0.04)',
      }
    },
  },
  plugins: [],
}
