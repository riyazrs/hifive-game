'use client';

import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { BustChallenge } from '@/lib/types';
import TimerRing from '@/components/ui/TimerRing';
import { getAudioManager } from '@/lib/audioManager';
import { POINTS_PER_CORRECT } from '@/lib/gameData';

interface FiveOrBustProps {
  challenge: BustChallenge;
  timerSeconds: number;
  timerPaused?: boolean;
  onComplete: (success: boolean, points: number) => void;
  revealAnswer?: boolean;
}

export default function FiveOrBust({ challenge, timerSeconds, timerPaused = false, onComplete, revealAnswer }: FiveOrBustProps) {
  const [selected, setSelected] = useState<number | null>(null);
  const [result, setResult] = useState<'correct' | 'wrong' | null>(null);
  const [done, setDone] = useState(false);
  const doneRef = useRef(false);

  const finish = useCallback((success: boolean, earned: number) => {
    if (doneRef.current) return;
    doneRef.current = true;
    setDone(true);
    setTimeout(() => onComplete(success, earned), 600);
  }, [onComplete]);

  const handleChoice = useCallback((option: number) => {
    if (doneRef.current) return;
    const am = getAudioManager();
    setSelected(option);

    if (option === challenge.answer) {
      am?.playCorrect();
      setResult('correct');
      finish(true, POINTS_PER_CORRECT);
    } else {
      am?.playWrong();
      setResult('wrong');
      finish(false, 0);
    }
  }, [challenge.answer, finish]);

  const handleExpire = useCallback(() => {
    if (!doneRef.current) finish(false, 0);
  }, [finish]);

  const getButtonStyle = (option: number) => {
    if (result === null) {
      if (revealAnswer && option === challenge.answer) {
        return {
          background: 'rgba(107,203,119,0.2)',
          border: '2px solid #6bcb77',
          color: 'white',
        };
      }
      return {
        background: 'rgba(255,255,255,0.08)',
        border: '2px solid rgba(255,255,255,0.15)',
        color: 'white',
      };
    }
    if (option === challenge.answer) {
      return {
        background: 'rgba(107,203,119,0.3)',
        border: '2px solid #6bcb77',
        color: '#6bcb77',
      };
    }
    if (option === selected && option !== challenge.answer) {
      return {
        background: 'rgba(255,71,87,0.3)',
        border: '2px solid #ff4757',
        color: '#ff4757',
      };
    }
    return {
      background: 'rgba(255,255,255,0.04)',
      border: '1px solid rgba(255,255,255,0.08)',
      color: 'rgba(255,255,255,0.3)',
    };
  };

  return (
    <div className="flex flex-col h-full gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-black text-white">Five or Bust 💥</h3>
          <p className="text-white/40 text-sm">Fill in the blank to make it equal 5</p>
        </div>
        <TimerRing
          duration={timerSeconds}
          onExpire={handleExpire}
          paused={timerPaused || done}
          size={64}
        />
      </div>

      {/* Equation display */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-3xl p-8 text-center relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(255,215,0,0.1), rgba(255,107,53,0.1))',
          border: '2px solid rgba(255,215,0,0.3)',
        }}
      >
        <p className="text-white/40 text-sm mb-2">Solve for ?</p>
        <div className="text-5xl font-black text-white tracking-wider">
          {challenge.text}
        </div>
        <div className="text-gold font-bold mt-2 text-xl">= 5</div>

        {/* Result overlay */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 flex items-center justify-center rounded-3xl"
              style={{
                background: result === 'correct'
                  ? 'rgba(107,203,119,0.2)'
                  : 'rgba(255,71,87,0.2)',
                backdropFilter: 'blur(4px)',
              }}
            >
              <span className="text-7xl">
                {result === 'correct' ? '✅' : '❌'}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Answer options - 2x2 grid */}
      <div className="grid grid-cols-2 gap-4 flex-1">
        {challenge.options.map((option, i) => (
          <motion.button
            key={i}
            onClick={() => handleChoice(option)}
            disabled={done}
            className="rounded-2xl text-3xl font-black transition-all"
            style={{
              ...getButtonStyle(option),
              minHeight: '80px',
              cursor: done ? 'default' : 'pointer',
            }}
            whileHover={!done ? { scale: 1.05 } : {}}
            whileTap={!done ? { scale: 0.95 } : {}}
            animate={
              result === 'wrong' && option === selected
                ? { x: [-5, 5, -5, 5, 0] }
                : {}
            }
            transition={{ duration: 0.3 }}
          >
            {option}
            {option === selected && result === 'correct' && (
              <span className="block text-sm font-normal text-green-400 mt-1">Correct!</span>
            )}
            {option === challenge.answer && result === 'wrong' && (
              <span className="block text-sm font-normal text-green-400 mt-1">Answer</span>
            )}
          </motion.button>
        ))}
      </div>

      {/* Score indicator */}
      {result === 'correct' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center text-green-400 font-bold"
        >
          +{POINTS_PER_CORRECT} points! 🎉
        </motion.div>
      )}
    </div>
  );
}
