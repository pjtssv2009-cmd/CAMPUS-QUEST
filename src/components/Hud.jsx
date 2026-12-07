import React from 'react';
import { AvatarPortrait } from './StudentAvatar';
import { Icon } from './Icons';
import { getSkillFusionBonuses, getXpLevel } from '../data/skills';

export function Hud({
  profile,
  soundEnabled,
  onToggleSound,
  onOpenSkillFusion,
  onOpenLeaderboard,
  onOpenPause,
  onToggleFullscreen,
}) {
  const xpInfo = getXpLevel(profile.xp);
  const fusion = getSkillFusionBonuses(profile.skills);
  const completedCount = profile.completedZones.length;

  return (
    <header
      style={{
        position: 'fixed',
        top: 16,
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
      {/* Left Floating Player Capsule */}
      <div
        style={{
          pointerEvents: 'auto',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          backgroundColor: '#FFFFFF',
          border: '1.5px solid rgba(36, 52, 47, 0.12)',
          borderRadius: '999px',
          padding: '7px 18px 7px 8px',
          boxShadow: '0 8px 24px rgba(36, 52, 47, 0.08)',
        }}
      >
        <AvatarPortrait avatarId={profile.avatarId} size={42} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontWeight: 800, fontSize: '0.94rem', color: '#24342F' }}>
              {profile.username}
            </span>
            <span
              style={{
                backgroundColor: '#E8F0EC',
                color: '#3D6251',
                fontSize: '0.72rem',
                fontWeight: 800,
                padding: '2px 8px',
                borderRadius: '999px',
              }}
            >
              LV {xpInfo.level}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div
              style={{
                width: 96,
                height: 6,
                backgroundColor: '#ECEAE1',
                borderRadius: '999px',
                overflow: 'hidden',
              }}
              aria-label={`XP progress ${xpInfo.currentXpInLevel} of ${xpInfo.xpForNextLevel}`}
            >
              <div
                style={{
                  width: `${xpInfo.pct}%`,
                  height: '100%',
                  backgroundColor: '#527D69',
                  borderRadius: '999px',
                  transition: 'width 0.3s ease',
                }}
              />
            </div>
            <span style={{ fontSize: '0.73rem', fontWeight: 700, color: '#5A6B65' }}>
              {profile.xp} XP
            </span>
          </div>
        </div>

        <div
          style={{
            height: 26,
            width: 1,
            backgroundColor: 'rgba(36, 52, 47, 0.12)',
            margin: '0 2px',
          }}
        />

        {/* Coins */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span
            style={{
              width: 26,
              height: 26,
              borderRadius: '50%',
              backgroundColor: '#FCF4E8',
              color: '#8D5B20',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="coin" size={15} />
          </span>
          <span style={{ fontWeight: 800, fontSize: '0.9rem', color: '#24342F' }}>
            {profile.coins}
          </span>
        </div>
      </div>

      {/* Right Floating Action & Progress Controls */}
      <div
        style={{
          pointerEvents: 'auto',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          flexWrap: 'wrap',
          justifyContent: 'flex-end',
        }}
      >
        {/* Campus Progress Pill */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1.5px solid rgba(36, 52, 47, 0.12)',
            borderRadius: '999px',
            padding: '8px 15px',
            boxShadow: '0 6px 18px rgba(36, 52, 47, 0.06)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: '0.82rem',
            fontWeight: 700,
            color: '#24342F',
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: '50%',
              backgroundColor: completedCount === 5 ? '#527D69' : '#E8B77C',
            }}
          />
          <span>Zones {completedCount}/5</span>
        </div>

        {/* Skill Fusion Constellation Trigger */}
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onOpenSkillFusion}
          style={{
            borderColor: fusion.unlockedCount > 0 ? '#527D69' : undefined,
            backgroundColor: '#FFFFFF',
          }}
        >
          <Icon name="fusion" size={16} color="#527D69" />
          <span>Skill Fusion</span>
          <span
            style={{
              backgroundColor: '#E8F0EC',
              color: '#3D6251',
              borderRadius: '999px',
              padding: '1px 7px',
              fontSize: '0.74rem',
              fontWeight: 800,
            }}
          >
            {fusion.synergyTier}
          </span>
        </button>

        {/* Leaderboard Button */}
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onOpenLeaderboard}
          aria-label="Open Local Leaderboard and Achievements"
        >
          <Icon name="trophy" size={16} color="#8D5B20" />
          <span>Ranks</span>
        </button>

        {/* Sound Toggle */}
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}
          style={{ padding: '8px 11px' }}
        >
          <Icon name={soundEnabled ? 'sound-on' : 'sound-off'} size={16} />
        </button>

        {/* Fullscreen */}
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onToggleFullscreen}
          aria-label="Toggle fullscreen"
          style={{ padding: '8px 11px' }}
        >
          <Icon name="fullscreen" size={16} />
        </button>

        {/* Pause / Menu */}
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onOpenPause}
          aria-label="Pause Menu"
          style={{ padding: '8px 12px' }}
        >
          <Icon name="pause" size={16} />
        </button>
      </div>
    </header>
  );
}
