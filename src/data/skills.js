// Five interconnected skills & functional Skill Fusion mechanics

export const SKILL_DEFINITIONS = [
  {
    id: 'intelligence',
    name: 'Intelligence',
    zoneId: 'brain-arena',
    zoneName: 'Brain Arena',
    color: '#B9B5E8',
    deepColor: '#5C569E',
    softColor: '#F1F0FA',
    shortDesc: 'Pattern logic, memory recall & analytical speed.',
    fusionEffect: 'Adds +5s (+10s at Lv 2) to timed challenges in Knowledge Battle & Brain Arena.',
    targetZone: 'Knowledge Battle & Brain Arena',
  },
  {
    id: 'career',
    name: 'Career Readiness',
    zoneId: 'career-quest',
    zoneName: 'Career Quest',
    color: '#A8CBE8',
    deepColor: '#2E648F',
    softColor: '#EDF5FC',
    shortDesc: 'Communication clarity, teamwork & structured problem-solving.',
    fusionEffect: 'Unlocks a Bonus Interview Retry in Career Quest & an Executive Option in the Final Challenge.',
    targetZone: 'Career Quest & Final Challenge',
  },
  {
    id: 'knowledge',
    name: 'Knowledge',
    zoneId: 'knowledge-battle',
    zoneName: 'Knowledge Battle',
    color: '#B9D8B4',
    deepColor: '#3C6A44',
    softColor: '#ECF6EA',
    shortDesc: 'Cross-disciplinary mastery across science, CS & entrepreneurship.',
    fusionEffect: 'Unlocks Academic Hints (eliminates wrong options / reveals clues) across Quiz & Logic zones.',
    targetZone: 'Knowledge Battle & Brain Arena',
  },
  {
    id: 'finance',
    name: 'Financial Literacy',
    zoneId: 'money-master',
    zoneName: 'Money Master',
    color: '#E8B77C',
    deepColor: '#8D5B20',
    softColor: '#FCF4E8',
    shortDesc: 'Budget prioritization, risk buffers & emergency resilience.',
    fusionEffect: 'Reduces unexpected expenses by 30% (45% at Lv 2) & adds a ₹400 buffer in the Final Challenge.',
    targetZone: 'Money Master & Final Challenge',
  },
  {
    id: 'life',
    name: 'Life Skills',
    zoneId: 'campus-survival',
    zoneName: 'Campus Survival',
    color: '#D99A83',
    deepColor: '#8C4730',
    softColor: '#FBF0EC',
    shortDesc: 'Energy management, collaboration & sustainable wellbeing.',
    fusionEffect: 'Unlocks Peer Collaboration & +18 Energy Recovery in Campus Survival & safeguards Final Wellbeing.',
    targetZone: 'Campus Survival & Final Challenge',
  },
];

export const SKILL_THRESHOLDS = [0, 12, 30, 55]; // Lv 0 -> Lv 1 (12) -> Lv 2 (30) -> Lv 3 (55)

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

/**
 * Computes REAL gameplay bonuses used by the 5 mini-games and Final Challenge.
 */
export function getSkillFusionBonuses(skills = {}) {
  const intelLv = getSkillLevel(skills.intelligence || 0);
  const careerLv = getSkillLevel(skills.career || 0);
  const knowledgeLv = getSkillLevel(skills.knowledge || 0);
  const financeLv = getSkillLevel(skills.finance || 0);
  const lifeLv = getSkillLevel(skills.life || 0);

  const unlockedCount = [intelLv, careerLv, knowledgeLv, financeLv, lifeLv].filter((l) => l >= 1).length;
  const masterCount = [intelLv, careerLv, knowledgeLv, financeLv, lifeLv].filter((l) => l >= 2).length;

  let synergyTier = 'Initiate';
  let xpMultiplier = 1;
  let bonusEchoCharges = 0;

  if (masterCount >= 5) {
    synergyTier = 'Apex Fusion';
    xpMultiplier = 1.3;
    bonusEchoCharges = 1;
  } else if (unlockedCount >= 4) {
    synergyTier = 'Campus Polymath';
    xpMultiplier = 1.2;
    bonusEchoCharges = 1;
  } else if (unlockedCount >= 2) {
    synergyTier = 'Cross-Disciplinary Spark';
    xpMultiplier = 1.1;
  }

  return {
    levels: {
      intelligence: intelLv,
      career: careerLv,
      knowledge: knowledgeLv,
      finance: financeLv,
      life: lifeLv,
    },
    unlockedCount,
    masterCount,
    synergyTier,
    xpMultiplier,
    bonusEchoCharges,
    // Functional cross-mode modifiers:
    extraTimeSeconds: intelLv >= 2 ? 10 : intelLv >= 1 ? 5 : 0,
    careerRetryAvailable: careerLv >= 1,
    hintCharges: knowledgeLv >= 2 ? 2 : knowledgeLv >= 1 ? 1 : 0,
    expenseDiscountRate: financeLv >= 2 ? 0.45 : financeLv >= 1 ? 0.3 : 0,
    finalBudgetReserve: financeLv >= 1 ? 400 : 0,
    energyRecoveryBoost: lifeLv >= 2 ? 24 : lifeLv >= 1 ? 18 : 0,
    peerCollabUnlocked: lifeLv >= 1,
  };
}

export function getXpLevel(xp = 0) {
  // Level 1 starts at 0 XP; every 120 XP raises level by 1 (progressive slightly)
  let level = 1;
  let threshold = 120;
  let remaining = xp;
  while (remaining >= threshold) {
    remaining -= threshold;
    level += 1;
    threshold = Math.round(threshold * 1.22);
  }
  return {
    level,
    currentXpInLevel: remaining,
    xpForNextLevel: threshold,
    pct: Math.min(100, Math.round((remaining / threshold) * 100)),
  };
}
