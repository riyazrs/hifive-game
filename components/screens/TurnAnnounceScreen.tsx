'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { LEVEL_CONFIGS, getModeForRound, MODE_META } from '@/lib/gameData';
import { getAudioManager } from '@/lib/audioManager';

export default function TurnAnnounceScreen() {
  const {
    players,
    currentPlayerIndex,
    currentLevel,
    currentRound,
    currentChallenge,
    challenge,
    setScreen,
  } = useGameStore();

  const currentPlayer = players[currentPlayerIndex];
  const levelConfig = LEVEL_CONFIGS[currentLevel - 1];
  const mode = challenge?.mode || getModeForRound(currentRound - 1, currentChallenge - 1);
  const modeMeta = MODE_META.find(m => m.id === mode);

  useEffect(() => {
    const am = getAudioManager();
    if (am) am.playTurnJingle();

    const timer = setTimeout(() => {
      setScreen('playing');
    }, 2200);

    return () => clearTimeout(timer);
  }, [setScreen, currentPlayerIndex]);

  if (!currentPlayer) return null;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden">
      {/* Pulsing background */}
      <motion.div
        className="absolute inset-0 opacity-20"
        style={{
          background: `radial-gradient(circle at center, ${modeMeta?.color || '#ff6b35'} 0%, transparent 70%)`,
        }}
        animate={{ scale: [1, 1.2, 1], opacity: [0.1, 0.25, 0.1] }}
        transition={{ duration: 2, repeat: Infinity }}
      />

      <div className="relative z-10 text-center space-y-6">
        {/* Challenge info */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-2 justify-center"
        >
          <span
            className="px-3 py-1.5 rounded-full text-sm font-bold"
            style={{
              background: `${modeMeta?.color || '#ff6b35'}22`,
              border: `1px solid ${modeMeta?.color || '#ff6b35'}55`,
              color: modeMeta?.color || '#ff6b35',
            }}
          >
            {modeMeta?.emoji} {modeMeta?.name}
          </span>
          <span className="text-white/30 text-sm">
            Round {currentRound} · Challenge {currentChallenge}
          </span>
        </motion.div>

        {/* Player avatar - big */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 180, damping: 15, delay: 0.1 }}
          className="relative inline-block"
        >
          {/* Ring pulse */}
          <motion.div
            className="absolute inset-0 rounded-full"
            style={{ border: '4px solid rgba(255,215,0,0.3)' }}
            animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <div
            className="w-36 h-36 rounded-full flex items-center justify-center text-7xl"
            style={{
              background: 'linear-gradient(135deg, rgba(255,215,0,0.2), rgba(255,107,53,0.2))',
              border: '3px solid rgba(255,215,0,0.4)',
              boxShadow: '0 0 40px rgba(255,215,0,0.3)',
            }}
          >
            {currentPlayer.avatar}
          </div>
        </motion.div>

        {/* Player name + "Your Turn" */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <p className="text-white/50 text-xl mb-1">🎮 Get Ready!</p>
          <h1 className="text-5xl font-black text-white mb-2">
            {currentPlayer.name}
          </h1>
          <p className="text-2xl font-bold" style={{ color: modeMeta?.color || '#ffd700' }}>
            It&apos;s Your Turn!
          </p>
        </motion.div>

        {/* Player stats */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex gap-4 justify-center"
        >
          <div className="text-center">
            <div className="text-2xl font-black text-gold">{currentPlayer.score}</div>
            <div className="text-xs text-white/40">Score</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-black text-red-400">{'❤️'.repeat(Math.max(currentPlayer.lives, 0))}{currentPlayer.lives === 0 ? '💀' : ''}</div>
            <div className="text-xs text-white/40">Lives</div>
          </div>
          {currentPlayer.streak > 0 && (
            <div className="text-center">
              <div className="text-2xl font-black text-orange-400">🔥{currentPlayer.streak}</div>
              <div className="text-xs text-white/40">Streak</div>
            </div>
          )}
        </motion.div>

        {/* Level timer info */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="text-white/30 text-sm"
        >
          {levelConfig?.emoji} {levelConfig?.name} · {levelConfig?.timerSeconds}s per challenge
        </motion.p>

        {/* Loading dots */}
        <motion.div
          className="flex gap-2 justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
        >
          {[0, 1, 2].map(i => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full bg-white/30"
              animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </motion.div>
      </div>
    </div>
  );
}
