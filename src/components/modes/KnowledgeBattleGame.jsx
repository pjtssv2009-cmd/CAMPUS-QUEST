import React, { useEffect, useMemo, useState } from 'react';
import { KNOWLEDGE_BATTLE_QUESTIONS } from '../../data/questions';
import { Icon } from '../Icons';
import { soundEngine } from '../../audio/soundEngine';

export function KnowledgeBattleGame({
  username,
  fusionBonuses,
  onFinishBattle,
  onClose,
}) {
  const deck = useMemo(() => KNOWLEDGE_BATTLE_QUESTIONS.slice(0, 6), []);
  const [qIndex, setQIndex] = useState(0);
  const [playerScore, setPlayerScore] = useState(0);
  const [rivalScore, setRivalScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(16 + fusionBonuses.extraTimeSeconds);
  const [answered, setAnswered] = useState(null);
  const [rivalStatus, setRivalStatus] = useState('AURA-Sim scanning...');
  const [hintsLeft, setHintsLeft] = useState(fusionBonuses.hintCharges);
  const [showHint, setShowHint] = useState(false);
  const [eliminatedOpt, setEliminatedOpt] = useState(null);
  const [clearedIds, setClearedIds] = useState([]);
  const [finished, setFinished] = useState(false);

  const current = deck[qIndex];

  useEffect(() => {
    setTimeLeft(16 + fusionBonuses.extraTimeSeconds);
    setAnswered(null);
    setShowHint(false);
    setEliminatedOpt(null);
    setRivalStatus('AURA-Sim analyzing...');
  }, [qIndex, fusionBonuses.extraTimeSeconds]);

  // Simulated AI Rival deterministic local pacing
  useEffect(() => {
    if (finished || answered) return;
    const delayMs = 4200 + ((qIndex * 1400) % 3400);
    const t = setTimeout(() => {
      const rivalCorrect = qIndex % 3 !== 1;
      if (rivalCorrect) {
        setRivalScore((s) => s + 100);
        setRivalStatus('AURA-Sim locked (+100)');
      } else {
        setRivalStatus('AURA-Sim missed (+0)');
      }
    }, delayMs);
    return () => clearTimeout(t);
  }, [qIndex, finished, answered]);

  useEffect(() => {
    if (finished || answered) return;
    if (timeLeft <= 0) {
      soundEngine.playIncorrect();
      setStreak(0);
      setAnswered({ selectedIdx: -1, ok: false });
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, finished, answered]);

  const handleAnswer = (idx) => {
    if (answered) return;
    const ok = idx === current.correctIndex;
    if (ok) {
      soundEngine.playCorrect();
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      const speedBonus = Math.min(40, timeLeft * 2);
      const streakBonus = (nextStreak - 1) * 20;
      setPlayerScore((s) => s + 100 + speedBonus + streakBonus);
      setClearedIds((ids) => [...ids, current.id]);
    } else {
      soundEngine.playIncorrect();
      setStreak(0);
    }
    setAnswered({ selectedIdx: idx, ok });
  };

  const handleUseHint = () => {
    if (hintsLeft <= 0 || showHint || answered) return;
    soundEngine.playEcho();
    setHintsLeft((h) => h - 1);
    setShowHint(true);
    const wrong = current.options.map((_, i) => i).filter((i) => i !== current.correctIndex);
    if (wrong.length > 0) setEliminatedOpt(wrong[0]);
  };

  const handleNext = () => {
    soundEngine.playClick();
    if (qIndex + 1 >= deck.length) {
      setFinished(true);
    } else {
      setQIndex((i) => i + 1);
    }
  };

  const playerWon = playerScore >= rivalScore;
  const skillEarned = 10 + Math.round(playerScore / 70);
  const xpEarned = 50 + Math.round(playerScore / 10);
  const coinsEarned = 40 + (playerWon ? 45 : 15);
  const totalBattleBar = Math.max(100, playerScore + rivalScore);
  const playerPct = Math.round((playerScore / totalBattleBar) * 100);

  if (finished) {
    return (
      <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Knowledge Battle Results">
        <div className="game-panel game-panel-narrow">
          <div className="panel-header">
            <div>
              <div className="zone-pill" style={{ backgroundColor: '#ECF6EA', color: '#3C6A44', marginBottom: 6 }}>
                <Icon name="trophy" size={14} />
                <span>CS & AI 1v1 Match Complete</span>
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
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="CS and AI Knowledge Battle">
      <div className="game-panel">
        <div className="panel-header">
          <div>
            <div className="zone-pill" style={{ backgroundColor: '#ECF6EA', color: '#3C6A44', marginBottom: 6 }}>
              <Icon name="knowledge" size={14} />
              <span>CS · AI · ML Showdown · {current.topic} ({qIndex + 1}/{deck.length})</span>
            </div>
            <h2>1v1 Arena vs Simulated Rival</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {streak >= 2 && (
              <span
                style={{
                  padding: '5px 11px',
                  borderRadius: '999px',
                  backgroundColor: '#FCF4E8',
                  color: '#8D5B20',
                  fontSize: '0.8rem',
                  fontWeight: 800,
                }}
              >
                {streak}× Streak
              </span>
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
          {/* Live Score & Tug-of-War Meter */}
          <div style={{ backgroundColor: '#F5F4EF', padding: '14px 18px', borderRadius: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 12, alignItems: 'center', marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#3C6A44' }}>{username} (You)</div>
                <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#24342F' }}>{playerScore} pts</div>
              </div>
              <div
                style={{
                  padding: '4px 12px',
                  borderRadius: '999px',
                  backgroundColor: '#FFFFFF',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  color: '#5A6B65',
                  border: '1px solid rgba(36,52,47,0.12)',
                }}
              >
                VS · SIMULATED RIVAL
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#5A6B65' }}>
                  AURA-Sim (Local Bot) · {rivalStatus}
                </div>
                <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#24342F' }}>{rivalScore} pts</div>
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

          <p style={{ fontSize: '1.08rem', fontWeight: 700, color: '#24342F', lineHeight: 1.5 }}>{current.prompt}</p>

          {showHint && (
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

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 12 }}>
            {current.options.map((opt, idx) => {
              const isElim = eliminatedOpt === idx;
              const isCorrect = answered && idx === current.correctIndex;
              const isWrongSelected = answered && answered.selectedIdx === idx && !answered.ok;
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={Boolean(answered) || isElim}
                  onClick={() => handleAnswer(idx)}
                  style={{
                    textAlign: 'left',
                    padding: '15px 18px',
                    borderRadius: 16,
                    backgroundColor: isCorrect ? '#ECF6EA' : isWrongSelected ? '#FBF0EC' : '#FFFFFF',
                    border: `1.5px solid ${
                      isCorrect ? '#527D69' : isWrongSelected ? '#D99A83' : 'rgba(36, 52, 47, 0.16)'
                    }`,
                    fontWeight: 600,
                    opacity: isElim ? 0.35 : 1,
                    textDecoration: isElim ? 'line-through' : 'none',
                  }}
                >
                  {opt}
                </button>
              );
            })}
          </div>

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
              <span>{qIndex + 1 >= deck.length ? 'Finish Match' : 'Next Question'}</span>
              <Icon name="arrow-right" size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
