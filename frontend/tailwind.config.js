/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#10B981', // Growth Green (from design.md & image)
          600: '#059669',
        },
        secondary: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#3B82F6', // Knowledge Blue
          600: '#2563eb',
        },
        warning: {
          500: '#F59E0B', // Energy Orange
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
