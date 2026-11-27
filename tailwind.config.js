/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#050914',
          900: '#081226',
          800: '#0d1b38',
          700: '#14264d',
          600: '#1d3566',
        },
        gold: {
          200: '#f6dfa0',
          300: '#eecb73',
          400: '#e2ad47',
          500: '#c9922c',
          600: '#a5741f',
        },
        cosmic: {
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#6d28d9',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        display: ['Cormorant Garamond', 'Georgia', 'serif'],
      },
      boxShadow: {
        glow: '0 0 40px -12px rgba(226,173,71,0.45)',
        panel: '0 18px 50px -24px rgba(0,0,0,0.65)',
      },
      backgroundImage: {
        'cosmic-grid':
          'radial-gradient(circle at 15% 10%, rgba(139,92,246,.16), transparent 35%), radial-gradient(circle at 85% 20%, rgba(226,173,71,.12), transparent 32%), linear-gradient(160deg, #050914 0%, #081226 55%, #0d1b38 100%)',
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
        fadeUp: { '0%': { opacity: '0', transform: 'translateY(10px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        spinSlow: { '0%': { transform: 'rotate(0deg)' }, '100%': { transform: 'rotate(360deg)' } },
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'fade-up': 'fadeUp .45s ease-out both',
        'spin-slow': 'spinSlow 36s linear infinite',
      },
    },
  },
  plugins: [],
};
