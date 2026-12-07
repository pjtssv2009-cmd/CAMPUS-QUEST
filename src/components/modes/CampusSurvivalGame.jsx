import React, { useState } from 'react';
import { CAMPUS_SURVIVAL_DAYS } from '../../data/questions';
import { Icon } from '../Icons';
import { soundEngine } from '../../audio/soundEngine';

export function CampusSurvivalGame({ fusionBonuses, onFinishZone, onClose }) {
  const [dayIndex, setDayIndex] = useState(0);
  const [time, setTime] = useState(10);
  const [energy, setEnergy] = useState(80);
  const [dayXp, setDayXp] = useState(0);
  const [opportunities, setOpportunities] = useState(0);

  // Future Echo state (3 base charges + Polymath/Apex bonus)
  const [echoCharges, setEchoCharges] = useState(3 + fusionBonuses.bonusEchoCharges);
  const [echoActiveForStep, setEchoActiveForStep] = useState(false);
  const [usedEchoOnce, setUsedEchoOnce] = useState(false);

  // Life Skills recovery action
  const [recoveryUsed, setRecoveryUsed] = useState(false);

  const [lastOutcome, setLastOutcome] = useState(null);
  const [finished, setFinished] = useState(false);

  const current = CAMPUS_SURVIVAL_DAYS[dayIndex];

  const handleActivateEcho = () => {
    if (echoCharges <= 0 || echoActiveForStep) return;
    soundEngine.playEcho();
    setEchoCharges((c) => c - 1);
    setEchoActiveForStep(true);
    setUsedEchoOnce(true);
  };

  const handleLifeRecovery = () => {
    if (!fusionBonuses.peerCollabUnlocked || recoveryUsed) return;
    soundEngine.playXp();
    setRecoveryUsed(true);
    setEnergy((e) => Math.min(100, e + fusionBonuses.energyRecoveryBoost));
  };

  const handleChoose = (choice) => {
    soundEngine.playClick();
    const nextTime = Math.max(0, time + choice.effects.time);
    const nextEnergy = Math.max(0, Math.min(100, energy + choice.effects.energy));
    const nextXp = dayXp + choice.effects.xp;
    const nextOpp = opportunities + choice.effects.opportunities;

    setTime(nextTime);
    setEnergy(nextEnergy);
    setDayXp(nextXp);
    setOpportunities(nextOpp);
    setLastOutcome(choice.summary);
    setEchoActiveForStep(false);

    if (dayIndex + 1 >= CAMPUS_SURVIVAL_DAYS.length) {
      soundEngine.playCorrect();
      setFinished(true);
    } else {
      setDayIndex((i) => i + 1);
    }
  };

  const skillEarned = 10 + opportunities * 2 + (energy >= 40 ? 4 : 0);
  const xpEarned = Math.max(45, Math.round(dayXp * 0.6));
  const coinsEarned = 35 + opportunities * 10;

  if (finished) {
    return (
      <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Campus Survival Summary">
        <div className="game-panel game-panel-narrow">
          <div className="panel-header">
            <div>
              <div className="zone-pill" style={{ backgroundColor: '#FBF0EC', color: '#8C4730', marginBottom: 6 }}>
                <Icon name="life" size={14} />
                <span>Day Simulation Complete</span>
              </div>
              <h2>Campus Survival Wrap-Up</h2>
            </div>
          </div>

          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
              <div style={{ padding: 14, borderRadius: 14, backgroundColor: '#FBF0EC', textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#8C4730' }}>{energy}%</div>
                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#4D5E58' }}>Final Energy</div>
              </div>
              <div style={{ padding: 14, borderRadius: 14, backgroundColor: '#E8F0EC', textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#3D6251' }}>{opportunities}</div>
                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#4D5E58' }}>Opportunities</div>
              </div>
              <div style={{ padding: 14, borderRadius: 14, backgroundColor: '#FCF4E8', textAlign: 'center' }}>
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: '#8D5B20' }}>+{skillEarned}</div>
                <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#4D5E58' }}>Life Skills Pts</div>
              </div>
            </div>
            <p style={{ fontSize: '0.94rem', color: '#4D5E58' }}>
              {energy >= 45
                ? 'Well-paced day! You secured key academic and social opportunities without burning out.'
                : 'You pushed hard today and earned opportunities, though low energy highlights why strategic rest matters.'}
            </p>
          </div>

          <div className="panel-footer" style={{ justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() =>
                onFinishZone({
                  zoneId: 'campus-survival',
                  skillId: 'life',
                  skillPoints: skillEarned,
                  xp: xpEarned,
                  coins: coinsEarned,
                  clearedChallengeIds: CAMPUS_SURVIVAL_DAYS.map((d) => d.id),
                  achievementIds: usedEchoOnce ? ['first-steps', 'echo-seer'] : ['first-steps'],
                })
              }
            >
              <span>Collect +{xpEarned} XP & Return</span>
              <Icon name="arrow-right" size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Campus Survival Simulation">
      <div className="game-panel">
        <div className="panel-header">
          <div>
            <div className="zone-pill" style={{ backgroundColor: '#FBF0EC', color: '#8C4730', marginBottom: 6 }}>
              <Icon name="life" size={14} />
              <span>{current.period} · Block {dayIndex + 1}/{CAMPUS_SURVIVAL_DAYS.length}</span>
            </div>
            <h2>{current.title}</h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={echoCharges <= 0 || echoActiveForStep}
              onClick={handleActivateEcho}
              style={{
                backgroundColor: echoActiveForStep ? '#F1F0FA' : '#FFFFFF',
                borderColor: '#B9B5E8',
                color: '#5C569E',
              }}
            >
              <Icon name="echo" size={16} color="#5C569E" />
              <span>Future Echo ({echoCharges})</span>
            </button>

            {fusionBonuses.peerCollabUnlocked && !recoveryUsed && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleLifeRecovery}
                style={{ borderColor: '#527D69', color: '#3D6251' }}
              >
                <span>+{fusionBonuses.energyRecoveryBoost} Energy Recovery</span>
              </button>
            )}

            <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Exit Campus Survival">
              <Icon name="close" size={16} />
            </button>
          </div>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Live Day Resource Bar */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
            <div style={{ padding: '10px 14px', borderRadius: 14, backgroundColor: '#F5F4EF' }}>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#5A6B65' }}>Time Left</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>{time} hrs</div>
            </div>
            <div style={{ padding: '10px 14px', borderRadius: 14, backgroundColor: '#FBF0EC' }}>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#8C4730' }}>Energy</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>{energy}%</div>
            </div>
            <div style={{ padding: '10px 14px', borderRadius: 14, backgroundColor: '#E8F0EC' }}>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#3D6251' }}>Day XP</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>+{dayXp}</div>
            </div>
            <div style={{ padding: '10px 14px', borderRadius: 14, backgroundColor: '#EDF5FC' }}>
              <div style={{ fontSize: '0.74rem', fontWeight: 700, color: '#2E648F' }}>Opportunities</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>{opportunities}</div>
            </div>
          </div>

          {lastOutcome && (
            <div style={{ fontSize: '0.86rem', color: '#4D5E58', backgroundColor: '#F9F8F4', padding: '10px 14px', borderRadius: 12 }}>
              <strong>Previous block:</strong> {lastOutcome}
            </div>
          )}

          <p style={{ fontSize: '1.05rem', fontWeight: 600, color: '#24342F', lineHeight: 1.55 }}>{current.situation}</p>

          {/* Future Echo Translucent Banner */}
          {echoActiveForStep && (
            <div
              style={{
                padding: '12px 16px',
                borderRadius: 14,
                backgroundColor: '#F1F0FA',
                border: '1.5px solid #B9B5E8',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                color: '#5C569E',
                fontSize: '0.88rem',
                fontWeight: 700,
                animation: 'echoShimmer 2.4s ease-in-out infinite',
              }}
            >
              <Icon name="echo" size={18} color="#5C569E" />
              <span>
                Future Echo Active — Lavender projection silhouettes reveal deterministic consequences for each path.
              </span>
            </div>
          )}

          {/* Decision Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {current.choices.map((choice) => {
              const lockedByFusion = choice.requiresCollab && !fusionBonuses.peerCollabUnlocked;
              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={lockedByFusion}
                  onClick={() => handleChoose(choice)}
                  style={{
                    textAlign: 'left',
                    padding: '16px 18px',
                    borderRadius: 16,
                    backgroundColor: echoActiveForStep ? '#F7F6FD' : '#FFFFFF',
                    border: `1.5px solid ${echoActiveForStep ? '#B9B5E8' : 'rgba(36, 52, 47, 0.16)'}`,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 16,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.97rem', color: '#24342F' }}>{choice.label}</div>
                    {lockedByFusion && (
                      <div style={{ fontSize: '0.78rem', color: '#8C4730', marginTop: 4, fontWeight: 700 }}>
                        Requires Life Skills Level 1 (Skill Fusion)
                      </div>
                    )}
                    {echoActiveForStep && !lockedByFusion && (
                      <div style={{ fontSize: '0.82rem', color: '#5C569E', marginTop: 6, fontWeight: 700 }}>
                        Echo Projection: Time {choice.effects.time}h · Energy {choice.effects.energy >= 0 ? `+${choice.effects.energy}` : choice.effects.energy}% · XP +{choice.effects.xp} · Opp +{choice.effects.opportunities}
                      </div>
                    )}
                  </div>

                  {echoActiveForStep && !lockedByFusion && (
                    /* Subtle translucent Future Echo silhouette */
                    <svg width="34" height="34" viewBox="0 0 34 34" opacity="0.7" aria-hidden="true">
                      <circle cx="17" cy="10" r="5" fill="#B9B5E8" />
                      <path d="M9 28c1-7 4-10 8-10s7 3 8 10" fill="#B9B5E8" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="panel-footer">
          <span style={{ fontSize: '0.83rem', color: '#5A6B65' }}>
            Tip: Use Future Echo before critical choices to preview deterministic outcomes.
          </span>
        </div>
      </div>
    </div>
  );
}
