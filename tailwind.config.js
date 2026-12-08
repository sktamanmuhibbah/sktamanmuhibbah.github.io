/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#4C1D95', dark: '#3B1574', tint: '#F3EEFC' },
        accent: { DEFAULT: '#D97706', light: '#FEF3C7' },
        ink: '#1F1A2E',
        muted: '#5B5670',
        line: '#E5E3EA',
        surface: '#F8F7FA',
        success: '#15803D',
        warning: '#B45309',
        danger: '#B91C1C',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      maxWidth: { content: '1200px' },
    },
  },
  plugins: [],
};
