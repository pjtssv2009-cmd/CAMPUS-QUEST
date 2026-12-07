// Connected 5-Skill Fusion System: Memory, Logic, Strategy, Creativity, Reflexes

export const SKILL_DEFINITIONS = [
  {
    id: 'memory',
    name: 'Memory',
    gamesLabel: 'Memory Matrix & Route Genius',
    color: '#B9B5E8',
    deepColor: '#5C569E',
    softColor: '#F1F0FA',
    shortDesc: 'Pattern retention, spatial recall & sequence accuracy.',
    fusionEffect: 'Grants +1 Sequence Preview replay charge in Memory Matrix & Championship.',
    targetGame: 'Memory Matrix',
  },
  {
    id: 'logic',
    name: 'Logic',
    gamesLabel: 'Circuit Master & Knowledge Battle',
    color: '#A8CBE8',
    deepColor: '#2E648F',
    softColor: '#EDF5FC',
    shortDesc: 'Circuit connectivity, deduction & analytical precision.',
    fusionEffect: 'Unlocks 1 Circuit Hint (rotates a required piece) in Circuit Master & Championship.',
    targetGame: 'Circuit Master',
  },
  {
    id: 'strategy',
    name: 'Strategy',
    gamesLabel: 'Campus Escape, Number Fusion & Money Master',
    color: '#E8B77C',
    deepColor: '#8D5B20',
    softColor: '#FCF4E8',
    shortDesc: 'Lookahead planning, numeric merging & budget trade-offs.',
    fusionEffect: 'Unlocks Undo Move charges in Campus Escape & Number Fusion.',
    targetGame: 'Campus Escape & Number Fusion',
  },
  {
    id: 'creativity',
    name: 'Creativity',
    gamesLabel: 'Shape Architect & Tower Builder',
    color: '#B9D8B4',
    deepColor: '#3C6A44',
    softColor: '#ECF6EA',
    shortDesc: 'Geometric synthesis, spatial fit & structural balance.',
    fusionEffect: 'Unlocks 1 Shape Placement Hint in Shape Architect.',
    targetGame: 'Shape Architect',
  },
  {
    id: 'reflexes',
    name: 'Reflexes',
    gamesLabel: 'Deadline Dash & Tower Builder',
    color: '#D99A83',
    deepColor: '#8C4730',
    softColor: '#FBF0EC',
    shortDesc: 'Real-time timing, jump control & precision drops.',
    fusionEffect: 'Unlocks Slow-Motion Focus (press S or button) in Deadline Dash & Championship.',
    targetGame: 'Deadline Dash',
  },
];

export const SKILL_THRESHOLDS = [0, 15, 35, 65];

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

  if (masterCount >= 5) {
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
    // Functional gameplay abilities:
    memoryPreviewCharges: memoryLv >= 2 ? 2 : memoryLv >= 1 ? 1 : 0,
    circuitHintCharges: logicLv >= 2 ? 2 : logicLv >= 1 ? 1 : 0,
    undoCharges: strategyLv >= 2 ? 2 : strategyLv >= 1 ? 1 : 0,
    shapeHintCharges: creativityLv >= 2 ? 2 : creativityLv >= 1 ? 1 : 0,
    slowMoCharges: reflexesLv >= 2 ? 2 : reflexesLv >= 1 ? 1 : 0,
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
