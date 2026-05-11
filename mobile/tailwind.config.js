/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        crimson: {
          50: '#fff1f3',
          100: '#ffe3e8',
          200: '#fecdd3',
          400: '#fb4661',
          500: '#e11d48',
          600: '#be123c',
          700: '#9f1239',
          900: '#4c0519',
        },
        ink: '#09090b',
        panel: 'rgba(255,255,255,0.08)',
      },
    },
  },
  plugins: [],
};
