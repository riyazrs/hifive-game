'use client';

import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { TapChallenge } from '@/lib/types';
import TimerRing from '@/components/ui/TimerRing';
import { getAudioManager } from '@/lib/audioManager';
import { POINTS_PER_CORRECT } from '@/lib/gameData';

interface TapTheFiveProps {
  challenge: TapChallenge;
  timerSeconds: number;
  timerPaused?: boolean;
  onComplete: (success: boolean, points: number) => void;
  revealAnswer?: boolean;
}

interface TileState {
  id: number;
  status: 'idle' | 'correct' | 'wrong';
}

export default function TapTheFive({ challenge, timerSeconds, timerPaused = false, onComplete, revealAnswer }: TapTheFiveProps) {
  const [tileStates, setTileStates] = useState<Map<number, TileState['status']>>(() => {
    const m = new Map<number, TileState['status']>();
    challenge.numbers.forEach(n => m.set(n.id, 'idle'));
    return m;
  });
  const [wrongCount, setWrongCount] = useState(0);
  const [tappedFives, setTappedFives] = useState(0);
  const [scorePopups, setScorePopups] = useState<Array<{ id: number; x: number; y: number; text: string }>>([]);
  const [done, setDone] = useState(false);
  const doneRef = useRef(false);
  const popupId = useRef(0);

  const showPopup = (x: number, y: number, text: string) => {
    const id = popupId.current++;
    setScorePopups(prev => [...prev, { id, x, y, text }]);
    setTimeout(() => setScorePopups(prev => prev.filter(p => p.id !== id)), 800);
  };

  const finish = useCallback((success: boolean, earned: number) => {
    if (doneRef.current) return;
    doneRef.current = true;
    setDone(true);
    setTimeout(() => onComplete(success, earned), 400);
  }, [onComplete]);

  const handleTap = useCallback((e: React.MouseEvent, tile: TapChallenge['numbers'][0]) => {
    if (doneRef.current) return;
    const status = tileStates.get(tile.id);
    if (status !== 'idle') return;

    const rect = (e.target as HTMLElement).getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top;

    const am = getAudioManager();

    if (tile.isFive) {
      am?.playCorrect();
      setTileStates(prev => new Map(prev).set(tile.id, 'correct'));
      const newTapped = tappedFives + 1;
      setTappedFives(newTapped);
      showPopup(x, y, '+' + POINTS_PER_CORRECT);

      if (newTapped >= challenge.fiveCount) {
        finish(true, POINTS_PER_CORRECT);
      }
    } else {
      am?.playWrong();
      setTileStates(prev => new Map(prev).set(tile.id, 'wrong'));
      const newWrong = wrongCount + 1;
      setWrongCount(newWrong);
      showPopup(x, y, '✗');

      if (newWrong >= 2) {
        finish(false, 0);
      }
    }
  }, [tileStates, tappedFives, wrongCount, challenge.fiveCount, finish]);

  const handleExpire = useCallback(() => {
    if (!doneRef.current) {
      finish(false, 0);
    }
  }, [finish]);

  // Position tokens in a scattered layout
  const getPosition = (index: number, total: number) => {
    const cols = 5;
    const rows = Math.ceil(total / cols);
    const col = index % cols;
    const row = Math.floor(index / cols);
    const jitterX = (Math.sin(index * 7.3) * 8);
    const jitterY = (Math.cos(index * 5.7) * 8);

    return {
      left: `${8 + col * 18 + jitterX}%`,
      top: `${10 + row * 40 + jitterY}%`,
    };
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-black text-white">Tap the 5️⃣</h3>
          <p className="text-white/40 text-sm">
            Tap all the 5s! {tappedFives}/{challenge.fiveCount} found
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Wrong counter */}
          <div className="flex gap-1">
            {[0, 1].map(i => (
              <div
                key={i}
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs"
                style={{
                  background: i < wrongCount ? '#ff4757' : 'rgba(255,71,87,0.2)',
                  border: '1px solid rgba(255,71,87,0.3)',
                }}
              >
                ✗
              </div>
            ))}
          </div>
          <TimerRing
            duration={timerSeconds}
            onExpire={handleExpire}
            paused={timerPaused || done}
            size={64}
          />
        </div>
      </div>

      {/* Game area */}
      <div
        className="relative flex-1 rounded-2xl overflow-hidden"
        style={{
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.08)',
          minHeight: '320px',
        }}
      >
        {challenge.numbers.map((tile, idx) => {
          const status = tileStates.get(tile.id) || 'idle';
          const pos = getPosition(idx, challenge.numbers.length);

          return (
            <motion.button
              key={tile.id}
              className="absolute number-token select-none"
              style={{
                ...pos,
                background: status === 'correct'
                  ? 'linear-gradient(135deg, #6bcb77, #4ecdc4)'
                  : status === 'wrong'
                  ? 'linear-gradient(135deg, #ff4757, #ff1744)'
                  : tile.isFive && revealAnswer
                  ? 'linear-gradient(135deg, #ff6b35, #ffd700)'
                  : 'rgba(255,255,255,0.12)',
                border: status === 'idle' && tile.isFive && revealAnswer
                  ? '2px solid #ffd700'
                  : '2px solid rgba(255,255,255,0.15)',
                opacity: status !== 'idle' ? 0.6 : 1,
                cursor: status !== 'idle' ? 'default' : 'pointer',
                pointerEvents: status !== 'idle' || done ? 'none' : 'auto',
              }}
              onClick={(e) => handleTap(e, tile)}
              whileHover={status === 'idle' ? { scale: 1.15 } : {}}
              whileTap={status === 'idle' ? { scale: 0.9 } : {}}
              animate={
                status === 'wrong'
                  ? { x: [-6, 6, -6, 6, 0] }
                  : status === 'correct'
                  ? { scale: [1, 1.3, 0.8] }
                  : {}
              }
              transition={{ duration: 0.3 }}
            >
              {status === 'correct' ? '✓' : status === 'wrong' ? '✗' : tile.value}
            </motion.button>
          );
        })}

        {/* Score popups */}
        {scorePopups.map(p => (
          <div
            key={p.id}
            className="fixed pointer-events-none z-50 font-black text-xl"
            style={{
              left: p.x,
              top: p.y,
              color: p.text.startsWith('+') ? '#6bcb77' : '#ff4757',
              animation: 'scoreFly 0.8s ease forwards',
              transform: 'translate(-50%, -50%)',
            }}
          >
            {p.text}
          </div>
        ))}

        {/* Completion overlay */}
        <AnimatePresence>
          {done && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 flex items-center justify-center rounded-2xl"
              style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200 }}
                className="text-6xl"
              >
                {tappedFives >= challenge.fiveCount ? '✅' : '❌'}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Progress */}
      <div className="mt-3 flex gap-1">
        {Array.from({ length: challenge.fiveCount }).map((_, i) => (
          <div
            key={i}
            className="flex-1 h-2 rounded-full transition-all"
            style={{
              background: i < tappedFives
                ? 'linear-gradient(90deg, #6bcb77, #4ecdc4)'
                : 'rgba(255,255,255,0.1)',
            }}
          />
        ))}
      </div>
      <p className="text-xs text-white/30 mt-1 text-center">
        {challenge.fiveCount - tappedFives} more 5s to find · {2 - wrongCount} wrong taps left
      </p>
    </div>
  );
}
