/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#0f172a',
          secondary: '#1d4ed8',
          accent: '#f59e0b',
          muted: '#94a3b8',
        },
      },
    },
  },
  plugins: [],
}
