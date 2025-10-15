/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        alpha: {
          black: '#000000',
          red: '#E10600',
          silver: '#C0C0C0',
          white: '#FAFAFA',
          graphite: '#0E0E0E',
          steel: '#1C1C1C',
          glow: '#FF4444',
        },
        luxury: {
          black: '#000000',
          graphite: '#0E0E0E',
          carbon: '#161616',
          steel: '#1C1C1C',
          crimson: '#D72638',
          fog: '#7A7A7A',
          ivory: '#EAEAEA',
        },
      },
      fontFamily: {
        heading: ['Bebas Neue', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        data: ['Space Grotesk', 'monospace'],
      },
      borderRadius: {
        '2xl': '1rem',
      },
      spacing: {
        '40': '2.5rem',
        '60': '3.75rem',
      },
      animation: {
        'pulse-soft': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pulse-glow': 'pulseGlow 2s cubic-bezier(0.22, 1, 0.36, 1) infinite',
        'pulse-energy': 'pulseEnergy 2s ease-in-out infinite',
        'slide-in': 'slideIn 0.6s cubic-bezier(0.22, 1, 0.36, 1)',
        'shimmer': 'shimmer 2s linear infinite',
        'float': 'float 6s ease-in-out infinite',
        'scan-sweep': 'scanSweep 1.5s cubic-bezier(0.22, 1, 0.36, 1)',
        'particle': 'particle 20s linear infinite',
        'energy-flow': 'energyFlow 3s linear infinite',
        'dial-rotate': 'dialRotate 20s linear infinite',
        'holographic': 'holographic 4s ease-in-out infinite',
        'circuit-pulse': 'circuitPulse 1.5s ease-in-out infinite',
      },
      keyframes: {
        slideIn: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(215, 38, 56, 0.4)' },
          '50%': { boxShadow: '0 0 40px rgba(215, 38, 56, 0.8), 0 0 60px rgba(215, 38, 56, 0.4)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        scanSweep: {
          '0%': { transform: 'translateX(-100%)', opacity: '0' },
          '50%': { opacity: '1' },
          '100%': { transform: 'translateX(100%)', opacity: '0' },
        },
        particle: {
          '0%': { transform: 'translateY(0) translateX(0)', opacity: '0.3' },
          '100%': { transform: 'translateY(-100vh) translateX(50px)', opacity: '0' },
        },
        pulseEnergy: {
          '0%, 100%': {
            boxShadow: '0 0 20px rgba(225, 6, 0, 0.4), 0 0 40px rgba(225, 6, 0, 0.2)',
            transform: 'scale(1)'
          },
          '50%': {
            boxShadow: '0 0 40px rgba(225, 6, 0, 0.8), 0 0 80px rgba(225, 6, 0, 0.4)',
            transform: 'scale(1.02)'
          },
        },
        energyFlow: {
          '0%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
          '100%': { backgroundPosition: '0% 50%' },
        },
        dialRotate: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        holographic: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        circuitPulse: {
          '0%, 100%': { opacity: '0.3' },
          '50%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
