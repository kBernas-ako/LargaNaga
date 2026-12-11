/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        naga: {
          50: '#eaf4ee',
          100: '#d4eadc',
          200: '#a9d5ba',
          400: '#27b883',
          500: '#16a471',
          600: '#176b4d',
          700: '#0d4935',
          900: '#17211b',
        },
        limecue: '#cdea72',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
