import typography from '@tailwindcss/typography';

/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        winky: ['var(--font-winky-sans)', 'sans-serif'],
      },
      keyframes: {
        'float-horizontal': {
          '0%': { backgroundPosition: '0px 0px' },
          '100%': { backgroundPosition: '1000px 0px' },
        },
      },
      animation: {
        'float-slow': 'float-horizontal 60s linear infinite',
        'float-medium': 'float-horizontal 45s linear infinite',
        'float-fast': 'float-horizontal 30s linear infinite',
      },
      colors: {
        primary: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
        },
        brand: {
          primary: '#2563eb',
          'primary-dark': '#60a5fa',
          secondary: '#8b5cf6',
          'secondary-dark': '#a78bfa',
          surface: '#f8fafc',
          'surface-dark': '#1e293b',
          accent: '#f59e0b',
          'accent-dark': '#fbbf24',
        },
      },
    },
  },
  plugins: [typography],
  darkMode: 'class',
};

export default config;
