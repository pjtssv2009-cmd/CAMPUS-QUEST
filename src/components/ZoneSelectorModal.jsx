import React from 'react';
import { GAMES_REGISTRY } from '../data/campusMap';
import { Icon } from './Icons';

function GameThumb({ gameId, accent }) {
  return (
    <svg width="56" height="56" viewBox="0 0 56 56" fill="none" aria-hidden="true">
      <rect width="56" height="56" rx="14" fill="#F5F4EF" stroke={accent} strokeWidth="2" />
      {gameId === 'memory-matrix' && (
        <>
          <rect x="14" y="14" width="12" height="12" rx="3" fill={accent} />
          <rect x="30" y="14" width="12" height="12" rx="3" fill="#FFFFFF" stroke={accent} strokeWidth="1.5" />
          <rect x="14" y="30" width="12" height="12" rx="3" fill="#FFFFFF" stroke={accent} strokeWidth="1.5" />
          <rect x="30" y="30" width="12" height="12" rx="3" fill={accent} />
        </>
      )}
      {gameId === 'number-fusion' && (
        <text x="28" y="34" textAnchor="middle" fontSize="15" fontWeight="800" fill="#24342F">256</text>
      )}
      {gameId === 'circuit-master' && (
        <path d="M10 28 H28 V12 M28 28 H46" stroke="#2E648F" strokeWidth="4" strokeLinecap="round" />
      )}
      {gameId === 'shape-architect' && (
        <polygon points="28,12 44,42 12,42" fill={accent} stroke="#24342F" strokeWidth="1.6" />
      )}
      {gameId === 'campus-escape' && (
        <rect x="12" y="20" width="32" height="16" rx="4" fill="#E8B77C" stroke="#24342F" strokeWidth="1.6" />
      )}
      {gameId === 'route-genius' && (
        <path d="M14 40 V18 H30 V32 H42" stroke="#8D5B20" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {gameId === 'deadline-dash' && (
        <path d="M12 38 L24 20 L34 28 L44 16" stroke="#8C4730" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {gameId === 'tower-builder' && (
        <>
          <rect x="14" y="34" width="28" height="8" rx="2" fill="#527D69" />
          <rect x="18" y="24" width="20" height="8" rx="2" fill="#E8B77C" />
          <rect x="20" y="14" width="16" height="8" rx="2" fill="#A8CBE8" />
        </>
      )}
    </svg>
  );
}

export function ZoneSelectorModal({ building, profile, onSelectGame, onClose }) {
  const games = building.gameIds.map((id) => GAMES_REGISTRY[id]).filter(Boolean);

  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label={building.name}>
      <div className="game-panel game-panel-narrow">
        <div className="panel-header">
          <div>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: building.deepAccent, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
              {building.name}
            </div>
            <h2>Select a Challenge</h2>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            <Icon name="close" size={16} />
            <span>Close</span>
          </button>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {games.map((g) => {
            const done = profile.completedGames.includes(g.id);
            const best = profile.bestScores[g.id] || 0;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => onSelectGame(g.id)}
                style={{
                  textAlign: 'left',
                  padding: '16px 18px',
                  borderRadius: 18,
                  backgroundColor: done ? '#F5F9F6' : '#FFFFFF',
                  border: `1.5px solid ${done ? '#527D69' : 'rgba(36, 52, 47, 0.14)'}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 16,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <GameThumb gameId={g.id} accent={g.accent} />
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '1.02rem', color: '#24342F' }}>
                      {g.title} {done ? '· Cleared' : ''}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: '#4D5E58', marginTop: 2 }}>{g.shortDesc}</div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 700, color: g.deepAccent, marginTop: 4 }}>
                      Trains {g.skillName} · Personal Best: {best}
                    </div>
                  </div>
                </div>
                <Icon name="arrow-right" size={18} color="#527D69" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
