'use client';

import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import PlayerCard from '@/components/ui/PlayerCard';
import { getAudioManager } from '@/lib/audioManager';

export default function RoundCompleteScreen() {
  const { players, currentRound, currentLevel, nextRound } = useGameStore();

  const sorted = [...players].sort((a, b) => b.score - a.score);

  const handleNext = () => {
    const am = getAudioManager();
    if (am) am.playGameMusic();
    nextRound();
  };

  const isLastRound = currentRound >= 5;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <motion.div
            className="text-6xl mb-3"
            animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            🏆
          </motion.div>
          <h2 className="text-4xl font-black text-white mb-1">Round {currentRound} Complete!</h2>
          <p className="text-white/50">Level {currentLevel} · {5 - currentRound} round{5 - currentRound !== 1 ? 's' : ''} remaining</p>
        </motion.div>

        {/* Progress bar */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ delay: 0.2 }}
          className="w-full h-2 rounded-full overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.1)' }}
        >
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${(currentRound / 5) * 100}%`,
              background: 'linear-gradient(90deg, #ff6b35, #ffd700)',
            }}
          />
        </motion.div>

        {/* Leaderboard */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-3"
        >
          <p className="text-white/40 text-xs uppercase tracking-wider font-semibold">Leaderboard</p>
          {sorted.map((player, i) => (
            <motion.div
              key={player.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
            >
              <PlayerCard
                player={player}
                rank={i + 1}
                compact={true}
                highlighted={i === 0}
              />
            </motion.div>
          ))}
        </motion.div>

        {/* Continue button */}
        <motion.button
          onClick={handleNext}
          className="w-full py-4 text-xl font-black rounded-2xl mt-4"
          style={{
            background: 'linear-gradient(135deg, #ff6b35, #ffd700)',
            color: '#1a1a3e',
            boxShadow: '0 8px 32px rgba(255,107,53,0.5)',
          }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          {isLastRound ? '🏆 View Level Results' : '▶ Round ' + (currentRound + 1)}
        </motion.button>
      </div>
    </div>
  );
}
