import { create } from 'zustand';
import type {
  GameScreen,
  GameMode,
  Player,
  Challenge,
  ChallengePlayerResult,
  PowerUpType,
} from '@/lib/types';
import {
  generateChallenge,
  getModeForRound,
  TOTAL_LEVELS,
  ROUNDS_PER_LEVEL,
  CHALLENGES_PER_ROUND,
  INITIAL_LIVES,
  POINTS_PER_CORRECT,
  STREAK_BONUS_THRESHOLD,
  STREAK_BONUS_POINTS,
  FIRE_MULTIPLIER,
  FIRE_DURATION,
  POWER_UPS,
} from '@/lib/gameData';

interface GameState {
  // Screen
  screen: GameScreen;

  // Players
  players: Player[];
  currentPlayerIndex: number; // index in players array

  // Progress
  currentLevel: number;
  currentRound: number;
  currentChallenge: number;

  // Current challenge
  challenge: Challenge | null;
  challengePlayerResults: ChallengePlayerResult[]; // results for current challenge

  // All historical results
  allRoundResults: ChallengePlayerResult[][][][]; // [level][round][challenge][player results]

  // Audio enabled
  audioEnabled: boolean;
  isMuted: boolean;

  // Actions
  setScreen: (screen: GameScreen) => void;
  setAudioEnabled: (enabled: boolean) => void;
  toggleMute: () => void;
  initPlayers: (players: Array<{ name: string; avatar: string }>) => void;
  startGame: () => void;
  nextTurn: () => void;
  recordChallengeResult: (playerId: number, success: boolean, points: number) => void;
  advanceToChallengeResult: () => void;
  nextChallenge: () => void;
  nextRound: () => void;
  nextLevel: () => void;
  endGame: () => void;
  resetGame: () => void;
  applyPowerUp: (playerId: number, powerUpType: PowerUpType) => void;
  decrementFirePower: (playerId: number) => void;
  loseLife: (playerId: number) => void;
  addScore: (playerId: number, points: number) => void;
  incrementStreak: (playerId: number) => void;
  resetStreak: (playerId: number) => void;
}

function createPlayer(id: number, name: string, avatar: string): Player {
  return {
    id,
    name,
    avatar,
    score: 0,
    lives: INITIAL_LIVES,
    streak: 0,
    bestStreak: 0,
    correctAnswers: 0,
    totalAnswers: 0,
    firePowerActive: false,
    firePowerAnswersLeft: 0,
    powerUps: POWER_UPS.map(p => p.type),
    usedPowerUps: [],
    badges: [],
    challengeResults: [],
  };
}

export const useGameStore = create<GameState>((set, get) => ({
  screen: 'home',
  players: [],
  currentPlayerIndex: 0,
  currentLevel: 1,
  currentRound: 1,
  currentChallenge: 1,
  challenge: null,
  challengePlayerResults: [],
  allRoundResults: [],
  audioEnabled: false,
  isMuted: false,

  setScreen: (screen) => set({ screen }),

  setAudioEnabled: (enabled) => set({ audioEnabled: enabled }),

  toggleMute: () => set(s => ({ isMuted: !s.isMuted })),

  initPlayers: (playerSetups) => {
    const players = playerSetups.map((p, i) => createPlayer(i, p.name, p.avatar));
    set({ players });
  },

  startGame: () => {
    const { currentLevel, currentRound, currentChallenge } = get();
    const mode = getModeForRound(currentRound - 1, currentChallenge - 1);
    const challenge = generateChallenge(mode, currentLevel);

    set({
      screen: 'levelIntro',
      currentLevel: 1,
      currentRound: 1,
      currentChallenge: 1,
      currentPlayerIndex: 0,
      challengePlayerResults: [],
      allRoundResults: [],
      challenge,
    });
  },

  nextTurn: () => {
    const { players, currentPlayerIndex, challenge, currentLevel, currentRound, currentChallenge } = get();

    // Find next alive player after generating new challenge if this is first turn
    if (!challenge) {
      const mode = getModeForRound(currentRound - 1, currentChallenge - 1);
      const newChallenge = generateChallenge(mode, currentLevel);
      set({ challenge: newChallenge });
    }

    set({ screen: 'turnAnnounce' });
  },

  recordChallengeResult: (playerId, success, points) => {
    const { challengePlayerResults, players } = get();

    const newResults = [...challengePlayerResults, { playerId, success, points }];
    set({ challengePlayerResults: newResults });

    // Update player stats
    set(state => ({
      players: state.players.map(p => {
        if (p.id !== playerId) return p;
        const newCorrect = p.correctAnswers + (success ? 1 : 0);
        const newTotal = p.totalAnswers + 1;
        const newStreak = success ? p.streak + 1 : 0;
        const newBestStreak = Math.max(p.bestStreak, newStreak);
        const newLives = success ? p.lives : Math.max(0, p.lives - 1);

        // Fire power multiplier
        let actualPoints = points;
        let firePowerActive = p.firePowerActive;
        let firePowerAnswersLeft = p.firePowerAnswersLeft;
        if (firePowerActive && firePowerAnswersLeft > 0) {
          actualPoints *= FIRE_MULTIPLIER;
          firePowerAnswersLeft -= 1;
          if (firePowerAnswersLeft === 0) firePowerActive = false;
        }

        // Streak bonus
        let streakBonus = 0;
        if (newStreak > 0 && newStreak % STREAK_BONUS_THRESHOLD === 0) {
          streakBonus = STREAK_BONUS_POINTS;
        }

        return {
          ...p,
          score: p.score + actualPoints + streakBonus,
          lives: newLives,
          streak: newStreak,
          bestStreak: newBestStreak,
          correctAnswers: newCorrect,
          totalAnswers: newTotal,
          firePowerActive,
          firePowerAnswersLeft,
        };
      }),
    }));
  },

  advanceToChallengeResult: () => {
    set({ screen: 'challengeResult' });
  },

  nextChallenge: () => {
    const { currentChallenge, currentRound, currentLevel, challengePlayerResults, allRoundResults } = get();

    // Store results for this challenge
    const newAllResults = [...allRoundResults];
    if (!newAllResults[currentLevel - 1]) newAllResults[currentLevel - 1] = [];
    if (!newAllResults[currentLevel - 1][currentRound - 1]) newAllResults[currentLevel - 1][currentRound - 1] = [];
    newAllResults[currentLevel - 1][currentRound - 1].push([...challengePlayerResults]);

    if (currentChallenge >= CHALLENGES_PER_ROUND) {
      // End of round
      set({
        allRoundResults: newAllResults,
        challengePlayerResults: [],
        screen: 'roundComplete',
      });
    } else {
      // Next challenge
      const nextChallengeNum = currentChallenge + 1;
      const mode = getModeForRound(currentRound - 1, nextChallengeNum - 1);
      const newChallenge = generateChallenge(mode, currentLevel);

      set({
        allRoundResults: newAllResults,
        currentChallenge: nextChallengeNum,
        currentPlayerIndex: 0,
        challengePlayerResults: [],
        challenge: newChallenge,
        screen: 'turnAnnounce',
      });
    }
  },

  nextRound: () => {
    const { currentRound, currentLevel } = get();

    if (currentRound >= ROUNDS_PER_LEVEL) {
      // End of level
      set({ screen: 'levelComplete' });
    } else {
      const nextRound = currentRound + 1;
      const mode = getModeForRound(nextRound - 1, 0);
      const newChallenge = generateChallenge(mode, currentLevel);

      set({
        currentRound: nextRound,
        currentChallenge: 1,
        currentPlayerIndex: 0,
        challengePlayerResults: [],
        challenge: newChallenge,
        screen: 'turnAnnounce',
      });
    }
  },

  nextLevel: () => {
    const { currentLevel } = get();

    if (currentLevel >= TOTAL_LEVELS) {
      set({ screen: 'gameEnd' });
    } else {
      const nextLevel = currentLevel + 1;
      const mode = getModeForRound(0, 0);
      const newChallenge = generateChallenge(mode, nextLevel);

      set({
        currentLevel: nextLevel,
        currentRound: 1,
        currentChallenge: 1,
        currentPlayerIndex: 0,
        challengePlayerResults: [],
        challenge: newChallenge,
        screen: 'levelIntro',
      });
    }
  },

  endGame: () => {
    set({ screen: 'gameEnd' });
  },

  resetGame: () => {
    set({
      screen: 'home',
      players: [],
      currentPlayerIndex: 0,
      currentLevel: 1,
      currentRound: 1,
      currentChallenge: 1,
      challenge: null,
      challengePlayerResults: [],
      allRoundResults: [],
    });
  },

  applyPowerUp: (playerId, powerUpType) => {
    set(state => ({
      players: state.players.map(p => {
        if (p.id !== playerId) return p;
        if (!p.powerUps.includes(powerUpType)) return p;

        const newPowerUps = p.powerUps.filter(pu => pu !== powerUpType);
        const newUsedPowerUps = [...p.usedPowerUps, powerUpType];

        let updates: Partial<Player> = {
          powerUps: newPowerUps,
          usedPowerUps: newUsedPowerUps,
        };

        if (powerUpType === 'fire') {
          updates = {
            ...updates,
            firePowerActive: true,
            firePowerAnswersLeft: FIRE_DURATION,
          };
        }

        return { ...p, ...updates };
      }),
    }));
  },

  decrementFirePower: (playerId) => {
    set(state => ({
      players: state.players.map(p => {
        if (p.id !== playerId || !p.firePowerActive) return p;
        const newLeft = p.firePowerAnswersLeft - 1;
        return {
          ...p,
          firePowerAnswersLeft: newLeft,
          firePowerActive: newLeft > 0,
        };
      }),
    }));
  },

  loseLife: (playerId) => {
    set(state => ({
      players: state.players.map(p => {
        if (p.id !== playerId) return p;
        return { ...p, lives: Math.max(0, p.lives - 1) };
      }),
    }));
  },

  addScore: (playerId, points) => {
    set(state => ({
      players: state.players.map(p => {
        if (p.id !== playerId) return p;
        return { ...p, score: p.score + points };
      }),
    }));
  },

  incrementStreak: (playerId) => {
    set(state => ({
      players: state.players.map(p => {
        if (p.id !== playerId) return p;
        const newStreak = p.streak + 1;
        return {
          ...p,
          streak: newStreak,
          bestStreak: Math.max(p.bestStreak, newStreak),
        };
      }),
    }));
  },

  resetStreak: (playerId) => {
    set(state => ({
      players: state.players.map(p => {
        if (p.id !== playerId) return p;
        return { ...p, streak: 0 };
      }),
    }));
  },
}));

// Helper to get current player
export function getCurrentPlayer(state: GameState): Player | null {
  return state.players[state.currentPlayerIndex] ?? null;
}

// Helper to get next alive player index
export function getNextAlivePlayerIndex(players: Player[], currentIndex: number): number | null {
  const total = players.length;
  for (let i = 1; i <= total; i++) {
    const nextIdx = (currentIndex + i) % total;
    if (players[nextIdx].lives > 0) return nextIdx;
  }
  return null;
}

// Check if all players for current challenge have played
export function allPlayersPlayed(state: GameState): boolean {
  const { players, challengePlayerResults } = state;
  const alivePlayers = players.filter(p => p.lives > 0);
  return challengePlayerResults.length >= alivePlayers.length;
}
