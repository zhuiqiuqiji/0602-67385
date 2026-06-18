/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,vue}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        'china-red': '#C41A1A',
        'china-red-dark': '#9A1515',
        'china-red-light': '#E85D3A',
        'gold': '#D4A843',
        'gold-light': '#E8C96A',
        'gold-dark': '#B08930',
        'rice-paper': '#F5F0E8',
        'ink-black': '#1A1A1A',
        'cinnabar': '#E85D3A',
      },
      fontFamily: {
        'brush': ['"Ma Shan Zheng"', 'cursive'],
        'serif-cn': ['"Noto Serif SC"', 'serif'],
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 2s ease-in-out infinite',
        'unfold': 'unfold 1.5s ease-out forwards',
        'scissors-cut': 'scissorsCut 0.3s ease-out',
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        'slide-up': 'slideUp 0.6s ease-out forwards',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { opacity: '0.5' },
          '50%': { opacity: '1' },
          '100%': { opacity: '0.5' },
        },
        unfold: {
          '0%': { transform: 'rotateY(180deg) scale(0.5)', opacity: '0' },
          '60%': { transform: 'rotateY(10deg) scale(1.02)', opacity: '1' },
          '100%': { transform: 'rotateY(0deg) scale(1)', opacity: '1' },
        },
        scissorsCut: {
          '0%': { transform: 'rotate(-10deg)' },
          '50%': { transform: 'rotate(10deg)' },
          '100%': { transform: 'rotate(-10deg)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 5px rgba(212, 168, 67, 0.3)' },
          '50%': { boxShadow: '0 0 20px rgba(212, 168, 67, 0.6)' },
        },
      },
    },
  },
  plugins: [],
};
