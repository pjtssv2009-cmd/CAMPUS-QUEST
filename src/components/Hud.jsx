import React from 'react';
import { AvatarPortrait } from './StudentAvatar';
import { Icon } from './Icons';
import { getSkillFusionBonuses, getXpLevel } from '../data/skills';
import { ALL_MISSION_IDS, CAMPUS_LOCATIONS } from '../data/campusWorld';

export function Hud({
  profile,
  soundEnabled,
  festivalUnlocked,
  onToggleSound,
  onOpenSkillFusion,
  onOpenLeaderboard,
  onOpenSettings,
  onOpenPause,
}) {
  const xpInfo = getXpLevel(profile.xp);
  const fusion = getSkillFusionBonuses(profile.skills);
  const nextPending = CAMPUS_LOCATIONS.find((l) => !profile.completedMissions.includes(l.missionId));
  const objectiveText = festivalUnlocked
    ? 'Launch Innovation Festival at Stage [8]'
    : nextPending
    ? `Restore ${nextPending.name} [${nextPending.hotkey}]`
    : 'All locations restored!';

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
      {/* Left Explorer & Objective Capsule */}
      <div
        style={{
          pointerEvents: 'auto',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          backgroundColor: 'rgba(255, 255, 255, 0.96)',
          border: '1.5px solid rgba(36, 52, 47, 0.12)',
          borderRadius: '999px',
          padding: '6px 18px 6px 8px',
          boxShadow: '0 8px 24px rgba(36, 52, 47, 0.08)',
        }}
      >
        <AvatarPortrait avatarId={profile.avatarId} size={42} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontWeight: 800, fontSize: '0.94rem', color: '#24342F' }}>{profile.username}</span>
            <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#3D6251' }}>LV {xpInfo.level}</span>
            <span style={{ fontSize: '0.74rem', fontWeight: 700, color: '#8D5B20' }}>{profile.coins} Coins</span>
          </div>
          <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#527D69' }}>
            Objective: {objectiveText}
          </div>
        </div>
      </div>

      {/* Right Controls */}
      <div style={{ pointerEvents: 'auto', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        <div
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.96)',
            border: '1.5px solid rgba(36, 52, 47, 0.12)',
            borderRadius: '999px',
            padding: '7px 14px',
            fontSize: '0.82rem',
            fontWeight: 700,
          }}
        >
          Campus {profile.completedMissions.length}/{ALL_MISSION_IDS.length}
        </div>

        <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenSkillFusion}>
          <Icon name="fusion" size={16} color="#527D69" />
          <span>Skill Fusion ({fusion.synergyTier})</span>
        </button>

        <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenLeaderboard}>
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
