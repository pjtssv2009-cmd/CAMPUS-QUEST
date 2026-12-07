// Reusable, structured educational challenge repository across all 5 Campus Quest zones

export const BRAIN_ARENA_CHALLENGES = [
  {
    id: 'ba-mem-1',
    type: 'memory',
    title: 'Observatory Resonance I',
    difficulty: 'easy',
    prompt: 'Watch the illuminated prism runes and repeat the exact sequence.',
    sequenceLength: 4,
    explanation: 'Chunking visual-spatial steps into pairs improves working memory retention.',
  },
  {
    id: 'ba-pat-1',
    type: 'pattern',
    title: 'Architectural Tessellation',
    difficulty: 'easy',
    prompt: 'A pavilion facade follows the step progression: 3, 7, 15, 31, ___. What is the next tile count?',
    options: ['47', '59', '63', '64'],
    correctIndex: 2,
    hint: 'Check how much is added each time: +4, +8, +16...',
    explanation: 'Each step doubles the previous increment (+4, +8, +16, +32), or follows 2n + 1: 31 × 2 + 1 = 63.',
  },
  {
    id: 'ba-log-1',
    type: 'logic',
    title: 'Seminar Room Deduction',
    difficulty: 'medium',
    prompt:
      'Three labs (Robotics, Design, Bio) sit in Rooms 1, 2, and 3. Design is not next to Bio. Robotics is in Room 2. Where is Bio if Design is in Room 1?',
    options: [
      'Room 3',
      'Room 2',
      'Room 1',
      'Cannot be determined',
    ],
    correctIndex: 0,
    hint: 'Robotics occupies the middle room (Room 2), separating Rooms 1 and 3.',
    explanation: 'With Robotics in Room 2 and Design in Room 1, Bio takes Room 3—which is separated from Room 1 by Room 2.',
  },
  {
    id: 'ba-math-1',
    type: 'math',
    title: 'Solar Courtyard Rate',
    difficulty: 'medium',
    timed: true,
    baseSeconds: 20,
    prompt:
      'Two campus printers together print 180 lab sheets in 6 minutes. Printer A works twice as fast as Printer B. How many sheets does Printer A print per minute?',
    options: ['10 sheets/min', '15 sheets/min', '20 sheets/min', '24 sheets/min'],
    correctIndex: 2,
    hint: 'Combined speed is 180 ÷ 6 = 30 sheets/min. Split 30 in a 2:1 ratio.',
    explanation: 'Combined rate is 30 sheets/min. Since A = 2B, 3B = 30, so B = 10 and Printer A = 20 sheets/min.',
  },
  {
    id: 'ba-mem-2',
    type: 'memory',
    title: 'Observatory Resonance II',
    difficulty: 'medium',
    prompt: 'Hold focus: memorize the 5-step prism sequence and mirror it cleanly.',
    sequenceLength: 5,
    explanation: 'Linking sound pitch with spatial position strengthens multi-sensory recall.',
  },
  {
    id: 'ba-pat-2',
    type: 'pattern',
    title: 'Courtyard Tile Ratio',
    difficulty: 'medium',
    prompt: 'Identify the missing symbol value in the balanced sequence: 2, 6, 12, 20, 30, ___',
    options: ['38', '40', '42', '44'],
    correctIndex: 2,
    hint: 'Look at n × (n + 1): 1×2, 2×3, 3×4, 4×5, 5×6...',
    explanation: 'The sequence follows n(n+1): 5×6 = 30, so the 6th term is 6×7 = 42.',
  },
  {
    id: 'ba-log-2',
    type: 'logic',
    title: 'Library Key Syllogism',
    difficulty: 'easy',
    prompt:
      'All Makerspace members have lab badges. Some Robotics Club leads are Makerspace members. Which statement MUST be true?',
    options: [
      'Every Robotics Club lead has a lab badge.',
      'Some Robotics Club leads have lab badges.',
      'No lab badge holders are outside Makerspace.',
      'All Makerspace members lead the Robotics Club.',
    ],
    correctIndex: 1,
    hint: 'Overlap between Robotics leads and Makerspace members inherits Makerspace rules.',
    explanation: 'Because some Robotics leads are in Makerspace, and all Makerspace members hold badges, at least some leads hold badges.',
  },
  {
    id: 'ba-math-2',
    type: 'math',
    title: 'Hackathon Relay Timing',
    difficulty: 'medium',
    timed: true,
    baseSeconds: 22,
    prompt:
      'A prototype build takes 4 hours with 3 students working at equal pace. If a 4th student joins with the exact same pace, how many hours will the build take?',
    options: ['2.5 hours', '3 hours', '3.2 hours', '3.5 hours'],
    correctIndex: 1,
    hint: 'Total effort is 4 × 3 = 12 student-hours.',
    explanation: 'Total work = 12 student-hours. Divided among 4 equal contributors gives 12 ÷ 4 = 3 hours.',
  },
];

export const CAREER_QUEST_CHALLENGES = [
  {
    id: 'cq-int-1',
    type: 'scenario',
    category: 'Interview Decision',
    difficulty: 'easy',
    title: 'The Honest Gap',
    prompt:
      'During a summer internship interview, the lead engineer asks about a framework listed on the job brief that you have never used in production. How do you respond?',
    options: [
      {
        text: 'Claim you have used it extensively and plan to learn it quickly before day one.',
        score: 0,
        feedback: 'Overstating experience breaks trust quickly during technical follow-ups.',
      },
      {
        text: 'Be transparent that you have not used it yet, connect it to a similar tool you built with, and explain how you would ramp up.',
        score: 2,
        feedback: 'Strong! Honesty paired with transferable fundamentals signals coachability and engineering maturity.',
      },
      {
        text: 'Change the topic toward your highest GPA coursework.',
        score: 1,
        feedback: 'Deflecting avoids the question; interviewers value directness and learning agility.',
      },
    ],
    bestIndex: 1,
  },
  {
    id: 'cq-work-1',
    type: 'scenario',
    category: 'Workplace Problem-Solving',
    difficulty: 'medium',
    title: 'Sprint Scope Crunch',
    prompt:
      'Two days before a team demo, a teammate merges an experimental feature that breaks the main build, and everyone is tense. What is your best first move?',
    options: [
      {
        text: 'Call out the teammate in the group channel so they revert it immediately.',
        score: 0,
        feedback: 'Public blame raises defensiveness and slows down recovery.',
      },
      {
        text: 'Revert or branch-isolate the commit to restore main, then pair privately with the teammate to salvage the working parts.',
        score: 2,
        feedback: 'Excellent leadership: protects the demo baseline while keeping collaboration psychologically safe.',
      },
      {
        text: 'Stay silent and hope someone else notices before the presentation.',
        score: 0,
        feedback: 'Ignoring a broken build compounds risk right before deadline.',
      },
    ],
    bestIndex: 1,
  },
  {
    id: 'cq-comm-1',
    type: 'scenario',
    category: 'Communication Challenge',
    difficulty: 'easy',
    title: 'Clarifying Ambiguous Feedback',
    prompt:
      'Your project mentor sends a brief note: "The onboarding flow feels heavy—please simplify before Friday." What reply moves the work forward fastest?',
    options: [
      {
        text: 'Delete half the screens immediately without asking.',
        score: 0,
        feedback: 'Guessing blindly may remove essential steps.',
      },
      {
        text: 'Propose 2 concrete simplification options (e.g., merging steps 2 & 3) and ask which aligns best with their goal.',
        score: 2,
        feedback: 'Proactive, concrete, and respectful of the mentor’s time!',
      },
      {
        text: 'Send a 6-paragraph defense explaining why every current field is necessary.',
        score: 1,
        feedback: 'Long defenses rarely resolve UX friction; testing a streamlined proposal works better.',
      },
    ],
    bestIndex: 1,
  },
  {
    id: 'cq-code-1',
    type: 'code-order',
    category: 'Coding Sequence Puzzle',
    difficulty: 'easy',
    title: 'API Fetch & Guard Pipeline',
    prompt:
      'Arrange the 4 logic blocks in execution order so the student portal safely loads and displays grades without crashing on errors.',
    blocks: [
      { id: 'c1', code: 'setLoading(true);' },
      { id: 'c2', code: 'const res = await fetch("/api/grades");' },
      { id: 'c3', code: 'if (!res.ok) throw new Error("Fetch failed");' },
      { id: 'c4', code: 'setGrades(await res.json());' },
    ],
    explanation: 'Always enter loading state first, perform the fetch, validate response status before parsing JSON, then store state.',
  },
  {
    id: 'cq-int-2',
    type: 'scenario',
    category: 'Interview Decision',
    difficulty: 'medium',
    title: 'Metrics Behind the Project',
    prompt:
      'An interviewer asks: "Tell me about a project you are proud of." Which framing makes the strongest impression?',
    options: [
      {
        text: 'List every library you installed in package.json.',
        score: 0,
        feedback: 'Tool lists do not show judgment or user impact.',
      },
      {
        text: 'State the user problem, one technical trade-off you made, and the measurable outcome.',
        score: 2,
        feedback: 'Crisp STAR/trade-off storytelling demonstrates ownership and product thinking.',
      },
      {
        text: 'Say it was a class assignment so there were no real users.',
        score: 1,
        feedback: 'Even academic projects have constraints, users, and measurable performance improvements.',
      },
    ],
    bestIndex: 1,
  },
  {
    id: 'cq-work-2',
    type: 'scenario',
    category: 'Workplace Problem-Solving',
    difficulty: 'medium',
    title: 'Competing Stakeholder Requests',
    prompt:
      'Marketing wants a new banner today while Engineering needs critical bug fixes before Friday’s release. You own the sprint board. What do you do?',
    options: [
      {
        text: 'Share release risk transparently, prioritize stability fixes first, and schedule the banner into a clean fast-follow window.',
        score: 2,
        feedback: 'Clear trade-off communication aligns both teams around shared release quality.',
      },
      {
        text: 'Commit to shipping both at once and pull an all-nighter silently.',
        score: 0,
        feedback: 'Overcommitting hides true capacity and increases defect rates.',
      },
      {
        text: 'Ignore Marketing’s message until next week.',
        score: 0,
        feedback: 'Silence creates misalignment across teams.',
      },
    ],
    bestIndex: 0,
  },
  {
    id: 'cq-code-2',
    type: 'code-order',
    category: 'Coding Sequence Puzzle',
    difficulty: 'medium',
    title: 'Debounced Search Handler',
    prompt:
      'Order the 4 steps for a clean search filter that avoids redundant work and protects against empty queries.',
    blocks: [
      { id: 'd1', code: 'const clean = query.trim().toLowerCase();' },
      { id: 'd2', code: 'if (!clean) return allCourses;' },
      { id: 'd3', code: 'return allCourses.filter(c =>' },
      { id: 'd4', code: '  c.title.toLowerCase().includes(clean));' },
    ],
    explanation: 'Normalize input once, early-return on empty string, then filter cleanly against the normalized query.',
  },
];

export const KNOWLEDGE_BATTLE_QUESTIONS = [
  {
    id: 'kb-1',
    topic: 'Computer Science',
    difficulty: 'easy',
    prompt: 'Which data structure operates strictly on a First-In, First-Out (FIFO) principle?',
    options: ['Stack', 'Queue', 'Binary Heap', 'Hash Table'],
    correctIndex: 1,
    hint: 'Think of people waiting in line at the campus cafe.',
    explanation: 'A Queue processes elements in the exact order they arrive (FIFO), unlike a Stack (LIFO).',
  },
  {
    id: 'kb-2',
    topic: 'Science & Tech',
    difficulty: 'easy',
    prompt: 'Why do solar panels produce Direct Current (DC) while campus wall outlets supply Alternating Current (AC)?',
    options: [
      'Photovoltaic cells push electrons in one direction; an inverter converts DC to AC for the grid.',
      'Sunlight only travels in alternating waves inside silicon.',
      'AC cannot pass through copper wiring.',
      'Batteries can only store AC energy directly.',
    ],
    correctIndex: 0,
    hint: 'Solar arrays require an inverter before feeding standard building circuits.',
    explanation: 'Photovoltaic cells generate unidirectional DC voltage, which inverters convert to grid-synchronized AC.',
  },
  {
    id: 'kb-3',
    topic: 'Entrepreneurship',
    difficulty: 'easy',
    prompt: 'What is the primary purpose of building a Minimum Viable Product (MVP)?',
    options: [
      'To maximize feature count before talking to users',
      'To test core value hypotheses with real users at minimal cost and time',
      'To eliminate the need for customer feedback',
      'To secure patent rights automatically',
    ],
    correctIndex: 1,
    hint: 'It focuses on validated learning with the smallest functional build.',
    explanation: 'An MVP validates whether users actually care about the core solution before heavy engineering investment.',
  },
  {
    id: 'kb-4',
    topic: 'Computer Science',
    difficulty: 'medium',
    prompt: 'What is the worst-case time complexity of searching for a target in a sorted array using Binary Search?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 1,
    hint: 'Each comparison eliminates half of the remaining search space.',
    explanation: 'Halving the search interval each step results in O(log n) worst-case comparisons.',
  },
  {
    id: 'kb-5',
    topic: 'General Knowledge',
    difficulty: 'easy',
    prompt: 'Which gas makes up approximately 78% of Earth’s dry atmosphere?',
    options: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Argon'],
    correctIndex: 2,
    hint: 'It is essential for amino acids and far more abundant than oxygen (~21%).',
    explanation: 'Earth’s dry atmosphere is roughly 78% nitrogen, 21% oxygen, and 1% argon plus trace gases.',
  },
  {
    id: 'kb-6',
    topic: 'Entrepreneurship',
    difficulty: 'medium',
    prompt: 'If a student startup has a Customer Acquisition Cost (CAC) of ₹400 and a Customer Lifetime Value (LTV) of ₹300, what does this indicate?',
    options: [
      'Strong unit economics ready for paid ad scaling',
      'Negative unit economics—each new customer loses ₹100 on average',
      'Zero churn rate',
      'Guaranteed profitability within 30 days',
    ],
    correctIndex: 1,
    hint: 'Compare what you spend to acquire a user versus total gross value returned.',
    explanation: 'When CAC exceeds LTV (LTV:CAC < 1), scaling paid acquisition accelerates losses.',
  },
  {
    id: 'kb-7',
    topic: 'Science & Tech',
    difficulty: 'medium',
    prompt: 'In HTTP web communication, which status code family indicates a client-side error such as a missing route or bad request?',
    options: ['2xx', '3xx', '4xx', '5xx'],
    correctIndex: 2,
    hint: 'Think of 404 Not Found or 400 Bad Request.',
    explanation: '4xx codes represent client request errors, whereas 5xx codes indicate server-side failures.',
  },
  {
    id: 'kb-8',
    topic: 'General Knowledge',
    difficulty: 'easy',
    prompt: 'Which physical unit measures electrical resistance?',
    options: ['Watt', 'Ohm', 'Volt', 'Ampere'],
    correctIndex: 1,
    hint: 'Named after Georg Simon Ohm, symbolized by Ω.',
    explanation: 'Resistance is measured in Ohms (Ω), while power is Watts, potential is Volts, and current is Amperes.',
  },
  {
    id: 'kb-9',
    topic: 'Computer Science',
    difficulty: 'medium',
    prompt: 'Why is storing user passwords with a slow, salted cryptographic hash (like bcrypt or Argon2) preferred over plain SHA-256?',
    options: [
      'Salting and intentional work factor resist rainbow tables and rapid brute-force GPU guessing.',
      'Plain SHA-256 is reversible with a public key.',
      'Argon2 compresses passwords into smaller text files.',
      'SHA-256 only works on numeric PINs.',
    ],
    correctIndex: 0,
    hint: 'Fast hashes let attackers test billions of guesses per second on leaked databases.',
    explanation: 'Unique salts defeat precomputed tables, and memory-hard slow hashes sharply limit brute-force speed.',
  },
  {
    id: 'kb-10',
    topic: 'Entrepreneurship',
    difficulty: 'medium',
    prompt: 'What does "runway" measure for an early-stage student venture?',
    options: [
      'How many months the team can operate before running out of cash at the current burn rate',
      'The total number of slides in the investor pitch deck',
      'Annual server uptime percentage',
      'The length of the product launch waitlist',
    ],
    correctIndex: 0,
    hint: 'Runway = Cash Balance ÷ Monthly Net Burn.',
    explanation: 'Runway tells founders how many months remain to reach revenue or next funding before cash runs out.',
  },
];

export const MONEY_MASTER_EVENTS = [
  {
    id: 'mm-ev-1',
    title: 'Sudden Lab & Laptop Charger Failure',
    description:
      'Mid-month, your laptop charger shorts out right before lab submission and you need a replacement + sensor kit fee.',
    baseCost: 1200,
    lesson:
      'Keeping at least 15–20% (₹750–₹1,000+) in Emergency Savings absorbs shocks without forcing you to cut meals or study materials.',
  },
  {
    id: 'mm-ev-2',
    title: 'Unexpected Transit Strike & Exam Print Fee',
    description:
      'Bus routes are disrupted for a week and an external project binder print requires immediate payment.',
    baseCost: 1000,
    lesson:
      'Balancing fixed essentials (Food, Transport, Education) with a dedicated emergency buffer keeps academic weeks stress-free.',
  },
];

export const CAMPUS_SURVIVAL_DAYS = [
  {
    id: 'cs-1',
    period: '08:30 AM · Morning Lecture',
    title: 'Early Algorithm Studio vs. Extra Sleep',
    situation:
      'You slept late finishing notes. Your core lecture starts in 15 minutes across campus, and attendance affects project team pairing.',
    choices: [
      {
        id: 'cs-1a',
        label: 'Power-walk to lecture & take active notes',
        effects: { time: -2, energy: -16, xp: 35, opportunities: 2 },
        summary: 'Locks attendance & boosts comprehension, at a noticeable energy cost.',
      },
      {
        id: 'cs-1b',
        label: 'Take a 45-min rest and review recorded summary',
        effects: { time: -1, energy: 14, xp: 15, opportunities: 0 },
        summary: 'Restores morning focus, though you miss live team sign-ups.',
      },
      {
        id: 'cs-1c',
        label: 'Team Study Walk with classmates (Life Skills)',
        requiresCollab: true,
        effects: { time: -2, energy: -6, xp: 40, opportunities: 2 },
        summary: 'Collaborative walk shares notes and cuts mental fatigue in half!',
      },
    ],
  },
  {
    id: 'cs-2',
    period: '11:30 AM · Midday Lab',
    title: 'Lab Assignment Due Tonight',
    situation:
      'You have a 2-hour gap before afternoon classes. Your lab assignment is 60% complete, and friends invite you to a long cafe hangout.',
    choices: [
      {
        id: 'cs-2a',
        label: 'Finish the lab deliverable early in the quiet library',
        effects: { time: -2, energy: -18, xp: 45, opportunities: 2 },
        summary: 'Removes evening deadline pressure and earns top rubric readiness.',
      },
      {
        id: 'cs-2b',
        label: 'Grab a quick healthy lunch & share tips with peers',
        effects: { time: -1, energy: 12, xp: 20, opportunities: 1 },
        summary: 'Replenishes energy and keeps social morale steady.',
      },
    ],
  },
  {
    id: 'cs-3',
    period: '02:30 PM · Campus Commons',
    title: 'Inter-College Design Showcase Briefing',
    situation:
      'A senior club organizer offers you a last-minute speaker slot at the student innovation showcase—great exposure, tight prep.',
    choices: [
      {
        id: 'cs-3a',
        label: 'Accept the pitch slot and draft a crisp 3-slide outline',
        effects: { time: -2, energy: -20, xp: 50, opportunities: 3 },
        summary: 'High opportunity gain! Tests your stamina for the rest of the day.',
      },
      {
        id: 'cs-3b',
        label: 'Attend as an active listener and network during Q&A',
        effects: { time: -1, energy: -6, xp: 25, opportunities: 1 },
        summary: 'Low-cost networking while preserving energy for evening deadlines.',
      },
    ],
  },
  {
    id: 'cs-4',
    period: '06:00 PM · Evening Sprint',
    title: 'Group Capstone Sync',
    situation:
      'Your capstone partner is stuck on a data bug. Helping them now takes time, or you can send quick written hints and recharge.',
    choices: [
      {
        id: 'cs-4a',
        label: 'Run a focused 30-min debugging sprint together',
        effects: { time: -2, energy: -14, xp: 45, opportunities: 2 },
        summary: 'Unblocks the whole project milestone and earns peer trust.',
      },
      {
        id: 'cs-4b',
        label: 'Send structured notes & take a restorative dinner break',
        effects: { time: -1, energy: 16, xp: 20, opportunities: 1 },
        summary: 'Keeps energy healthy while still supporting your partner.',
      },
    ],
  },
  {
    id: 'cs-5',
    period: '09:30 PM · Night Wrap-Up',
    title: 'Final Review vs. Restful Shutdown',
    situation:
      'Tomorrow brings early lab presentations. You can grind late into the night or pack your bag and sleep on time.',
    choices: [
      {
        id: 'cs-5a',
        label: 'Do a calm 20-min checklist and sleep 8 hours',
        effects: { time: -1, energy: 18, xp: 35, opportunities: 2 },
        summary: 'Consolidates memory overnight and keeps tomorrow sharp.',
      },
      {
        id: 'cs-5b',
        label: 'Push an intense late-night polish marathon',
        effects: { time: -2, energy: -24, xp: 30, opportunities: 1 },
        summary: 'Adds polish, but severe fatigue risks burnout if energy is low.',
      },
    ],
  },
];
