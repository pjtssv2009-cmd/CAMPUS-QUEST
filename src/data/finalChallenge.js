// The Ultimate Student Challenge — BE / B.Tech / BCA / CS / AI / DS / ML Capstone Finale

export const FINAL_CHALLENGE_STAGES = [
  {
    id: 'fc-1',
    title: 'Stage 1 · Model Drift & Exam Collision',
    context:
      'Capstone Week begins: your ML prediction API suddenly shows high false positives in staging at 9:30 AM, and your Data Structures & OS exam starts at 11:30 AM.',
    choices: [
      {
        id: 'fc-1a',
        label: 'Roll back to yesterday’s validated checkpoint, log the threshold bug, and focus on the exam',
        requiredSkill: null,
        points: { balance: 2, academic: 2, resilience: 1 },
        feedback: 'Clean version control keeps production stable while protecting exam focus.',
      },
      {
        id: 'fc-1b',
        label: 'Activate Intelligence + Knowledge: Spot the leaky feature normalization in 10 mins, patch & re-verify before the exam',
        requiredSkill: { intelligence: 1, knowledge: 1 },
        points: { balance: 3, academic: 4, resilience: 2 },
        feedback: 'Skill Fusion Mastery! Root-cause diagnosis fixed the pipeline and still left calm prep time.',
      },
      {
        id: 'fc-1c',
        label: 'Skip exam revision to brute-force retrain a deeper neural net',
        requiredSkill: null,
        points: { balance: 0, academic: 2, resilience: 0 },
        feedback: 'Retraining without diagnostics wastes compute and hurts exam readiness.',
      },
    ],
  },
  {
    id: 'fc-2',
    title: 'Stage 2 · Cloud GPU Bill & Hardware Crunch',
    context:
      'Your team’s vector database & GPU inference credits spike by ₹750 right before the final technical interview.',
    choices: [
      {
        id: 'fc-2a',
        label: 'Switch inference to quantized CPU fallback and use emergency savings',
        requiredSkill: null,
        points: { balance: 2, academic: 1, resilience: 2 },
        feedback: 'Resourceful engineering keeps demo uptime alive without panic.',
      },
      {
        id: 'fc-2b',
        label: 'Activate Financial Literacy Buffer (₹400 Reserve): Cover cloud credits smoothly & present a clear unit-cost breakdown',
        requiredSkill: { finance: 1 },
        points: { balance: 4, academic: 2, resilience: 3 },
        feedback: 'Financial Literacy Fusion impressed the panel with real cloud FinOps discipline!',
      },
      {
        id: 'fc-2c',
        label: 'Take down the live demo URL to save ₹750',
        requiredSkill: null,
        points: { balance: 0, academic: 1, resilience: 0 },
        feedback: 'Taking the demo offline before judging weakens your engineering proof.',
      },
    ],
  },
  {
    id: 'fc-3',
    title: 'Stage 3 · Technical Architecture Defense',
    context:
      'The engineering panel asks: "Why did you choose a simpler gradient-boosted model + clean SQL indexing instead of a massive LLM for this tabular task?"',
    choices: [
      {
        id: 'fc-3a',
        label: 'Explain latency, interpretability, and precision/recall benchmarks clearly',
        requiredSkill: null,
        points: { balance: 2, academic: 2, resilience: 2 },
        feedback: 'Sound, metric-backed architectural reasoning earns respect.',
      },
      {
        id: 'fc-3b',
        label: 'Activate Career Readiness Executive Pitch: Compare FLOPs, P95 latency, cost-per-1k-queries & confusion matrix impact',
        requiredSkill: { career: 1 },
        points: { balance: 4, academic: 3, resilience: 3 },
        feedback: 'Career Fusion Bonus! Principal-level trade-off clarity won the room.',
      },
    ],
  },
  {
    id: 'fc-4',
    title: 'Stage 4 · Post-Sprint Team Wellbeing & Retrospective',
    context:
      'Deployment is live and exams are done. Your capstone squad is drained after weeks of sprints.',
    choices: [
      {
        id: 'fc-4a',
        label: 'Tag the release, share thanks, and take a full night of recovery rest',
        requiredSkill: null,
        points: { balance: 3, academic: 1, resilience: 3 },
        feedback: 'Sustainable engineering habits power multi-year growth.',
      },
      {
        id: 'fc-4b',
        label: 'Activate Life Skills Synthesis: Lead a calm 20-min blameless retro & celebrate every teammate’s contribution',
        requiredSkill: { life: 1 },
        points: { balance: 5, academic: 2, resilience: 4 },
        feedback: 'Life Skills Fusion! High-performing engineering teams thrive on empathy and reflection.',
      },
      {
        id: 'fc-4c',
        label: 'Keep refreshing logs anxiously until 3 AM',
        requiredSkill: null,
        points: { balance: 0, academic: 1, resilience: 0 },
        feedback: 'Alert fatigue after a verified deploy only drains tomorrow’s focus.',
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
        'You harmonized algorithms, ML rigor, system design clarity, cloud FinOps, and personal wellbeing—operating like a true full-spectrum technologist.',
    };
  }

  if (totals.academic >= 8 || totalSkillPts >= 65) {
    return {
      id: 'academic-specialist',
      title: 'The Academic Specialist',
      badgeColor: '#5C569E',
      softColor: '#F1F0FA',
      summary:
        'Your deep CS, AI, and mathematical precision powered you through technical defenses. Expanding financial & wellbeing buffers will unlock peak Balanced Achiever status.',
    };
  }

  return {
    id: 'developing-explorer',
    title: 'The Developing Explorer',
    badgeColor: '#8D5B20',
    softColor: '#FCF4E8',
    summary:
      'You completed every CS & AI arena and uncovered where your instincts shine. Revisit pavilions to activate more Skill Fusion synergies!',
  };
}

export const FINAL_QUOTES_MESSAGE =
  'Success is not about mastering one skill. It is about knowing how to bring them together.';
