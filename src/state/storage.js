const PROFILE_KEY = 'campus_quest_profile_v1';
const LEADERBOARD_KEY = 'campus_quest_leaderboard_v1';

export const AVATAR_OPTIONS = [
  {
    id: 'aria',
    name: 'Aria',
    role: 'Botanical Architect',
    accent: '#527D69',
    coat: '#B9D8B4',
    hair: '#24342F',
    skin: '#F0C7A8',
    motif: 'Sketches solar pavilions between classes.',
  },
  {
    id: 'rohan',
    name: 'Rohan',
    role: 'Systems Tinkerer',
    accent: '#2E648F',
    coat: '#A8CBE8',
    hair: '#1E2A33',
    skin: '#D6A17E',
    motif: 'Builds campus micro-tools and logic puzzles.',
  },
  {
    id: 'mira',
    name: 'Mira',
    role: 'Civic Strategist',
    accent: '#8C4730',
    coat: '#E8B77C',
    hair: '#3F2B26',
    skin: '#E6B693',
    motif: 'Leads student hackathons and budget labs.',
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
      intelligence: 0,
      career: 0,
      knowledge: 0,
      finance: 0,
      life: 0,
    },
    completedZones: [],
    completedChallenges: [], // Prevents infinite XP/coin farming on repeat clicks
    achievements: [],
    bestBattleScore: 0,
    finalChallengeCompleted: false,
    lastEnding: null,
    soundEnabled: true,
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
    // Ignore quota errors gracefully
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
      mode: entry.mode, // 'Knowledge Battle' or 'Final Challenge'
      endingTitle: entry.endingTitle || '',
      xp: entry.xp || 0,
      recordedAt: new Date().toISOString(),
      isLocalRun: true,
    },
  ]
    .sort((a, b) => b.score - a.score)
    .slice(0, 15);

  try {
    window.localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}
