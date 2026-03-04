/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        winky: ['"Winky Sans"', 'sans-serif'],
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
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
        earth: {
          primary: '#5a6b4a',
          'primary-dark': '#6b7c5a',
          secondary: '#b86f50',
          'secondary-dark': '#c48265',
          surface: '#ebe7e1',
          'surface-dark': '#262626',
          accent: '#c4a574',
          'accent-dark': '#8b7355',
        },
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
  darkMode: 'class',
};
