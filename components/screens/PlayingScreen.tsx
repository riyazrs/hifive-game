'use client';

import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { LEVEL_CONFIGS, POWER_UPS } from '@/lib/gameData';
import { getAudioManager } from '@/lib/audioManager';
import type { PowerUpType } from '@/lib/types';
import GameHeader from '@/components/ui/GameHeader';
import TapTheFive from '@/components/modes/TapTheFive';
import FiveOrBust from '@/components/modes/FiveOrBust';
import HighFiveQuiz from '@/components/modes/HighFiveQuiz';
import FivesAlive from '@/components/modes/FivesAlive';
import HiFiveRush from '@/components/modes/HiFiveRush';

export default function PlayingScreen() {
  const {
    challenge,
    players,
    currentPlayerIndex,
    currentLevel,
    challengePlayerResults,
    recordChallengeResult,
    advanceToChallengeResult,
    applyPowerUp,
  } = useGameStore();

  const [timerFrozen, setTimerFrozen] = useState(false);
  const [revealAnswer, setRevealAnswer] = useState(false);

  const currentPlayer = players[currentPlayerIndex];
  const levelConfig = LEVEL_CONFIGS[currentLevel - 1];

  const handleComplete = useCallback((success: boolean, points: number) => {
    if (!currentPlayer) return;

    recordChallengeResult(currentPlayer.id, success, success ? points : 0);

    // Use setTimeout to let state settle, then check
    setTimeout(() => {
      const state = useGameStore.getState();
      const alive = state.players.filter(p => p.lives > 0);
      const alreadyPlayed = new Set(state.challengePlayerResults.map(r => r.playerId));

      // Find next player who hasn't played yet and is alive
      const nextUnplayed = state.players.find(
        p => p.lives > 0 && !alreadyPlayed.has(p.id) && p.id !== currentPlayer.id
      );

      if (!nextUnplayed || state.challengePlayerResults.length >= alive.length) {
        advanceToChallengeResult();
      } else {
        const nextIdx = state.players.findIndex(p => p.id === nextUnplayed.id);
        if (nextIdx !== -1) {
          useGameStore.setState({
            currentPlayerIndex: nextIdx,
            screen: 'turnAnnounce',
          });
        } else {
          advanceToChallengeResult();
        }
      }
    }, 50);
  }, [currentPlayer, recordChallengeResult, advanceToChallengeResult]);

  const handlePowerUp = (type: PowerUpType) => {
    if (!currentPlayer || !currentPlayer.powerUps.includes(type)) return;
    const am = getAudioManager();
    am?.playPowerUp?.();
    applyPowerUp(currentPlayer.id, type);

    if (type === 'freeze') {
      setTimerFrozen(true);
      setTimeout(() => setTimerFrozen(false), 5000);
    } else if (type === 'fifthSense') {
      setRevealAnswer(true);
    } else if (type === 'gimme') {
      handleComplete(true, 5);
    } else if (type === 'fabulousFive') {
      handleComplete(true, 25);
    }
  };

  if (!challenge || !currentPlayer || !levelConfig) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-white/50">Loading challenge...</p>
      </div>
    );
  }

  const renderMode = () => {
    switch (challenge.mode) {
      case 'tapTheFive':
        return (
          <TapTheFive
            challenge={challenge}
            timerSeconds={levelConfig.timerSeconds}
            timerPaused={timerFrozen}
            onComplete={handleComplete}
            revealAnswer={revealAnswer}
          />
        );
      case 'fiveOrBust':
        return (
          <FiveOrBust
            challenge={challenge}
            timerSeconds={levelConfig.timerSeconds}
            timerPaused={timerFrozen}
            onComplete={handleComplete}
            revealAnswer={revealAnswer}
          />
        );
      case 'highFiveQuiz':
        return (
          <HighFiveQuiz
            challenge={challenge}
            timerSeconds={levelConfig.timerSeconds}
            timerPaused={timerFrozen}
            onComplete={handleComplete}
            revealAnswer={revealAnswer}
          />
        );
      case 'fivesAlive':
        return (
          <FivesAlive
            challenge={challenge}
            timerSeconds={8}
            timerPaused={timerFrozen}
            onComplete={handleComplete}
            revealAnswer={revealAnswer}
          />
        );
      case 'hiFiveRush':
        return (
          <HiFiveRush
            challenge={challenge}
            rushSeconds={levelConfig.rushSeconds}
            onComplete={handleComplete}
          />
        );
      default:
        return null;
    }
  };

  const availablePowerUps = POWER_UPS.filter(p => currentPlayer.powerUps.includes(p.type));

  return (
    <div className="min-h-screen flex flex-col">
      <GameHeader />

      <div className="flex-1 flex flex-col max-w-2xl w-full mx-auto px-4 py-4 gap-4">
        {/* Player info bar */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 p-3 rounded-2xl"
          style={{
            background: 'rgba(255,215,0,0.08)',
            border: '1px solid rgba(255,215,0,0.2)',
          }}
        >
          <span className="text-3xl">{currentPlayer.avatar}</span>
          <div className="flex-1">
            <p className="font-black text-white text-lg leading-none">{currentPlayer.name}</p>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-white/50">Score: </span>
              <span className="text-sm font-bold text-gold">{currentPlayer.score}</span>
              {currentPlayer.streak > 0 && (
                <span className="text-xs text-orange-400">🔥{currentPlayer.streak}</span>
              )}
              {currentPlayer.firePowerActive && (
                <span className="text-xs text-yellow-300">🔥×2 ({currentPlayer.firePowerAnswersLeft} left)</span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1">
            {Array.from({ length: 3 }).map((_, i) => (
              <span key={i} className={`text-lg ${i < currentPlayer.lives ? 'opacity-100' : 'opacity-20'}`}>
                ❤️
              </span>
            ))}
          </div>
        </motion.div>

        {/* Game mode area */}
        <motion.div
          key={`${challenge.mode}-${currentPlayerIndex}`}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex-1 glass rounded-3xl p-5 flex flex-col"
          style={{ minHeight: '400px' }}
        >
          {renderMode()}
        </motion.div>

        {/* Power-ups */}
        {availablePowerUps.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-2xl p-3"
          >
            <p className="text-white/30 text-xs uppercase tracking-wider mb-2">Power-Ups</p>
            <div className="flex gap-2 flex-wrap">
              {availablePowerUps.map(pu => (
                <motion.button
                  key={pu.type}
                  onClick={() => handlePowerUp(pu.type)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-bold transition-all"
                  style={{
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    color: 'white',
                  }}
                  whileHover={{ scale: 1.05, background: 'rgba(255,215,0,0.15)' }}
                  whileTap={{ scale: 0.95 }}
                  title={pu.description}
                >
                  <span>{pu.emoji}</span>
                  <span>{pu.name}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Other players mini status */}
        {players.length > 1 && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {players
              .filter(p => p.id !== currentPlayer.id)
              .map(p => {
                const hasPlayed = challengePlayerResults.some(r => r.playerId === p.id);
                const result = challengePlayerResults.find(r => r.playerId === p.id);
                return (
                  <div
                    key={p.id}
                    className="flex items-center gap-1.5 px-2 py-1.5 rounded-xl text-xs flex-shrink-0"
                    style={{
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      opacity: p.lives === 0 ? 0.4 : 1,
                    }}
                  >
                    <span>{p.avatar}</span>
                    <span className="text-white/60">{p.name}</span>
                    <span className="text-gold font-bold">{p.score}</span>
                    {hasPlayed && (
                      <span>{result?.success ? '✅' : '❌'}</span>
                    )}
                    {p.lives === 0 && <span className="text-red-400">💀</span>}
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
}
