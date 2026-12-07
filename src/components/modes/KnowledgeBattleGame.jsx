import React, { useEffect, useState } from 'react';
import { Icon } from '../Icons';
import { soundEngine } from '../../audio/soundEngine';

const BATTLE_ROUNDS = [
  {
    id: 'duel-bigo',
    type: 'bigo-duel',
    topic: 'Algorithm Speed Duel',
    prompt: 'Select the asymptotically FASTER time complexity for n = 1,000,000 sorted lookups:',
    left: { label: 'O(log n)', sub: 'Binary Search · ~20 steps' },
    right: { label: 'O(n)', sub: 'Linear Scan · ~1,000,000 steps' },
    correctSide: 'left',
    hint: 'Logarithmic time halves the search space each iteration.',
    explanation: 'O(log n) grows dramatically slower than O(n), resolving 1M items in ~20 comparisons.',
  },
  {
    id: 'duel-curve',
    type: 'curve-fit',
    topic: 'Visual ML Curve Diagnosis',
    prompt: 'Inspect the live Training vs Validation accuracy curve below. Which model state is shown?',
    trainAcc: '99.1%',
    valAcc: '61.4%',
    options: ['Underfitting (High Bias)', 'Overfitting (High Variance)', 'Optimal Generalization'],
    correctIndex: 1,
    hint: 'Notice the huge 37.7% gap between training and unseen validation accuracy.',
    explanation: 'High training accuracy paired with poor validation accuracy signals overfitting; add Dropout, L2, or more data.',
  },
  {
    id: 'duel-match',
    type: 'pair-match',
    topic: 'CS & Data Science Concept Link',
    prompt: 'Match each CS/ML concept on the left with its matching behavior on the right:',
    pairs: [
      { id: 'p1', left: 'Queue', right: 'FIFO Scheduling' },
      { id: 'p2', left: 'B-Tree Index', right: 'O(log n) SQL Lookup' },
      { id: 'p3', left: 'High Recall', right: 'Fewer False Negatives' },
    ],
    hint: 'Start with Queue = First-In, First-Out.',
    explanation: 'Queues follow FIFO, B-Tree indexes accelerate SQL queries in O(log n), and Recall minimizes missed positives.',
  },
  {
    id: 'duel-trace',
    type: 'code-trace',
    topic: 'Python Output Duel',
    prompt: 'Predict the exact stdout of: print(len({1, 2, 2, 3, 3, 3}))',
    options: ['6', '3', '1', 'TypeError'],
    correctIndex: 1,
    hint: 'Curly braces without key:value colons create a Python set.',
    explanation: 'Python sets deduplicate elements automatically into {1, 2, 3}, returning length 3.',
  },
];

export function KnowledgeBattleGame({
  username,
  fusionBonuses,
  onFinishBattle,
  onClose,
}) {
  const [rIndex, setRIndex] = useState(0);
  const [playerScore, setPlayerScore] = useState(0);
  const [rivalScore, setRivalScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20 + fusionBonuses.extraTimeSeconds);
  const [answered, setAnswered] = useState(null);
  const [rivalStatus, setRivalStatus] = useState('AURA-Sim scanning...');
  const [hintsLeft, setHintsLeft] = useState(fusionBonuses.hintCharges);
  const [showHint, setShowHint] = useState(false);
  const [clearedIds, setClearedIds] = useState([]);
  const [finished, setFinished] = useState(false);

  // Concept Match state
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [matchedIds, setMatchedIds] = useState([]);

  const current = BATTLE_ROUNDS[rIndex];

  useEffect(() => {
    setTimeLeft(20 + fusionBonuses.extraTimeSeconds);
    setAnswered(null);
    setShowHint(false);
    setSelectedLeft(null);
    setMatchedIds([]);
    setRivalStatus('AURA-Sim analyzing...');
  }, [rIndex, fusionBonuses.extraTimeSeconds]);

  useEffect(() => {
    if (finished || answered) return;
    const delayMs = 4500 + ((rIndex * 1400) % 3200);
    const t = setTimeout(() => {
      const rivalCorrect = rIndex !== 1;
      if (rivalCorrect) {
        setRivalScore((s) => s + 120);
        setRivalStatus('AURA-Sim locked (+120)');
      } else {
        setRivalStatus('AURA-Sim missed (+0)');
      }
    }, delayMs);
    return () => clearTimeout(t);
  }, [rIndex, finished, answered]);

  useEffect(() => {
    if (finished || answered) return;
    if (timeLeft <= 0) {
      soundEngine.playIncorrect();
      setStreak(0);
      setAnswered({ ok: false });
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, finished, answered]);

  const awardPoint = (ok) => {
    if (ok) {
      soundEngine.playCorrect();
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setPlayerScore((s) => s + 120 + Math.min(40, timeLeft * 2) + (nextStreak - 1) * 20);
      setClearedIds((ids) => [...ids, current.id]);
    } else {
      soundEngine.playIncorrect();
      setStreak(0);
    }
    setAnswered({ ok });
  };

  const handleRightMatch = (rightPairId) => {
    if (!selectedLeft || answered || matchedIds.includes(rightPairId)) return;
    if (selectedLeft === rightPairId) {
      soundEngine.playMemoryNote(matchedIds.length);
      const nextMatched = [...matchedIds, rightPairId];
      setMatchedIds(nextMatched);
      setSelectedLeft(null);
      if (nextMatched.length === current.pairs.length) {
        awardPoint(true);
      }
    } else {
      soundEngine.playIncorrect();
      setSelectedLeft(null);
    }
  };

  const handleUseHint = () => {
    if (hintsLeft <= 0 || showHint || answered) return;
    soundEngine.playEcho();
    setHintsLeft((h) => h - 1);
    setShowHint(true);
  };

  const handleNext = () => {
    soundEngine.playClick();
    if (rIndex + 1 >= BATTLE_ROUNDS.length) {
      setFinished(true);
    } else {
      setRIndex((i) => i + 1);
    }
  };

  const playerWon = playerScore >= rivalScore;
  const skillEarned = 10 + Math.round(playerScore / 65);
  const xpEarned = 55 + Math.round(playerScore / 10);
  const coinsEarned = 40 + (playerWon ? 45 : 15);
  const totalBar = Math.max(100, playerScore + rivalScore);
  const playerPct = Math.round((playerScore / totalBar) * 100);

  if (finished) {
    return (
      <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Knowledge Battle Results">
        <div className="game-panel game-panel-narrow">
          <div className="panel-header">
            <div>
              <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#3C6A44', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
                CS & AI Arena Complete
              </div>
              <h2>{playerWon ? 'Victory Over Simulated Rival!' : 'Close Match — Keep Training!'}</h2>
            </div>
          </div>

          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div
                style={{
                  padding: 18,
                  borderRadius: 16,
                  backgroundColor: '#ECF6EA',
                  border: playerWon ? '2px solid #527D69' : '1px solid #B9D8B4',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#3C6A44' }}>{username} (You)</div>
                <div style={{ fontSize: '1.9rem', fontWeight: 800, color: '#24342F' }}>{playerScore}</div>
              </div>
              <div
                style={{
                  padding: 18,
                  borderRadius: 16,
                  backgroundColor: '#F5F4EF',
                  border: '1px solid rgba(36, 52, 47, 0.14)',
                  textAlign: 'center',
                }}
              >
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#5A6B65' }}>
                  AURA-Sim (Simulated Bot)
                </div>
                <div style={{ fontSize: '1.9rem', fontWeight: 800, color: '#24342F' }}>{rivalScore}</div>
              </div>
            </div>

            <div style={{ padding: 14, borderRadius: 14, backgroundColor: '#FCF4E8', textAlign: 'center', fontWeight: 700, color: '#8D5B20' }}>
              +{skillEarned} Knowledge Pts · +{xpEarned} XP · +{coinsEarned} Coins (Saved to Local Leaderboard)
            </div>
          </div>

          <div className="panel-footer" style={{ justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                onFinishBattle({
                  zoneId: 'knowledge-battle',
                  skillId: 'knowledge',
                  skillPoints: skillEarned,
                  xp: xpEarned,
                  coins: coinsEarned,
                  battleScore: playerScore,
                  clearedChallengeIds: clearedIds,
                  achievementIds: playerWon ? ['first-steps', 'rival-outpaced'] : ['first-steps'],
                })
              }
            >
              <span>Save Match & Return</span>
              <Icon name="arrow-right" size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="CS and AI Arena Duel">
      <div className="game-panel">
        <div className="panel-header">
          <div>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#3C6A44', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
              Knowledge Battle · {current.topic} ({rIndex + 1}/{BATTLE_ROUNDS.length})
            </div>
            <h2>1v1 Arcade vs AURA-Sim</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {streak >= 2 && (
              <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#8D5B20' }}>{streak}× Streak</span>
            )}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 13px',
                borderRadius: '999px',
                backgroundColor: timeLeft <= 5 ? '#FBF0EC' : '#ECF6EA',
                color: timeLeft <= 5 ? '#8C4730' : '#3C6A44',
                fontWeight: 800,
              }}
            >
              <Icon name="timer" size={16} />
              <span>{timeLeft}s</span>
            </div>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleUseHint}
              disabled={hintsLeft <= 0 || showHint || Boolean(answered)}
            >
              <Icon name="hint" size={15} color="#3C6A44" />
              <span>Hint ({hintsLeft})</span>
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Exit Knowledge Battle">
              <Icon name="close" size={16} />
            </button>
          </div>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Tug-of-war score bar */}
          <div style={{ backgroundColor: '#F5F4EF', padding: '14px 18px', borderRadius: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <div>
                <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#3C6A44' }}>{username} (You)</div>
                <div style={{ fontSize: '1.28rem', fontWeight: 800 }}>{playerScore} pts</div>
              </div>
              <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#5A6B65' }}>Simulated Rival</div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#5A6B65' }}>
                  AURA-Sim · {rivalStatus}
                </div>
                <div style={{ fontSize: '1.28rem', fontWeight: 800 }}>{rivalScore} pts</div>
              </div>
            </div>
            <div style={{ height: 8, borderRadius: '999px', backgroundColor: '#D99A83', overflow: 'hidden' }}>
              <div
                style={{
                  width: `${playerScore === 0 && rivalScore === 0 ? 50 : playerPct}%`,
                  height: '100%',
                  backgroundColor: '#527D69',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
          </div>

          <p style={{ fontSize: '1.06rem', fontWeight: 700, color: '#24342F' }}>{current.prompt}</p>

          {showHint && (
            <div style={{ padding: '10px 15px', borderRadius: 12, backgroundColor: '#ECF6EA', color: '#3C6A44', fontWeight: 600, fontSize: '0.88rem' }}>
              Hint: {current.hint}
            </div>
          )}

          {/* ROUND 1: BIG-O SPEED DUEL */}
          {current.type === 'bigo-duel' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {['left', 'right'].map((side) => {
                const item = current[side];
                const isWinner = answered && current.correctSide === side;
                return (
                  <button
                    key={side}
                    type="button"
                    disabled={Boolean(answered)}
                    onClick={() => awardPoint(side === current.correctSide)}
                    style={{
                      padding: '28px 20px',
                      borderRadius: 20,
                      backgroundColor: isWinner ? '#ECF6EA' : '#FFFFFF',
                      border: `2px solid ${isWinner ? '#527D69' : 'rgba(36,52,47,0.16)'}`,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <span style={{ fontSize: '1.8rem', fontWeight: 800, color: '#3C6A44' }}>{item.label}</span>
                    <span style={{ fontSize: '0.86rem', color: '#5A6B65', fontWeight: 600 }}>{item.sub}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* ROUND 2: VISUAL ML LOSS/ACCURACY CURVE CLASSIFIER */}
          {current.type === 'curve-fit' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 18, alignItems: 'center' }}>
              <div style={{ padding: 16, borderRadius: 18, backgroundColor: '#F5F4EF', border: '1px solid rgba(36,52,47,0.12)' }}>
                <svg viewBox="0 0 280 160" style={{ width: '100%' }}>
                  <line x1="28" y1="132" x2="262" y2="132" stroke="#24342F" strokeWidth="1.5" />
                  <line x1="28" y1="20" x2="28" y2="132" stroke="#24342F" strokeWidth="1.5" />
                  {/* Training curve climbing to 99% */}
                  <path d="M30 115 Q95 36 255 24" fill="none" stroke="#527D69" strokeWidth="3.2" strokeLinecap="round" />
                  {/* Validation curve plateauing & dipping at 61% */}
                  <path d="M30 118 Q105 68 165 74 T255 86" fill="none" stroke="#8C4730" strokeWidth="3.2" strokeDasharray="5 4" strokeLinecap="round" />
                  <text x="165" y="22" fontSize="10" fontWeight="800" fill="#527D69">Train: {current.trainAcc}</text>
                  <text x="165" y="102" fontSize="10" fontWeight="800" fill="#8C4730">Val: {current.valAcc}</text>
                </svg>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {current.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={Boolean(answered)}
                    onClick={() => awardPoint(idx === current.correctIndex)}
                    style={{
                      textAlign: 'left',
                      padding: '14px 16px',
                      borderRadius: 14,
                      backgroundColor: answered && idx === current.correctIndex ? '#ECF6EA' : '#FFFFFF',
                      border: `1.5px solid ${answered && idx === current.correctIndex ? '#527D69' : 'rgba(36,52,47,0.16)'}`,
                      fontWeight: 700,
                    }}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* ROUND 3: INTERACTIVE CONCEPT CONNECTOR */}
          {current.type === 'pair-match' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {current.pairs.map((p) => {
                  const done = matchedIds.includes(p.id);
                  const active = selectedLeft === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={done || Boolean(answered)}
                      onClick={() => {
                        soundEngine.playClick();
                        setSelectedLeft(p.id);
                      }}
                      style={{
                        padding: '14px 16px',
                        borderRadius: 14,
                        backgroundColor: done ? '#ECF6EA' : active ? '#527D69' : '#FFFFFF',
                        color: active ? '#FFFFFF' : '#24342F',
                        border: '1.5px solid rgba(36,52,47,0.16)',
                        fontWeight: 800,
                      }}
                    >
                      {p.left}
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[current.pairs[1], current.pairs[2], current.pairs[0]].map((p) => {
                  const done = matchedIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={done || Boolean(answered) || !selectedLeft}
                      onClick={() => handleRightMatch(p.id)}
                      style={{
                        padding: '14px 16px',
                        borderRadius: 14,
                        backgroundColor: done ? '#ECF6EA' : '#F5F4EF',
                        border: '1.5px solid rgba(36,52,47,0.16)',
                        fontWeight: 700,
                      }}
                    >
                      {p.right}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ROUND 4: PYTHON OUTPUT */}
          {current.type === 'code-trace' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
              {current.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={Boolean(answered)}
                  onClick={() => awardPoint(idx === current.correctIndex)}
                  style={{
                    padding: '18px 12px',
                    borderRadius: 16,
                    backgroundColor: answered && idx === current.correctIndex ? '#ECF6EA' : '#FFFFFF',
                    border: `1.5px solid ${answered && idx === current.correctIndex ? '#527D69' : 'rgba(36,52,47,0.16)'}`,
                    fontWeight: 800,
                    fontSize: '1.1rem',
                  }}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}

          {answered && (
            <div
              style={{
                padding: '14px 18px',
                borderRadius: 14,
                backgroundColor: answered.ok ? '#ECF6EA' : '#FBF0EC',
                border: `1.5px solid ${answered.ok ? '#527D69' : '#D99A83'}`,
                fontSize: '0.92rem',
                fontWeight: 600,
              }}
            >
              <strong>{answered.ok ? 'Point Scored!' : 'Missed:'}</strong> {current.explanation}
            </div>
          )}
        </div>

        <div className="panel-footer">
          <span style={{ fontSize: '0.8rem', color: '#5A6B65' }}>
            Simulated local opponent · Results save to your device leaderboard
          </span>
          {answered && (
            <button type="button" className="btn btn-primary" onClick={handleNext}>
              <span>{rIndex + 1 >= BATTLE_ROUNDS.length ? 'Finish Match' : 'Next Round'}</span>
              <Icon name="arrow-right" size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
