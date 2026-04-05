import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50:  '#f0faf0',
          100: '#dcf2dc',
          200: '#b8e4b8',
          300: '#84cc84',
          400: '#4aad4a',
          500: '#2d8f2d',
          600: '#1f7220',
          700: '#195a1a',
          800: '#164818',
          900: '#123b14',
        },
        earth: {
          50:  '#fdf8f0',
          100: '#f9edda',
          200: '#f2d9b0',
          300: '#e8be7e',
          400: '#d99f50',
          500: '#c8832e',
          600: '#a96620',
          700: '#8a4f1b',
          800: '#703f18',
          900: '#5c3416',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-playfair)', 'Georgia', 'serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: { '0%': { transform: 'translateY(20px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
      },
    },
  },
  plugins: [],
}
export default config
