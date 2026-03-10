'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { RushChallenge } from '@/lib/types';
import { getAudioManager } from '@/lib/audioManager';
import { POINTS_PER_CORRECT } from '@/lib/gameData';

interface HiFiveRushProps {
  challenge: RushChallenge;
  rushSeconds: number;
  onComplete: (success: boolean, points: number) => void;
}

export default function HiFiveRush({ challenge, rushSeconds, onComplete }: HiFiveRushProps) {
  const [currentQ, setCurrentQ] = useState(0);
  const [timeLeft, setTimeLeft] = useState(rushSeconds);
  const [correct, setCorrect] = useState(0);
  const [total, setTotal] = useState(0);
  const [lastResult, setLastResult] = useState<'correct' | 'wrong' | null>(null);
  const [done, setDone] = useState(false);
  const [questionAnim, setQuestionAnim] = useState(false);
  const doneRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const correctRef = useRef(0);

  const finish = useCallback((correctCount: number) => {
    if (doneRef.current) return;
    doneRef.current = true;
    setDone(true);
    if (timerRef.current) clearInterval(timerRef.current);
    const points = correctCount * POINTS_PER_CORRECT;
    setTimeout(() => onComplete(correctCount > 0, points), 800);
  }, [onComplete]);

  // Timer - runs once, uses ref for correct count
  useEffect(() => {
    if (done) return;

    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 0.1) {
          clearInterval(timerRef.current!);
          setTimeout(() => finish(correctRef.current), 100);
          return 0;
        }
        return prev - 0.1;
      });
    }, 100);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const handleAnswer = useCallback((answer: boolean) => {
    if (doneRef.current) return;
    const am = getAudioManager();
    const q = challenge.questions[currentQ];
    if (!q) return;

    const isCorrect = answer === q.isYes;
    setTotal(prev => prev + 1);

    if (isCorrect) {
      am?.playCorrect();
      correctRef.current += 1;
      setCorrect(correctRef.current);
      setLastResult('correct');
      setTimeLeft(prev => Math.min(prev + 0.5, rushSeconds)); // +0.5s for correct
    } else {
      am?.playWrong();
      setLastResult('wrong');
      setTimeLeft(prev => Math.max(0, prev - 5)); // -5s for wrong
    }

    setQuestionAnim(true);
    setTimeout(() => {
      setLastResult(null);
      setQuestionAnim(false);
      const nextQ = currentQ + 1;
      if (nextQ >= challenge.questions.length) {
        finish(correctRef.current);
      } else {
        setCurrentQ(nextQ);
      }
    }, 300);
  }, [currentQ, challenge.questions, finish, rushSeconds]);

  const progress = timeLeft / rushSeconds;
  const timerColor = progress > 0.5 ? '#6bcb77' : progress > 0.25 ? '#ffd700' : '#ff4757';

  const q = challenge.questions[currentQ];
  if (!q) return null;

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-black text-white">HiFive Rush ⏱️</h3>
          <p className="text-white/40 text-sm">
            {correct} correct · Q{currentQ + 1}/{challenge.questions.length}
          </p>
        </div>

        {/* Score display */}
        <div className="text-right">
          <div className="text-2xl font-black text-gold">{correct * POINTS_PER_CORRECT}</div>
          <div className="text-xs text-white/40">pts</div>
        </div>
      </div>

      {/* Timer bar */}
      <div className="relative">
        <div
          className="w-full h-4 rounded-full overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.1)' }}
        >
          <motion.div
            className="h-full rounded-full transition-all"
            style={{
              width: `${(timeLeft / rushSeconds) * 100}%`,
              background: `linear-gradient(90deg, ${timerColor}, ${timerColor}99)`,
              transition: 'width 0.1s linear',
            }}
          />
        </div>
        <div className="flex justify-between text-xs text-white/40 mt-1">
          <span className={timeLeft <= 5 ? 'text-red-400 font-bold animate-bounce' : ''}>
            {timeLeft.toFixed(1)}s left
          </span>
          <span>+0.5s ✓ · -5s ✗</span>
        </div>
      </div>

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQ}
          initial={{ opacity: 0, x: 50, scale: 0.9 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -50, scale: 0.9 }}
          transition={{ duration: 0.2 }}
          className="flex-1 rounded-3xl p-6 flex items-center justify-center text-center relative overflow-hidden"
          style={{
            background: lastResult === 'correct'
              ? 'rgba(107,203,119,0.2)'
              : lastResult === 'wrong'
              ? 'rgba(255,71,87,0.2)'
              : 'linear-gradient(135deg, rgba(168,85,247,0.1), rgba(78,205,196,0.1))',
            border: lastResult === 'correct'
              ? '2px solid #6bcb77'
              : lastResult === 'wrong'
              ? '2px solid #ff4757'
              : '2px solid rgba(168,85,247,0.3)',
            minHeight: '160px',
          }}
        >
          <div>
            <p className="text-3xl font-black text-white leading-snug">
              {q.question}
            </p>
            {lastResult && (
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-5xl mt-3"
              >
                {lastResult === 'correct' ? '✅' : '❌'}
              </motion.div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* YES / NO buttons */}
      <div className="grid grid-cols-2 gap-4">
        <motion.button
          onClick={() => handleAnswer(true)}
          disabled={done || questionAnim}
          className="py-6 rounded-2xl text-2xl font-black"
          style={{
            background: 'rgba(107,203,119,0.15)',
            border: '2px solid rgba(107,203,119,0.4)',
            color: '#6bcb77',
            cursor: (done || questionAnim) ? 'default' : 'pointer',
          }}
          whileHover={!done ? { scale: 1.05, background: 'rgba(107,203,119,0.25)' } : {}}
          whileTap={!done ? { scale: 0.95 } : {}}
        >
          ✅ YES
        </motion.button>
        <motion.button
          onClick={() => handleAnswer(false)}
          disabled={done || questionAnim}
          className="py-6 rounded-2xl text-2xl font-black"
          style={{
            background: 'rgba(255,71,87,0.15)',
            border: '2px solid rgba(255,71,87,0.4)',
            color: '#ff4757',
            cursor: (done || questionAnim) ? 'default' : 'pointer',
          }}
          whileHover={!done ? { scale: 1.05, background: 'rgba(255,71,87,0.25)' } : {}}
          whileTap={!done ? { scale: 0.95 } : {}}
        >
          ❌ NO
        </motion.button>
      </div>

      {/* Accuracy */}
      <div className="text-center text-white/30 text-sm">
        {total > 0 ? `${Math.round((correct / total) * 100)}% accuracy` : 'Answer as fast as you can!'}
      </div>
    </div>
  );
}
