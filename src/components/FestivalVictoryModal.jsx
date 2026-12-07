import React from 'react';
import { ACHIEVEMENTS } from '../data/achievements';
import { ALL_MISSION_IDS } from '../data/campusWorld';

export function FestivalVictoryModal({ profile, onKeepExploring, onReplay }) {
  const totalScore = Object.values(profile.bestScores || {}).reduce((a, b) => a + b, 0);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 45,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        padding: 28,
        pointerEvents: 'none',
      }}
    >
      <div
        className="game-panel"
        style={{
          pointerEvents: 'auto',
          maxWidth: 760,
          backgroundColor: 'rgba(255, 255, 255, 0.96)',
        }}
      >
        <div className="panel-header">
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#527D69', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>
              Innovation Festival Launched
            </div>
            <h2 style={{ fontSize: '1.85rem' }}>CAMPUS RESTORED</h2>
          </div>

          <svg width="56" height="56" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <path d="M18 14h28v16c0 9-6 15-14 15s-14-6-14-15V14Z" fill="#E8B77C" stroke="#24342F" strokeWidth="2.2" />
            <path d="M18 18H10c0 8 3 12 8 13M46 18h8c0 8-3 12-8 13" stroke="#24342F" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="28" y="45" width="8" height="8" fill="#E8B77C" stroke="#24342F" strokeWidth="2" />
            <rect x="20" y="53" width="24" height="5" rx="2.5" fill="#527D69" stroke="#24342F" strokeWidth="2" />
          </svg>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <p style={{ fontSize: '1.08rem', fontWeight: 800, color: '#24342F' }}>
            One student. Many skills. One extraordinary achievement.
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
            <div style={{ padding: 12, borderRadius: 14, backgroundColor: '#F5F4EF', textAlign: 'center' }}>
              <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>{totalScore}</div>
              <div style={{ fontSize: '0.76rem', color: '#5A6B65' }}>Total Score</div>
            </div>
            <div style={{ padding: 12, borderRadius: 14, backgroundColor: '#ECF6EA', textAlign: 'center' }}>
              <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#3C6A44' }}>
                {profile.completedMissions.length}/{ALL_MISSION_IDS.length}
              </div>
              <div style={{ fontSize: '0.76rem', color: '#5A6B65' }}>Missions Restored</div>
            </div>
            <div style={{ padding: 12, borderRadius: 14, backgroundColor: '#FCF4E8', textAlign: 'center' }}>
              <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#8D5B20' }}>{profile.coins}</div>
              <div style={{ fontSize: '0.76rem', color: '#5A6B65' }}>Coins · {profile.xp} XP</div>
            </div>
            <div style={{ padding: 12, borderRadius: 14, backgroundColor: '#F1F0FA', textAlign: 'center' }}>
              <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#5C569E' }}>
                {profile.achievements.length}/{ACHIEVEMENTS.length}
              </div>
              <div style={{ fontSize: '0.76rem', color: '#5A6B65' }}>Achievements</div>
            </div>
          </div>
        </div>

        <div className="panel-footer">
          <button type="button" className="btn btn-secondary" onClick={onKeepExploring}>
            Explore Restored Campus
          </button>
          <button type="button" className="btn btn-primary" onClick={onReplay}>
            Replay Adventure
          </button>
        </div>
      </div>
    </div>
  );
}
