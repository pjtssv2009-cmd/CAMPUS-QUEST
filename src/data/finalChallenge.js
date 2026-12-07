// The Ultimate Student Challenge — Finale unlocked after all 5 Campus Zones are completed

export const FINAL_CHALLENGE_STAGES = [
  {
    id: 'fc-1',
    title: 'Stage 1 · The Morning Collision',
    context:
      'Finals week arrives all at once: your capstone project prototype needs final sign-off at 10 AM, and your algorithms exam starts at noon.',
    choices: [
      {
        id: 'fc-1a',
        label: 'Execute a calm, time-boxed triage checklist (Standard)',
        requiredSkill: null,
        points: { balance: 2, academic: 2, resilience: 1 },
        feedback: 'Structured prioritization keeps both deliverables on track.',
      },
      {
        id: 'fc-1b',
        label: 'Activate Intelligence + Knowledge: Apply pattern shortcuts to finish verification in half the time',
        requiredSkill: { intelligence: 1, knowledge: 1 },
        points: { balance: 3, academic: 4, resilience: 2 },
        feedback: 'Skill Fusion Synergy! Your analytical speed saved 45 minutes before the exam.',
      },
      {
        id: 'fc-1c',
        label: 'Cram exclusively for the exam and rush the team prototype',
        requiredSkill: null,
        points: { balance: 0, academic: 3, resilience: 0 },
        feedback: 'Strong exam focus, though team alignment suffered.',
      },
    ],
  },
  {
    id: 'fc-2',
    title: 'Stage 2 · The Budget & Hardware Crunch',
    context:
      'Right before your afternoon employer interview, the print lab charges ₹650 for bound portfolios and your transit pass expires.',
    choices: [
      {
        id: 'fc-2a',
        label: 'Draw from emergency reserve & use digital portfolio fallback where accepted',
        requiredSkill: null,
        points: { balance: 2, academic: 1, resilience: 2 },
        feedback: 'Pragmatic handling prevents panic right before your interview.',
      },
      {
        id: 'fc-2b',
        label: 'Activate Financial Literacy Buffer (₹400 Reserve): Cover crisp prints comfortably without touching meal funds',
        requiredSkill: { finance: 1 },
        points: { balance: 4, academic: 2, resilience: 3 },
        feedback: 'Financial Literacy Fusion kept your reserves intact and your presentation spotless.',
      },
      {
        id: 'fc-2c',
        label: 'Skip lunch to afford express printing',
        requiredSkill: null,
        points: { balance: 0, academic: 2, resilience: -1 },
        feedback: 'You got the prints, but low blood sugar hurts interview clarity.',
      },
    ],
  },
  {
    id: 'fc-3',
    title: 'Stage 3 · The Final Panel Interview',
    context:
      'The hiring panel asks how your team resolved a last-minute technical failure under tight budget and deadline pressure.',
    choices: [
      {
        id: 'fc-3a',
        label: 'Walk through the technical bug cleanly using STAR structure',
        requiredSkill: null,
        points: { balance: 2, academic: 2, resilience: 2 },
        feedback: 'Clear, structured communication leaves a solid impression.',
      },
      {
        id: 'fc-3b',
        label: 'Activate Career Readiness Executive Pitch: Frame engineering trade-offs, team empathy & measurable impact',
        requiredSkill: { career: 1 },
        points: { balance: 4, academic: 3, resilience: 3 },
        feedback: 'Career Fusion Bonus! The panel praised your clarity, ownership, and cross-functional lens.',
      },
    ],
  },
  {
    id: 'fc-4',
    title: 'Stage 4 · Evening Wellbeing & Legacy',
    context:
      'Everything is submitted. Your team is exhausted, and tomorrow begins a brand-new semester of opportunities.',
    choices: [
      {
        id: 'fc-4a',
        label: 'Celebrate briefly with peers, document lessons learned, and rest early',
        requiredSkill: null,
        points: { balance: 3, academic: 1, resilience: 3 },
        feedback: 'Sustainable habits convert intense weeks into lasting growth.',
      },
      {
        id: 'fc-4b',
        label: 'Activate Life Skills Synthesis: Host a 20-min team retrospective & gratitude circle before resting',
        requiredSkill: { life: 1 },
        points: { balance: 5, academic: 2, resilience: 4 },
        feedback: 'Life Skills Fusion! You elevated the entire cohort while protecting everyone’s wellbeing.',
      },
      {
        id: 'fc-4c',
        label: 'Keep refreshing score portals alone until 2 AM',
        requiredSkill: null,
        points: { balance: 0, academic: 1, resilience: 0 },
        feedback: 'Over-monitoring drains energy after the work is already complete.',
      },
    ],
  },
];

export function evaluateFinalEnding({ totals, skills }) {
  const skillValues = Object.values(skills || {});
  const unlockedSkills = skillValues.filter((v) => v >= 12).length;
  const totalSkillPts = skillValues.reduce((a, b) => a + b, 0);

  if (totals.balance >= 11 && unlockedSkills >= 4) {
    return {
      id: 'balanced-achiever',
      title: 'The Balanced Achiever',
      badgeColor: '#527D69',
      softColor: '#E8F0EC',
      summary:
        'You harmonized intellect, career readiness, financial discipline, knowledge, and wellbeing—thriving across every dimension of campus life without burning out.',
    };
  }

  if (totals.academic >= 8 || totalSkillPts >= 65) {
    return {
      id: 'academic-specialist',
      title: 'The Academic Specialist',
      badgeColor: '#5C569E',
      softColor: '#F1F0FA',
      summary:
        'Your analytical rigor and domain mastery carried you through intense exams and technical challenges. Developing broader life & financial buffers next will unlock peak balance.',
    };
  }

  return {
    id: 'developing-explorer',
    title: 'The Developing Explorer',
    badgeColor: '#8D5B20',
    softColor: '#FCF4E8',
    summary:
      'You braved every campus arena and discovered where your natural strengths shine. Revisit zones to deepen your Skill Fusion links and rise to Balanced Achiever!',
  };
}

export const FINAL_QUOTES_MESSAGE =
  'Success is not about mastering one skill. It is about knowing how to bring them together.';
