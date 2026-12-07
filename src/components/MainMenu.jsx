import React from 'react';
import { Icon } from './Icons';
import { getXpLevel } from '../data/skills';
import { Campus3DWorld } from './Campus3DWorld';

export function MainMenu({
  savedProfile,
  soundEnabled,
  graphicsQuality,
  onStartAdventure,
  onContinueAdventure,
  onOpenHowToPlay,
  onOpenLeaderboard,
  onOpenSettings,
  onToggleSound,
}) {
  const savedXp = savedProfile ? getXpLevel(savedProfile.xp) : null;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', backgroundColor: '#F5F4EF' }}>
      {/* Live 3D Three.js Campus Backdrop */}
      <div style={{ position: 'absolute', inset: 0 }}>
        <Campus3DWorld
          menuMode
          completedMissions={savedProfile?.completedMissions || []}
          festivalUnlocked={false}
          festivalActive={false}
          graphicsQuality={graphicsQuality}
        />
      </div>

      {/* Top Controls */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          padding: '22px 32px',
          gap: 10,
        }}
      >
        <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenSettings}>
          Settings
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onToggleSound} aria-label="Toggle sound">
          <Icon name={soundEnabled ? 'sound-on' : 'sound-off'} size={16} />
          <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
        </button>
      </div>

      {/* Floating Light-Mode Hero Panel */}
      <main
        style={{
          position: 'relative',
          zIndex: 10,
          padding: '28px 48px',
          height: 'calc(100% - 120px)',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            maxWidth: 480,
            backgroundColor: 'rgba(255, 255, 255, 0.94)',
            border: '1.5px solid rgba(36, 52, 47, 0.14)',
            borderRadius: 24,
            padding: '32px 34px',
            boxShadow: '0 20px 48px rgba(36, 52, 47, 0.14)',
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
          }}
        >
          <div>
            <div style={{ fontSize: '0.8rem', fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#527D69', marginBottom: 8 }}>
              The Ultimate Student Challenge
            </div>
            <h1 style={{ fontSize: 'clamp(2.2rem, 3.8vw, 3.1rem)', fontWeight: 800, lineHeight: 1.05, color: '#24342F' }}>
              CAMPUS QUEST
            </h1>
            <p style={{ fontSize: '1.08rem', fontWeight: 700, color: '#4D5E58', marginTop: 8 }}>
              One Campus. One Crisis. One Champion.
            </p>
          </div>

          <p style={{ fontSize: '0.94rem', color: '#4D5E58' }}>
            Explore the live 3D university campus, complete seven restoration missions to bring every building back online, and launch the Innovation Festival.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {savedProfile && (
              <button type="button" className="btn btn-primary" onClick={onContinueAdventure} style={{ justifyContent: 'space-between' }}>
                <span>
                  Continue Adventure ({savedProfile.username} · Lv {savedXp?.level})
                </span>
                <Icon name="arrow-right" size={18} />
              </button>
            )}

            <button
              type="button"
              className={savedProfile ? 'btn btn-secondary' : 'btn btn-primary'}
              onClick={onStartAdventure}
              style={{ justifyContent: 'space-between' }}
            >
              <span>{savedProfile ? 'Start New Adventure' : 'Start Adventure'}</span>
              <Icon name="arrow-right" size={18} />
            </button>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button type="button" className="btn btn-secondary" onClick={onOpenHowToPlay}>
                How to Play
              </button>
              <button type="button" className="btn btn-secondary" onClick={onOpenLeaderboard}>
                <Icon name="trophy" size={16} color="#8D5B20" />
                <span>Leaderboard</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
