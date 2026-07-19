/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#8B5E3C',
          light: '#A97A54',
          dark: '#6E4A2F',
        },
        secondary: '#B98A5A',
        accent: '#D8B892',
        cream: '#F8F5F1',
        dark: '#2F2A25',
        status: {
          success: '#22A55B',
          pending: '#E8912D',
          repairing: '#2F7FE0',
          completed: '#0FA968',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        sans: ['"Inter"', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 4px 24px rgba(47, 42, 37, 0.08)',
        card: '0 8px 32px rgba(139, 94, 60, 0.12)',
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      backgroundImage: {
        'gradient-warm': 'linear-gradient(135deg, #8B5E3C 0%, #B98A5A 100%)',
      },
    },
  },
  plugins: [],
};
