const PROFILE_KEY = 'campus_quest_profile_v1';
const LEADERBOARD_KEY = 'campus_quest_leaderboard_v1';

export const AVATAR_OPTIONS = [
  {
    id: 'aria',
    name: 'Aria',
    role: 'AI & ML Researcher',
    accent: '#527D69',
    coat: '#B9D8B4',
    hair: '#24342F',
    skin: '#F0C7A8',
    motif: 'Tunes neural nets and transformer labs between classes.',
  },
  {
    id: 'rohan',
    name: 'Rohan',
    role: 'Systems & DSA Engineer',
    accent: '#2E648F',
    coat: '#A8CBE8',
    hair: '#1E2A33',
    skin: '#D6A17E',
    motif: 'Debugs OS kernels, graphs, and distributed APIs.',
  },
  {
    id: 'mira',
    name: 'Mira',
    role: 'Data & Cloud Architect',
    accent: '#8D5B20',
    coat: '#E8B77C',
    hair: '#3F2B26',
    skin: '#E6B693',
    motif: 'Designs ML data pipelines and GPU budget strategies.',
  },
  {
    id: 'kabir',
    name: 'Kabir',
    role: 'Robotics & Vision Lead',
    accent: '#5C569E',
    coat: '#B9B5E8',
    hair: '#1B2228',
    skin: '#C8926E',
    motif: 'Builds autonomous bots and real-time OpenCV trackers.',
  },
  {
    id: 'zoya',
    name: 'Zoya',
    role: 'Cybersecurity & DevOps',
    accent: '#8C4730',
    coat: '#D99A83',
    hair: '#2A1D1B',
    skin: '#E2B08C',
    motif: 'Audits cloud clusters, auth tokens, and CI pipelines.',
  },
  {
    id: 'dev',
    name: 'Dev',
    role: 'Full-Stack & Game Dev',
    accent: '#3C6A44',
    coat: '#A6D4C2',
    hair: '#232C28',
    skin: '#D8A47F',
    motif: 'Crafts interactive WebGL canvases and fast backends.',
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
    completedChallenges: [],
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
    // Ignore storage quota errors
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
