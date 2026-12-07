import React from 'react';
import { AvatarPortrait } from './StudentAvatar';
import { Icon } from './Icons';

export function LeaderboardModal({ leaderboard, onClose }) {
  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Local Leaderboard">
      <div className="game-panel game-panel-narrow">
        <div className="panel-header">
          <div>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#8D5B20', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
              Local Device Records
            </div>
            <h2>Leaderboard</h2>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            <Icon name="close" size={16} />
            <span>Close</span>
          </button>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <p style={{ fontSize: '0.85rem', color: '#5A6B65' }}>
            Top runs recorded from completed Arena duels and Capstone Finale challenges on this browser.
          </p>

          {leaderboard.length === 0 ? (
            <div
              style={{
                padding: 32,
                borderRadius: 18,
                backgroundColor: '#F5F4EF',
                textAlign: 'center',
                color: '#5A6B65',
              }}
            >
              No completed runs recorded on this device yet. Play Knowledge Battle or finish the Capstone Spire to record your first score!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {leaderboard.map((entry, idx) => (
                <div
                  key={entry.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderRadius: 14,
                    backgroundColor: idx === 0 ? '#ECF6EA' : '#F9F8F4',
                    border: '1px solid rgba(36, 52, 47, 0.1)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontWeight: 800, width: 26, color: '#527D69' }}>#{idx + 1}</span>
                    <AvatarPortrait avatarId={entry.avatarId} size={38} />
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>{entry.username}</div>
                      <div style={{ fontSize: '0.78rem', color: '#5A6B65' }}>
                        {entry.mode}
                        {entry.endingTitle ? ` · ${entry.endingTitle}` : ''}
                      </div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#24342F' }}>{entry.score} pts</div>
                    <div style={{ fontSize: '0.74rem', color: '#5A6B65' }}>
                      {new Date(entry.recordedAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
