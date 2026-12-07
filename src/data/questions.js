// BE / B.Tech / BCA / CS / AI / Data Science / ML Curriculum Mind-Games & Challenges

export const BRAIN_ARENA_CHALLENGES = [
  {
    id: 'ba-matrix-1',
    type: 'neural-matrix',
    title: 'Neural Matrix Recall (3×3)',
    difficulty: 'easy',
    gridSize: 3,
    highlightCount: 4,
    prompt: 'Memorize the active weight nodes on the 3×3 tensor grid, then reconstruct the exact activation pattern.',
    explanation: 'Spatial chunking across rows and columns mirrors how 2D convolution kernels detect local features.',
  },
  {
    id: 'ba-circuit-1',
    type: 'logic-gate',
    title: 'Digital Logic Gate Synth',
    difficulty: 'medium',
    prompt: 'Toggle input bits A, B, and C so the logic circuit outputs 1 (TRUE) at Q.',
    // Circuit: Q = (A AND B) XOR C, with initial { A: 0, B: 1, C: 0 } -> goal Q = 1 while A = 1 and C = 0 (or any valid target!)
    initialBits: { A: 0, B: 0, C: 1 },
    ruleText: 'Gate 1 = A AND B  |  Gate 2 = NOT C  |  Final Q = Gate1 AND Gate2',
    targetOut: 1,
    hint: 'Gate2 is TRUE only when C = 0, and Gate1 needs both A = 1 and B = 1.',
    explanation: 'Combinational circuits evaluate deterministically: A=1, B=1 makes (A AND B)=1, and C=0 makes (NOT C)=1, yielding Q=1.',
  },
  {
    id: 'ba-cipher-1',
    type: 'binary-decode',
    title: '8-Bit Opcode Cracker',
    difficulty: 'easy',
    prompt: 'Click the bit switches (8, 4, 2, 1) to assemble the 4-bit binary value for decimal 13 (ASCII Carriage Return).',
    targetDecimal: 13,
    hint: 'Start from the highest power of 2 that fits: 8 + 4 + 1.',
    explanation: '13 in binary is 1101₂ because 8(1) + 4(1) + 2(0) + 1(1) = 13.',
  },
  {
    id: 'ba-math-1',
    type: 'math',
    title: 'Gradient & Batch Timing',
    difficulty: 'medium',
    timed: true,
    baseSeconds: 22,
    prompt:
      'A dataset has 12,800 training samples. With a batch size of 64, how many gradient steps occur in 3 full epochs?',
    options: ['200 steps', '400 steps', '600 steps', '800 steps'],
    correctIndex: 2,
    hint: 'Steps per epoch = 12,800 ÷ 64 = 200. Multiply by 3 epochs.',
    explanation: '12,800 / 64 = 200 batches per epoch. Across 3 epochs, the optimizer performs 200 × 3 = 600 updates.',
  },
  {
    id: 'ba-matrix-2',
    type: 'neural-matrix',
    title: 'Deep Tensor Recall (4×4)',
    difficulty: 'medium',
    gridSize: 4,
    highlightCount: 5,
    prompt: 'Level Up: Memorize 5 sparse attention cells across the 4×4 matrix before they fade.',
    explanation: 'Sparse attention focuses compute on high-signal token positions across long contexts.',
  },
  {
    id: 'ba-pat-2',
    type: 'pattern',
    title: 'Binary Tree Node Count',
    difficulty: 'medium',
    prompt: 'A complete binary tree has 1 node at depth 0, 3 total at depth 1, 7 total at depth 2, 15 total at depth 3. How many total nodes at depth 5?',
    options: ['31', '47', '63', '64'],
    correctIndex: 2,
    hint: 'Total nodes up to depth d equals 2^(d+1) − 1.',
    explanation: 'For depth d=5, 2^(5+1) − 1 = 64 − 1 = 63 nodes.',
  },
];

export const CAREER_QUEST_CHALLENGES = [
  {
    id: 'cq-bug-1',
    type: 'bug-hunt',
    category: 'Code Bug Hunter · Python / ML',
    difficulty: 'easy',
    title: 'Spot the Data Leakage Bug',
    prompt: 'Click the exact line in this scikit-learn training script that causes train-test data leakage:',
    lines: [
      { num: 1, code: 'from sklearn.preprocessing import StandardScaler' },
      { num: 2, code: 'scaler = StandardScaler()' },
      { num: 3, code: 'X_scaled = scaler.fit_transform(X_all)  # full dataset!' },
      { num: 4, code: 'X_tr, X_te, y_tr, y_te = train_test_split(X_scaled, y)' },
      { num: 5, code: 'model.fit(X_tr, y_tr)' },
    ],
    bugLineNum: 3,
    explanation: 'Fitting the scaler on X_all before train_test_split leaks test-set mean and variance into training! Always fit on X_train only.',
  },
  {
    id: 'cq-code-1',
    type: 'code-order',
    category: 'ML Pipeline Architect',
    difficulty: 'medium',
    title: 'Assemble a Leak-Free Inference Pipeline',
    prompt: 'Order the 4 engineering steps from raw data ingestion to safe model evaluation:',
    blocks: [
      { id: 'ml1', code: 'X_train, X_test, y_train, y_test = train_test_split(X, y)' },
      { id: 'ml2', code: 'scaler.fit(X_train)  # fit ONLY on training split' },
      { id: 'ml3', code: 'clf.fit(scaler.transform(X_train), y_train)' },
      { id: 'ml4', code: 'score = f1_score(y_test, clf.predict(scaler.transform(X_test)))' },
    ],
    explanation: 'Split first, fit preprocessing on train only, train classifier, then transform & evaluate on unseen test data.',
  },
  {
    id: 'cq-bug-2',
    type: 'bug-hunt',
    category: 'Code Bug Hunter · DSA / JS',
    difficulty: 'medium',
    title: 'Catch the Infinite Binary Search Loop',
    prompt: 'Click the line in this binary search implementation that causes an infinite loop or skipped boundary:',
    lines: [
      { num: 1, code: 'let left = 0, right = arr.length - 1;' },
      { num: 2, code: 'while (left <= right) {' },
      { num: 3, code: '  const mid = Math.floor((left + right) / 2);' },
      { num: 4, code: '  if (arr[mid] === target) return mid;' },
      { num: 5, code: '  if (arr[mid] < target) left = mid; else right = mid - 1;' },
    ],
    bugLineNum: 5,
    explanation: 'Setting left = mid (instead of mid + 1) stalls when left === right and arr[mid] < target—creating an infinite loop!',
  },
  {
    id: 'cq-int-1',
    type: 'scenario',
    category: 'BE / B.Tech Tech Interview',
    difficulty: 'medium',
    title: 'Production Model Latency vs Accuracy',
    prompt:
      'In a placement interview, you are asked: "Your deep ensemble achieves 94% F1 offline, but API latency is 850ms against a 120ms SLA. What do you do?"',
    options: [
      {
        text: 'Increase server timeout to 2 seconds and ship the ensemble unchanged.',
        score: 0,
        feedback: 'Ignoring SLA constraints breaks downstream user experience and mobile clients.',
      },
      {
        text: 'Distill the ensemble into a lightweight single model, quantize weights, and benchmark latency vs F1 trade-off.',
        score: 2,
        feedback: 'Strong ML systems thinking! Knowledge distillation + quantization directly targets latency while preserving accuracy.',
      },
      {
        text: 'Drop input validation checks to shave 5ms.',
        score: 0,
        feedback: 'Removing validation risks security vulnerabilities and solves almost none of the 850ms bottleneck.',
      },
    ],
    bestIndex: 1,
  },
  {
    id: 'cq-work-1',
    type: 'scenario',
    category: 'Git & Team Engineering',
    difficulty: 'easy',
    title: 'Resolving a Migration Conflict',
    prompt:
      'You and a teammate both edited the database schema migration on separate branches before the BCA capstone demo. How do you resolve it cleanly?',
    options: [
      {
        text: 'Force-push your branch to main so your changes win.',
        score: 0,
        feedback: 'Force-pushing wipes teammate work and corrupts shared Git history.',
      },
      {
        text: 'Pull main into your branch, inspect both schema diffs together, re-sequence migration timestamps, and run integration tests.',
        score: 2,
        feedback: 'Clean engineering discipline—preserves both features and validates schema integrity before merge.',
      },
      {
        text: 'Delete the migration folder and recreate tables manually on production.',
        score: 0,
        feedback: 'Manual schema edits cause drift across environments and break reproducibility.',
      },
    ],
    bestIndex: 1,
  },
];

export const KNOWLEDGE_BATTLE_QUESTIONS = [
  {
    id: 'kb-cs-1',
    topic: 'DSA & Algorithms',
    difficulty: 'easy',
    prompt: 'Which traversal of a Binary Search Tree (BST) yields node values in sorted ascending order?',
    options: ['Pre-order', 'In-order', 'Post-order', 'Level-order (BFS)'],
    correctIndex: 1,
    hint: 'Visit Left subtree -> Root -> Right subtree.',
    explanation: 'In-order traversal visits smaller left children, then root, then larger right children, producing sorted output.',
  },
  {
    id: 'kb-ai-1',
    topic: 'Machine Learning',
    difficulty: 'medium',
    prompt: 'Your model gets 99.2% training accuracy but only 61% validation accuracy. Which issue is occurring, and what helps?',
    options: [
      'Underfitting — increase polynomial degree',
      'Overfitting — apply regularization (L2/Dropout), simplify model, or add training data',
      'Gradient vanishing — remove validation set',
      'Label smoothing — increase learning rate 100x',
    ],
    correctIndex: 1,
    hint: 'The model memorized training noise instead of generalizing.',
    explanation: 'A large train-vs-validation gap signals overfitting; regularization, dropout, early stopping, and more data restore generalization.',
  },
  {
    id: 'kb-ds-1',
    topic: 'Data Science Metrics',
    difficulty: 'medium',
    prompt: 'In medical fraud or cancer screening where missing a true positive is very costly, which metric should you prioritize?',
    options: ['Recall (Sensitivity)', 'Specificity only', 'Raw Accuracy on imbalanced classes', 'R-squared'],
    correctIndex: 0,
    hint: 'Recall = TP / (TP + FN), penalizing False Negatives.',
    explanation: 'Recall measures the fraction of actual positive cases caught; maximizing it minimizes dangerous False Negatives.',
  },
  {
    id: 'kb-db-1',
    topic: 'DBMS & SQL',
    difficulty: 'easy',
    prompt: 'What does a B-Tree index on a SQL table column primarily accelerate?',
    options: [
      'INSERT and bulk DELETE speed',
      'SELECT lookups, range queries, and ORDER BY on that column',
      'Automatic encryption of passwords',
      'Disk compression of BLOB images',
    ],
    correctIndex: 1,
    hint: 'Indexes trade a small write overhead for O(log n) read lookups.',
    explanation: 'B-Tree indexes keep sorted pointers to rows, making WHERE filters and range scans dramatically faster.',
  },
  {
    id: 'kb-os-1',
    topic: 'Operating Systems',
    difficulty: 'medium',
    prompt: 'Which four Coffman conditions must ALL hold simultaneously for a system deadlock to occur?',
    options: [
      'Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait',
      'Paging, Caching, Pipelining, Context Switching',
      'Forking, Threading, Polling, Interrupts',
      'Starvation, Thrashing, Swapping, Spooling',
    ],
    correctIndex: 0,
    hint: 'Breaking any single one of these 4 conditions prevents deadlock.',
    explanation: 'Deadlock requires Mutual Exclusion, Hold & Wait, No Preemption, and Circular Wait simultaneously.',
  },
  {
    id: 'kb-ai-2',
    topic: 'Deep Learning & AI',
    difficulty: 'medium',
    prompt: 'Why did Transformer architectures replace RNNs for large-scale sequence modeling?',
    options: [
      'Self-attention processes all tokens in parallel and captures long-range dependencies without sequential bottlenecks',
      'Transformers do not use matrix multiplication',
      'RNNs cannot handle text strings',
      'Transformers require zero GPU memory',
    ],
    correctIndex: 0,
    hint: 'Think about token-by-token recurrence vs parallel matrix attention.',
    explanation: 'Self-attention computes pairwise token relationships in parallel across sequences, enabling massive GPU scaling.',
  },
  {
    id: 'kb-py-1',
    topic: 'Python Code Output',
    difficulty: 'easy',
    prompt: 'What does `print(len({1, 2, 2, 3, 3, 3}))` output in Python?',
    options: ['6', '3', '1', 'TypeError'],
    correctIndex: 1,
    hint: 'Curly braces `{...}` without colons create a Python `set`.',
    explanation: 'A Python set automatically deduplicates elements, leaving `{1, 2, 3}` with length 3.',
  },
  {
    id: 'kb-net-1',
    topic: 'Computer Networks & APIs',
    difficulty: 'easy',
    prompt: 'Which HTTP method is defined as idempotent—meaning repeating the identical request multiple times leaves server state the same?',
    options: ['POST', 'PUT', 'CONNECT', 'PATCH (non-atomic increment)'],
    correctIndex: 1,
    hint: 'Replacing a resource at a specific URI gives the same state on retry.',
    explanation: 'PUT replaces the target resource deterministically, so retrying it is idempotent, unlike POST which creates new resources.',
  },
];

export const MONEY_MASTER_EVENTS = [
  {
    id: 'mm-ev-1',
    title: 'Cloud GPU Training Overage & SSD Crash',
    description:
      'Your final-year ML model runs out of free Colab quota and your laptop NVMe drive fails right before submission.',
    baseCost: 1300,
    lesson:
      'Keeping an Emergency Fund (₹900+) plus smart Cloud/Course caps stops sudden hardware or GPU spikes from derailing meals and transit.',
  },
  {
    id: 'mm-ev-2',
    title: 'Hackathon Travel Surge & Domain Renewal',
    description:
      'Your team qualifies for an inter-college AI hackathon finale, triggering unexpected train fare and API billing.',
    baseCost: 1100,
    lesson:
      'Disciplined emergency reserves turn surprise competition opportunities into wins instead of debt.',
  },
];

export const CAMPUS_SURVIVAL_DAYS = [
  {
    id: 'cs-1',
    period: '08:30 AM · Compiler & OS Lab',
    title: '8 AM Viva Evaluation vs. Extra Rest',
    situation:
      'You stayed up tuning hyperparameters until 2 AM. Your OS & Compiler viva starts in 15 minutes across the quad.',
    choices: [
      {
        id: 'cs-1a',
        label: 'Sprint to lab, review deadlock notes, and ace the viva',
        effects: { time: -2, energy: -16, xp: 40, opportunities: 2 },
        summary: 'Secures full lab attendance and TA endorsement at a solid stamina cost.',
      },
      {
        id: 'cs-1b',
        label: 'Sleep 40 more minutes and reschedule for afternoon slot',
        effects: { time: -1, energy: 14, xp: 15, opportunities: 0 },
        summary: 'Recovers mental clarity, though you lose early viva priority.',
      },
      {
        id: 'cs-1c',
        label: 'Peer Flashcard Walk with lab partner (Life Skills)',
        requiresCollab: true,
        effects: { time: -2, energy: -6, xp: 45, opportunities: 2 },
        summary: 'Collaborative quiz-walk sharpens recall while cutting fatigue in half!',
      },
    ],
  },
  {
    id: 'cs-2',
    period: '12:00 PM · AI Research Pod',
    title: 'Broken CUDA Environment Before Submission',
    situation:
      'Your team’s PyTorch notebook throws a tensor shape mismatch right before the afternoon milestone review.',
    choices: [
      {
        id: 'cs-2a',
        label: 'Isolate a tiny 10-row unit test and trace tensor shapes systematically',
        effects: { time: -2, energy: -16, xp: 45, opportunities: 2 },
        summary: 'Fixes the root cause cleanly and builds reusable test hygiene.',
      },
      {
        id: 'cs-2b',
        label: 'Eat a balanced lunch first, then pair-debug for 45 mins',
        effects: { time: -1, energy: 12, xp: 25, opportunities: 1 },
        summary: 'Refuels energy and keeps team stress low.',
      },
    ],
  },
  {
    id: 'cs-3',
    period: '03:00 PM · Innovation Auditorium',
    title: 'Live AI Demo Slot at Tech Fest',
    situation:
      'A judge invites your team to present a 3-minute live demo of your student Data Science project on the main stage.',
    choices: [
      {
        id: 'cs-3a',
        label: 'Step up, run live inference, and explain your confusion matrix trade-offs',
        effects: { time: -2, energy: -20, xp: 55, opportunities: 3 },
        summary: 'High visibility with recruiters and faculty mentors!',
      },
      {
        id: 'cs-3b',
        label: 'Share a clean recorded demo video and network afterward',
        effects: { time: -1, energy: -6, xp: 28, opportunities: 1 },
        summary: 'Safe delivery that preserves evening coding stamina.',
      },
    ],
  },
  {
    id: 'cs-4',
    period: '06:30 PM · Makerspace Sync',
    title: 'LeetCode Mock vs. Teammate Git Conflict',
    situation:
      'A teammate’s PR broke the React frontend build while you also planned a timed DSA mock test.',
    choices: [
      {
        id: 'cs-4a',
        label: 'Pair-resolve the merge conflict in 30 mins and unblock the team',
        effects: { time: -2, energy: -14, xp: 45, opportunities: 2 },
        summary: 'Protects team velocity and strengthens engineering trust.',
      },
      {
        id: 'cs-4b',
        label: 'Post a clear rebase checklist and take a restorative walk',
        effects: { time: -1, energy: 16, xp: 22, opportunities: 1 },
        summary: 'Restores energy while empowering teammates asynchronously.',
      },
    ],
  },
  {
    id: 'cs-5',
    period: '10:00 PM · Night Release Window',
    title: 'Clean Git Tag vs. Midnight Feature Creep',
    situation:
      'Your MVP passes all tests. Someone suggests adding an untested chatbot widget before midnight.',
    choices: [
      {
        id: 'cs-5a',
        label: 'Tag stable v1.0 release, write README, and get 8 hours of sleep',
        effects: { time: -1, energy: 18, xp: 40, opportunities: 2 },
        summary: 'Ships rock-solid software and keeps morning sharpness intact.',
      },
      {
        id: 'cs-5b',
        label: 'Push untested features until 2 AM',
        effects: { time: -2, energy: -24, xp: 25, opportunities: 0 },
        summary: 'Risk of regression bugs and severe sleep debt.',
      },
    ],
  },
];
