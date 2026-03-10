'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import PlayerCard from '@/components/ui/PlayerCard';
import Confetti from '@/components/ui/Confetti';
import { getRank } from '@/lib/gameData';
import { getAudioManager } from '@/lib/audioManager';

export default function GameEndScreen() {
  const { players, resetGame } = useGameStore();

  const sorted = [...players].sort((a, b) => b.score - a.score);
  const winner = sorted[0];

  useEffect(() => {
    const am = getAudioManager();
    if (am) am.playGameWin();
  }, []);

  const getBadges = (player: typeof players[0]) => {
    const badges: string[] = [];
    const acc = player.totalAnswers > 0
      ? (player.correctAnswers / player.totalAnswers) * 100
      : 0;

    if (player.score === (winner?.score ?? 0) && sorted[0]?.id === player.id) badges.push('🏆 Champion');
    if (acc >= 80) badges.push('🎯 Sharp Shooter');
    if (player.bestStreak >= 5) badges.push('🔥 Hot Streak');
    if (acc === 100 && player.totalAnswers > 0) badges.push('💎 Perfect');
    if (player.lives === 3) badges.push('❤️ Survivor');

    return badges;
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-start px-4 py-8 relative overflow-hidden">
      <Confetti count={100} />

      <div className="w-full max-w-lg space-y-6 relative z-10">
        {/* Victory header */}
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 150, damping: 12 }}
          className="text-center"
        >
          <motion.div
            className="text-8xl mb-3"
            animate={{ rotate: [0, 20, -20, 0], scale: [1, 1.3, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            🏆
          </motion.div>
          <h1 className="text-5xl font-black mb-2"
            style={{
              background: 'linear-gradient(135deg, #ffd700, #ff6b35)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Game Over!
          </h1>
        </motion.div>

        {/* Winner spotlight */}
        {winner && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="rounded-3xl p-6 text-center relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, rgba(255,215,0,0.15), rgba(255,107,53,0.15))',
              border: '2px solid rgba(255,215,0,0.4)',
              boxShadow: '0 0 40px rgba(255,215,0,0.2)',
            }}
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-6xl mb-2"
            >
              {winner.avatar}
            </motion.div>
            <h2 className="text-3xl font-black text-gold">{winner.name}</h2>
            <p className="text-white/50 mt-1">WINNER!</p>
            <div className="text-5xl font-black text-gold mt-2">{winner.score}</div>
            <div className="text-white/40 text-sm">points</div>

            {/* Rank */}
            <div className="mt-3">
              {(() => {
                const rank = getRank(winner.score);
                return (
                  <span
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full font-bold"
                    style={{ background: 'rgba(255,215,0,0.2)', border: '1px solid rgba(255,215,0,0.4)', color: '#ffd700' }}
                  >
                    {rank.emoji} {rank.name}
                  </span>
                );
              })()}
            </div>
          </motion.div>
        )}

        {/* All players */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="space-y-3"
        >
          <p className="text-white/40 text-xs uppercase tracking-wider font-semibold">Final Rankings</p>
          {sorted.map((player, i) => {
            const rank = getRank(player.score);
            const badges = getBadges(player);
            const acc = player.totalAnswers > 0
              ? Math.round((player.correctAnswers / player.totalAnswers) * 100)
              : 0;

            return (
              <motion.div
                key={player.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                className="rounded-2xl p-4"
                style={{
                  background: i === 0
                    ? 'rgba(255,215,0,0.12)'
                    : 'rgba(255,255,255,0.05)',
                  border: i === 0
                    ? '1px solid rgba(255,215,0,0.3)'
                    : '1px solid rgba(255,255,255,0.08)',
                }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">
                    {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                  </span>
                  <span className="text-3xl">{player.avatar}</span>
                  <div className="flex-1">
                    <p className="font-black text-white text-lg">{player.name}</p>
                    <p className="text-xs text-white/50">
                      {player.correctAnswers}/{player.totalAnswers} correct · {acc}% accuracy · 🔥{player.bestStreak} best streak
                    </p>
                    {/* Rank */}
                    <span className="text-xs font-bold" style={{ color: '#ffd700' }}>
                      {rank.emoji} {rank.name}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-black text-gold">{player.score}</div>
                    <div className="text-xs text-white/30">pts</div>
                  </div>
                </div>

                {/* Badges */}
                {badges.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {badges.map(b => (
                      <span
                        key={b}
                        className="text-xs px-2 py-1 rounded-full"
                        style={{ background: 'rgba(255,215,0,0.1)', border: '1px solid rgba(255,215,0,0.2)', color: '#ffd700' }}
                      >
                        {b}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })}
        </motion.div>

        {/* Play again */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="space-y-3"
        >
          <motion.button
            onClick={resetGame}
            className="w-full py-5 text-2xl font-black rounded-2xl"
            style={{
              background: 'linear-gradient(135deg, #ff6b35, #ffd700)',
              color: '#1a1a3e',
              boxShadow: '0 8px 32px rgba(255,107,53,0.5)',
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            🔄 Play Again
          </motion.button>
          <p className="text-center text-white/20 text-xs">
            Returns to home screen
          </p>
        </motion.div>
      </div>
    </div>
  );
}
