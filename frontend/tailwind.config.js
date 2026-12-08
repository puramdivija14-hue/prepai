/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          purple: '#5838E8',
          purpleHover: '#492bd4',
          indigo: '#21156E',
          lavender: '#EDE7FF',
          lavenderLight: '#F7F5FF',
          card: '#FFFFFF',
          textPrimary: '#20185B',
          textSecondary: '#77758F',
          teal: '#37C9B1',
          coral: '#FF947E',
          yellow: '#FFC85C',
          border: '#E5E0F5',
        },
        navy: {
          50: '#F7F5FF',
          100: '#EDE7FF',
          200: '#E5E0F5',
          300: '#c5bdf5',
          400: '#9d8ef0',
          500: '#755ee9',
          600: '#5838E8',
          700: '#4326c9',
          800: '#321c9a',
          900: '#21156E',
          950: '#140c47',
        },
        academic: {
          bg: '#F7F5FF',
          card: '#FFFFFF',
          text: '#20185B',
          muted: '#77758F',
          border: '#E5E0F5',
          accent: '#5838E8',
          accentHover: '#492bd4',
          accentLight: '#EDE7FF',
        }
      },
      borderRadius: {
        'card': '16px',
        'subtle': '12px',
      },
      boxShadow: {
        'card': '0 4px 20px -2px rgba(88, 56, 232, 0.06), 0 2px 6px -1px rgba(33, 21, 110, 0.04)',
        'card-hover': '0 10px 25px -4px rgba(88, 56, 232, 0.12), 0 4px 10px -2px rgba(33, 21, 110, 0.06)',
        'pill': '0 2px 8px rgba(88, 56, 232, 0.15)',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
