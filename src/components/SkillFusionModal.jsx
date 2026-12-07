import React, { useState } from 'react';
import {
  SKILL_DEFINITIONS,
  getSkillFusionBonuses,
  getSkillProgress,
} from '../data/skills';
import { Icon } from './Icons';

export function SkillFusionModal({ skills, onClose }) {
  const [selectedId, setSelectedId] = useState(SKILL_DEFINITIONS[0].id);
  const bonuses = getSkillFusionBonuses(skills);
  const activeSkill = SKILL_DEFINITIONS.find((s) => s.id === selectedId) || SKILL_DEFINITIONS[0];
  const activeProgress = getSkillProgress(skills[activeSkill.id] || 0);

  // Pentagon coordinates around center (190, 180) with radius 122
  const cx = 190;
  const cy = 175;
  const radius = 118;
  const nodes = SKILL_DEFINITIONS.map((skill, idx) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / 5;
    return {
      ...skill,
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius,
      progress: getSkillProgress(skills[skill.id] || 0),
    };
  });

  // Cross-links illustrating functional synergies between skills
  const fusionLinks = [
    [0, 2], // Intelligence -> Knowledge Battle
    [2, 0], // Knowledge -> Brain Arena
    [1, 3], // Career <-> Finance
    [3, 4], // Finance <-> Life
    [4, 1], // Life <-> Career
    [0, 1],
    [2, 4],
  ];

  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Skill Fusion Matrix">
      <div className="game-panel game-panel-wide">
        <div className="panel-header">
          <div>
            <div className="zone-pill" style={{ backgroundColor: '#E8F0EC', color: '#3D6251', marginBottom: 6 }}>
              <Icon name="fusion" size={14} />
              <span>Skill Fusion Constellation</span>
            </div>
            <h2 style={{ fontSize: '1.45rem' }}>Interconnected Campus Mastery</h2>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose} aria-label="Close Skill Fusion">
            <Icon name="close" size={16} />
            <span>Close</span>
          </button>
        </div>

        <div
          className="panel-body"
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(320px, 390px) 1fr',
            gap: 28,
            alignItems: 'center',
          }}
        >
          {/* Left Circular Constellation SVG */}
          <div
            style={{
              backgroundColor: '#F5F4EF',
              borderRadius: 20,
              padding: 16,
              border: '1px solid rgba(36, 52, 47, 0.1)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <svg viewBox="0 0 380 350" style={{ width: '100%', maxWidth: 360 }}>
              {/* Outer concentric rings */}
              <circle cx={cx} cy={cy} r={radius} fill="none" stroke="rgba(82, 125, 105, 0.18)" strokeWidth="1.5" strokeDasharray="5 5" />
              <circle cx={cx} cy={cy} r={74} fill="none" stroke="rgba(82, 125, 105, 0.12)" strokeWidth="1.2" />

              {/* Fusion connection lines */}
              {fusionLinks.map(([aIdx, bIdx], i) => {
                const a = nodes[aIdx];
                const b = nodes[bIdx];
                const bothActive = a.progress.level >= 1 && b.progress.level >= 1;
                return (
                  <line
                    key={i}
                    x1={a.x}
                    y1={a.y}
                    x2={b.x}
                    y2={b.y}
                    stroke={bothActive ? '#527D69' : 'rgba(36, 52, 47, 0.12)'}
                    strokeWidth={bothActive ? 2.4 : 1.2}
                    strokeDasharray={bothActive ? undefined : '4 4'}
                  />
                );
              })}

              {/* Spokes to center core */}
              {nodes.map((node) => (
                <line
                  key={`spoke-${node.id}`}
                  x1={cx}
                  y1={cy}
                  x2={node.x}
                  y2={node.y}
                  stroke={node.progress.level >= 1 ? node.deepColor : 'rgba(36,52,47,0.14)'}
                  strokeWidth={node.progress.level >= 1 ? 2.5 : 1.3}
                />
              ))}

              {/* Center Fusion Core */}
              <circle cx={cx} cy={cy} r="38" fill="#FFFFFF" stroke="#527D69" strokeWidth="2.5" />
              <text x={cx} y={cy - 4} textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#527D69">
                SYNERGY
              </text>
              <text x={cx} y={cy + 11} textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#24342F">
                {bonuses.xpMultiplier}× XP
              </text>

              {/* 5 Skill Nodes */}
              {nodes.map((node) => {
                const isSelected = node.id === selectedId;
                const unlocked = node.progress.level >= 1;
                return (
                  <g
                    key={node.id}
                    style={{ cursor: 'pointer' }}
                    onClick={() => setSelectedId(node.id)}
                  >
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isSelected ? 34 : 29}
                      fill={unlocked ? node.color : '#FFFFFF'}
                      stroke={isSelected ? '#24342F' : node.deepColor}
                      strokeWidth={isSelected ? 3 : 1.8}
                    />
                    <text
                      x={node.x}
                      y={node.y - 2}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="800"
                      fill="#24342F"
                    >
                      Lv {node.progress.level}
                    </text>
                    <text
                      x={node.x}
                      y={node.y + 12}
                      textAnchor="middle"
                      fontSize="8.8"
                      fontWeight="700"
                      fill="#24342F"
                    >
                      {node.name.split(' ')[0]}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div style={{ textAlign: 'center', fontSize: '0.84rem', color: '#4D5E58', marginTop: 4 }}>
              Tier: <strong style={{ color: '#24342F' }}>{bonuses.synergyTier}</strong> ({bonuses.unlockedCount}/5 active)
            </div>
          </div>

          {/* Right Functional Breakdown */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* Selected Skill Detail */}
            <div
              style={{
                backgroundColor: activeSkill.softColor,
                border: `1.5px solid ${activeSkill.color}`,
                borderRadius: 18,
                padding: 20,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: activeSkill.deepColor, textTransform: 'uppercase' }}>
                    Trained in {activeSkill.zoneName}
                  </span>
                  <h3 style={{ fontSize: '1.25rem' }}>{activeSkill.name}</h3>
                </div>
                <span
                  style={{
                    backgroundColor: '#FFFFFF',
                    color: activeSkill.deepColor,
                    padding: '5px 12px',
                    borderRadius: '999px',
                    fontWeight: 800,
                    fontSize: '0.84rem',
                  }}
                >
                  Level {activeProgress.level} · {activeProgress.current} pts
                </span>
              </div>

              <p style={{ fontSize: '0.9rem', color: '#4D5E58', marginBottom: 12 }}>
                {activeSkill.shortDesc}
              </p>

              {/* Progress bar */}
              <div style={{ marginBottom: 14 }}>
                <div style={{ height: 8, backgroundColor: '#FFFFFF', borderRadius: 999, overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${activeProgress.pct}%`,
                      height: '100%',
                      backgroundColor: activeSkill.deepColor,
                      borderRadius: 999,
                    }}
                  />
                </div>
                <div style={{ fontSize: '0.78rem', color: '#4D5E58', marginTop: 4 }}>
                  {activeProgress.level >= 3
                    ? 'Mastery Rank Achieved (Level 3)'
                    : `Next functional tier at ${activeProgress.nextAt} pts (Lv 1 unlocks cross-zone bonus)`}
                </div>
              </div>

              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 12,
                  padding: '12px 14px',
                  border: '1px solid rgba(36, 52, 47, 0.08)',
                }}
              >
                <div style={{ fontSize: '0.78rem', fontWeight: 800, color: activeSkill.deepColor, marginBottom: 3 }}>
                  ACTIVE CROSS-CAMPUS FUSION EFFECT ({activeSkill.targetZone})
                </div>
                <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#24342F' }}>
                  {activeSkill.fusionEffect}
                </div>
                <div style={{ fontSize: '0.8rem', marginTop: 6, color: activeProgress.level >= 1 ? '#3C6A44' : '#62736C', fontWeight: 700 }}>
                  {activeProgress.level >= 1
                    ? 'Status: Active across gameplay modes'
                    : 'Status: Earn 12 skill points to activate'}
                </div>
              </div>
            </div>

            {/* Live Active Fusion Summary */}
            <div>
              <h4 style={{ fontSize: '0.92rem', marginBottom: 10, color: '#4D5E58' }}>
                Live Gameplay Modifiers Currently Applied
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
                <div style={{ padding: '10px 12px', borderRadius: 12, backgroundColor: '#F5F4EF', fontSize: '0.83rem' }}>
                  <strong>Timer Boost:</strong>{' '}
                  {bonuses.extraTimeSeconds > 0 ? `+${bonuses.extraTimeSeconds}s active` : 'Locked (Intel Lv 1)'}
                </div>
                <div style={{ padding: '10px 12px', borderRadius: 12, backgroundColor: '#F5F4EF', fontSize: '0.83rem' }}>
                  <strong>Academic Hints:</strong>{' '}
                  {bonuses.hintCharges > 0 ? `${bonuses.hintCharges} per arena` : 'Locked (Knowledge Lv 1)'}
                </div>
                <div style={{ padding: '10px 12px', borderRadius: 12, backgroundColor: '#F5F4EF', fontSize: '0.83rem' }}>
                  <strong>Expense Shield:</strong>{' '}
                  {bonuses.expenseDiscountRate > 0 ? `${Math.round(bonuses.expenseDiscountRate * 100)}% reduction` : 'Locked (Finance Lv 1)'}
                </div>
                <div style={{ padding: '10px 12px', borderRadius: 12, backgroundColor: '#F5F4EF', fontSize: '0.83rem' }}>
                  <strong>Interview & Energy:</strong>{' '}
                  {bonuses.careerRetryAvailable || bonuses.peerCollabUnlocked
                    ? [bonuses.careerRetryAvailable ? 'Retry' : '', bonuses.peerCollabUnlocked ? `+${bonuses.energyRecoveryBoost} Energy` : ''].filter(Boolean).join(' · ')
                    : 'Locked (Career / Life Lv 1)'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
