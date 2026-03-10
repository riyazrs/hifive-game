'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { MODE_META } from '@/lib/gameData';

export default function ChallengeResultScreen() {
  const {
    players,
    challengePlayerResults,
    challenge,
    nextChallenge,
    currentChallenge,
    currentRound,
  } = useGameStore();

  useEffect(() => {
    const timer = setTimeout(() => {
      nextChallenge();
    }, 2000);
    return () => clearTimeout(timer);
  }, [nextChallenge]);

  const modeMeta = MODE_META.find(m => m.id === challenge?.mode);

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-lg text-center space-y-6">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="text-white/40 text-sm uppercase tracking-wider mb-2">
            Round {currentRound} · Challenge {currentChallenge}
          </p>
          <h2 className="text-3xl font-black text-white mb-1">Challenge Results</h2>
          {modeMeta && (
            <p className="text-sm" style={{ color: modeMeta.color }}>
              {modeMeta.emoji} {modeMeta.name}
            </p>
          )}
        </motion.div>

        {/* Player results */}
        <div className="space-y-3">
          {players.map((player, idx) => {
            const result = challengePlayerResults.find(r => r.playerId === player.id);
            const wasAlive = player.lives > 0 || (result && result.success);
            const didPlay = result !== undefined;

            return (
              <motion.div
                key={player.id}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="flex items-center gap-4 p-4 rounded-2xl"
                style={{
                  background: !didPlay
                    ? 'rgba(255,255,255,0.03)'
                    : result?.success
                    ? 'rgba(107,203,119,0.15)'
                    : 'rgba(255,71,87,0.15)',
                  border: !didPlay
                    ? '1px solid rgba(255,255,255,0.05)'
                    : result?.success
                    ? '1px solid rgba(107,203,119,0.3)'
                    : '1px solid rgba(255,71,87,0.3)',
                }}
              >
                <span className="text-3xl">{player.avatar}</span>
                <div className="flex-1 text-left">
                  <p className="font-bold text-white">{player.name}</p>
                  {result && (
                    <p className="text-xs text-white/50">
                      +{result.points} pts · {player.score} total
                    </p>
                  )}
                  {!didPlay && player.lives === 0 && (
                    <p className="text-xs text-red-400">Eliminated</p>
                  )}
                </div>
                <div className="text-3xl">
                  {!didPlay ? '⏭️' : result?.success ? '✅' : '❌'}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Next indicator */}
        <motion.p
          className="text-white/30 text-sm"
          animate={{ opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          Next challenge in a moment...
        </motion.p>
      </div>
    </div>
  );
}
