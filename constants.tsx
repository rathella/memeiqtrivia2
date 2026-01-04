
import { Badge, LanguageCode, ShopItem, LeaderboardEntry } from './types';

export const SHOP_ITEMS: ShopItem[] = [
  { id: 'rizz_sound', name: 'Rizz Sound Pack', price: 0.99, type: 'SOUND', icon: '😏', description: 'Unlock the legendary Rizz sound effect for your answers.' },
  { id: 'emotional_damage', name: 'Emotional Damage', price: 1.49, type: 'SOUND', icon: '😭', description: 'The ultimate sound for a wrong answer.' },
  { id: 'neon_avatar', name: 'Neon Sigma Avatar', price: 1.99, type: 'AVATAR', icon: '🌈', description: 'An exclusive animated profile picture with RGB glow.', animation: 'animate-pulse' },
  { id: 'fart_reverb', name: 'Fart Reverb', price: 0.99, type: 'SOUND', icon: '💨', description: 'Maximum disrespect for incorrect choices.' },
  { id: 'gold_frame', name: 'Golden Aura Frame', price: 2.99, type: 'AVATAR', icon: '✨', description: 'A sparkling golden frame that screams wealth.', animation: 'ring-4 ring-yellow-400' },
];

export const LANGUAGES: { code: LanguageCode; label: string; flag: string }[] = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'tr', label: 'Türkçe', flag: '🇹🇷' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
];

export const DAILY_CHALLENGE = { 
  id: 'DAILY_SKIBIDI',
  title: 'SKIBIDI TUESDAY', 
  theme: 'skibidi',
  reward: '100 Aura',
  icon: '🚽',
  color: 'from-yellow-400 to-red-500'
};

export const WEEKLY_GAUNTLET = { 
  id: 'WEEKLY_OG',
  title: 'THE GOLDEN ERA', 
  theme: '2016',
  reward: 'OG Badge',
  icon: '🐒',
  color: 'from-indigo-500 to-purple-700'
};

export const TRANSLATIONS: Record<LanguageCode, Record<string, string>> = {
  en: {
    play: "Play", tops: "Tops", shop: "Shop", me: "Me",
    select_arena: "SELECT ARENA", ranked_mode: "Ranked Mode",
    daily_quest: "Daily Quest", weekly_quest: "Weekly Quest",
    aura_points: "Aura Points", win_rate: "Win Rate",
    global_rank: "Global Rank", my_badges: "My Badges",
    connecting: "CONNECTING...", scanning: "Scanning for sigmas",
    you: "YOU", bot: "BOT", your_score: "YOUR SCORE", rival_score: "RIVAL SCORE",
    play_again: "PLAY AGAIN", share_tiktok: "SHARE TO TIKTOK",
    w_rizz: "W RIZZ", l_ratio: "L RATIO", aura_earned: "AURA EARNED",
    level: "Level", day_streak: "DAY WIN STREAK", language: "Language",
    buy: "BUY", owned: "OWNED", equipment: "EQUIPMENT", sound_settings: "Sound Settings",
    correct_trigger: "Correct Answer Sound", wrong_trigger: "Wrong Answer Sound",
    default: "Default", reward: "Reward", change_avatar: "Change Avatar"
  },
  tr: {
    play: "Oyna", tops: "Liderler", shop: "Mağaza", me: "Profil",
    select_arena: "ARENA SEÇ", ranked_mode: "Dereceli Mod",
    daily_quest: "Günlük Görev", weekly_quest: "Haftalık Görev",
    aura_points: "Aura Puanı", win_rate: "Kazanma Oranı",
    global_rank: "Küresel Sıralama", my_badges: "Rozetlerim",
    connecting: "BAĞLANILIYOR...", scanning: "Sigmalara taranıyor",
    you: "SEN", bot: "BOT", your_score: "PUANIN", rival_score: "RAKİP PUANI",
    play_again: "TEKRAR OYNA", share_tiktok: "TIKTOK'TA PAYLAŞ",
    w_rizz: "W RIZZ", l_ratio: "L ORANI", aura_earned: "AURA KAZANILDI",
    level: "Seviye", day_streak: "GÜNLÜK SERİ", language: "Dil",
    buy: "SATIN AL", owned: "SAHİPSİN", equipment: "EKİPMAN", sound_settings: "Ses Ayarları",
    correct_trigger: "Doğru Cevap Sesi", wrong_trigger: "Yanlış Cevap Sesi",
    default: "Varsayılan", reward: "Ödül", change_avatar: "Avatarı Değiştir"
  },
  es: { play: "Jugar", tops: "Tops", shop: "Tienda", me: "Yo", language: "Idioma", select_arena: "ELEGIR ARENA" },
  de: { play: "Spielen", tops: "Tops", shop: "Shop", me: "Ich", language: "Sprache", select_arena: "ARENA WÄHLEN" },
  fr: { play: "Jouer", tops: "Tops", shop: "Boutique", me: "Moi", language: "Langue" },
  it: { play: "Gioca", tops: "Tops", shop: "Negozio", me: "Io", language: "Lingua" },
  pt: { play: "Jogar", tops: "Tops", shop: "Loja", me: "Eu", language: "Idioma" },
  ru: { play: "Играть", tops: "Tops", shop: "Магазин", me: "Я", language: "Язык" },
  ja: { play: "プレイ", tops: "Tops", shop: "ショップ", me: "私", language: "言語" },
  ko: { play: "플레이", tops: "Tops", shop: "상점", me: "나", language: "언어" },
  zh: { play: "玩", tops: "Tops", shop: "商店", me: "我", language: "语言" }
};

export const BADGES: Record<string, Badge> = {
  SIGMA: { id: 'sigma', label: 'Sigma', icon: '🗿', color: 'from-gray-400 to-gray-600' },
  RIZZLER: { id: 'rizzler', label: 'Rizzler', icon: '😏', color: 'from-blue-400 to-indigo-600' },
  MEMELORD: { id: 'memelord', label: 'Meme Lord', icon: '👑', color: 'from-yellow-400 to-orange-500' },
  OG: { id: 'og', label: '2016 OG', icon: '🦖', color: 'from-green-400 to-emerald-600' },
};

export const CATEGORIES = [
  { id: '2024', label: 'Modern Brainrot', color: 'from-emerald-400 to-teal-600', icon: '💀' },
  { id: 'BRAINROT', label: 'Ultimate Chaos', color: 'from-yellow-400 to-orange-600', icon: '🤯' },
  { id: '2016', label: 'Golden Era', color: 'from-indigo-500 to-purple-600', icon: '🐒' },
  { id: '2020', label: 'Lockdown Era', color: 'from-cyan-500 to-blue-500', icon: '😷' },
];

export const MOCK_AVATARS = [
  { id: 'moo-deng', name: 'Moo Deng', url: 'https://images.unsplash.com/photo-1518399121100-84524f0c4062?auto=format&fit=crop&q=80&w=200&h=200' }, // Hippo representative
  { id: 'pedro', name: 'Pedro Raccoon', url: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&q=80&w=200&h=200' }, // Raccoon representative
  { id: 'sigma', name: 'Sigma 🗿', url: 'https://images.unsplash.com/photo-1614850523296-d8c1af93d400?auto=format&fit=crop&q=80&w=200&h=200' }, // Stone statue
  { id: 'pesto', name: 'Pesto Penguin', url: 'https://images.unsplash.com/photo-1517783999520-f068d7431a60?auto=format&fit=crop&q=80&w=200&h=200' }, // Penguin representative
  { id: 'doge', name: 'Kabosu Doge', url: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=200&h=200' }, // Doge
  { id: 'cat-vibing', name: 'Vibing Cat', url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=200&h=200' }, // Cat
];

export const INITIAL_LEADERBOARD: LeaderboardEntry[] = [
  { name: 'SigmaMale_420', score: 9850, rank: 1, avatar: MOCK_AVATARS[2].url, badges: [BADGES.MEMELORD, BADGES.SIGMA] },
  { name: 'MooDengLover', score: 8700, rank: 2, avatar: MOCK_AVATARS[0].url, badges: [BADGES.RIZZLER] },
];
