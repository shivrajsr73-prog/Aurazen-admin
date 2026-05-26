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
        dark: {
          950: '#F5EFEB',
          900: '#FAF6EE',
          800: '#FFFFFF',
          700: '#F0EAE1',
        },
        brand: {
          cyan: '#AF8F6F',
          purple: '#C88E78',
        },
        white: '#2C2621',
        gray: {
          55: '#FCFAF7',
          50: '#FDFCFB',
          100: '#F5F0EA',
          200: '#EAE3D9',
          300: '#D5C9B9',
          400: '#9E8F7C', // Muted warm gray/taupe
          500: '#7E6F5F', // Muted dark taupe
          600: '#645749',
          700: '#4D4237',
          800: '#383027',
          900: '#26201A',
        }
      }
    },
  },
  plugins: [],
}
