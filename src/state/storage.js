const PROFILE_KEY = 'campus_quest_profile_v2';
const LEADERBOARD_KEY = 'campus_quest_leaderboard_v2';

export const AVATAR_OPTIONS = [
  {
    id: 'aria',
    name: 'Aria',
    role: 'AI & Systems Lead',
    accent: '#527D69',
    coat: '#B9D8B4',
    hair: '#24342F',
    skin: '#F0C7A8',
    motif: 'Masters circuits, memory matrices, and clean architecture.',
  },
  {
    id: 'rohan',
    name: 'Rohan',
    role: 'Algorithm Strategist',
    accent: '#2E648F',
    coat: '#A8CBE8',
    hair: '#1E2A33',
    skin: '#D6A17E',
    motif: 'Excels at sliding puzzles, pathfinding, and speed runs.',
  },
  {
    id: 'mira',
    name: 'Mira',
    role: 'Design & Finance Ace',
    accent: '#8D5B20',
    coat: '#E8B77C',
    hair: '#3F2B26',
    skin: '#E6B693',
    motif: 'Balances geometric design, tower drops, and smart budgets.',
  },
  {
    id: 'kabir',
    name: 'Kabir',
    role: 'Robotics & Vision',
    accent: '#5C569E',
    coat: '#B9B5E8',
    hair: '#1B2228',
    skin: '#C8926E',
    motif: 'Engineers hardware logic gates and spatial escape routes.',
  },
  {
    id: 'zoya',
    name: 'Zoya',
    role: 'Cloud & Security',
    accent: '#8C4730',
    coat: '#D99A83',
    hair: '#2A1D1B',
    skin: '#E2B08C',
    motif: 'Keeps sprint reflexes sharp and resource plans resilient.',
  },
  {
    id: 'dev',
    name: 'Dev',
    role: 'Arcade Architect',
    accent: '#3C6A44',
    coat: '#A6D4C2',
    hair: '#232C28',
    skin: '#D8A47F',
    motif: 'Loves high-score physics dashes and 2048 number fusions.',
  },
];

export function createFreshProfile({ username, avatarId }) {
  return {
    id: `cq_${Date.now()}`,
    username: username.trim() || 'Explorer',
    avatarId: avatarId || 'aria',
    xp: 0,
    coins: 150,
    skills: {
      memory: 0,
      logic: 0,
      strategy: 0,
      creativity: 0,
      reflexes: 0,
    },
    completedGames: [], // array of gameIds
    bestScores: {}, // { [gameId]: number }
    achievements: [],
    championshipTitle: null,
    championshipBest: 0,
    soundEnabled: true,
    ambientEnabled: true,
    createdAt: new Date().toISOString(),
  };
}

export function loadProfile() {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.username) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveProfile(profile) {
  try {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore quota errors
  }
}

export function clearProfile() {
  try {
    window.localStorage.removeItem(PROFILE_KEY);
  } catch {
    // Ignore
  }
}

export function loadLeaderboard() {
  try {
    const raw = window.localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordLeaderboardRun(entry) {
  const existing = loadLeaderboard();
  const next = [
    ...existing,
    {
      id: `run_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      username: entry.username,
      avatarId: entry.avatarId,
      score: entry.score,
      mode: entry.mode,
      title: entry.title || '',
      recordedAt: new Date().toISOString(),
    },
  ]
    .sort((a, b) => b.score - a.score)
    .slice(0, 20);

  try {
    window.localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}
