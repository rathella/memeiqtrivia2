
export type LanguageCode = 'en' | 'tr' | 'es' | 'de' | 'fr' | 'it' | 'pt' | 'ru' | 'ja' | 'ko' | 'zh';

export interface Badge {
  id: string;
  label: string;
  icon: string;
  color: string;
}

export interface ShopItem {
  id: string;
  name: string;
  price: number;
  type: 'AVATAR' | 'SOUND';
  icon: string;
  description: string;
  animation?: string; // CSS class for animated avatars
}

export interface Inventory {
  items: string[]; // IDs of owned shop items
  equippedAvatar?: string;
  equippedSounds: {
    correct: string;
    wrong: string;
  };
}

export interface Question {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface Player {
  id: string;
  name: string;
  avatar: string;
  score: number;
  isReady: boolean;
  streak: number;
  badges: Badge[];
  aura: number;
  language: LanguageCode;
  inventory: Inventory;
}

// Added LeaderboardEntry interface
export interface LeaderboardEntry {
  name: string;
  score: number;
  rank: number;
  avatar: string;
  badges: Badge[];
}

export interface GameState {
  status: 'LOBBY' | 'MATCHMAKING' | 'BATTLE' | 'RESULTS';
  currentQuestionIndex: number;
  questions: Question[];
  players: Player[];
  timer: number;
  winner?: string;
  year?: string;
  gameType?: 'RANKED' | 'DAILY' | 'WEEKLY';
}

export type ViewTab = 'HOME' | 'LEADERBOARD' | 'SHOP' | 'PROFILE';
