/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#064e3b', // dark green
        secondary: '#047857', // emerald 700
        accent: '#10b981', // emerald 500
        'bg-dark': '#064e3b',
        'bg-light': '#ecfdf5', // emerald 50
        'text-main': '#022c22', // emerald 950
        'text-muted': '#065f46', // emerald 800
        'border-color': '#a7f3d0', // emerald 200
        'success': '#059669',
        'warning': '#d97706',
        'danger': '#dc2626',
      }
    },
  },
  plugins: [],
}
