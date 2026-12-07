import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BRAIN_ARENA_CHALLENGES } from '../../data/questions';
import { Icon } from '../Icons';
import { soundEngine } from '../../audio/soundEngine';

const RUNE_PADS = [
  { id: 0, label: 'Arc', color: '#B9B5E8', deep: '#5C569E', shape: 'circle' },
  { id: 1, label: 'Prism', color: '#A8CBE8', deep: '#2E648F', shape: 'diamond' },
  { id: 2, label: 'Leaf', color: '#B9D8B4', deep: '#3C6A44', shape: 'triangle' },
  { id: 3, label: 'Sun', color: '#E8B77C', deep: '#8D5B20', shape: 'square' },
];

export function BrainArenaGame({ fusionBonuses, completedChallenges, onFinishZone, onClose }) {
  // Pick 4 balanced stages (Memory, Pattern, Logic, Math) prioritizing uncompleted sets
  const stages = useMemo(() => {
    const types = ['memory', 'pattern', 'logic', 'math'];
    return types.map((t) => {
      const candidates = BRAIN_ARENA_CHALLENGES.filter((c) => c.type === t);
      return candidates.find((c) => !completedChallenges.includes(c.id)) || candidates[0];
    });
  }, [completedChallenges]);

  const [stepIndex, setStepIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [clearedIds, setClearedIds] = useState([]);
  const [feedback, setFeedback] = useState(null); // { ok, text }
  const [finished, setFinished] = useState(false);

  // Hint state (Knowledge Fusion)
  const [hintsLeft, setHintsLeft] = useState(fusionBonuses.hintCharges);
  const [revealedHint, setRevealedHint] = useState(false);
  const [eliminatedOpt, setEliminatedOpt] = useState(null);

  // Memory sub-game state
  const [memSeq, setMemSeq] = useState([]);
  const [memPhase, setMemPhase] = useState('idle'); // idle | showing | input | done
  const [activePad, setActivePad] = useState(null);
  const [userSeq, setUserSeq] = useState([]);
  const timersRef = useRef([]);

  // Math timer state
  const current = stages[stepIndex];
  const [timeLeft, setTimeLeft] = useState(0);

  const clearAllTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearAllTimers(), []);

  // Initialize stage on step change
  useEffect(() => {
    clearAllTimers();
    setFeedback(null);
    setRevealedHint(false);
    setEliminatedOpt(null);

    if (!current) return;

    if (current.type === 'memory') {
      const seq = Array.from({ length: current.sequenceLength }, () => Math.floor(Math.random() * 4));
      setMemSeq(seq);
      setUserSeq([]);
      setMemPhase('idle');
    } else if (current.timed) {
      setTimeLeft(current.baseSeconds + fusionBonuses.extraTimeSeconds);
    } else {
      setTimeLeft(0);
    }
  }, [stepIndex, current, fusionBonuses.extraTimeSeconds]);

  // Countdown for timed math puzzles
  useEffect(() => {
    if (!current?.timed || feedback || finished) return;
    if (timeLeft <= 0) {
      soundEngine.playIncorrect();
      setFeedback({
        ok: false,
        text: `Time expired! ${current.explanation}`,
      });
      return;
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(id);
  }, [timeLeft, current, feedback, finished]);

  const startMemoryPlayback = () => {
    if (memPhase === 'showing') return;
    clearAllTimers();
    setMemPhase('showing');
    setUserSeq([]);

    memSeq.forEach((padId, i) => {
      const t1 = setTimeout(() => {
        setActivePad(padId);
        soundEngine.playMemoryNote(padId);
      }, i * 620 + 200);
      const t2 = setTimeout(() => {
        setActivePad(null);
      }, i * 620 + 520);
      timersRef.current.push(t1, t2);
    });

    const tEnd = setTimeout(() => {
      setMemPhase('input');
    }, memSeq.length * 620 + 260);
    timersRef.current.push(tEnd);
  };

  const handlePadClick = (padId) => {
    if (memPhase !== 'input' || feedback) return;
    soundEngine.playMemoryNote(padId);
    setActivePad(padId);
    setTimeout(() => setActivePad(null), 180);

    const nextSeq = [...userSeq, padId];
    setUserSeq(nextSeq);
    const pos = nextSeq.length - 1;

    if (padId !== memSeq[pos]) {
      soundEngine.playIncorrect();
      setMemPhase('done');
      setFeedback({
        ok: false,
        text: `Sequence mismatch at step ${pos + 1}. ${current.explanation}`,
      });
      return;
    }

    if (nextSeq.length === memSeq.length) {
      soundEngine.playCorrect();
      setMemPhase('done');
      setCorrectCount((c) => c + 1);
      setClearedIds((ids) => [...ids, current.id]);
      setFeedback({
        ok: true,
        text: `Resonance matched cleanly! ${current.explanation}`,
      });
    }
  };

  const handleOptionSelect = (idx) => {
    if (feedback) return;
    if (idx === current.correctIndex) {
      soundEngine.playCorrect();
      setCorrectCount((c) => c + 1);
      setClearedIds((ids) => [...ids, current.id]);
      setFeedback({ ok: true, text: current.explanation });
    } else {
      soundEngine.playIncorrect();
      setFeedback({
        ok: false,
        text: `Correct answer: ${current.options[current.correctIndex]}. ${current.explanation}`,
      });
    }
  };

  const handleUseHint = () => {
    if (hintsLeft <= 0 || revealedHint || feedback || current.type === 'memory') return;
    soundEngine.playEcho();
    setHintsLeft((h) => h - 1);
    setRevealedHint(true);
    const wrongIndices = current.options
      .map((_, i) => i)
      .filter((i) => i !== current.correctIndex);
    if (wrongIndices.length > 0) {
      setEliminatedOpt(wrongIndices[0]);
    }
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
  const xpEarned = 40 + correctCount * 24;
  const coinsEarned = 35 + correctCount * 20;

  if (finished) {
    return (
      <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Brain Arena Summary">
        <div className="game-panel game-panel-narrow">
          <div className="panel-header">
            <div>
              <div className="zone-pill" style={{ backgroundColor: '#F1F0FA', color: '#5C569E', marginBottom: 6 }}>
                <Icon name="brain" size={14} />
                <span>Brain Arena Complete</span>
              </div>
              <h2>Observatory Results</h2>
            </div>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              <div style={{ padding: 16, borderRadius: 16, backgroundColor: '#F1F0FA', textAlign: 'center' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#5C569E' }}>
                  {correctCount}/{stages.length}
                </div>
                <div style={{ fontSize: '0.82rem', color: '#4D5E58', fontWeight: 600 }}>Challenges Solved</div>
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
              Your analytical focus inside Brain Arena strengthens your Intelligence rating—unlocking extra seconds on timed challenges across campus.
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
              <span>Collect Rewards & Return to Campus</span>
              <Icon name="arrow-right" size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Brain Arena">
      <div className="game-panel">
        <div className="panel-header">
          <div>
            <div className="zone-pill" style={{ backgroundColor: '#F1F0FA', color: '#5C569E', marginBottom: 6 }}>
              <Icon name="brain" size={14} />
              <span>Brain Arena · Stage {stepIndex + 1} of {stages.length}</span>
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
                  fontSize: '0.9rem',
                }}
              >
                <Icon name="timer" size={16} />
                <span>{timeLeft}s</span>
                {fusionBonuses.extraTimeSeconds > 0 && (
                  <span style={{ fontSize: '0.72rem', opacity: 0.85 }}>(+{fusionBonuses.extraTimeSeconds}s Fusion)</span>
                )}
              </div>
            )}

            {current.type !== 'memory' && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleUseHint}
                disabled={hintsLeft <= 0 || revealedHint || Boolean(feedback)}
                title={fusionBonuses.hintCharges === 0 ? 'Unlock Knowledge Lv 1 to enable Academic Hints' : 'Use Knowledge Skill Fusion Hint'}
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

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', color: '#5C569E' }}>
              {current.type} · {current.difficulty}
            </span>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4D5E58' }}>
              Score: {correctCount}/{stepIndex + (feedback ? 1 : 0)}
            </span>
          </div>

          <p style={{ fontSize: '1.08rem', fontWeight: 600, color: '#24342F', lineHeight: 1.55 }}>
            {current.prompt}
          </p>

          {revealedHint && current.hint && (
            <div
              style={{
                padding: '12px 16px',
                borderRadius: 12,
                backgroundColor: '#ECF6EA',
                border: '1px solid #B9D8B4',
                color: '#3C6A44',
                fontSize: '0.9rem',
                fontWeight: 600,
              }}
            >
              Academic Hint (Knowledge Fusion): {current.hint}
            </div>
          )}

          {current.type === 'memory' ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 148px)', gap: 14 }}>
                {RUNE_PADS.map((pad) => {
                  const isLit = activePad === pad.id;
                  return (
                    <button
                      key={pad.id}
                      type="button"
                      disabled={memPhase !== 'input' || Boolean(feedback)}
                      onClick={() => handlePadClick(pad.id)}
                      style={{
                        height: 112,
                        borderRadius: 20,
                        backgroundColor: isLit ? pad.deep : pad.color,
                        color: isLit ? '#FFFFFF' : '#24342F',
                        border: `2px solid ${pad.deep}`,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                        fontWeight: 800,
                        transform: isLit ? 'scale(1.04)' : 'scale(1)',
                        boxShadow: isLit ? `0 0 0 6px ${pad.color}66` : '0 4px 12px rgba(36,52,47,0.08)',
                        transition: 'all 0.14s ease',
                      }}
                    >
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                        {pad.shape === 'circle' && <circle cx="12" cy="12" r="8" />}
                        {pad.shape === 'diamond' && <polygon points="12,3 21,12 12,21 3,12" />}
                        {pad.shape === 'triangle' && <polygon points="12,4 21,19 3,19" />}
                        {pad.shape === 'square' && <rect x="5" y="5" width="14" height="14" rx="3" />}
                      </svg>
                      <span>{pad.label}</span>
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                {memPhase === 'idle' && (
                  <button type="button" className="btn btn-primary" onClick={startMemoryPlayback}>
                    Play Sequence ({memSeq.length} steps)
                  </button>
                )}
                {memPhase === 'showing' && (
                  <span style={{ fontWeight: 700, color: '#5C569E' }}>Observe carefully...</span>
                )}
                {memPhase === 'input' && (
                  <span style={{ fontWeight: 700, color: '#527D69' }}>
                    Your turn: {userSeq.length} / {memSeq.length}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
              {current.options.map((opt, idx) => {
                const isEliminated = eliminatedOpt === idx;
                const isCorrect = feedback && idx === current.correctIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={Boolean(feedback) || isEliminated}
                    onClick={() => handleOptionSelect(idx)}
                    style={{
                      textAlign: 'left',
                      padding: '16px 18px',
                      borderRadius: 16,
                      backgroundColor: isCorrect ? '#ECF6EA' : isEliminated ? '#F5F4EF' : '#FFFFFF',
                      border: `1.5px solid ${isCorrect ? '#527D69' : 'rgba(36, 52, 47, 0.16)'}`,
                      fontWeight: 600,
                      fontSize: '0.96rem',
                      opacity: isEliminated ? 0.35 : 1,
                      textDecoration: isEliminated ? 'line-through' : 'none',
                      transition: 'border-color 0.15s ease, background-color 0.15s ease',
                    }}
                  >
                    <span style={{ color: '#5C569E', fontWeight: 800, marginRight: 8 }}>
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>
          )}

          {feedback && (
            <div
              style={{
                padding: '14px 18px',
                borderRadius: 14,
                backgroundColor: feedback.ok ? '#ECF6EA' : '#FBF0EC',
                border: `1.5px solid ${feedback.ok ? '#527D69' : '#D99A83'}`,
                color: '#24342F',
                fontSize: '0.93rem',
                fontWeight: 600,
              }}
            >
              <strong style={{ color: feedback.ok ? '#3C6A44' : '#8C4730', marginRight: 8 }}>
                {feedback.ok ? 'Solved!' : 'Not quite:'}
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
              <span>{stepIndex + 1 >= stages.length ? 'View Arena Summary' : 'Next Challenge'}</span>
              <Icon name="arrow-right" size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
