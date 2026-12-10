/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        eds: {
          bg: '#020617',
          surface: '#0B1220',
          surfaceAlt: '#0F172A',
          border: '#1E293B',
          primary: '#2563EB',
          primaryHover: '#1D4ED8',
          primaryLight: '#8BB5FF',
          emerald: '#22C55E',
          text: '#E5E7EB',
          muted: '#9CA3AF',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
};
