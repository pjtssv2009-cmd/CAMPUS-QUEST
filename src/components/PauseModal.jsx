import React from 'react';
import { AvatarPortrait } from './StudentAvatar';
import { getXpLevel } from '../data/skills';
import { Icon } from './Icons';

export function PauseModal({
  profile,
  onResume,
  onOpenHowToPlay,
  onOpenSettings,
  onReturnToMenu,
  onResetProfile,
}) {
  const xpInfo = getXpLevel(profile.xp);

  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Game Paused">
      <div className="game-panel game-panel-narrow">
        <div className="panel-header">
          <div>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#5A6B65', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
              Paused
            </div>
            <h2>Explorer Profile & Menu</h2>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onResume}>
            Resume
          </button>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: 16, borderRadius: 18, backgroundColor: '#F5F4EF' }}>
            <AvatarPortrait avatarId={profile.avatarId} size={60} />
            <div>
              <h3 style={{ fontSize: '1.15rem' }}>{profile.username}</h3>
              <div style={{ fontSize: '0.86rem', color: '#4D5E58', marginTop: 2 }}>
                Level {xpInfo.level} · {profile.xp} XP · {profile.coins} Coins · {profile.completedMissions.length}/7 Missions
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button type="button" className="btn btn-primary" onClick={onResume}>
              Resume Campus Exploration
            </button>
            <button type="button" className="btn btn-secondary" onClick={onOpenHowToPlay}>
              How to Play & Controls
            </button>
            <button type="button" className="btn btn-secondary" onClick={onOpenSettings}>
              Graphics & Audio Settings
            </button>
            <button type="button" className="btn btn-secondary" onClick={onReturnToMenu}>
              Save & Return to Main Menu
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onResetProfile}
              style={{ color: '#8C4730', borderColor: '#D99A83' }}
            >
              Reset Local Profile & Start Fresh
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
