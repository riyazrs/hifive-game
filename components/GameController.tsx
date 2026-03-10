'use client';

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useGameStore } from '@/store/gameStore';
import { getAudioManager } from '@/lib/audioManager';

// Screens
import HomeScreen from '@/components/screens/HomeScreen';
import SetupScreen from '@/components/screens/SetupScreen';
import LevelIntroScreen from '@/components/screens/LevelIntroScreen';
import TurnAnnounceScreen from '@/components/screens/TurnAnnounceScreen';
import PlayingScreen from '@/components/screens/PlayingScreen';
import ChallengeResultScreen from '@/components/screens/ChallengeResultScreen';
import RoundCompleteScreen from '@/components/screens/RoundCompleteScreen';
import LevelCompleteScreen from '@/components/screens/LevelCompleteScreen';
import GameEndScreen from '@/components/screens/GameEndScreen';

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

const pageTransition = {
  type: 'tween' as const,
  duration: 0.3,
};

export default function GameController() {
  const { screen, currentPlayerIndex, currentChallenge } = useGameStore();
  const turnKey = useRef(0);

  // Increment turn key whenever screen goes to turnAnnounce to force remount
  const prevScreen = useRef(screen);
  if (screen === 'turnAnnounce' && prevScreen.current !== 'turnAnnounce') {
    turnKey.current += 1;
  }
  prevScreen.current = screen;

  // Handle audio init on first interaction (only once)
  useEffect(() => {
    const initAudio = () => {
      const am = getAudioManager();
      if (am) {
        am.init();
        const currentMuted = useGameStore.getState().isMuted;
        if (!currentMuted) am.playMenuMusic();
      }
    };

    document.addEventListener('click', initAudio, { once: true });
    document.addEventListener('keydown', initAudio, { once: true });

    return () => {
      document.removeEventListener('click', initAudio);
      document.removeEventListener('keydown', initAudio);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const screenKey = screen === 'turnAnnounce'
    ? `turn-${turnKey.current}-p${currentPlayerIndex}-c${currentChallenge}`
    : screen;

  const renderScreen = () => {
    switch (screen) {
      case 'home':
        return <HomeScreen />;
      case 'setup':
        return <SetupScreen />;
      case 'levelIntro':
        return <LevelIntroScreen />;
      case 'turnAnnounce':
        return <TurnAnnounceScreen />;
      case 'playing':
        return <PlayingScreen />;
      case 'challengeResult':
        return <ChallengeResultScreen />;
      case 'roundComplete':
        return <RoundCompleteScreen />;
      case 'levelComplete':
        return <LevelCompleteScreen />;
      case 'gameEnd':
        return <GameEndScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)' }}>
      <AnimatePresence mode="wait">
        <motion.div
          key={screenKey}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={pageTransition}
          className="min-h-screen"
        >
          {renderScreen()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
