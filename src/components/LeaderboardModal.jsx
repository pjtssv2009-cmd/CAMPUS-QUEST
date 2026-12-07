import React, { useState } from 'react';
import { ACHIEVEMENTS } from '../data/achievements';
import { CAMPUS_LOCATIONS } from '../data/campusWorld';
import { AvatarPortrait } from './StudentAvatar';
import { Icon } from './Icons';

export function LeaderboardModal({ leaderboard, profile, onClose }) {
  const [tab, setTab] = useState('ranks'); // 'ranks' | 'missions' | 'achievements'
  const unlocked = profile?.achievements || [];

  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Leaderboard and Records">
      <div className="game-panel">
        <div className="panel-header">
          <div>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#8D5B20', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
              Local Device Records
            </div>
            <h2>Leaderboard & Campus Restoration</h2>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            <Icon name="close" size={16} />
            <span>Close</span>
          </button>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button type="button" className={tab === 'ranks' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'} onClick={() => setTab('ranks')}>
              Local Leaderboard ({leaderboard.length})
            </button>
            {profile && (
              <button type="button" className={tab === 'missions' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'} onClick={() => setTab('missions')}>
                Mission Status ({profile.completedMissions.length}/7)
              </button>
            )}
            <button type="button" className={tab === 'achievements' ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'} onClick={() => setTab('achievements')}>
              Achievements ({unlocked.length}/{ACHIEVEMENTS.length})
            </button>
          </div>

          {tab === 'ranks' && (
            <>
              <p style={{ fontSize: '0.85rem', color: '#5A6B65' }}>
                Local browser records from completed Knowledge Showdowns and Festival Restorations (not a global online ranking).
              </p>
              {leaderboard.length === 0 ? (
                <div style={{ padding: 28, borderRadius: 16, backgroundColor: '#F5F4EF', textAlign: 'center', color: '#5A6B65' }}>
                  No local scores recorded yet. Complete Knowledge Showdown or restore the Innovation Festival!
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
                        border: '1px solid rgba(36,52,47,0.1)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <span style={{ fontWeight: 800, width: 26, color: '#527D69' }}>#{idx + 1}</span>
                        <AvatarPortrait avatarId={entry.avatarId} size={38} />
                        <div>
                          <div style={{ fontWeight: 800 }}>{entry.username}</div>
                          <div style={{ fontSize: '0.78rem', color: '#5A6B65' }}>{entry.mode}</div>
                        </div>
                      </div>
                      <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>{entry.score} pts</div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'missions' && profile && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 10 }}>
              {CAMPUS_LOCATIONS.map((loc) => {
                const done = profile.completedMissions.includes(loc.missionId);
                const best = profile.bestScores[loc.missionId] || 0;
                return (
                  <div
                    key={loc.id}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 14,
                      backgroundColor: done ? '#ECF6EA' : '#F5F4EF',
                      border: `1px solid ${done ? '#527D69' : 'rgba(36,52,47,0.1)'}`,
                    }}
                  >
                    <div style={{ fontWeight: 800, fontSize: '0.94rem' }}>{loc.missionTitle}</div>
                    <div style={{ fontSize: '0.78rem', color: '#4D5E58', marginTop: 2 }}>
                      {done ? loc.restoredDesc : loc.crisisDesc}
                    </div>
                    <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#527D69', marginTop: 4 }}>
                      {done ? `Restored · Best Score: ${best}` : 'Crisis Active'}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'achievements' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 12 }}>
              {ACHIEVEMENTS.map((ach) => {
                const earned = unlocked.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    style={{
                      padding: '14px 16px',
                      borderRadius: 16,
                      backgroundColor: earned ? ach.soft : '#F5F4EF',
                      border: `1.5px solid ${earned ? ach.accent : 'rgba(36,52,47,0.08)'}`,
                      opacity: earned ? 1 : 0.62,
                      display: 'flex',
                      gap: 12,
                      alignItems: 'center',
                    }}
                  >
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        backgroundColor: '#FFFFFF',
                        color: earned ? ach.accent : '#62736C',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Icon name={earned ? 'check' : 'lock'} size={15} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: '0.92rem' }}>{ach.title}</div>
                      <div style={{ fontSize: '0.78rem', color: '#4D5E58' }}>{ach.description}</div>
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
