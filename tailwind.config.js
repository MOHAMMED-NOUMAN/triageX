/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#f5f7fa',
        surface: '#ffffff',
        critical: '#dc2626',
        urgent: '#f97316',
        stable: '#16a34a',
        accent: '#0f766e',
      },
      boxShadow: {
        card: '0 1px 3px rgba(15,23,42,0.12)',
      },
    },
  },
  plugins: [],
}
