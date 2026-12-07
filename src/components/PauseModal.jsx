import React from 'react';
import { AvatarPortrait } from './StudentAvatar';
import { getXpLevel } from '../data/skills';
import { Icon } from './Icons';

export function PauseModal({
  profile,
  onResume,
  onOpenSkillFusion,
  onOpenLeaderboard,
  onOpenHowToPlay,
  onOpenSettings,
  onReturnToMenu,
  onResetProfile,
}) {
  const xpInfo = getXpLevel(profile.xp);

  return (
    <div className="overlay-backdrop" role="dialog" aria-modal="true" aria-label="Explorer Menu">
      <div className="game-panel game-panel-narrow">
        <div className="panel-header">
          <div>
            <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#64736C', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>
              Explorer Menu
            </div>
            <h2>Campus Status & Controls</h2>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onResume}>
            Resume
          </button>
        </div>

        <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: 14, borderRadius: 12, backgroundColor: '#F5F4EF' }}>
            <AvatarPortrait avatarId={profile.avatarId} size={56} />
            <div>
              <h3 style={{ fontSize: '1.12rem' }}>{profile.username}</h3>
              <div style={{ fontSize: '0.84rem', color: '#4D5E58', marginTop: 2 }}>
                Level {xpInfo.level} · {profile.xp} XP · {profile.coins} Coins · {profile.completedMissions.length}/7 Missions
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={onOpenSkillFusion}>
              <Icon name="fusion" size={16} color="#527D69" />
              <span>Skill Fusion</span>
            </button>
            <button type="button" className="btn btn-secondary" onClick={onOpenLeaderboard}>
              <Icon name="trophy" size={16} color="#8D5B20" />
              <span>Records & Badges</span>
            </button>
            <button type="button" className="btn btn-secondary" onClick={onOpenHowToPlay}>
              How to Play
            </button>
            <button type="button" className="btn btn-secondary" onClick={onOpenSettings}>
              Settings
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 6 }}>
            <button type="button" className="btn btn-primary" onClick={onResume}>
              Resume Exploration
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
              Reset Saved Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
