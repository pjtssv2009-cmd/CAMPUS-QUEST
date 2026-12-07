import React, { useMemo, useState } from 'react';
import { CAREER_QUEST_CHALLENGES } from '../../data/questions';
import { Icon } from '../Icons';
import { soundEngine } from '../../audio/soundEngine';

function shuffleDeterministic(items) {
  if (items.length >= 4) {
    return [items[2], items[0], items[3], items[1]];
  }
  return [...items].reverse();
}

const SLA_TUNER_STAGE = {
  id: 'cq-sla-1',
  type: 'sla-tuner',
  category: 'AI Systems Production Tuner',
  title: 'Production ML SLA Balancer',
  prompt:
    'Tune Quantization, Batch Size, and Cache TTL so your live AI API meets ALL production targets: Latency ≤ 120ms, F1 ≥ 89%, and Monthly Cost ≤ ₹2,800.',
  explanation: 'INT8/FP16 quantization + response caching slashes P95 latency and GPU spend while keeping F1 well above SLA.',
};

export function CareerQuestGame({ fusionBonuses, completedChallenges, onFinishZone, onClose }) {
  const stages = useMemo(() => {
    const pick = (filterFn) => {
      const list = CAREER_QUEST_CHALLENGES.filter(filterFn);
      return list.find((c) => !completedChallenges.includes(c.id)) || list[0];
    };
    return [
      CAREER_QUEST_CHALLENGES.find((c) => c.id === 'cq-bug-1'),
      pick((c) => c.type === 'code-order'),
      CAREER_QUEST_CHALLENGES.find((c) => c.id === 'cq-bug-2'),
      SLA_TUNER_STAGE,
    ].filter(Boolean);
  }, [completedChallenges]);

  const [stepIndex, setStepIndex] = useState(0);
  const [points, setPoints] = useState(0);
  const [clearedIds, setClearedIds] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [retryLeft, setRetryLeft] = useState(fusionBonuses.careerRetryAvailable ? 1 : 0);
  const [retryPrompt, setRetryPrompt] = useState(false);
  const [selectedBugLine, setSelectedBugLine] = useState(null);
  const [finished, setFinished] = useState(false);

  // SLA Tuner state
  const [quant, setQuant] = useState('FP32'); // FP32 | FP16 | INT8
  const [batch, setBatch] = useState(1); // 1 | 4 | 8
  const [cacheTtl, setCacheTtl] = useState('Off'); // Off | 60s | 300s

  const current = stages[stepIndex];
  const [orderedBlocks, setOrderedBlocks] = useState(() =>
    current.type === 'code-order' ? shuffleDeterministic(current.blocks) : []
  );

  const initStageState = (stage) => {
    setSelectedBugLine(null);
    if (stage?.type === 'code-order') {
      setOrderedBlocks(shuffleDeterministic(stage.blocks));
    }
    if (stage?.type === 'sla-tuner') {
      setQuant('FP32');
      setBatch(1);
      setCacheTtl('Off');
    }
  };

  // Compute live SLA metrics
  const quantLatency = quant === 'INT8' ? 75 : quant === 'FP16' ? 125 : 260;
  const batchLatency = batch === 8 ? 35 : batch === 4 ? 15 : 0;
  const cacheSaveMs = cacheTtl === '300s' ? 45 : cacheTtl === '60s' ? 25 : 0;
  const p95Latency = Math.max(45, quantLatency + batchLatency - cacheSaveMs);

  const f1Score = quant === 'INT8' ? 88.5 : quant === 'FP16' ? 91.5 : 93.0;
  const monthlyCost =
    (quant === 'FP32' ? 3900 : quant === 'FP16' ? 2700 : 1900) -
    (cacheTtl === '300s' ? 500 : cacheTtl === '60s' ? 250 : 0);

  const slaPassed = p95Latency <= 120 && f1Score >= 89 && monthlyCost <= 2800;

  const handleBugLineClick = (lineNum) => {
    if (feedback) return;
    setSelectedBugLine(lineNum);
    if (lineNum === current.bugLineNum) {
      soundEngine.playCorrect();
      setPoints((p) => p + 2);
      setClearedIds((ids) => [...ids, current.id]);
      setFeedback({ ok: true, text: `Bug isolated on Line ${lineNum}! ${current.explanation}` });
    } else {
      if (retryLeft > 0 && !retryPrompt) {
        soundEngine.playEcho();
        setRetryLeft((r) => r - 1);
        setRetryPrompt(true);
        return;
      }
      soundEngine.playIncorrect();
      setFeedback({ ok: false, text: `The bug was on Line ${current.bugLineNum}. ${current.explanation}` });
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
      setFeedback({ ok: true, text: `Leak-free ML pipeline verified! ${current.explanation}` });
    } else {
      soundEngine.playIncorrect();
      setFeedback({ ok: false, text: `Pipeline order issue. ${current.explanation}` });
    }
  };

  const handleDeploySla = () => {
    if (feedback) return;
    if (slaPassed) {
      soundEngine.playCorrect();
      setPoints((p) => p + 2);
      setClearedIds((ids) => [...ids, current.id]);
      setFeedback({ ok: true, text: `All 3 production SLAs green! ${current.explanation}` });
    } else {
      if (retryLeft > 0 && !retryPrompt) {
        soundEngine.playEcho();
        setRetryLeft((r) => r - 1);
        setRetryPrompt(true);
        return;
      }
      soundEngine.playIncorrect();
      setFeedback({ ok: false, text: `SLA missed (${p95Latency}ms, ${f1Score}% F1, ₹${monthlyCost}). Try FP16 + Batch 1 + Cache 60s/300s!` });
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
      initStageState(nextStage);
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
              <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#2E648F', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
                Career Quest Complete
              </div>
              <h2>Engineering Studio Assessment</h2>
            </div>
          </div>
          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              <div style={{ padding: 16, borderRadius: 16, backgroundColor: '#EDF5FC', textAlign: 'center' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#2E648F' }}>{points}/8</div>
                <div style={{ fontSize: '0.82rem', color: '#4D5E58', fontWeight: 600 }}>Studio Score</div>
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
              Career Readiness unlocks bonus retries and executive engineering choices in the Ultimate Capstone Spire.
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
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Career Quest Engineering Studio">
      <div className="game-panel">
        <div className="panel-header">
          <div>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#2E648F', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
              Career Quest · {current.category} ({stepIndex + 1}/{stages.length})
            </div>
            <h2>{current.title}</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#2E648F' }}>
              Bonus Retries: {retryLeft}
            </span>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Exit Career Quest">
              <Icon name="close" size={16} />
            </button>
          </div>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <p style={{ fontSize: '1.04rem', fontWeight: 600, color: '#24342F' }}>{current.prompt}</p>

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
              Career Readiness Fusion Activated! Adjust your solution before locking the deploy.
            </div>
          )}

          {/* BUG HUNTER */}
          {current.type === 'bug-hunt' && (
            <div
              style={{
                borderRadius: 18,
                backgroundColor: '#F5F4EF',
                border: '1.5px solid rgba(36, 52, 47, 0.14)',
                overflow: 'hidden',
              }}
            >
              {current.lines.map((line) => {
                const isBug = feedback && line.num === current.bugLineNum;
                const isPicked = selectedBugLine === line.num;
                return (
                  <button
                    key={line.num}
                    type="button"
                    disabled={Boolean(feedback)}
                    onClick={() => handleBugLineClick(line.num)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      padding: '12px 16px',
                      borderBottom: '1px solid rgba(36,52,47,0.08)',
                      backgroundColor: isBug
                        ? '#ECF6EA'
                        : isPicked && !isBug && feedback
                        ? '#FBF0EC'
                        : isPicked
                        ? '#EDF5FC'
                        : 'transparent',
                    }}
                  >
                    <span style={{ width: 22, fontWeight: 800, color: '#62736C', fontSize: '0.84rem' }}>
                      {line.num}
                    </span>
                    <code style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '0.9rem', color: '#24342F' }}>
                      {line.code}
                    </code>
                  </button>
                );
              })}
            </div>
          )}

          {/* ML PIPELINE BUILDER */}
          {current.type === 'code-order' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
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
                    <span style={{ fontWeight: 800, color: '#2E648F' }}>{idx + 1}.</span>
                    <code style={{ fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: '0.88rem', color: '#24342F' }}>
                      {block.code}
                    </code>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" className="btn btn-secondary btn-sm" disabled={idx === 0 || Boolean(feedback)} onClick={() => moveBlock(idx, -1)}>
                      Up
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" disabled={idx === orderedBlocks.length - 1 || Boolean(feedback)} onClick={() => moveBlock(idx, 1)}>
                      Down
                    </button>
                  </div>
                </div>
              ))}
              {!feedback && (
                <div>
                  <button type="button" className="btn btn-primary" onClick={handleCheckCodeOrder}>
                    Run Pipeline Check
                  </button>
                </div>
              )}
            </div>
          )}

          {/* INTERACTIVE SLA TUNER GAME */}
          {current.type === 'sla-tuner' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Live Telemetry Readout */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                <div
                  style={{
                    padding: 14,
                    borderRadius: 14,
                    backgroundColor: p95Latency <= 120 ? '#ECF6EA' : '#FBF0EC',
                    border: `1.5px solid ${p95Latency <= 120 ? '#527D69' : '#D99A83'}`,
                  }}
                >
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#4D5E58' }}>P95 Latency (Target ≤ 120ms)</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{p95Latency} ms</div>
                </div>
                <div
                  style={{
                    padding: 14,
                    borderRadius: 14,
                    backgroundColor: f1Score >= 89 ? '#ECF6EA' : '#FBF0EC',
                    border: `1.5px solid ${f1Score >= 89 ? '#527D69' : '#D99A83'}`,
                  }}
                >
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#4D5E58' }}>Validation F1 (Target ≥ 89%)</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>{f1Score}%</div>
                </div>
                <div
                  style={{
                    padding: 14,
                    borderRadius: 14,
                    backgroundColor: monthlyCost <= 2800 ? '#ECF6EA' : '#FBF0EC',
                    border: `1.5px solid ${monthlyCost <= 2800 ? '#527D69' : '#D99A83'}`,
                  }}
                >
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#4D5E58' }}>Monthly GPU (Target ≤ ₹2,800)</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800 }}>₹{monthlyCost}</div>
                </div>
              </div>

              {/* 3 Interactive Engineering Dials */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                <div style={{ padding: 14, borderRadius: 16, backgroundColor: '#F5F4EF' }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 800, marginBottom: 8 }}>Precision Quantization</div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {['FP32', 'FP16', 'INT8'].map((q) => (
                      <button
                        key={q}
                        type="button"
                        disabled={Boolean(feedback)}
                        className={quant === q ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                        onClick={() => {
                          soundEngine.playClick();
                          setQuant(q);
                        }}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ padding: 14, borderRadius: 16, backgroundColor: '#F5F4EF' }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 800, marginBottom: 8 }}>Micro-Batch Size</div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {[1, 4, 8].map((b) => (
                      <button
                        key={b}
                        type="button"
                        disabled={Boolean(feedback)}
                        className={batch === b ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                        onClick={() => {
                          soundEngine.playClick();
                          setBatch(b);
                        }}
                      >
                        {b}
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ padding: 14, borderRadius: 16, backgroundColor: '#F5F4EF' }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 800, marginBottom: 8 }}>Redis Cache TTL</div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {['Off', '60s', '300s'].map((c) => (
                      <button
                        key={c}
                        type="button"
                        disabled={Boolean(feedback)}
                        className={cacheTtl === c ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                        onClick={() => {
                          soundEngine.playClick();
                          setCacheTtl(c);
                        }}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {!feedback && (
                <div>
                  <button type="button" className="btn btn-primary" onClick={handleDeploySla}>
                    Deploy Production Configuration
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
              <span>{stepIndex + 1 >= stages.length ? 'Finish Studio Evaluation' : 'Next Engineering Game'}</span>
              <Icon name="arrow-right" size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
