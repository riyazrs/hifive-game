'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { getAudioManager } from '@/lib/audioManager';
import { MODE_META } from '@/lib/gameData';

export default function HomeScreen() {
  const { setScreen, setAudioEnabled, isMuted, toggleMute } = useGameStore();
  const audioInitialized = useRef(false);

  useEffect(() => {
    if (!audioInitialized.current) {
      const am = getAudioManager();
      if (am) {
        am.init();
        audioInitialized.current = true;
        setAudioEnabled(true);
        if (!isMuted) am.playMenuMusic();
      }
    }
  }, [setAudioEnabled, isMuted]);

  const handlePlay = () => {
    const am = getAudioManager();
    if (am && !isMuted) am.playMenuMusic();
    setScreen('setup');
  };

  const floatingNums = ['5', '5', '✋', '⭐', '5', '🔥', '5', '💫'];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden px-4">
      {/* Floating background numbers */}
      {floatingNums.map((n, i) => (
        <motion.div
          key={i}
          className="absolute text-4xl opacity-10 select-none pointer-events-none"
          style={{
            left: `${10 + (i * 12) % 80}%`,
            top: `${10 + (i * 17) % 75}%`,
          }}
          animate={{
            y: [0, -30, 0],
            rotate: [0, 10, -10, 0],
            opacity: [0.05, 0.15, 0.05],
          }}
          transition={{
            duration: 3 + i * 0.5,
            repeat: Infinity,
            delay: i * 0.3,
          }}
        >
          {n}
        </motion.div>
      ))}

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center gap-8 max-w-lg w-full text-center">
        {/* Logo */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
          className="flex flex-col items-center"
        >
          <motion.div
            className="text-8xl mb-2"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
          >
            ✋
          </motion.div>
          <h1 className="text-7xl font-black tracking-tight" style={{
            background: 'linear-gradient(135deg, #ff6b35, #ffd700)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            HiFive
          </h1>
          <p className="text-white/60 text-lg mt-2 font-medium">
            The Ultimate Number 5 Game
          </p>
        </motion.div>

        {/* Mode preview pills */}
        <motion.div
          className="flex flex-wrap justify-center gap-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          {MODE_META.map((mode, i) => (
            <motion.div
              key={mode.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold"
              style={{
                background: `${mode.color}22`,
                border: `1px solid ${mode.color}55`,
                color: mode.color,
              }}
            >
              <span>{mode.emoji}</span>
              <span>{mode.name}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* Feature pills */}
        <motion.div
          className="flex flex-wrap justify-center gap-3 text-sm text-white/60"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <span className="flex items-center gap-1">👥 Up to 5 Players</span>
          <span className="flex items-center gap-1">🏆 5 Levels</span>
          <span className="flex items-center gap-1">⚡ Power-Ups</span>
          <span className="flex items-center gap-1">🎵 Live Music</span>
        </motion.div>

        {/* Play button */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, type: 'spring' }}
          className="w-full"
        >
          <motion.button
            onClick={handlePlay}
            className="w-full py-5 text-2xl font-black rounded-2xl relative overflow-hidden group"
            style={{
              background: 'linear-gradient(135deg, #ff6b35, #ffd700)',
              boxShadow: '0 8px 32px rgba(255,107,53,0.5)',
              color: '#1a1a3e',
            }}
            whileHover={{ scale: 1.03, boxShadow: '0 12px 40px rgba(255,107,53,0.7)' }}
            whileTap={{ scale: 0.97 }}
          >
            <motion.div
              className="absolute inset-0 opacity-0 group-hover:opacity-100"
              style={{ background: 'linear-gradient(135deg, #ffd700, #ff6b35)' }}
              transition={{ duration: 0.3 }}
            />
            <span className="relative z-10">🎮 PLAY NOW</span>
          </motion.button>
        </motion.div>

        {/* Mute button */}
        <motion.button
          onClick={() => {
            const am = getAudioManager();
            const newMuted = !isMuted;
            if (am) am.setVolume(newMuted ? 0 : 0.5);
            toggleMute();
            if (!newMuted && am) am.playMenuMusic();
          }}
          className="text-white/40 hover:text-white/80 transition-colors text-sm flex items-center gap-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          {isMuted ? '🔇 Sound Off' : '🔊 Sound On'}
          <span className="text-xs opacity-60">(click to toggle)</span>
        </motion.button>
      </div>

      {/* Bottom decoration */}
      <motion.div
        className="absolute bottom-8 text-center text-white/20 text-xs"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
      >
        Five modes · Five levels · Five players
      </motion.div>
    </div>
  );
}
