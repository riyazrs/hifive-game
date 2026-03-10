import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: '#0f0c29',
        bg2: '#1a1a3e',
        bg3: '#16213e',
        primary: '#ff6b35',
        gold: '#ffd700',
        teal: '#4ecdc4',
        green: '#6bcb77',
        red: '#ff4757',
        purple: '#a855f7',
        muted: '#8892b0',
      },
      fontFamily: {
        sans: ['var(--font-geist-sans)', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pop': 'pop 2s ease-in-out infinite',
        'pop-once': 'pop 0.4s ease',
        'pulse-slow': 'pulse 2s infinite',
        'glow': 'glow 1.5s infinite',
        'shake': 'shake 0.3s ease',
        'fade-in': 'fadeIn 0.3s ease',
        'streak-pop': 'streakPop 0.4s ease',
        'score-fly': 'scoreFly 0.8s ease forwards',
        'confetti-fall': 'confettiFall var(--dur) ease forwards',
        'slide-up': 'slideUp 0.4s ease',
        'bounce-in': 'bounceIn 0.5s ease',
      },
      keyframes: {
        pop: { '0%,100%': { transform: 'scale(1)' }, '50%': { transform: 'scale(1.18)' } },
        glow: { '0%,100%': { boxShadow: '0 0 12px #ffd700' }, '50%': { boxShadow: '0 0 30px #ffd700, 0 0 60px #ffd70066' } },
        shake: { '0%,100%': { transform: 'translateX(0)' }, '25%': { transform: 'translateX(-8px)' }, '75%': { transform: 'translateX(8px)' } },
        fadeIn: { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'none' } },
        streakPop: { '0%': { transform: 'scale(0.7)', opacity: '0' }, '60%': { transform: 'scale(1.2)' }, '100%': { transform: 'scale(1)', opacity: '1' } },
        scoreFly: { '0%': { opacity: '1', transform: 'translate(-50%, -50%) scale(1)' }, '100%': { opacity: '0', transform: 'translate(-50%, -150%) scale(1.4)' } },
        confettiFall: { '0%': { transform: 'translateY(-20px) rotate(0deg)', opacity: '1' }, '100%': { transform: 'translateY(100vh) rotate(720deg)', opacity: '0' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(30px)' }, to: { opacity: '1', transform: 'none' } },
        bounceIn: { '0%': { transform: 'scale(0.3)', opacity: '0' }, '50%': { transform: 'scale(1.1)' }, '70%': { transform: 'scale(0.95)' }, '100%': { transform: 'scale(1)', opacity: '1' } },
      },
    },
  },
  plugins: [],
};
export default config;
