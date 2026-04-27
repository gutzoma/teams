/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#fce4f0',
          100: '#f9b5d8',
          200: '#f485bb',
          300: '#f05ca5',
          400: '#ea2d8e',
          500: '#e0197a',
          600: '#be0068',
          700: '#960052',
          800: '#6e003c',
          900: '#4a0027',
        },
        grass: '#1a7a2e',
        dirt:  '#c4832a',
        diamond: '#e8dcc8',
      },
      fontFamily: {
        display: ['"Barlow Condensed"', 'Impact', 'sans-serif'],
        body:    ['"Barlow"', 'system-ui', 'sans-serif'],
      },
      animation: {
        'spin-slow':    'spin 20s linear infinite',
        'float':        'float 6s ease-in-out infinite',
        'ticker':       'ticker 30s linear infinite',
        'fade-up':      'fadeUp 0.6s ease forwards',
        'glow':         'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-20px)' },
        },
        ticker: {
          '0%':   { transform: 'translateX(100%)' },
          '100%': { transform: 'translateX(-100%)' },
        },
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(30px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        glow: {
          from: { textShadow: '0 0 10px #fff, 0 0 20px #fff, 0 0 40px #e0197a' },
          to:   { textShadow: '0 0 20px #fff, 0 0 40px #fff, 0 0 80px #e0197a' },
        },
      },
      backgroundImage: {
        'stadium-gradient': 'linear-gradient(180deg, #0d0419 0%, #1e0035 50%, #1a7a2e 100%)',
        'card-gradient':    'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
        'hero-gradient':    'linear-gradient(180deg, transparent 0%, rgba(13,4,25,0.85) 100%)',
      },
    },
  },
  plugins: [],
}
