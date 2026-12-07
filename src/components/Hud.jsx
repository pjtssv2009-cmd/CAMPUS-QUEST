import React from 'react';
import { AvatarPortrait } from './StudentAvatar';
import { Icon } from './Icons';
import { getXpLevel } from '../data/skills';
import { ALL_MISSION_IDS } from '../data/campusWorld';
import { Minimap } from './Minimap';

function getDirectionString(px, pz, tx, tz) {
  const dx = tx - px;
  const dz = tz - pz;
  const dist = Math.round(Math.hypot(dx, dz));
  const ns = dz < -3 ? 'N' : dz > 3 ? 'S' : '';
  const ew = dx > 3 ? 'E' : dx < -3 ? 'W' : '';
  const dir = `${ns}${ew}` || 'HERE';
  return `${dist}m ${dir}`;
}

export function Hud({
  profile,
  playerTelemetry,
  activeObjectiveLoc,
  festivalUnlocked,
  overviewMode,
  showGuidance,
  soundEnabled,
  onToggleOverview,
  onToggleGuidance,
  onToggleSound,
  onOpenPause,
  onQuickSelectLocation,
}) {
  const xpInfo = getXpLevel(profile.xp);
  const distLabel = activeObjectiveLoc
    ? getDirectionString(
        playerTelemetry.x,
        playerTelemetry.z,
        activeObjectiveLoc.doorPos[0],
        activeObjectiveLoc.doorPos[1]
      )
    : 'Complete';

  const cardStyle = {
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    border: '1.5px solid rgba(36, 52, 47, 0.14)',
    borderRadius: 12,
    boxShadow: '0 8px 24px rgba(36, 52, 47, 0.1)',
    pointerEvents: 'auto',
  };

  const iconBtnStyle = {
    ...cardStyle,
    width: 38,
    height: 38,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 0,
    color: '#24342F',
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 25, pointerEvents: 'none', padding: 18 }}>
      {/* TOP LEFT: Current Mission & Objective */}
      <div
        style={{
          ...cardStyle,
          position: 'absolute',
          top: 18,
          left: 18,
          padding: '12px 16px',
          minWidth: 265,
          maxWidth: 330,
          borderLeft: '4px solid #E9B949',
        }}
      >
        <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#64736C', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          {activeObjectiveLoc ? `${activeObjectiveLoc.code} — ${activeObjectiveLoc.missionTitle}` : 'FESTIVAL COMPLETE'}
        </div>
        <div style={{ fontSize: '0.98rem', fontWeight: 800, color: '#24342F', marginTop: 2 }}>
          {activeObjectiveLoc ? activeObjectiveLoc.objectiveText : 'Campus Restored'}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, paddingTop: 6, borderTop: '1px solid rgba(36,52,47,0.08)', fontSize: '0.78rem', fontWeight: 700, color: '#527D69' }}>
          <span>Marker: {distLabel}</span>
          <button
            type="button"
            onClick={onToggleGuidance}
            style={{ color: showGuidance ? '#36845B' : '#64736C', fontWeight: 800, fontSize: '0.75rem' }}
          >
            {showGuidance ? 'Route: ON' : 'Route: OFF'}
          </button>
        </div>
      </div>

      {/* TOP RIGHT: Campus Progress + Camera / Sound / Pause Icons */}
      <div
        style={{
          position: 'absolute',
          top: 18,
          right: 18,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          pointerEvents: 'auto',
        }}
      >
        <div
          style={{
            ...cardStyle,
            padding: '8px 14px',
            fontSize: '0.82rem',
            fontWeight: 800,
            color: '#24342F',
          }}
        >
          Restored {profile.completedMissions.length}/{ALL_MISSION_IDS.length}
        </div>

        <button
          type="button"
          onClick={onToggleOverview}
          style={{
            ...cardStyle,
            padding: '8px 12px',
            fontSize: '0.8rem',
            fontWeight: 700,
            backgroundColor: overviewMode ? '#527D69' : 'rgba(255,255,255,0.94)',
            color: overviewMode ? '#FFFFFF' : '#24342F',
          }}
          title="Toggle Overview Camera (V)"
        >
          {overviewMode ? '3rd Person [V]' : 'Overview [V]'}
        </button>

        <button type="button" onClick={onToggleSound} style={iconBtnStyle} aria-label={soundEnabled ? 'Mute sound' : 'Unmute sound'}>
          <Icon name={soundEnabled ? 'sound-on' : 'sound-off'} size={17} />
        </button>

        <button type="button" onClick={onOpenPause} style={iconBtnStyle} aria-label="Pause & Player Menu">
          <Icon name="pause" size={17} />
        </button>
      </div>

      {/* BOTTOM LEFT: Player Avatar, Level, XP Progress & Coins */}
      <div
        style={{
          ...cardStyle,
          position: 'absolute',
          bottom: 18,
          left: 18,
          padding: '10px 16px 10px 10px',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <AvatarPortrait avatarId={profile.avatarId} size={46} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontWeight: 800, fontSize: '0.94rem', color: '#24342F' }}>{profile.username}</span>
            <span style={{ fontSize: '0.76rem', fontWeight: 800, color: '#527D69' }}>LV {xpInfo.level}</span>
            <span style={{ fontSize: '0.76rem', fontWeight: 800, color: '#8D5B20' }}>{profile.coins} Coins</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 112, height: 6, backgroundColor: '#ECEAE1', borderRadius: 4, overflow: 'hidden' }}>
              <div style={{ width: `${xpInfo.pct}%`, height: '100%', backgroundColor: '#527D69', transition: 'width 0.3s ease' }} />
            </div>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64736C' }}>{profile.xp} XP</span>
          </div>
        </div>
      </div>

      {/* BOTTOM RIGHT: Functional Interactive Minimap */}
      <div style={{ position: 'absolute', bottom: 18, right: 18, pointerEvents: 'auto' }}>
        <Minimap
          playerTelemetry={playerTelemetry}
          completedMissions={profile.completedMissions}
          activeObjectiveLoc={activeObjectiveLoc}
          festivalUnlocked={festivalUnlocked}
          onSelectLocation={onQuickSelectLocation}
        />
      </div>
    </div>
  );
}
