/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // CSS-variable-driven brand — supports opacity modifiers (bg-brand-600/20)
        brand: {
          50:  'rgb(var(--brand-50)  / <alpha-value>)',
          100: 'rgb(var(--brand-100) / <alpha-value>)',
          200: 'rgb(var(--brand-200) / <alpha-value>)',
          300: 'rgb(var(--brand-300) / <alpha-value>)',
          400: 'rgb(var(--brand-400) / <alpha-value>)',
          500: 'rgb(var(--brand-500) / <alpha-value>)',
          600: 'rgb(var(--brand-600) / <alpha-value>)',
          700: 'rgb(var(--brand-700) / <alpha-value>)',
          800: 'rgb(var(--brand-800) / <alpha-value>)',
          900: 'rgb(var(--brand-900) / <alpha-value>)',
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
          from: { textShadow: '0 0 10px #fff, 0 0 20px #fff, 0 0 40px var(--brand)' },
          to:   { textShadow: '0 0 20px #fff, 0 0 40px #fff, 0 0 80px var(--brand)' },
        },
      },
      backgroundImage: {
        'stadium-gradient': 'linear-gradient(180deg, var(--bg) 0%, var(--bg-dark) 50%, #1a7a2e 100%)',
        'card-gradient':    'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
        'hero-gradient':    'linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.85) 100%)',
      },
    },
  },
  plugins: [],
}
