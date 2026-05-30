/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        legal: {
          50: '#f0f5fe',
          100: '#e3ecfd',
          500: '#3b82f6',
          700: '#1d4ed8',
          900: '#1e3a8a', 
          950: '#172554',
        },
        toke: {
          400: '#facc15', 
          500: '#eab308',
          accent: '#10b981', 
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
      }
    },
  },
  plugins: [],
}