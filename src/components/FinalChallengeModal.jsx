import React, { useState } from 'react';
import {
  FINAL_CHALLENGE_STAGES,
  FINAL_QUOTES_MESSAGE,
  evaluateFinalEnding,
} from '../data/finalChallenge';
import { SKILL_DEFINITIONS, getSkillLevel, getXpLevel } from '../data/skills';
import { ACHIEVEMENTS } from '../data/achievements';
import { Icon } from './Icons';
import { soundEngine } from '../audio/soundEngine';

export function FinalChallengeModal({
  profile,
  fusionBonuses,
  onCompleteFinale,
  onReplayCampus,
  onClose,
}) {
  const [stageIdx, setStageIdx] = useState(0);
  const [totals, setTotals] = useState({ balance: 0, academic: 0, resilience: 0 });
  const [feedback, setFeedback] = useState(null);
  const [ending, setEnding] = useState(null);

  const stage = FINAL_CHALLENGE_STAGES[stageIdx];

  const isChoiceUnlocked = (choice) => {
    if (!choice.requiredSkill) return true;
    return Object.entries(choice.requiredSkill).every(
      ([skillId, reqLv]) => (fusionBonuses.levels[skillId] || 0) >= reqLv
    );
  };

  const handleChoose = (choice) => {
    if (feedback) return;
    if (choice.requiredSkill) {
      soundEngine.playSkillUp();
    } else {
      soundEngine.playClick();
    }

    const nextTotals = {
      balance: totals.balance + choice.points.balance,
      academic: totals.academic + choice.points.academic,
      resilience: totals.resilience + choice.points.resilience,
    };
    setTotals(nextTotals);
    setFeedback({ text: choice.feedback, nextTotals });
  };

  const handleNext = () => {
    soundEngine.playClick();
    if (stageIdx + 1 >= FINAL_CHALLENGE_STAGES.length) {
      soundEngine.playAchievement();
      const computedEnding = evaluateFinalEnding({
        totals,
        skills: profile.skills,
      });
      const finalScore =
        totals.balance * 45 +
        totals.academic * 30 +
        totals.resilience * 25 +
        Object.values(profile.skills).reduce((a, b) => a + b, 0) * 5;

      setEnding({ ...computedEnding, finalScore });
      onCompleteFinale({
        ending: computedEnding,
        finalScore,
      });
    } else {
      setStageIdx((i) => i + 1);
      setFeedback(null);
    }
  };

  if (ending) {
    const xpInfo = getXpLevel(profile.xp);
    return (
      <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Ultimate Student Challenge Ending">
        <div className="game-panel game-panel-wide">
          <div className="panel-header">
            <div>
              <div className="zone-pill" style={{ backgroundColor: ending.softColor, color: ending.badgeColor, marginBottom: 6 }}>
                <Icon name="trophy" size={14} />
                <span>Ultimate Student Challenge Complete</span>
              </div>
              <h2 style={{ fontSize: '1.65rem' }}>{ending.title}</h2>
            </div>
            <div
              style={{
                padding: '8px 16px',
                borderRadius: '999px',
                backgroundColor: '#E8F0EC',
                color: '#3D6251',
                fontWeight: 800,
              }}
            >
              Final Score: {ending.finalScore}
            </div>
          </div>

          <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <p style={{ fontSize: '1.02rem', color: '#24342F', fontWeight: 600 }}>{ending.summary}</p>

            {/* Required Closing Message */}
            <div
              style={{
                padding: '16px 20px',
                borderRadius: 16,
                backgroundColor: '#F5F4EF',
                borderLeft: '4px solid #527D69',
                fontFamily: 'Plus Jakarta Sans, sans-serif',
                fontSize: '1.06rem',
                fontWeight: 800,
                color: '#24342F',
              }}
            >
              “{FINAL_QUOTES_MESSAGE}”
            </div>

            {/* Stats & Skill Breakdown */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
              <div style={{ padding: 14, borderRadius: 14, backgroundColor: '#F5F4EF', textAlign: 'center' }}>
                <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>Lv {xpInfo.level}</div>
                <div style={{ fontSize: '0.78rem', color: '#5A6B65' }}>{profile.xp} Total XP</div>
              </div>
              <div style={{ padding: 14, borderRadius: 14, backgroundColor: '#FCF4E8', textAlign: 'center' }}>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#8D5B20' }}>{profile.coins}</div>
                <div style={{ fontSize: '0.78rem', color: '#5A6B65' }}>Coins Earned</div>
              </div>
              <div style={{ padding: 14, borderRadius: 14, backgroundColor: '#E8F0EC', textAlign: 'center' }}>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#3D6251' }}>
                  {profile.achievements.length}/{ACHIEVEMENTS.length}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#5A6B65' }}>Achievements</div>
              </div>
              <div style={{ padding: 14, borderRadius: 14, backgroundColor: '#F1F0FA', textAlign: 'center' }}>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#5C569E' }}>
                  {fusionBonuses.synergyTier}
                </div>
                <div style={{ fontSize: '0.78rem', color: '#5A6B65' }}>Skill Fusion</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10 }}>
              {SKILL_DEFINITIONS.map((sk) => {
                const pts = profile.skills[sk.id] || 0;
                const lv = getSkillLevel(pts);
                return (
                  <div
                    key={sk.id}
                    style={{
                      padding: 12,
                      borderRadius: 14,
                      backgroundColor: sk.softColor,
                      border: `1px solid ${sk.color}`,
                      textAlign: 'center',
                    }}
                  >
                    <div style={{ fontSize: '0.76rem', fontWeight: 800, color: sk.deepColor }}>{sk.name}</div>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, marginTop: 4 }}>Lv {lv}</div>
                    <div style={{ fontSize: '0.72rem', color: '#4D5E58' }}>{pts} pts</div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="panel-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Keep Exploring Campus
            </button>
            <button type="button" className="btn btn-primary" onClick={onReplayCampus}>
              Start New Journey (Replay)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Ultimate Student Challenge">
      <div className="game-panel">
        <div className="panel-header">
          <div>
            <div className="zone-pill" style={{ backgroundColor: '#E8F0EC', color: '#3D6251', marginBottom: 6 }}>
              <Icon name="spark" size={14} />
              <span>Ultimate Capstone Challenge · {stageIdx + 1} of {FINAL_CHALLENGE_STAGES.length}</span>
            </div>
            <h2>{stage.title}</h2>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose} aria-label="Close Final Challenge">
            <Icon name="close" size={16} />
          </button>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <p style={{ fontSize: '1.06rem', fontWeight: 600, color: '#24342F', lineHeight: 1.55 }}>{stage.context}</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {stage.choices.map((choice) => {
              const unlocked = isChoiceUnlocked(choice);
              const isFusion = Boolean(choice.requiredSkill);
              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={!unlocked || Boolean(feedback)}
                  onClick={() => handleChoose(choice)}
                  style={{
                    textAlign: 'left',
                    padding: '16px 18px',
                    borderRadius: 16,
                    backgroundColor: isFusion && unlocked ? '#E8F0EC' : '#FFFFFF',
                    border: `1.5px solid ${isFusion && unlocked ? '#527D69' : 'rgba(36, 52, 47, 0.16)'}`,
                    opacity: unlocked ? 1 : 0.52,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.96rem', color: '#24342F' }}>{choice.label}</span>
                    {isFusion && (
                      <span
                        style={{
                          padding: '3px 10px',
                          borderRadius: '999px',
                          backgroundColor: unlocked ? '#527D69' : '#ECEAE1',
                          color: unlocked ? '#FFFFFF' : '#5A6B65',
                          fontSize: '0.72rem',
                          fontWeight: 800,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {unlocked ? 'Skill Fusion Unlocked' : 'Requires Skill Lv 1'}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {feedback && (
            <div
              style={{
                padding: '14px 18px',
                borderRadius: 14,
                backgroundColor: '#ECF6EA',
                border: '1.5px solid #527D69',
                fontWeight: 600,
                fontSize: '0.93rem',
              }}
            >
              {feedback.text}
            </div>
          )}
        </div>

        <div className="panel-footer">
          <span style={{ fontSize: '0.84rem', color: '#5A6B65' }}>
            Your accumulated Skill Fusion levels shape available capstone paths.
          </span>
          {feedback && (
            <button type="button" className="btn btn-primary" onClick={handleNext}>
              <span>{stageIdx + 1 >= FINAL_CHALLENGE_STAGES.length ? 'Reveal Outcome' : 'Next Stage'}</span>
              <Icon name="arrow-right" size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
