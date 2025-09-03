/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
      "./src/**/*.{js,jsx,ts,tsx}",
    ],
    theme: {
      extend: {
        colors: {
          'primary': {
            // 50: '#f0f7ff',  // Added this light shade
            // 100: '#e6f0ff',
            // 200: '#bfd4ff',
            // 300: '#80acff',
            // 400: '#4d91ff', 
            // 500: '#0066ff', // main brand color
            // 600: '#0052cc',
            // 700: '#003d99',
            // 800: '#002966',
            // 900: '#001433',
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
          }
        },
      },
    },
    plugins: [],
  }
  