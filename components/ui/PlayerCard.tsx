'use client';

import type { Player } from '@/lib/types';

interface PlayerCardProps {
  player: Player;
  rank?: number;
  compact?: boolean;
  highlighted?: boolean;
}

export default function PlayerCard({ player, rank, compact = false, highlighted = false }: PlayerCardProps) {
  const accuracy = player.totalAnswers > 0
    ? Math.round((player.correctAnswers / player.totalAnswers) * 100)
    : 0;

  const rankColors = ['#ffd700', '#c0c0c0', '#cd7f32'];
  const rankColor = rank && rank <= 3 ? rankColors[rank - 1] : 'rgba(255,255,255,0.1)';

  if (compact) {
    return (
      <div
        className={`flex items-center gap-3 p-3 rounded-xl transition-all ${
          highlighted ? 'ring-2 ring-gold' : ''
        }`}
        style={{
          background: highlighted
            ? 'rgba(255,215,0,0.15)'
            : 'rgba(255,255,255,0.05)',
          border: `1px solid ${highlighted ? '#ffd700' : 'rgba(255,255,255,0.1)'}`,
        }}
      >
        {rank && (
          <span
            className="font-black text-lg w-7 text-center flex-shrink-0"
            style={{ color: rankColor }}
          >
            {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`}
          </span>
        )}
        <span className="text-2xl">{player.avatar}</span>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-white truncate">{player.name}</p>
          <div className="flex items-center gap-2 text-xs text-white/50">
            <span>{accuracy}% acc</span>
            {player.lives > 0 ? (
              <span>{'❤️'.repeat(player.lives)}</span>
            ) : (
              <span className="text-red-400">eliminated</span>
            )}
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="font-black text-gold text-lg">{player.score}</p>
          <p className="text-xs text-white/40">pts</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`p-4 rounded-2xl transition-all ${highlighted ? 'ring-2 ring-gold' : ''}`}
      style={{
        background: highlighted
          ? 'rgba(255,215,0,0.1)'
          : 'rgba(255,255,255,0.05)',
        border: `1px solid ${highlighted ? '#ffd700' : 'rgba(255,255,255,0.1)'}`,
      }}
    >
      <div className="flex items-center gap-4">
        {rank && (
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center font-black text-xl flex-shrink-0"
            style={{ background: rankColor, color: rank <= 3 ? '#1a1a3e' : 'white' }}
          >
            {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`}
          </div>
        )}
        <div className="text-4xl">{player.avatar}</div>
        <div className="flex-1 min-w-0">
          <h3 className="font-black text-xl text-white">{player.name}</h3>
          <div className="flex items-center gap-3 mt-1">
            <span className="text-sm text-white/60">
              {player.correctAnswers}/{player.totalAnswers} correct
            </span>
            <span className="text-sm text-white/60">
              {accuracy}% accuracy
            </span>
            {player.bestStreak > 0 && (
              <span className="text-sm text-orange-400">
                🔥 {player.bestStreak} streak
              </span>
            )}
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <div className="text-3xl font-black text-gold">{player.score}</div>
          <div className="text-sm text-white/40">points</div>
          <div className="mt-1">
            {player.lives > 0 ? (
              <span className="text-sm">{'❤️'.repeat(player.lives)}</span>
            ) : (
              <span className="text-red-400 text-xs font-bold">ELIMINATED</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
