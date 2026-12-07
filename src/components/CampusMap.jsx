import React, { useState } from 'react';
import { CAMPUS_BUILDINGS, PATH_EDGES, PATH_NODES } from '../data/campusMap';
import { IsometricWalker } from './StudentAvatar';

function BuildingArt({ buildingId, isHovered, isCompleted, isLocked }) {
  const lift = isHovered ? -5 : 0;

  switch (buildingId) {
    case 'brain-arena':
      return (
        <g transform={`translate(240, 195) translate(0, ${lift})`} style={{ transition: 'transform 0.22s ease' }}>
          <ellipse cx="0" cy="46" rx="76" ry="26" fill="rgba(36, 52, 47, 0.1)" />
          <polygon points="0,0 70,32 0,64 -70,32" fill="#EAE6F6" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="-70,32 0,64 0,76 -70,44" fill="#CFCBE6" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="70,32 0,64 0,76 70,44" fill="#B9B5E8" stroke="#24342F" strokeWidth="1.4" />
          <path d="M-42,24 L-42,-26 C-42,-44 42,-44 42,-26 L42,24 C42,40 -42,40 -42,24 Z" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.4" />
          <path d="M-40,-24 C-40,-60 40,-60 40,-24 C18,-14 -18,-14 -40,-24 Z" fill="#B9B5E8" stroke="#24342F" strokeWidth="1.4" />
          <path d="M8,34 L8,8 C8,-2 24,-2 24,8 L24,34 Z" fill="#5C569E" stroke="#24342F" strokeWidth="1.3" />
          <g style={{ animation: 'gentleFloat 3s ease-in-out infinite' }}>
            <polygon points="0,-96 16,-76 0,-58 -16,-76" fill="#DCD9F6" stroke="#24342F" strokeWidth="1.3" />
          </g>
          {isCompleted && <circle cx="44" cy="-38" r="9" fill="#527D69" stroke="#FFFFFF" strokeWidth="2" />}
        </g>
      );

    case 'innovation-lab':
      return (
        <g transform={`translate(960, 195) translate(0, ${lift})`} style={{ transition: 'transform 0.22s ease' }}>
          <ellipse cx="0" cy="46" rx="76" ry="26" fill="rgba(36, 52, 47, 0.1)" />
          <polygon points="0,-2 72,30 0,62 -72,30" fill="#EAF3FB" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="-72,30 0,62 0,74 -72,42" fill="#C4DCF0" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="72,30 0,62 0,74 72,42" fill="#A8CBE8" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="-46,16 -8,34 -8,-40 -46,-56" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="-8,34 34,14 34,-58 -8,-40" fill="#DCEBF8" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="-8,-40 34,-58 -4,-76 -46,-56" fill="#A8CBE8" stroke="#24342F" strokeWidth="1.4" />
          <path d="M-32,22 L-32,-10 C-32,-18 -18,-18 -18,-10 L-18,28 Z" fill="#2E648F" stroke="#24342F" strokeWidth="1.2" />
          <line x1="12" y1="-48" x2="12" y2="-82" stroke="#2E648F" strokeWidth="2.4" />
          <circle cx="12" cy="-84" r="5" fill="#E8B77C" stroke="#24342F" strokeWidth="1.3" />
          {isCompleted && <circle cx="44" cy="-38" r="9" fill="#527D69" stroke="#FFFFFF" strokeWidth="2" />}
        </g>
      );

    case 'strategy-zone':
      return (
        <g transform={`translate(205, 395) translate(0, ${lift})`} style={{ transition: 'transform 0.22s ease' }}>
          <ellipse cx="0" cy="44" rx="74" ry="25" fill="rgba(36, 52, 47, 0.1)" />
          <polygon points="0,0 68,30 0,60 -68,30" fill="#FCF4E8" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="-68,30 0,60 0,72 -68,42" fill="#EBD0AC" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="68,30 0,60 0,72 68,42" fill="#E8B77C" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="-40,16 0,34 0,-26 -40,-44" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="0,34 40,16 40,-44 0,-26" fill="#F5DFC2" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="0,-64 46,-44 0,-24 -46,-44" fill="#E8B77C" stroke="#24342F" strokeWidth="1.4" />
          <path d="M12,28 L12,4 C12,-4 26,-4 26,4 L26,22 Z" fill="#8D5B20" stroke="#24342F" strokeWidth="1.2" />
          {isCompleted && <circle cx="40" cy="-36" r="9" fill="#527D69" stroke="#FFFFFF" strokeWidth="2" />}
        </g>
      );

    case 'sports-arena':
      return (
        <g transform={`translate(995, 395) translate(0, ${lift})`} style={{ transition: 'transform 0.22s ease' }}>
          <ellipse cx="0" cy="44" rx="76" ry="26" fill="rgba(36, 52, 47, 0.1)" />
          <ellipse cx="0" cy="28" rx="68" ry="30" fill="#D99A83" stroke="#24342F" strokeWidth="1.4" />
          <ellipse cx="0" cy="18" rx="56" ry="24" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.4" />
          <path d="M-44,14 L-44,-18 C-44,-34 44,-34 44,-18 L44,14 C44,30 -44,30 -44,14 Z" fill="#FBF0EC" stroke="#24342F" strokeWidth="1.4" />
          <path d="M-50,-18 C-50,-48 50,-48 50,-18 C20,-8 -20,-8 -50,-18 Z" fill="#D99A83" stroke="#24342F" strokeWidth="1.4" />
          <path d="M-12,24 L-12,2 C-12,-6 12,-6 12,2 L12,24 Z" fill="#8C4730" stroke="#24342F" strokeWidth="1.2" />
          {isCompleted && <circle cx="44" cy="-36" r="9" fill="#527D69" stroke="#FFFFFF" strokeWidth="2" />}
        </g>
      );

    case 'finance-hub':
      return (
        <g transform={`translate(350, 565) translate(0, ${lift})`} style={{ transition: 'transform 0.22s ease' }}>
          <ellipse cx="0" cy="44" rx="72" ry="24" fill="rgba(36, 52, 47, 0.1)" />
          <polygon points="0,0 64,28 0,56 -64,28" fill="#F5F4EF" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="-64,28 0,56 0,68 -64,40" fill="#E4D6BD" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="64,28 0,56 0,68 64,40" fill="#E8B77C" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="-38,14 0,32 0,-22 -38,-40" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="0,32 38,14 38,-40 0,-22" fill="#F4E2C6" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="0,-60 44,-40 0,-20 -44,-40" fill="#E8B77C" stroke="#24342F" strokeWidth="1.4" />
          <circle cx="19" cy="6" r="10" fill="#8D5B20" stroke="#24342F" strokeWidth="1.3" />
          <circle cx="19" cy="6" r="4" fill="#E8B77C" />
          {isCompleted && <circle cx="40" cy="-34" r="9" fill="#527D69" stroke="#FFFFFF" strokeWidth="2" />}
        </g>
      );

    case 'knowledge-center':
      return (
        <g transform={`translate(850, 565) translate(0, ${lift})`} style={{ transition: 'transform 0.22s ease' }}>
          <ellipse cx="0" cy="44" rx="74" ry="25" fill="rgba(36, 52, 47, 0.1)" />
          <polygon points="0,-2 68,28 0,58 -68,28" fill="#ECF6EA" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="-68,28 0,58 0,70 -68,40" fill="#CBE3C7" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="68,28 0,58 0,70 68,40" fill="#B9D8B4" stroke="#24342F" strokeWidth="1.4" />
          <path d="M-40,14 L-40,-24 C-40,-40 40,-40 40,-24 L40,14 C40,30 -40,30 -40,14 Z" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.4" />
          <path d="M-46,-22 C-46,-52 46,-52 46,-22 C20,-12 -20,-12 -46,-22 Z" fill="#9BC995" stroke="#24342F" strokeWidth="1.4" />
          <path d="M-10,24 L-10,2 C-10,-6 10,-6 10,2 L10,24 Z" fill="#3C6A44" stroke="#24342F" strokeWidth="1.2" />
          {isCompleted && <circle cx="42" cy="-36" r="9" fill="#527D69" stroke="#FFFFFF" strokeWidth="2" />}
        </g>
      );

    case 'championship-arena':
      return (
        <g transform={`translate(600, 138) translate(0, ${lift})`} style={{ transition: 'transform 0.22s ease' }}>
          <ellipse cx="0" cy="46" rx="74" ry="25" fill="rgba(36, 52, 47, 0.12)" />
          <polygon points="0,4 64,28 0,54 -64,28" fill={isLocked ? '#E4E2DA' : '#E8F0EC'} stroke="#24342F" strokeWidth="1.4" />
          <polygon points="-64,28 0,54 0,66 -64,40" fill={isLocked ? '#CDCCC3' : '#85AD99'} stroke="#24342F" strokeWidth="1.4" />
          <polygon points="64,28 0,54 0,66 64,40" fill={isLocked ? '#B9B8AE' : '#527D69'} stroke="#24342F" strokeWidth="1.4" />
          <polygon points="-26,18 0,32 0,-52 -26,-38" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="0,32 26,18 26,-38 0,-52" fill={isLocked ? '#DFDDD5' : '#C8E0D2'} stroke="#24342F" strokeWidth="1.4" />
          <polygon points="0,-86 26,-38 0,-52 -26,-38" fill={isLocked ? '#C7C5BC' : '#527D69'} stroke="#24342F" strokeWidth="1.4" />
          {!isLocked && (
            <g style={{ animation: 'gentleFloat 2.8s ease-in-out infinite' }}>
              <circle cx="0" cy="-102" r="9" fill="#E8B77C" stroke="#24342F" strokeWidth="1.5" />
              <circle cx="0" cy="-102" r="16" fill="none" stroke="#527D69" strokeWidth="1.5" strokeDasharray="4 4" />
            </g>
          )}
          {isLocked && <circle cx="0" cy="-98" r="7.5" fill="#D5D3C9" stroke="#24342F" strokeWidth="1.3" />}
        </g>
      );

    default:
      return null;
  }
}

function Tree({ x, y, scale = 1, tint = '#B9D8B4' }) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <ellipse cx="0" cy="8" rx="14" ry="6" fill="rgba(36, 52, 47, 0.1)" />
      <rect x="-2.5" y="-10" width="5" height="17" rx="2" fill="#8C6D56" />
      <g style={{ transformOrigin: '0px 0px', animation: 'treeSway 5s ease-in-out infinite' }}>
        <circle cx="-7" cy="-16" r="11" fill={tint} stroke="#24342F" strokeWidth="1.2" />
        <circle cx="7" cy="-15" r="10" fill="#9BC497" stroke="#24342F" strokeWidth="1.2" />
        <circle cx="0" cy="-24" r="12" fill="#CBE3C6" stroke="#24342F" strokeWidth="1.2" />
      </g>
    </g>
  );
}

export function CampusMap({
  avatarId,
  username,
  walkerPos,
  isWalking,
  facingLeft,
  completedGames,
  coreClearedCount,
  championshipUnlocked,
  onSelectBuilding,
  onOpenSkillFusion,
}) {
  const [hoveredId, setHoveredId] = useState(null);

  const renderedEdges = [];
  const seen = new Set();
  Object.entries(PATH_EDGES).forEach(([a, neighbors]) => {
    neighbors.forEach((b) => {
      const key = [a, b].sort().join('--');
      if (!seen.has(key)) {
        seen.add(key);
        renderedEdges.push([PATH_NODES[a], PATH_NODES[b]]);
      }
    });
  });

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        background: 'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #F5F4EF 65%, #EAE8DF 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <svg
        viewBox="0 0 1200 720"
        preserveAspectRatio="xMidYMid meet"
        style={{ width: '100%', height: '100%', maxHeight: '100vh' }}
        role="img"
        aria-label="Interactive Isometric Campus Map"
      >
        <defs>
          <linearGradient id="lawnGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EFF5EC" />
            <stop offset="100%" stopColor="#E1ECE0" />
          </linearGradient>
          <linearGradient id="poolGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#CBE1F3" />
            <stop offset="100%" stopColor="#A8CBE8" />
          </linearGradient>
        </defs>

        <g opacity="0.55" style={{ animation: 'cloudDrift 28s ease-in-out infinite' }}>
          <rect x="90" y="54" width="110" height="24" rx="12" fill="#FFFFFF" />
          <rect x="980" y="72" width="130" height="26" rx="13" fill="#FFFFFF" />
        </g>

        {/* Isometric Campus Ground Platform */}
        <g>
          <polygon points="70,375 600,672 600,702 70,405" fill="#DDDAD0" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="1130,375 600,672 600,702 1130,405" fill="#CCC9BE" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="600,78 1130,375 600,672 70,375" fill="url(#lawnGrad)" stroke="#24342F" strokeWidth="1.6" />
        </g>

        {/* Walkable Stone Pathways */}
        <g>
          {renderedEdges.map(([p1, p2], idx) => (
            <g key={idx}>
              <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#DFDDD2" strokeWidth="22" strokeLinecap="round" />
              <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#F5F4EF" strokeWidth="16" strokeLinecap="round" />
            </g>
          ))}
        </g>

        {/* Clickable Central Garden -> Quick Skill Fusion Inspection */}
        <g
          transform="translate(600, 388)"
          role="button"
          tabIndex={0}
          aria-label="Central Garden — Open Skill Fusion"
          style={{ cursor: 'pointer' }}
          onClick={onOpenSkillFusion}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onOpenSkillFusion();
            }
          }}
        >
          <ellipse cx="0" cy="0" rx="105" ry="52" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.4" />
          <ellipse cx="0" cy="0" rx="82" ry="38" fill="#B9D8B4" fillOpacity="0.45" />
          <ellipse cx="0" cy="2" rx="48" ry="22" fill="url(#poolGrad)" stroke="#24342F" strokeWidth="1.3" />
          <ellipse cx="0" cy="2" rx="12" ry="6" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.2" />
          <polygon points="-5,0 5,0 2,-18 -2,-18" fill="#527D69" stroke="#24342F" strokeWidth="1.2" />
          <circle cx="0" cy="-21" r="4" fill="#E8B77C" stroke="#24342F" strokeWidth="1.2" />
          <text x="0" y="37" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#3D6251">
            CENTRAL GARDEN
          </text>
        </g>

        {/* Landscaping Trees */}
        <Tree x={440} y={190} scale={0.9} />
        <Tree x={760} y={190} scale={0.9} tint="#CBE3C6" />
        <Tree x={370} y={325} scale={0.95} />
        <Tree x={835} y={325} scale={0.95} tint="#A9CFA4" />
        <Tree x={595} y={535} scale={1.0} />
        <Tree x={535} y={575} scale={0.85} tint="#CBE3C6" />
        <Tree x={665} y={575} scale={0.85} />

        {/* Buildings sorted back-to-front by Y */}
        {CAMPUS_BUILDINGS.slice()
          .sort((a, b) => a.buildingCenter.y - b.buildingCenter.y)
          .map((b) => {
            const isLocked = b.isChampionship && !championshipUnlocked;
            const isCompleted =
              !b.isChampionship && b.gameIds.length > 0 && b.gameIds.every((id) => completedGames.includes(id));
            const isHovered = hoveredId === b.id;
            const door = PATH_NODES[b.nodeId];

            return (
              <g
                key={b.id}
                role="button"
                tabIndex={0}
                aria-label={`${b.name}: ${b.subtitle}`}
                style={{ cursor: 'pointer', outline: 'none' }}
                onMouseEnter={() => setHoveredId(b.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelectBuilding(b)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectBuilding(b);
                  }
                }}
              >
                <ellipse
                  cx={door.x}
                  cy={door.y}
                  rx={isHovered ? 22 : 16}
                  ry={isHovered ? 11 : 8}
                  fill={b.accent}
                  fillOpacity={isHovered ? 0.45 : 0.25}
                  stroke={b.deepAccent}
                  strokeWidth={isHovered ? 2 : 1.2}
                />

                <BuildingArt
                  buildingId={b.id}
                  isHovered={isHovered}
                  isCompleted={isCompleted}
                  isLocked={isLocked}
                />

                {/* Clean Architectural Nameplate */}
                <g transform={`translate(${b.labelPos.x}, ${b.labelPos.y})`}>
                  <rect
                    x="-98"
                    y="-21"
                    width="196"
                    height="36"
                    rx="18"
                    fill="#FFFFFF"
                    fillOpacity={isHovered ? 1 : 0.94}
                    stroke={isHovered ? b.deepAccent : 'rgba(36, 52, 47, 0.16)'}
                    strokeWidth={isHovered ? 2 : 1.2}
                  />
                  <circle
                    cx="-78"
                    cy="-3"
                    r="7.5"
                    fill={isCompleted ? '#527D69' : isLocked ? '#D5D3C9' : b.accent}
                  />
                  {isCompleted && (
                    <path
                      d="M-81.5 -3 L-79 -0.5 L-74.5 -5.5"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  )}
                  <text
                    x="-62"
                    y="-4"
                    fontSize="12"
                    fontWeight="800"
                    fill="#24342F"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {b.name}
                  </text>
                  <text
                    x="-62"
                    y="9"
                    fontSize="9"
                    fontWeight="600"
                    fill="#5A6B65"
                    fontFamily="Manrope, sans-serif"
                  >
                    {b.isChampionship
                      ? isLocked
                        ? `Clear Core 6 (${coreClearedCount}/6)`
                        : 'Unlocked · Enter Finale'
                      : `${b.subtitle} · [${b.hotkey}]`}
                  </text>
                </g>
              </g>
            );
          })}

        <IsometricWalker
          x={walkerPos.x}
          y={walkerPos.y}
          avatarId={avatarId}
          isWalking={isWalking}
          facingLeft={facingLeft}
          username={username}
        />
      </svg>

      {/* Bottom Hint Bar */}
      <div
        style={{
          position: 'absolute',
          bottom: 16,
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(255, 255, 255, 0.94)',
          border: '1px solid rgba(36, 52, 47, 0.12)',
          borderRadius: '999px',
          padding: '8px 18px',
          boxShadow: '0 6px 20px rgba(36, 52, 47, 0.08)',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          fontSize: '0.8rem',
          color: '#4D5E58',
          pointerEvents: 'none',
        }}
      >
        <span>Click any building or press keys <strong>1–6</strong> to walk & play</span>
        <span style={{ color: 'rgba(36,52,47,0.25)' }}>|</span>
        <span>
          {championshipUnlocked ? (
            <strong style={{ color: '#527D69' }}>Championship Arena Open (Key 7)</strong>
          ) : (
            <span>Complete the 6 Core Games ({coreClearedCount}/6) to unlock Championship Arena</span>
          )}
        </span>
      </div>
    </div>
  );
}
