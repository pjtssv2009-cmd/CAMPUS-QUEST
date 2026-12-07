import React from 'react';
import { AvatarPortrait } from './StudentAvatar';
import { Icon } from './Icons';
import { getSkillFusionBonuses, getXpLevel } from '../data/skills';

export function Hud({
  profile,
  coreClearedCount,
  soundEnabled,
  onToggleSound,
  onOpenSkillFusion,
  onOpenLeaderboard,
  onOpenSettings,
  onOpenPause,
  onToggleFullscreen,
}) {
  const xpInfo = getXpLevel(profile.xp);
  const fusion = getSkillFusionBonuses(profile.skills);

  return (
    <header
      style={{
        position: 'fixed',
        top: 14,
        left: 20,
        right: 20,
        zIndex: 25,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        pointerEvents: 'none',
      }}
    >
      {/* Left Player Capsule */}
      <div
        style={{
          pointerEvents: 'auto',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          backgroundColor: '#FFFFFF',
          border: '1.5px solid rgba(36, 52, 47, 0.12)',
          borderRadius: '999px',
          padding: '6px 18px 6px 8px',
          boxShadow: '0 8px 24px rgba(36, 52, 47, 0.08)',
        }}
      >
        <AvatarPortrait avatarId={profile.avatarId} size={42} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontWeight: 800, fontSize: '0.94rem', color: '#24342F' }}>{profile.username}</span>
            <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#3D6251' }}>LV {xpInfo.level}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 92, height: 6, backgroundColor: '#ECEAE1', borderRadius: '999px', overflow: 'hidden' }}>
              <div style={{ width: `${xpInfo.pct}%`, height: '100%', backgroundColor: '#527D69', transition: 'width 0.3s ease' }} />
            </div>
            <span style={{ fontSize: '0.73rem', fontWeight: 700, color: '#5A6B65' }}>{profile.xp} XP</span>
          </div>
        </div>

        <div style={{ height: 24, width: 1, backgroundColor: 'rgba(36, 52, 47, 0.12)' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              backgroundColor: '#FCF4E8',
              color: '#8D5B20',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="coin" size={14} />
          </span>
          <span style={{ fontWeight: 800, fontSize: '0.9rem' }}>{profile.coins}</span>
        </div>
      </div>

      {/* Right Floating Controls */}
      <div style={{ pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1.5px solid rgba(36, 52, 47, 0.12)',
            borderRadius: '999px',
            padding: '7px 14px',
            fontSize: '0.82rem',
            fontWeight: 700,
          }}
        >
          Core {coreClearedCount}/6 · All {profile.completedGames.length}/10
        </div>

        <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenSkillFusion}>
          <Icon name="fusion" size={16} color="#527D69" />
          <span>Skill Fusion ({fusion.synergyTier})</span>
        </button>

        <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenLeaderboard} aria-label="Open Leaderboard and Achievements">
          <Icon name="trophy" size={16} color="#8D5B20" />
          <span>Records</span>
        </button>

        <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenSettings}>
          Settings
        </button>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
          style={{ padding: '8px 10px' }}
        >
          <Icon name={soundEnabled ? 'sound-on' : 'sound-off'} size={16} />
        </button>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onToggleFullscreen}
          aria-label="Toggle fullscreen"
          style={{ padding: '8px 10px' }}
        >
          <Icon name="fullscreen" size={16} />
        </button>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onOpenPause}
          aria-label="Pause Menu"
          style={{ padding: '8px 10px' }}
        >
          <Icon name="pause" size={16} />
        </button>
      </div>
    </header>
  );
}
