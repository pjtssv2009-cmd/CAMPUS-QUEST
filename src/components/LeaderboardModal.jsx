import React, { useState } from 'react';
import { ACHIEVEMENTS } from '../data/achievements';
import { AvatarPortrait } from './StudentAvatar';
import { Icon } from './Icons';

export function LeaderboardModal({ leaderboard, unlockedAchievements = [], onClose }) {
  const [tab, setTab] = useState('ranks'); // 'ranks' | 'achievements'

  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Local Leaderboard and Achievements">
      <div className="game-panel">
        <div className="panel-header">
          <div>
            <div className="zone-pill" style={{ backgroundColor: '#FCF4E8', color: '#8D5B20', marginBottom: 6 }}>
              <Icon name="trophy" size={14} />
              <span>Local Device Records</span>
            </div>
            <h2>Hall of Progress & Achievements</h2>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            <Icon name="close" size={16} />
            <span>Close</span>
          </button>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className={tab === 'ranks' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
              onClick={() => setTab('ranks')}
            >
              Local Leaderboard ({leaderboard.length})
            </button>
            <button
              type="button"
              className={tab === 'achievements' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
              onClick={() => setTab('achievements')}
            >
              Achievements ({unlockedAchievements.length}/{ACHIEVEMENTS.length})
            </button>
          </div>

          {tab === 'ranks' ? (
            <>
              <p style={{ fontSize: '0.85rem', color: '#5A6B65' }}>
                Scores below are recorded exclusively from completed Knowledge Battle matches and Ultimate Challenge runs on this browser.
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
                  No completed matches or capstone runs saved on this device yet. Compete in Knowledge Battle or finish the Ultimate Challenge to post your first score!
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
                        <AvatarPortrait avatarId={entry.avatarId} size={36} />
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
            </>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
              {ACHIEVEMENTS.map((ach) => {
                const earned = unlockedAchievements.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    style={{
                      padding: '14px 16px',
                      borderRadius: 16,
                      backgroundColor: earned ? ach.soft : '#F5F4EF',
                      border: `1.5px solid ${earned ? ach.accent : 'rgba(36, 52, 47, 0.08)'}`,
                      opacity: earned ? 1 : 0.6,
                      display: 'flex',
                      gap: 12,
                      alignItems: 'flex-start',
                    }}
                  >
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: '50%',
                        backgroundColor: '#FFFFFF',
                        color: earned ? ach.accent : '#62736C',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon name={earned ? 'check' : 'lock'} size={16} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.94rem', color: '#24342F' }}>{ach.title}</div>
                      <div style={{ fontSize: '0.8rem', color: '#4D5E58', marginTop: 3 }}>{ach.description}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
