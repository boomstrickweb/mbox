/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      screens: {
        'xs': '475px',
      },
      rotate: {
        'y-180': 'rotateY(180deg)',
        'y-0': 'rotateY(0deg)',
      },
      perspective: {
        '1000': '1000px',
      },
    },
  },
  plugins: [],
};