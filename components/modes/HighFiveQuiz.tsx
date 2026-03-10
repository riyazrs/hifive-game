'use client';

import { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { QuizChallenge } from '@/lib/types';
import TimerRing from '@/components/ui/TimerRing';
import { getAudioManager } from '@/lib/audioManager';
import { POINTS_PER_CORRECT } from '@/lib/gameData';

interface HighFiveQuizProps {
  challenge: QuizChallenge;
  timerSeconds: number;
  timerPaused?: boolean;
  onComplete: (success: boolean, points: number) => void;
  revealAnswer?: boolean;
}

export default function HighFiveQuiz({ challenge, timerSeconds, timerPaused = false, onComplete, revealAnswer }: HighFiveQuizProps) {
  const [answered, setAnswered] = useState<boolean | null>(null);
  const [result, setResult] = useState<'correct' | 'wrong' | null>(null);
  const [done, setDone] = useState(false);
  const doneRef = useRef(false);

  const finish = useCallback((success: boolean, earned: number) => {
    if (doneRef.current) return;
    doneRef.current = true;
    setDone(true);
    setTimeout(() => onComplete(success, earned), 600);
  }, [onComplete]);

  const handleAnswer = useCallback((answer: boolean) => {
    if (doneRef.current) return;
    const am = getAudioManager();
    setAnswered(answer);

    const correct = answer === challenge.answer;
    if (correct) {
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

  const getButtonStyle = (isYes: boolean) => {
    const answerVal = isYes;
    if (result === null) {
      if (revealAnswer && answerVal === challenge.answer) {
        return {
          background: isYes
            ? 'rgba(107,203,119,0.25)'
            : 'rgba(255,71,87,0.25)',
          border: `2px solid ${isYes ? '#6bcb77' : '#ff4757'}`,
          color: isYes ? '#6bcb77' : '#ff4757',
        };
      }
      return {
        background: isYes
          ? 'rgba(107,203,119,0.1)'
          : 'rgba(255,71,87,0.1)',
        border: `2px solid ${isYes ? 'rgba(107,203,119,0.3)' : 'rgba(255,71,87,0.3)'}`,
        color: isYes ? '#6bcb77' : '#ff4757',
      };
    }

    // After answering
    if (answerVal === challenge.answer) {
      return {
        background: isYes ? 'rgba(107,203,119,0.3)' : 'rgba(255,71,87,0.3)',
        border: `2px solid ${isYes ? '#6bcb77' : '#ff4757'}`,
        color: isYes ? '#6bcb77' : '#ff4757',
        boxShadow: '0 0 20px currentColor',
      };
    }
    if (answerVal === answered) {
      return {
        background: 'rgba(255,71,87,0.15)',
        border: '2px solid rgba(255,71,87,0.3)',
        color: 'rgba(255,71,87,0.5)',
      };
    }
    return {
      background: 'rgba(255,255,255,0.03)',
      border: '1px solid rgba(255,255,255,0.08)',
      color: 'rgba(255,255,255,0.2)',
    };
  };

  return (
    <div className="flex flex-col h-full gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-black text-white">High Five Quiz 🧠</h3>
          <p className="text-white/40 text-sm">Is the answer equal to 5?</p>
        </div>
        <TimerRing
          duration={timerSeconds}
          onExpire={handleExpire}
          paused={timerPaused || done}
          size={64}
          color="#4ecdc4"
        />
      </div>

      {/* Question card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl p-8 text-center flex-1 flex flex-col items-center justify-center relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(78,205,196,0.1), rgba(107,203,119,0.1))',
          border: '2px solid rgba(78,205,196,0.3)',
          minHeight: '160px',
        }}
      >
        <div className="text-4xl mb-4">🧠</div>
        <p className="text-2xl font-bold text-white leading-tight text-center">
          {challenge.question}
        </p>

        {revealAnswer && result === null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 px-4 py-2 rounded-full text-sm font-bold"
            style={{
              background: challenge.answer ? 'rgba(107,203,119,0.2)' : 'rgba(255,71,87,0.2)',
              border: `1px solid ${challenge.answer ? '#6bcb77' : '#ff4757'}`,
              color: challenge.answer ? '#6bcb77' : '#ff4757',
            }}
          >
            Answer: {challenge.answer ? 'YES' : 'NO'}
          </motion.div>
        )}

        {/* Result overlay */}
        <AnimatePresence>
          {result && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl"
              style={{
                background: result === 'correct'
                  ? 'rgba(107,203,119,0.2)'
                  : 'rgba(255,71,87,0.2)',
                backdropFilter: 'blur(4px)',
              }}
            >
              <span className="text-6xl">{result === 'correct' ? '✅' : '❌'}</span>
              <span className="text-white font-bold mt-2">
                The answer is {challenge.answer ? 'YES' : 'NO'}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* YES / NO buttons */}
      <div className="grid grid-cols-2 gap-4">
        {[true, false].map((isYes) => (
          <motion.button
            key={String(isYes)}
            onClick={() => handleAnswer(isYes)}
            disabled={done}
            className="rounded-2xl py-6 text-3xl font-black transition-all"
            style={{
              ...getButtonStyle(isYes),
              cursor: done ? 'default' : 'pointer',
            }}
            whileHover={!done ? { scale: 1.05 } : {}}
            whileTap={!done ? { scale: 0.95 } : {}}
          >
            {isYes ? '✅ YES' : '❌ NO'}
          </motion.button>
        ))}
      </div>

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
