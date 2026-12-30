/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/**/*.{html,ts}',           // Angular templates + components
  ],
  theme: {
    extend: {
      // Taken from the Dress Nest logo (maroon bodice, gold nest) and the denim photography
      colors: {
        ink: '#21171a',
        soft: '#6b5d61',
        line: '#dfe3e8',
        maroon: { DEFAULT: '#5c1a22', dark: '#42111a', tint: '#f7ecec' },
        denim: { DEFAULT: '#4f7297', tint: '#e9eff5' },
        gold: '#b98646',
      },
      fontFamily: {
        sans: ['"Outfit Variable"', 'Outfit', '"Helvetica Neue"', 'sans-serif'],
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
