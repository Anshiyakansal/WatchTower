/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#080d16',
        panel: '#101824',
        cyan: '#41d9ee',
        electric: '#5686ff',
      },
    },
  },
  plugins: [],
}
