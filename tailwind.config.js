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
        // Palet redesign laman awam (panel admin kekal guna warna asal)
        royal: { DEFAULT: '#3B0F7A', light: '#4C1D95', deep: '#1C0A3A' },
        gold: { DEFAULT: '#C9A227', text: '#8A6A12', soft: '#F6EED2', light: '#EBD58A' },
        lavender: '#F3EEFB',
        mist: '#F6F6F8',
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans Variable"', '"Inter Variable"', 'system-ui', 'sans-serif'],
        serif: ['"Fraunces Variable"', 'Georgia', 'serif'],
      },
      maxWidth: { content: '1200px' },
      boxShadow: {
        soft: '0 1px 2px rgba(28,10,58,.04), 0 12px 32px -12px rgba(28,10,58,.14)',
        lift: '0 2px 4px rgba(28,10,58,.05), 0 24px 48px -16px rgba(59,15,122,.28)',
      },
    },
  },
  plugins: [],
};
