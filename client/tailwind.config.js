/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0fdf4', // Soft green tint
          100: '#dcfce7',
          500: '#10b981', // Jade Green
          600: '#059669',
          700: '#047857',
        },
        royal: {
          500: '#2563eb', // Royal Blue
          600: '#1d4ed8',
          700: '#1e40af',
        },
        slate: {
          950: '#020617',
        }
      },
      boxShadow: {
        'glass-light': '0 8px 32px 0 rgba(31, 38, 135, 0.04)',
        'glass-dark': '0 8px 32px 0 rgba(0, 0, 0, 0.5)',
        'neon-indigo': '0 0 15px rgba(37, 99, 235, 0.3)',
        'neon-royal': '0 0 15px rgba(37, 99, 235, 0.3)',
        'neon-brand': '0 0 15px rgba(16, 185, 129, 0.3)',
        'neon-emerald': '0 0 15px rgba(16, 185, 129, 0.3)',
        'neon-rose': '0 0 15px rgba(16, 185, 129, 0.2)',
        'card-indigo': '0 10px 30px rgba(37, 99, 235, 0.08)',
        'card-royal': '0 10px 30px rgba(37, 99, 235, 0.08)',
      },
      backdropBlur: {
        'xs': '2px',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
}
