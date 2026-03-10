'use client';

import { useGameStore } from '@/store/gameStore';
import { getAudioManager } from '@/lib/audioManager';
import { LEVEL_CONFIGS } from '@/lib/gameData';

interface GameHeaderProps {
  showProgress?: boolean;
}

export default function GameHeader({ showProgress = true }: GameHeaderProps) {
  const { currentLevel, currentRound, currentChallenge, isMuted, toggleMute, players } = useGameStore();
  const levelConfig = LEVEL_CONFIGS[currentLevel - 1];

  const handleMuteToggle = () => {
    const am = getAudioManager();
    if (am) {
      const newMuted = !isMuted;
      am.setVolume(newMuted ? 0 : 0.5);
    }
    toggleMute();
  };

  return (
    <div className="flex items-center justify-between px-4 py-3 glass sticky top-0 z-40">
      <div className="flex items-center gap-2">
        <span className="text-2xl">✋</span>
        <span className="font-black text-white text-lg">HiFive</span>
        {showProgress && levelConfig && (
          <span className="text-xs px-2 py-1 rounded-full ml-1"
            style={{ background: 'rgba(255,107,53,0.2)', color: '#ff6b35', border: '1px solid rgba(255,107,53,0.3)' }}>
            {levelConfig.emoji} Lvl {currentLevel}
          </span>
        )}
      </div>

      {showProgress && (
        <div className="hidden sm:flex items-center gap-2 text-xs text-white/50">
          <span>Round {currentRound}/5</span>
          <span>·</span>
          <span>Challenge {currentChallenge}/5</span>
        </div>
      )}

      <div className="flex items-center gap-3">
        {/* Mini leaderboard - top score */}
        {players.length > 0 && (
          <div className="hidden md:flex items-center gap-2">
            {[...players]
              .sort((a, b) => b.score - a.score)
              .slice(0, 3)
              .map((p) => (
                <div key={p.id} className="flex items-center gap-1 text-xs">
                  <span>{p.avatar}</span>
                  <span className="text-gold font-bold">{p.score}</span>
                </div>
              ))}
          </div>
        )}

        <button
          onClick={handleMuteToggle}
          className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
          style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)' }}
          title={isMuted ? 'Unmute' : 'Mute'}
        >
          {isMuted ? '🔇' : '🔊'}
        </button>
      </div>
    </div>
  );
}
