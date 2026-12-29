import animate from 'tailwindcss-animate';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './*.{ts,tsx}', './components/*.tsx'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['serif'],
        japan: ['"Noto Serif JP"', 'serif'],
        china: ['"Noto Serif SC"', 'serif'],
        india: ['"Rozha One"', 'serif'],
        mono: ['"Share Tech Mono"', 'monospace'],
        flip: ['"Bebas Neue"', 'sans-serif'],
        analog: ['"DM Sans"', 'sans-serif'],
      },
      animation: {
        'spin-slow': 'spin 20s linear infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'flicker': 'flicker 3s infinite',
        'flip': 'flip 0.35s ease-out',
      },
      keyframes: {
        flip: {
          from: { transform: 'rotateX(-85deg)', opacity: '0.4' },
        },
        flicker: {
          '0%, 19.999%, 22%, 62.999%, 64%, 64.999%, 70%, 100%': { opacity: '0.99', filter: 'drop-shadow(0 0 1px rgba(255,160,0,0.8)) drop-shadow(0 0 5px rgba(255,100,0,0.6))' },
          '20%, 21.999%, 63%, 63.999%, 65%, 69.999%': { opacity: '0.4', filter: 'none' },
        }
      }
    },
  },
  plugins: [animate],
};
