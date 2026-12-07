import React from 'react';
import { AVATAR_OPTIONS } from '../state/storage';

export function AvatarPortrait({ avatarId = 'aria', size = 48 }) {
  const avatar = AVATAR_OPTIONS.find((a) => a.id === avatarId) || AVATAR_OPTIONS[0];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-label={`${avatar.name} avatar`}
    >
      <circle cx="32" cy="32" r="30" fill="#F5F4EF" stroke={avatar.accent} strokeWidth="2.5" />
      {/* Subtle architectural halo */}
      <circle cx="32" cy="32" r="24" fill={avatar.coat} fillOpacity="0.28" />

      {/* Shoulders / Coat */}
      <path
        d="M14 57c1.5-10 8-15 18-15s16.5 5 18 15"
        fill={avatar.coat}
        stroke="#24342F"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Collar / Scarf accent */}
      <path
        d="M24 43c2.5 3.5 5.2 5 8 5s5.5-1.5 8-5"
        fill={avatar.accent}
        stroke="#24342F"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* Neck & Head */}
      <rect x="28" y="34" width="8" height="8" rx="4" fill={avatar.skin} />
      <circle cx="32" cy="27" r="11" fill={avatar.skin} stroke="#24342F" strokeWidth="1.8" />

      {/* Distinct Hairstyles per character */}
      {avatar.id === 'aria' && (
        <>
          <path
            d="M20 26c0-8 5.5-13 12-13s12 5 12 13c0 2-1 4-2 5-1-5-4-8-10-8s-9 3-10 8c-1-1-2-3-2-5Z"
            fill={avatar.hair}
          />
          <circle cx="43" cy="21" r="4.5" fill={avatar.hair} />
          <circle cx="43" cy="21" r="2" fill={avatar.accent} />
        </>
      )}
      {avatar.id === 'rohan' && (
        <>
          <path
            d="M21 25c0-7.5 5-12.5 11.5-12.5 6.5 0 11 4.5 10.5 11.5-2.5-3-6.5-4.5-11-4.5-4.5 0-8 1.5-11 5.5Z"
            fill={avatar.hair}
          />
          {/* Minimalist round glasses */}
          <circle cx="27.5" cy="27.5" r="3.4" stroke="#24342F" strokeWidth="1.4" fill="rgba(255,255,255,0.25)" />
          <circle cx="36.5" cy="27.5" r="3.4" stroke="#24342F" strokeWidth="1.4" fill="rgba(255,255,255,0.25)" />
          <line x1="30.9" y1="27.5" x2="33.1" y2="27.5" stroke="#24342F" strokeWidth="1.4" />
        </>
      )}
      {avatar.id === 'mira' && (
        <>
          <path
            d="M20 28c0-8.5 5.2-14 12-14s12 5.5 12 14c-1.5-4.5-5.5-7-12-7s-10.5 2.5-12 7Z"
            fill={avatar.hair}
          />
          <path d="M19 25c-1 5 0 11 2 13M45 25c1 5 0 11-2 13" stroke={avatar.hair} strokeWidth="3.2" strokeLinecap="round" />
        </>
      )}

      {/* Calm expressive eyes & smile */}
      {avatar.id !== 'rohan' && (
        <>
          <circle cx="28" cy="27.5" r="1.4" fill="#24342F" />
          <circle cx="36" cy="27.5" r="1.4" fill="#24342F" />
        </>
      )}
      {avatar.id === 'rohan' && (
        <>
          <circle cx="27.5" cy="27.5" r="1.1" fill="#24342F" />
          <circle cx="36.5" cy="27.5" r="1.1" fill="#24342F" />
        </>
      )}
      <path d="M29.5 32.2c1.6 1.3 3.4 1.3 5 0" stroke="#24342F" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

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
      {/* Ground Shadow */}
      <ellipse cx="0" cy="4" rx="13" ry="6" fill="rgba(36, 52, 47, 0.18)" />

      {/* Walking pulse ring */}
      {isWalking && (
        <ellipse
          cx="0"
          cy="4"
          rx="17"
          ry="8"
          fill="none"
          stroke={avatar.accent}
          strokeWidth="1.6"
          opacity="0.55"
        />
      )}

      {/* Stylized character silhouette */}
      <g
        transform={`scale(${facingLeft ? -1 : 1}, 1)`}
        style={{
          animation: isWalking ? 'gentleFloat 0.34s ease-in-out infinite' : 'gentleFloat 2.8s ease-in-out infinite',
        }}
      >
        {/* Legs */}
        <line
          x1="-3.5"
          y1="-10"
          x2={isWalking ? '-6' : '-3.5'}
          y2="2"
          stroke="#24342F"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <line
          x1="3.5"
          y1="-10"
          x2={isWalking ? '6' : '3.5'}
          y2="2"
          stroke="#24342F"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Tunic / Coat */}
        <path
          d="M-8 -10 L-6 -26 C-6 -28 6 -28 6 -26 L8 -10 Z"
          fill={avatar.coat}
          stroke="#24342F"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Satchel / Scarf */}
        <path d="M-6 -24 L6 -14" stroke={avatar.accent} strokeWidth="2.5" strokeLinecap="round" />

        {/* Head */}
        <circle cx="0" cy="-35" r="8.5" fill={avatar.skin} stroke="#24342F" strokeWidth="1.8" />
        {/* Hair cap */}
        <path
          d="M-8.5 -35 C-8.5 -42, 8.5 -42, 8.5 -35 C6 -38, -6 -38, -8.5 -35 Z"
          fill={avatar.hair}
        />
        {/* Eye dot */}
        <circle cx="3.2" cy="-34.5" r="1.15" fill="#24342F" />
      </g>

      {/* Subtle player tag above head */}
      {username && (
        <g transform="translate(0, -52)">
          <rect
            x={-Math.max(26, username.length * 4.1 + 10)}
            y="-11"
            width={Math.max(52, username.length * 8.2 + 20)}
            height="19"
            rx="9.5"
            fill="#FFFFFF"
            fillOpacity="0.92"
            stroke="rgba(36, 52, 47, 0.16)"
            strokeWidth="1"
          />
          <text
            x="0"
            y="2"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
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
