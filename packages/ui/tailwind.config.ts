import type { Config } from 'tailwindcss';

/**
 * Shared Tailwind CSS configuration for PolyBrain
 * Import this in apps/web and extend as needed
 */
const config: Config = {
  darkMode: 'class',
  content: [
    // Note: This will be overridden in app-specific configs
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#1a1a2e',
          midnight: '#16213e',
          cyan: '#00d9ff',
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
        shimmer: 'shimmer 1.5s infinite',
      },
      keyframes: {
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 5px rgba(0,217,255,0.3)' },
          '50%': { boxShadow: '0 0 20px rgba(0,217,255,0.6)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
