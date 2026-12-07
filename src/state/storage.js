const PROFILE_KEY = 'campus_quest_3d_profile_v1';
const LEADERBOARD_KEY = 'campus_quest_3d_leaderboard_v1';

export const AVATAR_OPTIONS = [
  {
    id: 'aria',
    name: 'Aria',
    role: 'Photonics & Systems Lead',
    accent: '#527D69',
    coat: '#B9D8B4',
    hair: '#24342F',
    skin: '#F0C7A8',
    motif: 'Restores lab optics, microgrids, and festival circuits.',
  },
  {
    id: 'rohan',
    name: 'Rohan',
    role: 'Structural & Escape Ace',
    accent: '#2E648F',
    coat: '#A8CBE8',
    hair: '#1E2A33',
    skin: '#D6A17E',
    motif: 'Solves mechanical locks, bridges, and rapid sprint courses.',
  },
  {
    id: 'mira',
    name: 'Mira',
    role: 'Autonomous Drone & Quiz Lead',
    accent: '#8D5B20',
    coat: '#E8B77C',
    hair: '#3F2B26',
    skin: '#E6B693',
    motif: 'Pilots campus supply drones and commands auditorium podiums.',
  },
];

export function createFreshProfile({ username, avatarId }) {
  return {
    id: `cq3d_${Date.now()}`,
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
    completedMissions: [],
    bestScores: {},
    achievements: [],
    festivalCompleted: false,
    soundEnabled: true,
    ambientEnabled: true,
    graphicsQuality: 'high',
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
    // Ignore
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
