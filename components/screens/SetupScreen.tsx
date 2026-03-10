'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { AVATARS } from '@/lib/gameData';
import { getAudioManager } from '@/lib/audioManager';

interface PlayerSetup {
  name: string;
  avatar: string;
}

export default function SetupScreen() {
  const { initPlayers, startGame, setScreen } = useGameStore();
  const [playerCount, setPlayerCount] = useState(2);
  const [players, setPlayers] = useState<PlayerSetup[]>([
    { name: 'Player 1', avatar: '🐯' },
    { name: 'Player 2', avatar: '🦊' },
    { name: 'Player 3', avatar: '🦁' },
    { name: 'Player 4', avatar: '🐺' },
    { name: 'Player 5', avatar: '🐻' },
  ]);
  const [avatarPickerFor, setAvatarPickerFor] = useState<number | null>(null);

  const handleStart = () => {
    const activePlayers = players.slice(0, playerCount).filter(p => p.name.trim());
    if (activePlayers.length === 0) return;
    initPlayers(activePlayers);
    const am = getAudioManager();
    if (am) am.stopAll();
    startGame();
  };

  const updatePlayer = (index: number, field: 'name' | 'avatar', value: string) => {
    const updated = [...players];
    updated[index] = { ...updated[index], [field]: value };
    setPlayers(updated);
  };

  const pickAvatar = (idx: number, avatar: string) => {
    updatePlayer(idx, 'avatar', avatar);
    setAvatarPickerFor(null);
    const am = getAudioManager();
    if (am) am.playCorrect();
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-start px-4 py-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8 w-full max-w-2xl"
      >
        <button
          onClick={() => setScreen('home')}
          className="absolute left-4 top-4 text-white/40 hover:text-white/80 transition-colors text-sm flex items-center gap-1"
        >
          ← Back
        </button>
        <h2 className="text-4xl font-black text-white mb-1">Player Setup</h2>
        <p className="text-white/50">Configure your players before the game starts</p>
      </motion.div>

      <div className="w-full max-w-2xl space-y-6">
        {/* Player count selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-2xl p-5"
        >
          <p className="text-white/60 text-sm font-semibold mb-3 uppercase tracking-wider">Number of Players</p>
          <div className="flex gap-3 justify-center">
            {[1, 2, 3, 4, 5].map(n => (
              <motion.button
                key={n}
                onClick={() => setPlayerCount(n)}
                className="w-12 h-12 rounded-xl font-black text-lg transition-all"
                style={{
                  background: playerCount === n
                    ? 'linear-gradient(135deg, #ff6b35, #ffd700)'
                    : 'rgba(255,255,255,0.08)',
                  color: playerCount === n ? '#1a1a3e' : 'white',
                  border: playerCount === n ? 'none' : '1px solid rgba(255,255,255,0.15)',
                  boxShadow: playerCount === n ? '0 4px 15px rgba(255,107,53,0.4)' : 'none',
                }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                {n}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Player configs */}
        <div className="space-y-4">
          {Array.from({ length: playerCount }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 + i * 0.08 }}
              className="glass rounded-2xl p-4"
            >
              <div className="flex items-center gap-4">
                {/* Avatar button */}
                <motion.button
                  onClick={() => setAvatarPickerFor(avatarPickerFor === i ? null : i)}
                  className="text-4xl w-16 h-16 rounded-2xl flex items-center justify-center transition-all flex-shrink-0"
                  style={{
                    background: 'rgba(255,255,255,0.08)',
                    border: avatarPickerFor === i
                      ? '2px solid #ffd700'
                      : '2px solid rgba(255,255,255,0.15)',
                    boxShadow: avatarPickerFor === i ? '0 0 20px rgba(255,215,0,0.4)' : 'none',
                  }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {players[i].avatar}
                </motion.button>

                {/* Name input */}
                <div className="flex-1">
                  <label className="text-white/40 text-xs uppercase tracking-wider font-semibold block mb-1">
                    Player {i + 1}
                  </label>
                  <input
                    type="text"
                    value={players[i].name}
                    onChange={e => updatePlayer(i, 'name', e.target.value)}
                    maxLength={15}
                    className="w-full bg-transparent border-b-2 border-white/20 focus:border-primary text-white font-bold text-lg outline-none transition-colors pb-1 placeholder-white/30"
                    placeholder={`Player ${i + 1}`}
                  />
                </div>

                {/* Player # badge */}
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center font-black text-sm flex-shrink-0"
                  style={{
                    background: `hsl(${i * 72}, 70%, 60%)`,
                    color: '#1a1a3e',
                  }}
                >
                  {i + 1}
                </div>
              </div>

              {/* Avatar picker */}
              <AnimatePresence>
                {avatarPickerFor === i && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 overflow-hidden"
                  >
                    <p className="text-white/40 text-xs mb-2">Pick an avatar:</p>
                    <div className="grid grid-cols-10 gap-2">
                      {AVATARS.map(avatar => (
                        <motion.button
                          key={avatar}
                          onClick={() => pickAvatar(i, avatar)}
                          className="text-2xl w-10 h-10 rounded-xl flex items-center justify-center transition-all"
                          style={{
                            background: players[i].avatar === avatar
                              ? 'rgba(255,215,0,0.2)'
                              : 'rgba(255,255,255,0.05)',
                            border: players[i].avatar === avatar
                              ? '2px solid #ffd700'
                              : '1px solid rgba(255,255,255,0.1)',
                          }}
                          whileHover={{ scale: 1.2 }}
                          whileTap={{ scale: 0.9 }}
                        >
                          {avatar}
                        </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        {/* Start button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <motion.button
            onClick={handleStart}
            className="w-full py-5 text-2xl font-black rounded-2xl"
            style={{
              background: 'linear-gradient(135deg, #ff6b35, #ffd700)',
              color: '#1a1a3e',
              boxShadow: '0 8px 32px rgba(255,107,53,0.5)',
            }}
            whileHover={{ scale: 1.02, boxShadow: '0 12px 40px rgba(255,107,53,0.7)' }}
            whileTap={{ scale: 0.98 }}
          >
            🚀 START GAME
          </motion.button>
        </motion.div>

        <p className="text-center text-white/30 text-sm pb-8">
          {playerCount} player{playerCount !== 1 ? 's' : ''} · 5 levels · 25 challenges
        </p>
      </div>
    </div>
  );
}
