// Connected 5-Skill Fusion System aligned with the 7 3D Campus Missions

export const SKILL_DEFINITIONS = [
  {
    id: 'logic',
    name: 'Logic',
    gamesLabel: 'Laser Protocol & Knowledge Showdown',
    color: '#B9B5E8',
    deepColor: '#5C569E',
    softColor: '#F1F0FA',
    shortDesc: 'Optical path deduction, systems diagnostics & rapid recall.',
    fusionEffect: 'Unlocks Mirror Hints in Laser Protocol (aligns an unaligned mirror).',
    targetGame: 'Laser Protocol',
  },
  {
    id: 'strategy',
    name: 'Strategy',
    gamesLabel: 'Power Crisis & The Locked Lab',
    color: '#A8CBE8',
    deepColor: '#2E648F',
    softColor: '#EDF5FC',
    shortDesc: 'Grid load balancing, resource routing & escape-room deduction.',
    fusionEffect: 'Boosts cross-mission XP multiplier (+10% to +30%) across campus.',
    targetGame: 'All 3D Missions',
  },
  {
    id: 'creativity',
    name: 'Creativity',
    gamesLabel: 'Bridge Engineer',
    color: '#E8B77C',
    deepColor: '#8D5B20',
    softColor: '#FCF4E8',
    shortDesc: 'Structural synthesis, span support & architectural design.',
    fusionEffect: 'Amplifies restoration coin & XP rewards across all campus zones.',
    targetGame: 'Living Campus Rewards',
  },
  {
    id: 'reflexes',
    name: 'Reflexes',
    gamesLabel: 'Deadline Rush & Drone Commander',
    color: '#D99A83',
    deepColor: '#8C4730',
    softColor: '#FBF0EC',
    shortDesc: '3D lane dodging, jump timing & aerial drone navigation.',
    fusionEffect: 'Unlocks Slow-Motion Focus (press S or button) in Deadline Rush.',
    targetGame: 'Deadline Rush',
  },
  {
    id: 'memory',
    name: 'Memory',
    gamesLabel: 'The Locked Lab & Knowledge Showdown',
    color: '#B9D8B4',
    deepColor: '#3C6A44',
    softColor: '#ECF6EA',
    shortDesc: 'Clue retention, symbol sequence recall & academic mastery.',
    fusionEffect: 'Contributes to Polymath & Apex Fusion XP multipliers.',
    targetGame: 'All 3D Missions',
  },
];

export const SKILL_THRESHOLDS = [0, 14, 32, 60];

export function getSkillLevel(points = 0) {
  if (points >= SKILL_THRESHOLDS[3]) return 3;
  if (points >= SKILL_THRESHOLDS[2]) return 2;
  if (points >= SKILL_THRESHOLDS[1]) return 1;
  return 0;
}

export function getSkillProgress(points = 0) {
  const level = getSkillLevel(points);
  if (level >= 3) {
    return { level: 3, current: points, nextAt: SKILL_THRESHOLDS[3], pct: 100 };
  }
  const floor = SKILL_THRESHOLDS[level];
  const ceil = SKILL_THRESHOLDS[level + 1];
  const pct = Math.min(100, Math.round(((points - floor) / (ceil - floor)) * 100));
  return { level, current: points, nextAt: ceil, pct };
}

export function getSkillFusionBonuses(skills = {}) {
  const memoryLv = getSkillLevel(skills.memory || 0);
  const logicLv = getSkillLevel(skills.logic || 0);
  const strategyLv = getSkillLevel(skills.strategy || 0);
  const creativityLv = getSkillLevel(skills.creativity || 0);
  const reflexesLv = getSkillLevel(skills.reflexes || 0);

  const unlockedCount = [memoryLv, logicLv, strategyLv, creativityLv, reflexesLv].filter((l) => l >= 1).length;
  const masterCount = [memoryLv, logicLv, strategyLv, creativityLv, reflexesLv].filter((l) => l >= 2).length;

  let synergyTier = 'Initiate';
  let xpMultiplier = 1;

  if (masterCount >= 4) {
    synergyTier = 'Apex Fusion';
    xpMultiplier = 1.3;
  } else if (unlockedCount >= 3) {
    synergyTier = 'Campus Polymath';
    xpMultiplier = 1.2;
  } else if (unlockedCount >= 1) {
    synergyTier = 'Spark Active';
    xpMultiplier = 1.1;
  }

  return {
    levels: {
      memory: memoryLv,
      logic: logicLv,
      strategy: strategyLv,
      creativity: creativityLv,
      reflexes: reflexesLv,
    },
    unlockedCount,
    masterCount,
    synergyTier,
    xpMultiplier,
    circuitHintCharges: logicLv >= 2 ? 2 : logicLv >= 1 ? 1 : 0,
    slowMoCharges: reflexesLv >= 2 ? 2 : reflexesLv >= 1 ? 1 : 0,
    memoryPreviewCharges: memoryLv >= 1 ? 1 : 0,
    undoCharges: strategyLv >= 1 ? 1 : 0,
    shapeHintCharges: creativityLv >= 1 ? 1 : 0,
  };
}

export function getXpLevel(xp = 0) {
  let level = 1;
  let threshold = 120;
  let remaining = xp;
  while (remaining >= threshold) {
    remaining -= threshold;
    level += 1;
    threshold = Math.round(threshold * 1.2);
  }
  return {
    level,
    currentXpInLevel: remaining,
    xpForNextLevel: threshold,
    pct: Math.min(100, Math.round((remaining / threshold) * 100)),
  };
}
