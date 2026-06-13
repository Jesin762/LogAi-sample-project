/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f3ff',
          100: '#e1e7ff',
          200: '#c8d4ff',
          300: '#a3b7ff',
          400: '#7991ff',
          500: '#4f64ff',
          600: '#3541eb',
          700: '#282fce',
          800: '#2329a7',
          900: '#212685',
        },
        darknavy: {
          DEFAULT: '#1a1a2e',
          light: '#24243e',
          dark: '#121220',
        }
      }
    },
  },
  plugins: [],
}
