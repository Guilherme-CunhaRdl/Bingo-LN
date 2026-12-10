/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'ln-black': '#000000',
        'ln-dark': '#0a0a0a',
        'ln-panel': '#141414',
        'ln-border': '#2a2a2a',
        'ln-red': '#ff1e1e',
        'ln-red-dark': '#c40000',
        'ln-gray': '#9a9a9a',
      },
      fontFamily: {
        display: ['"Archivo Black"', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'ln-glow': '0 0 20px rgba(255, 30, 30, 0.35)',
      },
      keyframes: {
        'pop': {
          '0%': { transform: 'scale(0.8)', opacity: '0' },
          '60%': { transform: 'scale(1.08)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'shake': {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-4px)' },
          '75%': { transform: 'translateX(4px)' },
        },
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 10px rgba(255,30,30,0.3)' },
          '50%': { boxShadow: '0 0 28px rgba(255,30,30,0.7)' },
        },
      },
      animation: {
        'pop': 'pop 0.3s ease-out',
        'shake': 'shake 0.4s ease-in-out',
        'glow-pulse': 'glow-pulse 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
