export type GameScreen =
  | 'home'
  | 'setup'
  | 'levelIntro'
  | 'turnAnnounce'
  | 'playing'
  | 'challengeResult'
  | 'roundComplete'
  | 'levelComplete'
  | 'gameEnd';

export type GameMode =
  | 'tapTheFive'
  | 'fiveOrBust'
  | 'highFiveQuiz'
  | 'fivesAlive'
  | 'hiFiveRush';

export interface Player {
  id: number;
  name: string;
  avatar: string;
  score: number;
  lives: number;
  streak: number;
  bestStreak: number;
  correctAnswers: number;
  totalAnswers: number;
  firePowerActive: boolean;
  firePowerAnswersLeft: number;
  powerUps: PowerUpType[];
  usedPowerUps: PowerUpType[];
  badges: Badge[];
  challengeResults: boolean[]; // result for current challenge being played
}

export type PowerUpType = 'freeze' | 'fire' | 'fifthSense' | 'gimme' | 'fabulousFive';

export interface PowerUp {
  type: PowerUpType;
  emoji: string;
  name: string;
  description: string;
}

export interface Badge {
  id: string;
  name: string;
  emoji: string;
  description: string;
}

export interface LevelConfig {
  level: number;
  name: string;
  emoji: string;
  timerSeconds: number;
  rushSeconds: number;
}

export interface ModeMeta {
  id: GameMode;
  name: string;
  emoji: string;
  description: string;
  color: string;
}

export interface QuizQuestion {
  q: string;
  ans: boolean;
}

export interface BustTemplate {
  text: string;
  answer: number;
  options: number[];
}

export interface RushQuestion {
  question: string;
  isYes: boolean;
}

export interface TapChallenge {
  mode: 'tapTheFive';
  numbers: Array<{ value: number; isFive: boolean; id: number }>;
  fiveCount: number;
}

export interface BustChallenge {
  mode: 'fiveOrBust';
  text: string;
  answer: number;
  options: number[];
}

export interface QuizChallenge {
  mode: 'highFiveQuiz';
  question: string;
  answer: boolean;
}

export interface GridChallenge {
  mode: 'fivesAlive';
  tiles: Array<{ value: number; id: number }>;
  pairs: Array<[number, number]>; // indices of paired tiles
}

export interface RushChallenge {
  mode: 'hiFiveRush';
  questions: RushQuestion[];
}

export type Challenge =
  | TapChallenge
  | BustChallenge
  | QuizChallenge
  | GridChallenge
  | RushChallenge;

export interface ChallengePlayerResult {
  playerId: number;
  success: boolean;
  points: number;
}

export interface RoundResult {
  round: number;
  challengeResults: ChallengePlayerResult[][];
}

export interface Rank {
  min: number;
  name: string;
  emoji: string;
}
