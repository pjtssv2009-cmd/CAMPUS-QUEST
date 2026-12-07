import React, { useState } from 'react';
import { MemoryMatrixGame } from './games/MemoryMatrixGame';
import { CircuitMasterGame } from './games/CircuitMasterGame';
import { DeadlineDashGame } from './games/DeadlineDashGame';
import { Icon } from './Icons';
import { soundEngine } from '../audio/soundEngine';

function getChampionshipTitle(normalizedTotal) {
  if (normalizedTotal >= 250) return 'Campus Champion';
  if (normalizedTotal >= 200) return 'Master Strategist';
  if (normalizedTotal >= 150) return 'Creative Genius';
  return 'Rising Challenger';
}

export function ChampionshipModal({ profile, fusionBonuses, onCompleteChampionship, onReplay, onClose }) {
  const [stage, setStage] = useState('intro'); // 'intro' | 's1' | 's2' | 's3' | 'victory'
  const [scores, setScores] = useState({ memory: 0, logic: 0, reflexes: 0 });

  const finishStage = (key, normalizedPts, nextStage) => {
    const updated = { ...scores, [key]: normalizedPts };
    setScores(updated);
    if (nextStage === 'victory') {
      soundEngine.playAchievement();
      const total = updated.memory + updated.logic + updated.reflexes;
      const title = getChampionshipTitle(total);
      onCompleteChampionship({ total, title, breakdown: updated });
    } else {
      soundEngine.playSkillUp();
    }
    setStage(nextStage);
  };

  if (stage === 's1') {
    return (
      <MemoryMatrixGame
        fusionBonuses={fusionBonuses}
        championshipStage
        onChampionshipDone={(pts) => finishStage('memory', pts, 's2')}
        onExit={onClose}
      />
    );
  }

  if (stage === 's2') {
    return (
      <CircuitMasterGame
        fusionBonuses={fusionBonuses}
        championshipStage
        onChampionshipDone={(pts) => finishStage('logic', pts, 's3')}
        onExit={onClose}
      />
    );
  }

  if (stage === 's3') {
    return (
      <DeadlineDashGame
        fusionBonuses={fusionBonuses}
        championshipStage
        onChampionshipDone={(pts) => finishStage('reflexes', pts, 'victory')}
        onExit={onClose}
      />
    );
  }

  const totalScore = scores.memory + scores.logic + scores.reflexes;
  const awardedTitle = getChampionshipTitle(totalScore);

  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Campus Championship">
      <div className="game-panel game-panel-narrow">
        <div className="panel-header">
          <div>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#3D6251', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
              Championship Arena
            </div>
            <h2>{stage === 'victory' ? awardedTitle : 'Campus Championship Gauntlet'}</h2>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close Championship">
            <Icon name="close" size={16} />
          </button>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {stage === 'intro' ? (
            <>
              <p style={{ fontSize: '0.98rem', color: '#24342F', fontWeight: 600 }}>
                Face three consecutive rapid challenges drawn from the campus engines—carrying your earned Skill Fusion abilities straight into the arena:
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ padding: '12px 16px', borderRadius: 14, backgroundColor: '#F1F0FA', fontWeight: 700 }}>
                  1. Memory Matrix (2 Rounds · Memory Preview active: {fusionBonuses.memoryPreviewCharges})
                </div>
                <div style={{ padding: '12px 16px', borderRadius: 14, backgroundColor: '#EDF5FC', fontWeight: 700 }}>
                  2. Circuit Master (Logic Grid · Circuit Hints active: {fusionBonuses.circuitHintCharges})
                </div>
                <div style={{ padding: '12px 16px', borderRadius: 14, backgroundColor: '#FBF0EC', fontWeight: 700 }}>
                  3. Deadline Dash (450m Sprint · Slow-Mo charges active: {fusionBonuses.slowMoCharges})
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Trophy SVG Illustration */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: 18, borderRadius: 18, backgroundColor: '#FCF4E8' }}>
                <svg width="72" height="72" viewBox="0 0 64 64" fill="none" aria-hidden="true">
                  <path d="M18 14h28v16c0 9-6 15-14 15s-14-6-14-15V14Z" fill="#E8B77C" stroke="#24342F" strokeWidth="2.2" />
                  <path d="M18 18H10c0 8 3 12 8 13M46 18h8c0 8-3 12-8 13" stroke="#24342F" strokeWidth="2.2" strokeLinecap="round" />
                  <rect x="28" y="45" width="8" height="8" fill="#E8B77C" stroke="#24342F" strokeWidth="2" />
                  <rect x="20" y="53" width="24" height="5" rx="2.5" fill="#527D69" stroke="#24342F" strokeWidth="2" />
                </svg>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#24342F' }}>{awardedTitle}</div>
                <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#8D5B20' }}>
                  Normalized Championship Score: {totalScore} / 300
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                <div style={{ padding: 12, borderRadius: 14, backgroundColor: '#F1F0FA', textAlign: 'center' }}>
                  <div style={{ fontWeight: 800, fontSize: '1.25rem' }}>{scores.memory}/100</div>
                  <div style={{ fontSize: '0.76rem', color: '#4D5E58' }}>Memory</div>
                </div>
                <div style={{ padding: 12, borderRadius: 14, backgroundColor: '#EDF5FC', textAlign: 'center' }}>
                  <div style={{ fontWeight: 800, fontSize: '1.25rem' }}>{scores.logic}/100</div>
                  <div style={{ fontSize: '0.76rem', color: '#4D5E58' }}>Logic</div>
                </div>
                <div style={{ padding: 12, borderRadius: 14, backgroundColor: '#FBF0EC', textAlign: 'center' }}>
                  <div style={{ fontWeight: 800, fontSize: '1.25rem' }}>{scores.reflexes}/100</div>
                  <div style={{ fontSize: '0.76rem', color: '#4D5E58' }}>Reflexes</div>
                </div>
              </div>

              <div style={{ fontSize: '0.88rem', color: '#4D5E58', textAlign: 'center' }}>
                Explorer: <strong>{profile.username}</strong> · Total XP: <strong>{profile.xp}</strong> · Coins: <strong>{profile.coins}</strong>
              </div>
            </>
          )}
        </div>

        <div className="panel-footer">
          {stage === 'intro' ? (
            <>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Back to Campus
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setStage('s1')}>
                <span>Begin Championship</span>
                <Icon name="arrow-right" size={16} />
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Return to Campus
              </button>
              <button type="button" className="btn btn-primary" onClick={onReplay}>
                Replay Championship
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
