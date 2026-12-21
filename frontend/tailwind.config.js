/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Primary accent — refined indigo
        primary: {
          50: '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },
        // Legacy brand tokens (kept so no existing class breaks) remapped to the refined palette
        brand: {
          navy: '#0f172a',
          slate: '#1e293b',
          gold: '#f59e0b',
          emerald: '#10b981',
          rose: '#ef4444',
          ghost: '#f8fafc',
        },
        ink: {
          900: '#101828',
          700: '#344054',
          500: '#667085',
          400: '#98a2b3',
        },
      },
      borderRadius: {
        lg: '10px',
        xl: '12px',
        '2xl': '16px',
        '3xl': '20px',
      },
      boxShadow: {
        card: '0 1px 2px 0 rgba(16,24,40,0.05), 0 1px 3px 0 rgba(16,24,40,0.07)',
        pop: '0 12px 28px -8px rgba(16,24,40,0.14), 0 4px 10px -4px rgba(16,24,40,0.06)',
        focus: '0 0 0 4px rgba(79,70,229,0.12)',
      },
      keyframes: {
        fadein: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        'slide-up': {
          '0%': { opacity: 0, transform: 'translateY(6px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-100%)' },
        },
      },
      animation: {
        fadein: 'fadein 0.3s ease-out both',
        'slide-up': 'slide-up 0.35s cubic-bezier(0.22,1,0.36,1) both',
        marquee: 'marquee 80s linear infinite',
      },
    },
  },
  plugins: [],
}
