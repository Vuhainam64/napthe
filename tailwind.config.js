/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Brand palette - Deep dark theme
        brand: {
          50:  '#f0f4ff',
          100: '#dce8ff',
          200: '#b9d1ff',
          300: '#7eaeff',
          400: '#4a85ff',
          500: '#2563eb',  // primary
          600: '#1d4ed8',
          700: '#1e40af',
          800: '#1e3a8a',
          900: '#1e3166',
          950: '#0f172a',
        },
        // Surface colors - dark background scale
        surface: {
          DEFAULT: '#0f1117',
          1: '#161b27',
          2: '#1c2232',
          3: '#232b3e',
          4: '#2a3349',
          border: '#2e3a52',
          hover: '#1e2a40',
        },
        // Accent colors
        accent: {
          green:  '#22c55e',
          yellow: '#eab308',
          red:    '#ef4444',
          purple: '#a855f7',
          cyan:   '#06b6d4',
          orange: '#f97316',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'glow-sm': '0 0 10px rgba(37, 99, 235, 0.3)',
        'glow':    '0 0 20px rgba(37, 99, 235, 0.4)',
        'glow-lg': '0 0 40px rgba(37, 99, 235, 0.5)',
        'card':    '0 4px 24px rgba(0,0,0,0.4)',
        'sidebar': '4px 0 24px rgba(0,0,0,0.5)',
      },
      animation: {
        'fade-in':   'fadeIn 0.2s ease-out',
        'slide-in':  'slideIn 0.25s ease-out',
        'pulse-slow':'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%':   { opacity: '0', transform: 'translateX(-8px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
      borderRadius: {
        'xl2': '1rem',
        '2xl': '1.5rem',
      },
    },
  },
  plugins: [
    require('tailwind-scrollbar')({ nocompatible: true }),
  ],
}
