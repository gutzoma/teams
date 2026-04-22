/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#e8f4ff',
          100: '#c3e0ff',
          200: '#9ecdff',
          300: '#60aaff',
          400: '#2f85ff',
          500: '#0060e6',
          600: '#0049c4',
          700: '#00348f',
          800: '#002266',
          900: '#001540',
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
          from: { textShadow: '0 0 10px #fff, 0 0 20px #fff, 0 0 40px #0060e6' },
          to:   { textShadow: '0 0 20px #fff, 0 0 40px #fff, 0 0 80px #0060e6' },
        },
      },
      backgroundImage: {
        'stadium-gradient': 'linear-gradient(180deg, #0a0a1a 0%, #001540 50%, #1a7a2e 100%)',
        'card-gradient':    'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
        'hero-gradient':    'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.8) 100%)',
      },
    },
  },
  plugins: [],
}
