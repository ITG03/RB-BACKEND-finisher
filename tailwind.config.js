/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          black: '#000000',
          prussian: '#14213d',
          orange: '#fca311',
          alabaster: '#e5e5e5',
          white: '#ffffff',
        },
      },
    },
  },
  plugins: [],
};
