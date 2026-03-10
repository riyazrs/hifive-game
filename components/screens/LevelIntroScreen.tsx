'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { LEVEL_CONFIGS, MODE_META } from '@/lib/gameData';
import { getAudioManager } from '@/lib/audioManager';

export default function LevelIntroScreen() {
  const { currentLevel, setScreen, players } = useGameStore();
  const levelConfig = LEVEL_CONFIGS[currentLevel - 1];

  useEffect(() => {
    const am = getAudioManager();
    if (am) {
      am.stopAll();
      am.playLevelComplete();
      setTimeout(() => am.playGameMusic(), 2000);
    }
  }, [currentLevel]);

  const handleBegin = () => {
    setScreen('turnAnnounce');
  };

  const levelColors = [
    '#6bcb77', // green - warm up
    '#ff6b35', // orange - getting heated
    '#ffd700', // yellow - high five zone
    '#ff4757', // red - danger zone
    '#a855f7', // purple - master level
  ];

  const levelColor = levelColors[currentLevel - 1] || '#ff6b35';

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-lg text-center space-y-8">
        {/* Level badge */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 150, damping: 15, duration: 0.8 }}
          className="flex flex-col items-center"
        >
          <motion.div
            className="text-8xl mb-4"
            animate={{ y: [0, -15, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            {levelConfig?.emoji || '🌱'}
          </motion.div>

          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold mb-4"
            style={{
              background: `${levelColor}22`,
              border: `1px solid ${levelColor}55`,
              color: levelColor,
            }}
          >
            LEVEL {currentLevel} OF 5
          </div>

          <h1 className="text-5xl font-black text-white mb-2">
            {levelConfig?.name || 'Level'}
          </h1>

          <p className="text-white/50 text-lg">
            Get ready for {currentLevel === 1 ? 'some' : currentLevel >= 4 ? 'intense' : 'more'} challenges!
          </p>
        </motion.div>

        {/* Level stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-3 gap-4"
        >
          {[
            { label: 'Timer', value: `${levelConfig?.timerSeconds}s`, icon: '⏱️' },
            { label: 'Rush Time', value: `${levelConfig?.rushSeconds}s`, icon: '🏃' },
            { label: 'Rounds', value: '5', icon: '🎯' },
          ].map(stat => (
            <div key={stat.label} className="glass rounded-2xl p-4 text-center">
              <div className="text-2xl mb-1">{stat.icon}</div>
              <div className="text-2xl font-black text-white">{stat.value}</div>
              <div className="text-xs text-white/40 mt-1">{stat.label}</div>
            </div>
          ))}
        </motion.div>

        {/* Mode preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass rounded-2xl p-4"
        >
          <p className="text-white/40 text-xs uppercase tracking-wider mb-3">Game Modes This Level</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {MODE_META.map(mode => (
              <span
                key={mode.id}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold"
                style={{
                  background: `${mode.color}22`,
                  border: `1px solid ${mode.color}44`,
                  color: mode.color,
                }}
              >
                {mode.emoji} {mode.name}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Players preview */}
        {players.length > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="glass rounded-2xl p-4"
          >
            <p className="text-white/40 text-xs uppercase tracking-wider mb-3">Players</p>
            <div className="flex gap-3 justify-center flex-wrap">
              {players.map(p => (
                <div key={p.id} className="flex flex-col items-center gap-1">
                  <div className="text-3xl">{p.avatar}</div>
                  <div className="text-xs text-white/60 font-semibold">{p.name}</div>
                  <div className="text-xs text-gold font-bold">{p.score} pts</div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Begin button */}
        <motion.button
          onClick={handleBegin}
          className="w-full py-5 text-2xl font-black rounded-2xl"
          style={{
            background: `linear-gradient(135deg, ${levelColor}, ${levelColor}88)`,
            color: '#1a1a3e',
            boxShadow: `0 8px 32px ${levelColor}66`,
          }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          ▶ BEGIN LEVEL {currentLevel}
        </motion.button>
      </div>
    </div>
  );
}
