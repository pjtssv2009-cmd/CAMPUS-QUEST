import React from 'react';
import { Icon } from './Icons';
import { getXpLevel } from '../data/skills';
import { AvatarPortrait } from './StudentAvatar';
import { AVATAR_OPTIONS } from '../state/storage';

export function MainMenu({
  savedProfile,
  soundEnabled,
  onStartJourney,
  onContinueJourney,
  onOpenHowToPlay,
  onOpenLeaderboard,
  onOpenSettings,
  onToggleSound,
  onToggleFullscreen,
}) {
  const savedXp = savedProfile ? getXpLevel(savedProfile.xp) : null;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: '#F5F4EF',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Full-Screen Animated Isometric Campus Backdrop */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="sunHalo" cx="72%" cy="28%" r="60%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#F5F4EF" />
            <stop offset="100%" stopColor="#EAE7DC" />
          </radialGradient>
        </defs>
        <rect width="1440" height="900" fill="url(#sunHalo)" />

        <g opacity="0.65" style={{ animation: 'cloudDrift 32s ease-in-out infinite' }}>
          <rect x="140" y="95" width="160" height="32" rx="16" fill="#FFFFFF" />
          <rect x="960" y="135" width="190" height="34" rx="17" fill="#FFFFFF" />
        </g>

        <g transform="translate(990, 500)">
          <polygon points="0,-210 380,-20 0,170 -380,-20" fill="#E6EFE4" stroke="#24342F" strokeWidth="1.6" />
          <polygon points="-380,-20 0,170 0,202 -380,12" fill="#D5D2C7" stroke="#24342F" strokeWidth="1.6" />
          <polygon points="380,-20 0,170 0,202 380,12" fill="#C4C1B6" stroke="#24342F" strokeWidth="1.6" />

          <polygon points="0,-90 120,-32 0,26 -120,-32" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.5" />
          <path d="M-76,-32 L-76,-125 C-76,-155 76,-155 76,-125 L76,-32 Z" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.5" />
          <path d="M-76,-125 C-76,-185 76,-185 76,-125 C28,-108 -28,-108 -76,-125 Z" fill="#B9D8B4" stroke="#24342F" strokeWidth="1.5" />
          <path d="M-18,-30 L-18,-78 C-18,-92 18,-92 18,-78 L18,-30 Z" fill="#527D69" stroke="#24342F" strokeWidth="1.4" />

          <g style={{ animation: 'gentleFloat 3.6s ease-in-out infinite' }}>
            <polygon points="-180,-160 -150,-125 -180,-90 -210,-125" fill="#B9B5E8" stroke="#24342F" strokeWidth="1.5" />
          </g>
          <g transform="translate(175, -15)">
            <polygon points="-45,10 0,32 0,-36 -45,-58" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.4" />
            <polygon points="0,32 45,10 45,-58 0,-36" fill="#E8B77C" stroke="#24342F" strokeWidth="1.4" />
            <polygon points="0,-78 52,-54 0,-30 -52,-54" fill="#F4EFE4" stroke="#24342F" strokeWidth="1.4" />
          </g>
          <g transform="translate(-210, 35)" style={{ animation: 'treeSway 5s ease-in-out infinite' }}>
            <rect x="-4" y="-12" width="8" height="24" fill="#8C6D56" />
            <circle cx="0" cy="-28" r="22" fill="#B9D8B4" stroke="#24342F" strokeWidth="1.4" />
          </g>
          <g transform="translate(115, 75)" style={{ animation: 'treeSway 6s ease-in-out infinite' }}>
            <rect x="-4" y="-10" width="8" height="22" fill="#8C6D56" />
            <circle cx="0" cy="-24" r="19" fill="#A8CBE8" stroke="#24342F" strokeWidth="1.4" />
          </g>
        </g>
      </svg>

      {/* Top Controls */}
      <div
        style={{
          position: 'relative',
          zIndex: 5,
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          padding: '24px 36px',
          gap: 10,
        }}
      >
        <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenSettings}>
          Settings
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onToggleSound}
          aria-label={soundEnabled ? 'Mute audio' : 'Unmute audio'}
        >
          <Icon name={soundEnabled ? 'sound-on' : 'sound-off'} size={16} />
          <span>{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onToggleFullscreen}>
          <Icon name="fullscreen" size={16} />
          <span>Fullscreen</span>
        </button>
      </div>

      {/* Main Hero + 6-Character 3D Squad */}
      <main
        style={{
          position: 'relative',
          zIndex: 5,
          padding: '0 48px',
          display: 'grid',
          gridTemplateColumns: 'minmax(340px, 560px) 1fr',
          alignItems: 'center',
          gap: 36,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <div
              style={{
                fontSize: '0.84rem',
                fontWeight: 800,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: '#527D69',
                marginBottom: 10,
              }}
            >
              The Ultimate Student Challenge
            </div>
            <h1
              style={{
                fontSize: 'clamp(2.5rem, 4.8vw, 4rem)',
                fontWeight: 800,
                lineHeight: 1.03,
                letterSpacing: '-0.03em',
                color: '#24342F',
              }}
            >
              CAMPUS QUEST
            </h1>
            <p style={{ fontSize: '1.2rem', fontWeight: 700, color: '#4D5E58', marginTop: 10 }}>
              Play. Think. Master. Conquer.
            </p>
          </div>

          <p style={{ fontSize: '0.97rem', color: '#4D5E58', maxWidth: 490 }}>
            Explore eight isometric campus landmarks, master ten distinct arcade, puzzle, and strategy games, fuse five connected skills, and conquer the Championship Arena.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 370 }}>
            {savedProfile && (
              <button type="button" className="btn btn-primary" onClick={onContinueJourney} style={{ justifyContent: 'space-between' }}>
                <span>
                  Continue Journey ({savedProfile.username} · Lv {savedXp?.level})
                </span>
                <Icon name="arrow-right" size={18} />
              </button>
            )}

            <button
              type="button"
              className={savedProfile ? 'btn btn-secondary' : 'btn btn-primary'}
              onClick={onStartJourney}
              style={{ justifyContent: 'space-between' }}
            >
              <span>{savedProfile ? 'Start New Journey' : 'Start Journey'}</span>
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

        {/* 6 Stylized 3D Characters Showcase */}
        <div
          style={{
            justifySelf: 'end',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 112px)',
            gap: 14,
            padding: '20px 22px',
            borderRadius: 24,
            backgroundColor: 'rgba(255, 255, 255, 0.9)',
            border: '1.5px solid rgba(36, 52, 47, 0.12)',
            boxShadow: '0 18px 42px rgba(36, 52, 47, 0.1)',
          }}
        >
          {AVATAR_OPTIONS.map((av) => (
            <div
              key={av.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 5,
                textAlign: 'center',
              }}
            >
              <AvatarPortrait avatarId={av.id} size={64} />
              <div style={{ fontWeight: 800, fontSize: '0.86rem', color: '#24342F' }}>{av.name}</div>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, color: av.accent }}>{av.role}</div>
            </div>
          ))}
        </div>
      </main>

      <footer
        style={{
          position: 'relative',
          zIndex: 5,
          padding: '22px 36px',
          fontSize: '0.82rem',
          color: '#5A6B65',
          display: 'flex',
          justifyContent: 'space-between',
        }}
      >
        <span>10 Playable Games · 5-Skill Fusion · 3-Stage Campus Championship</span>
        <span>Offline-ready · Saved locally in browser</span>
      </footer>
    </div>
  );
}
