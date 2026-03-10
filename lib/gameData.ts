import type {
  QuizQuestion,
  LevelConfig,
  ModeMeta,
  GameMode,
  RushQuestion,
  Rank,
  PowerUp,
  PowerUpType,
  TapChallenge,
  BustChallenge,
  QuizChallenge,
  GridChallenge,
  RushChallenge,
} from './types';

export const AVATARS = [
  '🐯', '🦊', '🦁', '🐺', '🐻', '🐼', '🦝', '🐸',
  '🐙', '🦋', '🦄', '🤖', '👾', '🎭', '👑', '🦈',
  '🐲', '🦅', '🌟', '🔮'
];

export const QUIZ_BANK: QuizQuestion[] = [
  { q: 'How many fingers on one hand?', ans: true },
  { q: 'How many sides does a pentagon have?', ans: true },
  { q: 'How many senses does a human traditionally have?', ans: true },
  { q: 'In basketball, how many players per team on court?', ans: true },
  { q: 'How many Great Lakes in North America?', ans: true },
  { q: 'What is 2 + 3?', ans: true },
  { q: 'How many points does a ⭐ star have?', ans: true },
  { q: 'How many vowels in the English alphabet?', ans: true },
  { q: 'How many Olympic rings are there?', ans: true },
  { q: 'What is 10 ÷ 2?', ans: true },
  { q: 'How many players are on a basketball court per team?', ans: true },
  { q: 'How many sides does a hexagon have?', ans: false },
  { q: 'How many days are in a week?', ans: false },
  { q: 'How many planets in our solar system?', ans: false },
  { q: 'How many legs does a spider have?', ans: false },
  { q: 'How many colors in a rainbow?', ans: false },
  { q: 'How many months in a year?', ans: false },
  { q: 'How many stripes on the US flag?', ans: false },
  { q: 'How many legs does an insect have?', ans: false },
  { q: 'How many continents on Earth?', ans: false },
  { q: 'How many players on a soccer team?', ans: false },
];

export const RUSH_QUESTIONS: RushQuestion[] = [
  { question: 'Is 2 + 3 = 5?', isYes: true },
  { question: 'Is 10 ÷ 2 = 5?', isYes: true },
  { question: 'Is 8 - 3 = 5?', isYes: true },
  { question: 'Is 1 × 5 = 5?', isYes: true },
  { question: 'Is 15 ÷ 3 = 5?', isYes: true },
  { question: 'Is 4 + 1 = 5?', isYes: true },
  { question: 'Is 7 - 2 = 5?', isYes: true },
  { question: 'Is 20 ÷ 4 = 5?', isYes: true },
  { question: 'Is 3 + 2 = 5?', isYes: true },
  { question: 'Is 6 - 1 = 5?', isYes: true },
  { question: 'Is 2 + 2 = 5?', isYes: false },
  { question: 'Is 3 × 2 = 5?', isYes: false },
  { question: 'Is 10 - 4 = 5?', isYes: false },
  { question: 'Is 8 ÷ 2 = 5?', isYes: false },
  { question: 'Is 6 + 1 = 5?', isYes: false },
  { question: 'Is 3 + 3 = 5?', isYes: false },
  { question: 'Is 9 - 5 = 5?', isYes: false },
  { question: 'Is 12 ÷ 3 = 5?', isYes: false },
  { question: 'Is 4 × 2 = 5?', isYes: false },
  { question: 'Is 7 + 1 = 5?', isYes: false },
];

export const LEVEL_CONFIGS: LevelConfig[] = [
  { level: 1, name: 'Warm Up', emoji: '🌱', timerSeconds: 7, rushSeconds: 55 },
  { level: 2, name: 'Getting Heated', emoji: '🔥', timerSeconds: 6, rushSeconds: 50 },
  { level: 3, name: 'High Five Zone', emoji: '⚡', timerSeconds: 5, rushSeconds: 45 },
  { level: 4, name: 'Danger Zone', emoji: '☄️', timerSeconds: 4, rushSeconds: 40 },
  { level: 5, name: 'Master Level', emoji: '👑', timerSeconds: 3, rushSeconds: 35 },
];

export const MODE_META: ModeMeta[] = [
  {
    id: 'tapTheFive',
    name: 'Tap the 5',
    emoji: '5️⃣',
    description: 'Tap only the 5s!',
    color: '#ff6b35',
  },
  {
    id: 'fiveOrBust',
    name: 'Five or Bust',
    emoji: '💥',
    description: 'Fill the blank to make 5!',
    color: '#ffd700',
  },
  {
    id: 'highFiveQuiz',
    name: 'High Five Quiz',
    emoji: '🧠',
    description: 'Is the answer 5?',
    color: '#4ecdc4',
  },
  {
    id: 'fivesAlive',
    name: "Five's Alive",
    emoji: '🔥',
    description: 'Match pairs that sum to 5!',
    color: '#6bcb77',
  },
  {
    id: 'hiFiveRush',
    name: 'HiFive Rush',
    emoji: '⏱️',
    description: 'Rapid fire YES/NO sprint!',
    color: '#a855f7',
  },
];

export const RANKS: Rank[] = [
  { min: 250, name: 'GIMME FIVE', emoji: '🏆' },
  { min: 150, name: 'Five Star', emoji: '🌟' },
  { min: 75, name: 'High Fiver', emoji: '⭐' },
  { min: 25, name: 'Fiver', emoji: '✋' },
  { min: 0, name: 'Rookie', emoji: '🌱' },
];

export const POWER_UPS: PowerUp[] = [
  { type: 'freeze', emoji: '⭐', name: 'Freeze', description: 'Stop timer for 5s' },
  { type: 'fire', emoji: '🔥', name: 'Fire', description: 'Double points next 5 answers' },
  { type: 'fifthSense', emoji: '💫', name: 'Fifth Sense', description: 'Reveal the answer' },
  { type: 'gimme', emoji: '👋', name: 'Gimme', description: 'Skip without losing a life' },
  { type: 'fabulousFive', emoji: '🎯', name: 'Fabulous Five', description: 'Complete round with full marks' },
];

export function getRank(score: number): Rank {
  for (const rank of RANKS) {
    if (score >= rank.min) return rank;
  }
  return RANKS[RANKS.length - 1];
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function generateChallenge(
  mode: GameMode,
  level: number
): TapChallenge | BustChallenge | QuizChallenge | GridChallenge | RushChallenge {
  switch (mode) {
    case 'tapTheFive':
      return generateTapChallenge(level);
    case 'fiveOrBust':
      return generateBustChallenge(level);
    case 'highFiveQuiz':
      return generateQuizChallenge();
    case 'fivesAlive':
      return generateGridChallenge();
    case 'hiFiveRush':
      return generateRushChallenge();
    default:
      return generateTapChallenge(level);
  }
}

function generateTapChallenge(level: number): TapChallenge {
  const fiveCount = Math.min(3 + Math.floor(Math.random() * 3), 5);
  const totalCount = 10;

  // At higher levels, include look-alike numbers
  const decoyPool = level >= 3 ? [1, 2, 3, 4, 6, 7, 8, 9, 'S', '§'] : [1, 2, 3, 4, 6, 7, 8, 9];

  const numbers: TapChallenge['numbers'] = [];

  // Add fives
  for (let i = 0; i < fiveCount; i++) {
    numbers.push({ value: 5, isFive: true, id: i });
  }

  // Add non-fives
  const shuffledDecoys = shuffle(decoyPool as number[]);
  for (let i = 0; i < totalCount - fiveCount; i++) {
    numbers.push({
      value: shuffledDecoys[i % shuffledDecoys.length],
      isFive: false,
      id: fiveCount + i,
    });
  }

  return {
    mode: 'tapTheFive',
    numbers: shuffle(numbers),
    fiveCount,
  };
}

function generateBustChallenge(level: number): BustChallenge {
  const templates = [
    (n: number) => ({ text: `? + ${n} = 5`, answer: 5 - n }),
    (n: number) => ({ text: `${n} + ? = 5`, answer: 5 - n }),
    (n: number) => ({ text: `? − ${n} = 5`, answer: 5 + n }),
    (n: number) => ({ text: `${5 + n} − ? = 5`, answer: n }),
  ];

  // Higher level: add multiplication/division
  const advancedTemplates = [
    (n: number) => ({ text: `? × ${n} = ${5 * n}`, answer: 5 }),
    (n: number) => ({ text: `${5 * n} ÷ ? = ${n}`, answer: 5 }),
    (n: number) => ({ text: `? × 5 = ${n * 5}`, answer: n }),
  ];

  const pool = level >= 3 ? [...templates, ...advancedTemplates] : templates;
  const template = pool[Math.floor(Math.random() * pool.length)];
  const n = Math.floor(Math.random() * 4) + 1; // 1-4
  const { text, answer } = template(n);

  // Generate wrong options
  const wrongOptions = new Set<number>();
  while (wrongOptions.size < 3) {
    const offset = Math.floor(Math.random() * 7) - 3;
    const wrong = answer + offset;
    if (wrong !== answer && wrong >= -5 && wrong <= 20) {
      wrongOptions.add(wrong);
    }
  }

  const options = shuffle([answer, ...Array.from(wrongOptions)]);

  return {
    mode: 'fiveOrBust',
    text,
    answer,
    options,
  };
}

function generateQuizChallenge(): QuizChallenge {
  const q = QUIZ_BANK[Math.floor(Math.random() * QUIZ_BANK.length)];
  return {
    mode: 'highFiveQuiz',
    question: q.q,
    answer: q.ans,
  };
}

function generateGridChallenge(): GridChallenge {
  // 3 pairs that sum to 5
  const pairValues: Array<[number, number]> = [
    [1, 4], [2, 3], [0, 5],
  ];

  const tilePairs = pairValues.map(([a, b], i) => [
    { value: a, id: i * 2 },
    { value: b, id: i * 2 + 1 },
  ]).flat();

  // Fill remaining 10 slots with noise (values that don't easily pair with each other to 5)
  const noiseValues = [1, 2, 3, 4, 6, 7, 8, 9, 1, 2];
  const noiseTiles = noiseValues.map((v, i) => ({ value: v, id: 6 + i }));

  const allTiles = shuffle([...tilePairs, ...noiseTiles]);

  // Find actual pair indices after shuffle
  const pairs: Array<[number, number]> = pairValues.map(([a, b]) => {
    const idxA = allTiles.findIndex(t => tilePairs.find(tp => tp.id === t.id && tp.value === a && t.id < 6));
    const idxB = allTiles.findIndex(t => tilePairs.find(tp => tp.id === t.id && tp.value === b && t.id < 6));
    return [idxA, idxB];
  });

  return {
    mode: 'fivesAlive',
    tiles: allTiles,
    pairs,
  };
}

function generateRushChallenge(): RushChallenge {
  return {
    mode: 'hiFiveRush',
    questions: shuffle([...RUSH_QUESTIONS]).slice(0, 20),
  };
}

export function getModeForRound(round: number, challenge: number): GameMode {
  const modes: GameMode[] = [
    'tapTheFive',
    'fiveOrBust',
    'highFiveQuiz',
    'fivesAlive',
    'hiFiveRush',
  ];
  // Rotate through modes
  return modes[(round * 5 + challenge) % modes.length];
}

export const TOTAL_LEVELS = 5;
export const ROUNDS_PER_LEVEL = 5;
export const CHALLENGES_PER_ROUND = 5;
export const INITIAL_LIVES = 3;
export const POINTS_PER_CORRECT = 5;
export const STREAK_BONUS_THRESHOLD = 5;
export const STREAK_BONUS_POINTS = 25;
export const FIRE_MULTIPLIER = 2;
export const FIRE_DURATION = 5;
