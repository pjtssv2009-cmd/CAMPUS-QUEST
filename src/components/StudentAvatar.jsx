import React from 'react';
import { AVATAR_OPTIONS } from '../state/storage';

/**
 * 6 Rich 3D-shaded volumetric student character portraits (CS / AI / DS / ML personas)
 */
export function AvatarPortrait({ avatarId = 'aria', size = 56 }) {
  const avatar = AVATAR_OPTIONS.find((a) => a.id === avatarId) || AVATAR_OPTIONS[0];
  const uid = `av3d_${avatar.id}_${size}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      aria-label={`${avatar.name} 3D character portrait`}
      style={{ filter: 'drop-shadow(0 4px 8px rgba(36, 52, 47, 0.14))' }}
    >
      <defs>
        <radialGradient id={`${uid}_bg`} cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#F5F4EF" />
          <stop offset="100%" stopColor={avatar.coat} stopOpacity="0.58" />
        </radialGradient>

        <radialGradient id={`${uid}_skin`} cx="36%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFF0E3" stopOpacity="0.72" />
          <stop offset="35%" stopColor={avatar.skin} />
          <stop offset="100%" stopColor="#B37D5C" />
        </radialGradient>

        <linearGradient id={`${uid}_coat`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.62" />
          <stop offset="28%" stopColor={avatar.coat} />
          <stop offset="100%" stopColor={avatar.accent} />
        </linearGradient>

        <linearGradient id={`${uid}_hair`} x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#566962" />
          <stop offset="45%" stopColor={avatar.hair} />
          <stop offset="100%" stopColor="#141F1C" />
        </linearGradient>
      </defs>

      <circle cx="40" cy="40" r="37" fill={`url(#${uid}_bg)`} stroke={avatar.accent} strokeWidth="2.8" />
      <circle cx="40" cy="40" r="33.5" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.5" />

      <clipPath id={`${uid}_clip`}>
        <circle cx="40" cy="40" r="34" />
      </clipPath>

      <g clipPath={`url(#${uid}_clip)`}>
        <ellipse cx="42" cy="74" rx="26" ry="12" fill="rgba(36, 52, 47, 0.14)" />

        {/* 3D Torso / Hoodie */}
        <path
          d="M14 78 C16 58, 25 51, 40 51 C55 51, 64 58, 66 78 Z"
          fill={`url(#${uid}_coat)`}
          stroke="#24342F"
          strokeWidth="1.8"
        />
        <path
          d="M27 52 C32 59, 48 59, 53 52"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.7"
        />
        <path
          d="M29 53 L40 62 L51 53"
          fill={avatar.accent}
          fillOpacity="0.35"
          stroke="#24342F"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Neck & cast shadow */}
        <rect x="34" y="42" width="12" height="12" rx="5" fill={avatar.skin} />
        <ellipse cx="40" cy="44" rx="7" ry="3.2" fill="rgba(36, 52, 47, 0.22)" />

        {/* Ears */}
        <circle cx="24" cy="34" r="4.2" fill={avatar.skin} stroke="#24342F" strokeWidth="1.4" />
        <circle cx="56" cy="34" r="4.2" fill={avatar.skin} stroke="#24342F" strokeWidth="1.4" />

        {/* 3D Volumetric Head */}
        <ellipse cx="40" cy="32.5" rx="15" ry="16" fill={`url(#${uid}_skin)`} stroke="#24342F" strokeWidth="1.8" />
        <ellipse cx="31" cy="36" rx="3.4" ry="2" fill="#D99A83" opacity="0.35" />
        <ellipse cx="49" cy="36" rx="3.4" ry="2" fill="#D99A83" opacity="0.35" />

        {/* Eyes */}
        <ellipse cx="33.5" cy="32.5" rx="2.6" ry="3" fill="#FFFFFF" />
        <circle cx="33.8" cy="32.7" r="1.9" fill="#24342F" />
        <circle cx="34.5" cy="31.8" r="0.75" fill="#FFFFFF" />

        <ellipse cx="46.5" cy="32.5" rx="2.6" ry="3" fill="#FFFFFF" />
        <circle cx="46.2" cy="32.7" r="1.9" fill="#24342F" />
        <circle cx="46.9" cy="31.8" r="0.75" fill="#FFFFFF" />

        {/* Brows, Nose & Smile */}
        <path d="M30 28.2 Q33.5 26.8 36.8 28.2" stroke={avatar.hair} strokeWidth="1.7" strokeLinecap="round" />
        <path d="M43.2 28.2 Q46.5 26.8 50 28.2" stroke={avatar.hair} strokeWidth="1.7" strokeLinecap="round" />
        <path d="M39.5 34.5 Q41 36.8 39.2 37.5" stroke="rgba(36, 52, 47, 0.45)" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M35.5 40.5 Q40 43.4 44.5 40.5" stroke="#24342F" strokeWidth="1.8" strokeLinecap="round" />

        {/* Character-specific 3D hair & tech accessories */}
        {avatar.id === 'aria' && (
          <>
            <path
              d="M23 33 C22 19, 32 13, 41 13 C51 13, 58 20, 57 33 C54 25, 48 22, 40 22 C32 22, 26 25, 23 33 Z"
              fill={`url(#${uid}_hair)`}
              stroke="#24342F"
              strokeWidth="1.5"
            />
            <circle cx="54" cy="21" r="6" fill={`url(#${uid}_hair)`} stroke="#24342F" strokeWidth="1.4" />
            <path d="M22.5 32 C22.5 16, 57.5 16, 57.5 32" stroke="#527D69" strokeWidth="3.2" fill="none" />
            <rect x="19" y="29" width="5.5" height="10" rx="2.7" fill="#FFFFFF" stroke="#527D69" strokeWidth="1.6" />
            <rect x="55.5" y="29" width="5.5" height="10" rx="2.7" fill="#FFFFFF" stroke="#527D69" strokeWidth="1.6" />
          </>
        )}

        {avatar.id === 'rohan' && (
          <>
            <path
              d="M24 30 C23 18, 32 13, 42 13.5 C51 14, 57 20, 56 30 C52 24, 46 21, 39 22 C33 23, 27 25, 24 30 Z"
              fill={`url(#${uid}_hair)`}
              stroke="#24342F"
              strokeWidth="1.5"
            />
            <rect x="28" y="28.8" width="9.5" height="7" rx="2.4" fill="rgba(168,203,232,0.22)" stroke="#2E648F" strokeWidth="1.7" />
            <rect x="42.5" y="28.8" width="9.5" height="7" rx="2.4" fill="rgba(168,203,232,0.22)" stroke="#2E648F" strokeWidth="1.7" />
            <line x1="37.5" y1="32" x2="42.5" y2="32" stroke="#2E648F" strokeWidth="1.7" />
          </>
        )}

        {avatar.id === 'mira' && (
          <>
            <path
              d="M22 36 C21 20, 30 13, 40 13 C50 13, 59 20, 58 36 C54 26, 47 22, 40 22 C33 22, 26 26, 22 36 Z"
              fill={`url(#${uid}_hair)`}
              stroke="#24342F"
              strokeWidth="1.5"
            />
            <path d="M22 32 C20 42, 21 50, 25 54" stroke={avatar.hair} strokeWidth="4.8" strokeLinecap="round" />
            <path d="M58 32 C60 42, 59 50, 55 54" stroke={avatar.hair} strokeWidth="4.8" strokeLinecap="round" />
            <rect x="47" y="20" width="7" height="2.8" rx="1.4" fill="#E8B77C" stroke="#24342F" strokeWidth="0.9" transform="rotate(18 47 20)" />
          </>
        )}

        {avatar.id === 'kabir' && (
          <>
            {/* Spiky robotics hair + lavender AR smart visor */}
            <path
              d="M23 28 L27 16 L34 19 L40 12 L46 19 L53 15 L56 28 C51 23, 45 21, 40 21 C34 21, 28 23, 23 28 Z"
              fill={`url(#${uid}_hair)`}
              stroke="#24342F"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <rect x="26.5" y="28.5" width="27" height="6.8" rx="3.4" fill="rgba(185,181,232,0.35)" stroke="#5C569E" strokeWidth="1.6" />
          </>
        )}

        {avatar.id === 'zoya' && (
          <>
            {/* Terracotta knit beanie + side braids */}
            <path
              d="M23 29 C23 16, 31 11, 40 11 C49 11, 57 16, 57 29 Z"
              fill="#D99A83"
              stroke="#24342F"
              strokeWidth="1.6"
            />
            <rect x="22" y="24" width="36" height="5.5" rx="2.7" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.4" />
            <path d="M23 32 C21 40, 22 48, 25 53" stroke={avatar.hair} strokeWidth="4.2" strokeLinecap="round" />
            <path d="M57 32 C59 40, 58 48, 55 53" stroke={avatar.hair} strokeWidth="4.2" strokeLinecap="round" />
          </>
        )}

        {avatar.id === 'dev' && (
          <>
            {/* Curly volume hair + round retro frames */}
            <circle cx="29" cy="20" r="6.5" fill={`url(#${uid}_hair)`} stroke="#24342F" strokeWidth="1.3" />
            <circle cx="40" cy="17.5" r="7.5" fill={`url(#${uid}_hair)`} stroke="#24342F" strokeWidth="1.3" />
            <circle cx="51" cy="20" r="6.5" fill={`url(#${uid}_hair)`} stroke="#24342F" strokeWidth="1.3" />
            <circle cx="33.5" cy="32.5" r="4.6" fill="rgba(166,212,194,0.2)" stroke="#3C6A44" strokeWidth="1.6" />
            <circle cx="46.5" cy="32.5" r="4.6" fill="rgba(166,212,194,0.2)" stroke="#3C6A44" strokeWidth="1.6" />
            <line x1="38.1" y1="32.5" x2="41.9" y2="32.5" stroke="#3C6A44" strokeWidth="1.6" />
          </>
        )}

        <path d="M31 17.5 Q39 14.5 47 17.5" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.45" />
      </g>
    </svg>
  );
}

/**
 * 3D-shaded articulated isometric character on the campus map with companion AI drone orb.
 */
export function IsometricWalker({ x, y, avatarId = 'aria', isWalking = false, facingLeft = false, username = '' }) {
  const avatar = AVATAR_OPTIONS.find((a) => a.id === avatarId) || AVATAR_OPTIONS[0];

  return (
    <g
      transform={`translate(${x}, ${y})`}
      style={{
        transition: 'transform 260ms linear',
        pointerEvents: 'none',
      }}
    >
      <defs>
        <radialGradient id="walker_head_3d" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFF2E6" />
          <stop offset="45%" stopColor={avatar.skin} />
          <stop offset="100%" stopColor="#B37D5C" />
        </radialGradient>
        <linearGradient id="walker_coat_3d" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="35%" stopColor={avatar.coat} />
          <stop offset="100%" stopColor={avatar.accent} />
        </linearGradient>
      </defs>

      <ellipse cx="0" cy="5" rx="16" ry="7" fill="rgba(36, 52, 47, 0.22)" />
      <ellipse cx="0" cy="4" rx="9" ry="4" fill="rgba(36, 52, 47, 0.14)" />

      {isWalking && (
        <ellipse
          cx="0"
          cy="5"
          rx="21"
          ry="9.5"
          fill="none"
          stroke={avatar.accent}
          strokeWidth="1.8"
          opacity="0.65"
        />
      )}

      {/* Companion Micro-Drone Orb */}
      <g transform="translate(16, -42)" style={{ animation: 'gentleFloat 2.1s ease-in-out infinite' }}>
        <circle cx="0" cy="0" r="5" fill="#FFFFFF" stroke={avatar.accent} strokeWidth="1.5" />
        <circle cx="0" cy="0" r="2.2" fill={avatar.coat} />
      </g>

      <g
        transform={`scale(${facingLeft ? -1 : 1}, 1)`}
        style={{
          animation: isWalking ? 'gentleFloat 0.32s ease-in-out infinite' : 'gentleFloat 2.8s ease-in-out infinite',
        }}
      >
        <path
          d={isWalking ? 'M-6 -27 L-11 -16' : 'M-6 -27 L-9 -15'}
          stroke={avatar.accent}
          strokeWidth="4.2"
          strokeLinecap="round"
        />

        <line
          x1="-4"
          y1="-11"
          x2={isWalking ? '-7.5' : '-4'}
          y2="2"
          stroke="#24342F"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <ellipse cx={isWalking ? -7 : -3.5} cy="3" rx="4" ry="2.2" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.2" />

        <line
          x1="4"
          y1="-11"
          x2={isWalking ? '7.5' : '4'}
          y2="2"
          stroke="#24342F"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <ellipse cx={isWalking ? 8 : 4.5} cy="3" rx="4" ry="2.2" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.2" />

        <path
          d="M-10 -10 L-8.5 -28 C-8.5 -31 8.5 -31 8.5 -28 L10 -10 C6 -8 -6 -8 -10 -10 Z"
          fill="url(#walker_coat_3d)"
          stroke="#24342F"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M-7 -27 L7 -14" stroke="#24342F" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
        <path d="M-7 -27 L7 -14" stroke="#E8B77C" strokeWidth="1.3" strokeLinecap="round" />

        <path
          d={isWalking ? 'M7 -27 L12 -17' : 'M7 -27 L9.5 -15'}
          stroke={avatar.coat}
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <circle cx={isWalking ? 12 : 9.5} cy={isWalking ? -16.5 : -14.5} r="2.3" fill={avatar.skin} stroke="#24342F" strokeWidth="1.1" />

        <circle cx="0" cy="-39" r="10.2" fill="url(#walker_head_3d)" stroke="#24342F" strokeWidth="1.8" />
        <path
          d="M-10.2 -39.5 C-10 -49, 10 -49, 10.2 -39.5 C7 -43.5, -7 -43.5, -10.2 -39.5 Z"
          fill={avatar.id === 'zoya' ? '#D99A83' : avatar.hair}
          stroke="#24342F"
          strokeWidth="1.3"
        />
        <circle cx="4" cy="-38.5" r="1.5" fill="#24342F" />
        <circle cx="4.4" cy="-39" r="0.5" fill="#FFFFFF" />
      </g>

      {username && (
        <g transform="translate(0, -60)">
          <rect
            x={-Math.max(28, username.length * 4.2 + 12)}
            y="-12"
            width={Math.max(56, username.length * 8.4 + 24)}
            height="20"
            rx="10"
            fill="#FFFFFF"
            fillOpacity="0.96"
            stroke="rgba(36, 52, 47, 0.18)"
            strokeWidth="1.2"
          />
          <text
            x="0"
            y="1.5"
            textAnchor="middle"
            fontSize="10.5"
            fontWeight="800"
            fill="#24342F"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            {username}
          </text>
        </g>
      )}
    </g>
  );
}
