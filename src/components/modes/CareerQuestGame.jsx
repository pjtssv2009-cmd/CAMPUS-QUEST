import React, { useMemo, useState } from 'react';
import { CAREER_QUEST_CHALLENGES } from '../../data/questions';
import { Icon } from '../Icons';
import { soundEngine } from '../../audio/soundEngine';

function shuffleDeterministic(items) {
  const arr = [...items];
  // Rotate so initial order is visibly scrambled yet deterministic
  if (arr.length >= 4) {
    return [arr[2], arr[0], arr[3], arr[1]];
  }
  return arr.reverse();
}

export function CareerQuestGame({ fusionBonuses, completedChallenges, onFinishZone, onClose }) {
  // Select 4 distinct categories: Interview, Workplace, Communication, Coding Sequence
  const stages = useMemo(() => {
    const pick = (filterFn) => {
      const list = CAREER_QUEST_CHALLENGES.filter(filterFn);
      return list.find((c) => !completedChallenges.includes(c.id)) || list[0];
    };
    return [
      pick((c) => c.category === 'Interview Decision'),
      pick((c) => c.category === 'Workplace Problem-Solving'),
      pick((c) => c.category === 'Communication Challenge'),
      pick((c) => c.type === 'code-order'),
    ];
  }, [completedChallenges]);

  const [stepIndex, setStepIndex] = useState(0);
  const [points, setPoints] = useState(0);
  const [clearedIds, setClearedIds] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [retryLeft, setRetryLeft] = useState(fusionBonuses.careerRetryAvailable ? 1 : 0);
  const [retryPrompt, setRetryPrompt] = useState(false);
  const [finished, setFinished] = useState(false);

  const current = stages[stepIndex];
  const [orderedBlocks, setOrderedBlocks] = useState(() =>
    current.type === 'code-order' ? shuffleDeterministic(current.blocks) : []
  );

  const initCodeOrderFor = (stage) => {
    if (stage?.type === 'code-order') {
      setOrderedBlocks(shuffleDeterministic(stage.blocks));
    } else {
      setOrderedBlocks([]);
    }
  };

  const handleScenarioChoice = (opt, idx) => {
    if (feedback) return;

    if (idx !== current.bestIndex && retryLeft > 0 && !retryPrompt) {
      soundEngine.playEcho();
      setRetryLeft((r) => r - 1);
      setRetryPrompt(true);
      return;
    }

    setRetryPrompt(false);
    if (idx === current.bestIndex) {
      soundEngine.playCorrect();
      setPoints((p) => p + 2);
      setClearedIds((ids) => [...ids, current.id]);
      setFeedback({ ok: true, text: opt.feedback });
    } else {
      soundEngine.playIncorrect();
      setPoints((p) => p + opt.score);
      setFeedback({ ok: false, text: opt.feedback });
    }
  };

  const moveBlock = (index, delta) => {
    if (feedback) return;
    const target = index + delta;
    if (target < 0 || target >= orderedBlocks.length) return;
    soundEngine.playClick();
    const copy = [...orderedBlocks];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setOrderedBlocks(copy);
  };

  const handleCheckCodeOrder = () => {
    if (feedback) return;
    const correctOrder = current.blocks.map((b) => b.id).join(',');
    const playerOrder = orderedBlocks.map((b) => b.id).join(',');
    if (correctOrder === playerOrder) {
      soundEngine.playCorrect();
      setPoints((p) => p + 2);
      setClearedIds((ids) => [...ids, current.id]);
      setFeedback({ ok: true, text: `Pipeline verified! ${current.explanation}` });
    } else {
      soundEngine.playIncorrect();
      setFeedback({ ok: false, text: `Execution order bug. ${current.explanation}` });
    }
  };

  const handleNext = () => {
    soundEngine.playClick();
    if (stepIndex + 1 >= stages.length) {
      setFinished(true);
    } else {
      const nextStage = stages[stepIndex + 1];
      setStepIndex((i) => i + 1);
      setFeedback(null);
      setRetryPrompt(false);
      initCodeOrderFor(nextStage);
    }
  };

  const skillEarned = 8 + points * 2;
  const xpEarned = 45 + points * 12;
  const coinsEarned = 40 + points * 10;

  if (finished) {
    return (
      <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Career Quest Summary">
        <div className="game-panel game-panel-narrow">
          <div className="panel-header">
            <div>
              <div className="zone-pill" style={{ backgroundColor: '#EDF5FC', color: '#2E648F', marginBottom: 6 }}>
                <Icon name="career" size={14} />
                <span>Career Quest Complete</span>
              </div>
              <h2>Studio Portfolio Evaluation</h2>
            </div>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              <div style={{ padding: 16, borderRadius: 16, backgroundColor: '#EDF5FC', textAlign: 'center' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#2E648F' }}>{points}/8</div>
                <div style={{ fontSize: '0.82rem', color: '#4D5E58', fontWeight: 600 }}>Readiness Score</div>
              </div>
              <div style={{ padding: 16, borderRadius: 16, backgroundColor: '#E8F0EC', textAlign: 'center' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#3D6251' }}>+{skillEarned}</div>
                <div style={{ fontSize: '0.82rem', color: '#4D5E58', fontWeight: 600 }}>Career Pts</div>
              </div>
              <div style={{ padding: 16, borderRadius: 16, backgroundColor: '#FCF4E8', textAlign: 'center' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#8D5B20' }}>+{coinsEarned}</div>
                <div style={{ fontSize: '0.82rem', color: '#4D5E58', fontWeight: 600 }}>Coins · +{xpEarned} XP</div>
              </div>
            </div>
            <p style={{ fontSize: '0.94rem', color: '#4D5E58' }}>
              Career Readiness unlocks a second-chance interview opportunity and executive pitching options in the Ultimate Challenge.
            </p>
          </div>
          <div className="panel-footer" style={{ justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                onFinishZone({
                  zoneId: 'career-quest',
                  skillId: 'career',
                  skillPoints: skillEarned,
                  xp: xpEarned,
                  coins: coinsEarned,
                  clearedChallengeIds: clearedIds,
                  achievementIds: ['first-steps', 'career-ready'],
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
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Career Quest">
      <div className="game-panel">
        <div className="panel-header">
          <div>
            <div className="zone-pill" style={{ backgroundColor: '#EDF5FC', color: '#2E648F', marginBottom: 6 }}>
              <Icon name="career" size={14} />
              <span>Career Quest · {current.category} ({stepIndex + 1}/{stages.length})</span>
            </div>
            <h2>{current.title}</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span
              style={{
                padding: '6px 12px',
                borderRadius: '999px',
                backgroundColor: '#EDF5FC',
                color: '#2E648F',
                fontSize: '0.8rem',
                fontWeight: 700,
              }}
            >
              Bonus Retry: {retryLeft}
            </span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Exit Career Quest">
              <Icon name="close" size={16} />
            </button>
          </div>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <p style={{ fontSize: '1.05rem', fontWeight: 600, color: '#24342F' }}>{current.prompt}</p>

          {retryPrompt && (
            <div
              style={{
                padding: '12px 16px',
                borderRadius: 12,
                backgroundColor: '#F1F0FA',
                border: '1.5px solid #B9B5E8',
                color: '#5C569E',
                fontWeight: 700,
                fontSize: '0.9rem',
              }}
            >
              Career Readiness Fusion Activated! The interviewer gives you a follow-up pause—reconsider your strongest response.
            </div>
          )}

          {current.type === 'scenario' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {current.options.map((opt, idx) => {
                const isBest = feedback && idx === current.bestIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => handleScenarioChoice(opt, idx)}
                    style={{
                      textAlign: 'left',
                      padding: '16px 18px',
                      borderRadius: 16,
                      backgroundColor: isBest ? '#ECF6EA' : '#FFFFFF',
                      border: `1.5px solid ${isBest ? '#527D69' : 'rgba(36, 52, 47, 0.16)'}`,
                      fontWeight: 600,
                      fontSize: '0.95rem',
                      lineHeight: 1.45,
                    }}
                  >
                    {opt.text}
                  </button>
                );
              })}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontSize: '0.84rem', color: '#4D5E58', fontWeight: 600 }}>
                Use the Up / Down controls to sequence the code lines top-to-bottom:
              </div>
              {orderedBlocks.map((block, idx) => (
                <div
                  key={block.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '12px 16px',
                    borderRadius: 14,
                    backgroundColor: '#F5F4EF',
                    border: '1.5px solid rgba(36, 52, 47, 0.14)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: '50%',
                        backgroundColor: '#FFFFFF',
                        color: '#2E648F',
                        fontWeight: 800,
                        fontSize: '0.82rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {idx + 1}
                    </span>
                    <code style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '0.92rem', color: '#24342F' }}>
                      {block.code}
                    </code>
                  </div>

                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={idx === 0 || Boolean(feedback)}
                      onClick={() => moveBlock(idx, -1)}
                    >
                      Up
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      disabled={idx === orderedBlocks.length - 1 || Boolean(feedback)}
                      onClick={() => moveBlock(idx, 1)}
                    >
                      Down
                    </button>
                  </div>
                </div>
              ))}
              {!feedback && (
                <div>
                  <button type="button" className="btn btn-primary" onClick={handleCheckCodeOrder}>
                    Run Sequence Check
                  </button>
                </div>
              )}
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
              {feedback.text}
            </div>
          )}
        </div>

        <div className="panel-footer">
          <span style={{ fontSize: '0.84rem', color: '#5A6B65' }}>
            Reward target: <strong>Career Readiness</strong> Skill Points
          </span>
          {feedback && (
            <button type="button" className="btn btn-primary" onClick={handleNext}>
              <span>{stepIndex + 1 >= stages.length ? 'Finish Studio Evaluation' : 'Next Scenario'}</span>
              <Icon name="arrow-right" size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
