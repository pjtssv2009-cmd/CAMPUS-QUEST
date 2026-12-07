import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BRAIN_ARENA_CHALLENGES } from '../../data/questions';
import { Icon } from '../Icons';
import { soundEngine } from '../../audio/soundEngine';

function pickMatrixCells(gridSize, count) {
  const total = gridSize * gridSize;
  const indices = Array.from({ length: total }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices.slice(0, count).sort((a, b) => a - b);
}

const ARRAY_SORT_STAGE = {
  id: 'ba-sort-1',
  type: 'array-sort',
  title: 'In-Place Array Sorter',
  timed: true,
  baseSeconds: 26,
  initialArray: [42, 15, 38, 9, 27],
  prompt: 'Click any two tiles to swap them until the array is sorted in ascending order before the timer expires.',
  hint: 'Move the smallest value (9) to index 0 first, then 15 to index 1.',
  explanation: 'Selection/Insertion swaps restore sorted order in O(n) swaps—minimizing memory writes.',
};

export function BrainArenaGame({ fusionBonuses, completedChallenges, onFinishZone, onClose }) {
  const stages = useMemo(() => {
    const pick = (type) => {
      const list = BRAIN_ARENA_CHALLENGES.filter((c) => c.type === type);
      return list.find((c) => !completedChallenges.includes(c.id)) || list[0];
    };
    return [
      pick('neural-matrix'),
      pick('logic-gate'),
      pick('binary-decode'),
      ARRAY_SORT_STAGE,
    ];
  }, [completedChallenges]);

  const [stepIndex, setStepIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [clearedIds, setClearedIds] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [finished, setFinished] = useState(false);

  const [hintsLeft, setHintsLeft] = useState(fusionBonuses.hintCharges);
  const [revealedHint, setRevealedHint] = useState(false);

  // 1. Neural Matrix
  const [matrixTarget, setMatrixTarget] = useState([]);
  const [matrixSelected, setMatrixSelected] = useState([]);
  const [matrixPhase, setMatrixPhase] = useState('idle');
  const timerRef = useRef(null);

  // 2. Logic Gate Circuit
  const [bits, setBits] = useState({ A: 0, B: 0, C: 1 });

  // 3. Binary Opcode
  const [opcodeBits, setOpcodeBits] = useState([0, 0, 0, 0]);

  // 4. Array Sorter
  const [sortArr, setSortArr] = useState([...ARRAY_SORT_STAGE.initialArray]);
  const [pickedTile, setPickedTile] = useState(null);
  const [swapCount, setSwapCount] = useState(0);

  const current = stages[stepIndex];
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  useEffect(() => {
    clearTimeout(timerRef.current);
    setFeedback(null);
    setRevealedHint(false);

    if (!current) return;

    if (current.type === 'neural-matrix') {
      setMatrixTarget(pickMatrixCells(current.gridSize, current.highlightCount));
      setMatrixSelected([]);
      setMatrixPhase('idle');
    } else if (current.type === 'logic-gate') {
      setBits({ ...current.initialBits });
    } else if (current.type === 'binary-decode') {
      setOpcodeBits([0, 0, 0, 0]);
    } else if (current.type === 'array-sort') {
      setSortArr([...current.initialArray]);
      setPickedTile(null);
      setSwapCount(0);
      setTimeLeft(current.baseSeconds + fusionBonuses.extraTimeSeconds);
    }
  }, [stepIndex, current, fusionBonuses.extraTimeSeconds]);

  useEffect(() => {
    if (!current?.timed || feedback || finished) return;
    if (timeLeft <= 0) {
      soundEngine.playIncorrect();
      setFeedback({ ok: false, text: `Time expired! ${current.explanation}` });
      return;
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [timeLeft, current, feedback, finished]);

  // Neural Matrix
  const startMatrixFlash = () => {
    if (matrixPhase === 'showing') return;
    soundEngine.playEcho();
    setMatrixSelected([]);
    setMatrixPhase('showing');
    timerRef.current = setTimeout(() => setMatrixPhase('input'), 2200);
  };

  const toggleMatrixCell = (cellIdx) => {
    if (matrixPhase !== 'input' || feedback) return;
    soundEngine.playMemoryNote(cellIdx % 4);
    setMatrixSelected((prev) =>
      prev.includes(cellIdx) ? prev.filter((c) => c !== cellIdx) : [...prev, cellIdx]
    );
  };

  const submitMatrix = () => {
    if (matrixPhase !== 'input' || feedback) return;
    const expected = [...matrixTarget].sort((a, b) => a - b).join(',');
    const actual = [...matrixSelected].sort((a, b) => a - b).join(',');
    setMatrixPhase('done');

    if (expected === actual) {
      soundEngine.playCorrect();
      setCorrectCount((c) => c + 1);
      setClearedIds((ids) => [...ids, current.id]);
      setFeedback({ ok: true, text: `Exact tensor match! ${current.explanation}` });
    } else {
      soundEngine.playIncorrect();
      setFeedback({ ok: false, text: `Pattern differed (green cells mark the active tensor). ${current.explanation}` });
    }
  };

  // Logic Gate Circuit
  const gate1 = bits.A & bits.B;
  const gate2 = bits.C === 1 ? 0 : 1;
  const outputQ = gate1 & gate2;

  const toggleGateBit = (key) => {
    if (feedback) return;
    soundEngine.playClick();
    setBits((prev) => ({ ...prev, [key]: prev[key] === 1 ? 0 : 1 }));
  };

  const verifyCircuit = () => {
    if (feedback) return;
    if (outputQ === current.targetOut) {
      soundEngine.playCorrect();
      setCorrectCount((c) => c + 1);
      setClearedIds((ids) => [...ids, current.id]);
      setFeedback({ ok: true, text: `Circuit energized (Q = 1)! ${current.explanation}` });
    } else {
      soundEngine.playIncorrect();
      setFeedback({ ok: false, text: `Output Q is still 0. ${current.explanation}` });
    }
  };

  // Binary Opcode
  const weights = [8, 4, 2, 1];
  const binaryDecimal = opcodeBits.reduce((sum, b, idx) => sum + b * weights[idx], 0);

  const toggleOpcodeBit = (idx) => {
    if (feedback) return;
    soundEngine.playMemoryNote(idx);
    setOpcodeBits((prev) => prev.map((v, i) => (i === idx ? (v === 1 ? 0 : 1) : v)));
  };

  const verifyBinary = () => {
    if (feedback) return;
    if (binaryDecimal === current.targetDecimal) {
      soundEngine.playCorrect();
      setCorrectCount((c) => c + 1);
      setClearedIds((ids) => [...ids, current.id]);
      setFeedback({ ok: true, text: `1101₂ = 13 verified! ${current.explanation}` });
    } else {
      soundEngine.playIncorrect();
      setFeedback({ ok: false, text: `Your switches sum to ${binaryDecimal}, not ${current.targetDecimal}. ${current.explanation}` });
    }
  };

  // Array Sorter
  const handleSortTileClick = (idx) => {
    if (feedback) return;
    if (pickedTile === null) {
      soundEngine.playClick();
      setPickedTile(idx);
      return;
    }
    if (pickedTile === idx) {
      setPickedTile(null);
      return;
    }
    const next = [...sortArr];
    [next[pickedTile], next[idx]] = [next[idx], next[pickedTile]];
    const nextSwaps = swapCount + 1;
    setSortArr(next);
    setPickedTile(null);
    setSwapCount(nextSwaps);
    soundEngine.playMemoryNote(idx % 4);

    const isSorted = next.every((val, i) => i === 0 || next[i - 1] <= val);
    if (isSorted) {
      soundEngine.playCorrect();
      setCorrectCount((c) => c + 1);
      setClearedIds((ids) => [...ids, current.id]);
      setFeedback({ ok: true, text: `Array sorted in ${nextSwaps} swaps! ${current.explanation}` });
    }
  };

  const handleUseHint = () => {
    if (hintsLeft <= 0 || revealedHint || feedback || current.type === 'neural-matrix') return;
    soundEngine.playEcho();
    setHintsLeft((h) => h - 1);
    setRevealedHint(true);
  };

  const handleNext = () => {
    soundEngine.playClick();
    if (stepIndex + 1 >= stages.length) {
      setFinished(true);
    } else {
      setStepIndex((i) => i + 1);
    }
  };

  const skillEarned = 8 + correctCount * 4;
  const xpEarned = 45 + correctCount * 24;
  const coinsEarned = 35 + correctCount * 20;

  if (finished) {
    return (
      <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Brain Arena Summary">
        <div className="game-panel game-panel-narrow">
          <div className="panel-header">
            <div>
              <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#5C569E', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
                Brain Arena Complete
              </div>
              <h2>Neural Lab Results</h2>
            </div>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              <div style={{ padding: 16, borderRadius: 16, backgroundColor: '#F1F0FA', textAlign: 'center' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#5C569E' }}>
                  {correctCount}/{stages.length}
                </div>
                <div style={{ fontSize: '0.82rem', color: '#4D5E58', fontWeight: 600 }}>Games Cleared</div>
              </div>
              <div style={{ padding: 16, borderRadius: 16, backgroundColor: '#E8F0EC', textAlign: 'center' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#3D6251' }}>+{skillEarned}</div>
                <div style={{ fontSize: '0.82rem', color: '#4D5E58', fontWeight: 600 }}>Intelligence Pts</div>
              </div>
              <div style={{ padding: 16, borderRadius: 16, backgroundColor: '#FCF4E8', textAlign: 'center' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#8D5B20' }}>+{coinsEarned}</div>
                <div style={{ fontSize: '0.82rem', color: '#4D5E58', fontWeight: 600 }}>Coins · +{xpEarned} XP</div>
              </div>
            </div>
            <p style={{ fontSize: '0.94rem', color: '#4D5E58' }}>
              Intelligence levels grant extra seconds on timed CS & ML games across campus.
            </p>
          </div>
          <div className="panel-footer" style={{ justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                onFinishZone({
                  zoneId: 'brain-arena',
                  skillId: 'intelligence',
                  skillPoints: skillEarned,
                  xp: xpEarned,
                  coins: coinsEarned,
                  clearedChallengeIds: clearedIds,
                  achievementIds: ['first-steps', 'brain-architect'],
                })
              }
            >
              <span>Collect Rewards & Return</span>
              <Icon name="arrow-right" size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Brain Arena Mind Games">
      <div className="game-panel">
        <div className="panel-header">
          <div>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#5C569E', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
              Brain Arena · Mind Game {stepIndex + 1} of {stages.length}
            </div>
            <h2>{current.title}</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {current.timed && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 13px',
                  borderRadius: '999px',
                  backgroundColor: timeLeft <= 6 ? '#FBF0EC' : '#F1F0FA',
                  color: timeLeft <= 6 ? '#8C4730' : '#5C569E',
                  fontWeight: 800,
                }}
              >
                <Icon name="timer" size={16} />
                <span>{timeLeft}s</span>
              </div>
            )}

            {current.type !== 'neural-matrix' && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleUseHint}
                disabled={hintsLeft <= 0 || revealedHint || Boolean(feedback)}
              >
                <Icon name="hint" size={15} color="#3C6A44" />
                <span>Hint ({hintsLeft})</span>
              </button>
            )}

            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Exit Brain Arena">
              <Icon name="close" size={16} />
            </button>
          </div>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <p style={{ fontSize: '1.05rem', fontWeight: 600, color: '#24342F' }}>{current.prompt}</p>

          {revealedHint && current.hint && (
            <div
              style={{
                padding: '11px 16px',
                borderRadius: 12,
                backgroundColor: '#ECF6EA',
                border: '1px solid #B9D8B4',
                color: '#3C6A44',
                fontSize: '0.88rem',
                fontWeight: 600,
              }}
            >
              Knowledge Fusion Hint: {current.hint}
            </div>
          )}

          {/* 1. NEURAL MATRIX */}
          {current.type === 'neural-matrix' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${current.gridSize}, 68px)`,
                  gap: 10,
                  padding: 16,
                  borderRadius: 20,
                  backgroundColor: '#F5F4EF',
                  border: '1.5px solid rgba(36, 52, 47, 0.12)',
                }}
              >
                {Array.from({ length: current.gridSize * current.gridSize }, (_, idx) => {
                  const isTarget = matrixTarget.includes(idx);
                  const isPicked = matrixSelected.includes(idx);
                  const showLit = matrixPhase === 'showing' && isTarget;
                  const showResultTarget = matrixPhase === 'done' && isTarget;

                  let bg = '#FFFFFF';
                  let border = 'rgba(36, 52, 47, 0.16)';
                  if (showLit) {
                    bg = '#5C569E';
                    border = '#24342F';
                  } else if (showResultTarget) {
                    bg = '#B9D8B4';
                    border = '#3C6A44';
                  } else if (isPicked) {
                    bg = '#B9B5E8';
                    border = '#5C569E';
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={matrixPhase !== 'input' || Boolean(feedback)}
                      onClick={() => toggleMatrixCell(idx)}
                      style={{
                        width: 68,
                        height: 68,
                        borderRadius: 14,
                        backgroundColor: bg,
                        border: `2px solid ${border}`,
                        fontWeight: 800,
                        color: showLit ? '#FFFFFF' : '#24342F',
                      }}
                    >
                      {showLit || (matrixPhase === 'done' && isTarget) ? '1' : isPicked ? '1' : '0'}
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                {matrixPhase === 'idle' && (
                  <button type="button" className="btn btn-primary" onClick={startMatrixFlash}>
                    Flash Tensor Pattern ({current.highlightCount} nodes)
                  </button>
                )}
                {matrixPhase === 'showing' && (
                  <span style={{ fontWeight: 800, color: '#5C569E' }}>Memorize active tensor cells...</span>
                )}
                {matrixPhase === 'input' && (
                  <>
                    <span style={{ fontWeight: 700, color: '#4D5E58' }}>
                      Selected {matrixSelected.length} / {current.highlightCount}
                    </span>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={matrixSelected.length === 0}
                      onClick={submitMatrix}
                    >
                      Verify Tensor Grid
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* 2. LOGIC GATE CIRCUIT */}
          {current.type === 'logic-gate' && (
            <div
              style={{
                padding: 20,
                borderRadius: 20,
                backgroundColor: '#F5F4EF',
                border: '1.5px solid rgba(36, 52, 47, 0.12)',
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: '#5C569E' }}>{current.ruleText}</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {['A', 'B', 'C'].map((key) => (
                    <button
                      key={key}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() => toggleGateBit(key)}
                      style={{
                        padding: '12px 16px',
                        borderRadius: 14,
                        backgroundColor: bits[key] === 1 ? '#527D69' : '#FFFFFF',
                        color: bits[key] === 1 ? '#FFFFFF' : '#24342F',
                        border: '1.5px solid rgba(36,52,47,0.18)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontWeight: 800,
                      }}
                    >
                      <span>Input {key}</span>
                      <span>{bits[key]}</span>
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div
                    style={{
                      padding: '14px',
                      borderRadius: 14,
                      backgroundColor: gate1 === 1 ? '#ECF6EA' : '#FFFFFF',
                      border: `1.5px solid ${gate1 === 1 ? '#527D69' : 'rgba(36,52,47,0.16)'}`,
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#5A6B65' }}>Gate 1 (A AND B)</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{gate1}</div>
                  </div>
                  <div
                    style={{
                      padding: '14px',
                      borderRadius: 14,
                      backgroundColor: gate2 === 1 ? '#ECF6EA' : '#FFFFFF',
                      border: `1.5px solid ${gate2 === 1 ? '#527D69' : 'rgba(36,52,47,0.16)'}`,
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#5A6B65' }}>Gate 2 (NOT C)</div>
                    <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{gate2}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 112,
                      height: 112,
                      borderRadius: '50%',
                      backgroundColor: outputQ === 1 ? '#527D69' : '#FFFFFF',
                      color: outputQ === 1 ? '#FFFFFF' : '#24342F',
                      border: `3px solid ${outputQ === 1 ? '#3D6251' : '#D99A83'}`,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <span style={{ fontSize: '0.74rem', fontWeight: 700 }}>OUTPUT Q</span>
                    <span style={{ fontSize: '2rem', fontWeight: 800 }}>{outputQ}</span>
                  </div>
                  {!feedback && (
                    <button type="button" className="btn btn-primary btn-sm" onClick={verifyCircuit}>
                      Lock Circuit
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 3. BINARY OPCODE */}
          {current.type === 'binary-decode' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
                {opcodeBits.map((bit, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => toggleOpcodeBit(idx)}
                    style={{
                      width: 96,
                      padding: '18px 12px',
                      borderRadius: 18,
                      backgroundColor: bit === 1 ? '#5C569E' : '#F5F4EF',
                      color: bit === 1 ? '#FFFFFF' : '#24342F',
                      border: `2px solid ${bit === 1 ? '#24342F' : 'rgba(36,52,47,0.18)'}`,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <span style={{ fontSize: '0.78rem', fontWeight: 700, opacity: 0.85 }}>2^{3 - idx} ({weights[idx]})</span>
                    <span style={{ fontSize: '1.8rem', fontWeight: 800 }}>{bit}</span>
                  </button>
                ))}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ padding: '8px 16px', borderRadius: 12, backgroundColor: '#F1F0FA', fontWeight: 800, color: '#5C569E' }}>
                  Current Sum: {binaryDecimal} (Target: {current.targetDecimal})
                </div>
                {!feedback && (
                  <button type="button" className="btn btn-primary" onClick={verifyBinary}>
                    Submit Opcode
                  </button>
                )}
              </div>
            </div>
          )}

          {/* 4. INTERACTIVE ARRAY SORTER ARCADE */}
          {current.type === 'array-sort' && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
                {sortArr.map((val, idx) => {
                  const isPicked = pickedTile === idx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={Boolean(feedback)}
                      onClick={() => handleSortTileClick(idx)}
                      style={{
                        width: 82,
                        height: 92,
                        borderRadius: 18,
                        backgroundColor: isPicked ? '#5C569E' : '#F5F4EF',
                        color: isPicked ? '#FFFFFF' : '#24342F',
                        border: `2px solid ${isPicked ? '#24342F' : '#B9B5E8'}`,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 6,
                        transform: isPicked ? 'translateY(-4px)' : 'none',
                        transition: 'all 0.14s ease',
                      }}
                    >
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, opacity: 0.7 }}>idx[{idx}]</span>
                      <span style={{ fontSize: '1.65rem', fontWeight: 800 }}>{val}</span>
                    </button>
                  );
                })}
              </div>
              <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#4D5E58' }}>
                Swaps performed: {swapCount} · {pickedTile !== null ? `Select second tile to swap with idx[${pickedTile}]` : 'Click a tile to swap'}
              </div>
            </div>
          )}

          {feedback && (
            <div
              style={{
                padding: '14px 18px',
                borderRadius: 14,
                backgroundColor: feedback.ok ? '#ECF6EA' : '#FBF0EC',
                border: `1.5px solid ${feedback.ok ? '#527D69' : '#D99A83'}`,
                fontSize: '0.93rem',
                fontWeight: 600,
              }}
            >
              <strong style={{ color: feedback.ok ? '#3C6A44' : '#8C4730', marginRight: 8 }}>
                {feedback.ok ? 'Solved!' : 'Check:'}
              </strong>
              {feedback.text}
            </div>
          )}
        </div>

        <div className="panel-footer">
          <span style={{ fontSize: '0.84rem', color: '#5A6B65' }}>
            Reward target: <strong>Intelligence</strong> Skill Points
          </span>
          {feedback && (
            <button type="button" className="btn btn-primary" onClick={handleNext}>
              <span>{stepIndex + 1 >= stages.length ? 'View Arena Summary' : 'Next Mind Game'}</span>
              <Icon name="arrow-right" size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
