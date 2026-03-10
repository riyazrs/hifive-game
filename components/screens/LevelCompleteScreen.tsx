'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import PlayerCard from '@/components/ui/PlayerCard';
import { LEVEL_CONFIGS, TOTAL_LEVELS } from '@/lib/gameData';
import { getAudioManager } from '@/lib/audioManager';

export default function LevelCompleteScreen() {
  const { players, currentLevel, nextLevel } = useGameStore();

  const sorted = [...players].sort((a, b) => b.score - a.score);
  const levelConfig = LEVEL_CONFIGS[currentLevel - 1];
  const isLastLevel = currentLevel >= TOTAL_LEVELS;

  useEffect(() => {
    const am = getAudioManager();
    if (am) am.playLevelComplete();
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 150, damping: 15 }}
          className="text-center"
        >
          <motion.div
            className="text-8xl mb-3"
            animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.2, 1] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          >
            {levelConfig?.emoji || '⭐'}
          </motion.div>
          <h1 className="text-5xl font-black mb-2"
            style={{
              background: 'linear-gradient(135deg, #ff6b35, #ffd700)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Level {currentLevel} Clear!
          </h1>
          <p className="text-white/60 text-xl">{levelConfig?.name}</p>

          {isLastLevel && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-gold font-bold text-lg mt-2"
            >
              🎊 All Levels Completed!
            </motion.p>
          )}
        </motion.div>

        {/* XP breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-2xl p-4"
        >
          <p className="text-white/40 text-xs uppercase tracking-wider mb-3">Level Stats</p>
          <div className="grid grid-cols-3 gap-4 text-center">
            {[
              { label: 'Leader', value: sorted[0]?.name || '-', icon: sorted[0]?.avatar || '🏆' },
              { label: 'Top Score', value: `${sorted[0]?.score || 0}`, icon: '⭐' },
              { label: 'Players', value: `${players.length}`, icon: '👥' },
            ].map(stat => (
              <div key={stat.label}>
                <div className="text-2xl">{stat.icon}</div>
                <div className="font-black text-white text-sm mt-1">{stat.value}</div>
                <div className="text-xs text-white/40">{stat.label}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Leaderboard */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="space-y-3"
        >
          <p className="text-white/40 text-xs uppercase tracking-wider font-semibold">Final Standings</p>
          {sorted.map((player, i) => (
            <motion.div
              key={player.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + i * 0.1 }}
            >
              <PlayerCard
                player={player}
                rank={i + 1}
                compact={players.length > 2}
                highlighted={i === 0}
              />
            </motion.div>
          ))}
        </motion.div>

        {/* Continue button */}
        <motion.button
          onClick={nextLevel}
          className="w-full py-5 text-2xl font-black rounded-2xl"
          style={{
            background: 'linear-gradient(135deg, #ff6b35, #ffd700)',
            color: '#1a1a3e',
            boxShadow: '0 8px 32px rgba(255,107,53,0.5)',
          }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          {isLastLevel ? '🏆 Final Results' : `▶ Level ${currentLevel + 1}: ${LEVEL_CONFIGS[currentLevel]?.name}`}
        </motion.button>
      </div>
    </div>
  );
}
