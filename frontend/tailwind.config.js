/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        milk: '#fffaf3',
        macaron: {
          pink: '#f7d8e6',
          blue: '#d8eafa',
          yellow: '#fff0bd',
          lavender: '#e8e0f7',
          mint: '#dff1e7',
          ink: '#665f70',
        },
      },
      fontFamily: {
        rounded: ['"Arial Rounded MT Bold"', '"Trebuchet MS"', 'sans-serif'],
      },
      boxShadow: {
        soft: '8px 8px 20px #eadfdc, -8px -8px 20px #ffffff',
      },
    },
  },
  plugins: [],
}

