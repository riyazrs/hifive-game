'use client';

import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { GridChallenge } from '@/lib/types';
import TimerRing from '@/components/ui/TimerRing';
import { getAudioManager } from '@/lib/audioManager';
import { POINTS_PER_CORRECT } from '@/lib/gameData';

interface FivesAliveProps {
  challenge: GridChallenge;
  timerSeconds: number;
  timerPaused?: boolean;
  onComplete: (success: boolean, points: number) => void;
  revealAnswer?: boolean;
}

export default function FivesAlive({ challenge, timerSeconds, timerPaused = false, onComplete, revealAnswer }: FivesAliveProps) {
  const TIMER = timerSeconds; // Timer passed in (8s per spec)
  const [selected, setSelected] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [wrongPair, setWrongPair] = useState<number[]>([]);
  const [pairsFound, setPairsFound] = useState(0);
  const [done, setDone] = useState(false);
  const doneRef = useRef(false);
  const TOTAL_PAIRS = 3;

  const finish = useCallback((success: boolean, pairsFoundCount: number) => {
    if (doneRef.current) return;
    doneRef.current = true;
    setDone(true);
    const points = success ? POINTS_PER_CORRECT : Math.floor((pairsFoundCount / TOTAL_PAIRS) * POINTS_PER_CORRECT);
    setTimeout(() => onComplete(success, points), 600);
  }, [onComplete]);

  const handleTile = useCallback((idx: number) => {
    if (doneRef.current || matched.has(idx)) return;

    const am = getAudioManager();

    if (selected.length === 0) {
      setSelected([idx]);
    } else if (selected.length === 1) {
      const firstIdx = selected[0];
      if (firstIdx === idx) {
        setSelected([]);
        return;
      }

      // Check if pair sums to 5 and is valid
      const tileA = challenge.tiles[firstIdx];
      const tileB = challenge.tiles[idx];

      if (tileA && tileB && tileA.value + tileB.value === 5) {
        // Correct match - any two tiles summing to 5
        am?.playCorrect();
        const newMatched = new Set(matched).add(firstIdx).add(idx);
        setMatched(newMatched);
        setSelected([]);
        const newPairsFound = pairsFound + 1;
        setPairsFound(newPairsFound);

        if (newPairsFound >= TOTAL_PAIRS) {
          finish(true, TOTAL_PAIRS);
        }
      } else {
        // Wrong pair
        am?.playWrong();
        setWrongPair([firstIdx, idx]);
        setSelected([]);
        setTimeout(() => setWrongPair([]), 500);
      }
    }
  }, [selected, matched, pairsFound, challenge.tiles, finish]);

  const handleExpire = useCallback(() => {
    if (!doneRef.current) {
      finish(false, pairsFound);
    }
  }, [finish, pairsFound]);

  const getTileStyle = (idx: number) => {
    const tile = challenge.tiles[idx];
    const isMatched = matched.has(idx);
    const isSelected = selected.includes(idx);
    const isWrong = wrongPair.includes(idx);
    const isRevealedPair = revealAnswer && tile && tile.id < 6;

    if (isMatched) {
      return {
        background: 'linear-gradient(135deg, #6bcb77, #4ecdc4)',
        border: '2px solid #6bcb77',
        opacity: 0.7,
        transform: 'scale(0.9)',
        color: '#1a1a3e',
      };
    }
    if (isWrong) {
      return {
        background: 'rgba(255,71,87,0.3)',
        border: '2px solid #ff4757',
        color: '#ff4757',
      };
    }
    if (isSelected) {
      return {
        background: 'rgba(255,215,0,0.25)',
        border: '3px solid #ffd700',
        boxShadow: '0 0 20px rgba(255,215,0,0.4)',
        color: '#ffd700',
      };
    }
    if (isRevealedPair) {
      return {
        background: 'rgba(255,107,53,0.15)',
        border: '1px solid rgba(255,107,53,0.4)',
        color: '#ff6b35',
      };
    }
    return {
      background: 'rgba(255,255,255,0.08)',
      border: '1px solid rgba(255,255,255,0.12)',
      color: 'white',
    };
  };

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-black text-white">Five&apos;s Alive 🔥</h3>
          <p className="text-white/40 text-sm">
            Match pairs that sum to 5! {pairsFound}/{TOTAL_PAIRS} pairs found
          </p>
        </div>
        <TimerRing
          duration={TIMER}
          onExpire={handleExpire}
          paused={timerPaused || done}
          size={64}
          color="#6bcb77"
        />
      </div>

      {/* Progress */}
      <div className="flex gap-2">
        {Array.from({ length: TOTAL_PAIRS }).map((_, i) => (
          <div
            key={i}
            className="flex-1 h-2 rounded-full transition-all"
            style={{
              background: i < pairsFound
                ? 'linear-gradient(90deg, #6bcb77, #4ecdc4)'
                : 'rgba(255,255,255,0.1)',
            }}
          />
        ))}
      </div>

      {/* 4x4 grid */}
      <div className="relative flex-1">
        <div
          className="grid gap-2 w-full"
          style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}
        >
          {challenge.tiles.map((tile, idx) => (
            <motion.button
              key={tile.id}
              onClick={() => handleTile(idx)}
              disabled={done || matched.has(idx)}
              className="aspect-square rounded-xl flex items-center justify-center text-2xl font-black transition-all"
              style={{
                ...getTileStyle(idx),
                cursor: (done || matched.has(idx)) ? 'default' : 'pointer',
              }}
              whileHover={!done && !matched.has(idx) ? { scale: 1.08 } : {}}
              whileTap={!done && !matched.has(idx) ? { scale: 0.92 } : {}}
              animate={
                wrongPair.includes(idx)
                  ? { x: [-4, 4, -4, 4, 0] }
                  : {}
              }
              transition={{ duration: 0.3 }}
            >
              {tile.value}
            </motion.button>
          ))}
        </div>

        {/* Completion overlay */}
        <AnimatePresence>
          {done && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 flex items-center justify-center rounded-xl"
              style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200 }}
                className="text-center"
              >
                <div className="text-6xl mb-2">
                  {pairsFound >= TOTAL_PAIRS ? '✅' : '❌'}
                </div>
                <p className="text-white font-bold">
                  {pairsFound}/{TOTAL_PAIRS} pairs found
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="text-xs text-white/30 text-center">
        {selected.length === 1 ? 'Now pick the matching tile!' : 'Click two tiles that add up to 5'}
      </p>
    </div>
  );
}
