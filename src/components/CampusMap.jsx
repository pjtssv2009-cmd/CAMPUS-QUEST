import React, { useState } from 'react';
import { CAMPUS_ZONES, CAPSTONE_ZONE, PATH_EDGES, PATH_NODES } from '../data/campusMap';
import { IsometricWalker } from './StudentAvatar';

function BuildingArt({ zoneId, isHovered, isCompleted, isLocked }) {
  const hoverLift = isHovered ? -5 : 0;

  switch (zoneId) {
    case 'brain-arena':
      return (
        <g transform={`translate(255, 200) translate(0, ${hoverLift})`} style={{ transition: 'transform 0.25s ease' }}>
          {/* Ground shadow */}
          <ellipse cx="0" cy="48" rx="82" ry="28" fill="rgba(36, 52, 47, 0.1)" />
          {/* Stepped stone plinth */}
          <polygon points="0,0 76,34 0,68 -76,34" fill="#EAE6F6" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="-76,34 0,68 0,80 -76,46" fill="#CFCBE6" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="76,34 0,68 0,80 76,46" fill="#B9B5E8" stroke="#24342F" strokeWidth="1.4" />

          {/* Main cylindrical observatory */}
          <path d="M-46,24 L-46,-28 C-46,-48 46,-48 46,-28 L46,24 C46,42 -46,42 -46,24 Z" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.5" />
          <path d="M0,-43 C28,-43 46,-35 46,-28 L46,24 C46,35 25,40 0,40 Z" fill="#E3E0F5" />
          {/* Dome */}
          <path d="M-44,-26 C-44,-66 44,-66 44,-26 C20,-16 -20,-16 -44,-26 Z" fill="#B9B5E8" stroke="#24342F" strokeWidth="1.5" />
          {/* Entrance arch */}
          <path d="M10,36 L10,6 C10,-4 28,-4 28,6 L28,36 Z" fill="#5C569E" stroke="#24342F" strokeWidth="1.4" />
          {/* Floating prism monolith */}
          <g style={{ animation: 'gentleFloat 3.2s ease-in-out infinite' }}>
            <polygon points="0,-108 19,-84 0,-64 -19,-84" fill="#DCD9F6" stroke="#24342F" strokeWidth="1.4" />
            <polygon points="0,-108 19,-84 0,-64" fill="#B9B5E8" />
          </g>
          {isCompleted && (
            <circle cx="48" cy="-42" r="10" fill="#527D69" stroke="#FFFFFF" strokeWidth="2" />
          )}
        </g>
      );

    case 'career-quest':
      return (
        <g transform={`translate(945, 200) translate(0, ${hoverLift})`} style={{ transition: 'transform 0.25s ease' }}>
          <ellipse cx="0" cy="48" rx="84" ry="29" fill="rgba(36, 52, 47, 0.1)" />
          {/* Base terrace */}
          <polygon points="0,-4 78,30 0,66 -78,30" fill="#EAF3FB" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="-78,30 0,66 0,78 -78,42" fill="#C4DCF0" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="78,30 0,66 0,78 78,42" fill="#A8CBE8" stroke="#24342F" strokeWidth="1.4" />

          {/* Left studio wing */}
          <polygon points="-50,18 -10,36 -10,-42 -50,-60" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="-10,36 36,16 36,-62 -10,-42" fill="#DCEBF8" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="-10,-42 36,-62 -4,-80 -50,-60" fill="#A8CBE8" stroke="#24342F" strokeWidth="1.4" />

          {/* Glass atrium arches */}
          <path d="M-36,24 L-36,-12 C-36,-20 -20,-20 -20,-12 L-20,31 Z" fill="#2E648F" stroke="#24342F" strokeWidth="1.2" />
          <rect x="4" y="-36" width="18" height="22" rx="4" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.2" transform="skewY(-22)" />
          <rect x="4" y="-6" width="18" height="22" rx="4" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.2" transform="skewY(-22)" />

          {/* Sky tower spire */}
          <polygon points="10,-58 34,-48 10,-38 -14,-48" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.3" />
          <line x1="10" y1="-48" x2="10" y2="-86" stroke="#2E648F" strokeWidth="2.4" />
          <circle cx="10" cy="-88" r="5" fill="#E8B77C" stroke="#24342F" strokeWidth="1.3" />
        </g>
      );

    case 'knowledge-battle':
      return (
        <g transform={`translate(985, 425) translate(0, ${hoverLift})`} style={{ transition: 'transform 0.25s ease' }}>
          <ellipse cx="0" cy="46" rx="82" ry="28" fill="rgba(36, 52, 47, 0.1)" />
          {/* Amphitheater tiered plinth */}
          <ellipse cx="0" cy="30" rx="74" ry="34" fill="#B9D8B4" stroke="#24342F" strokeWidth="1.4" />
          <ellipse cx="0" cy="20" rx="62" ry="27" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.4" />

          {/* Colonnade rotunda */}
          <path d="M-48,16 L-48,-24 C-48,-40 48,-40 48,-24 L48,16 C48,34 -48,34 -48,16 Z" fill="#EBF5E9" stroke="#24342F" strokeWidth="1.4" />
          {/* Arches around facade */}
          <path d="M-34,20 L-34,0 C-34,-7 -20,-7 -20,0 L-20,23 Z" fill="#527D69" stroke="#24342F" strokeWidth="1.2" />
          <path d="M-7,24 L-7,2 C-7,-5 7,-5 7,2 L7,24 Z" fill="#3C6A44" stroke="#24342F" strokeWidth="1.2" />
          <path d="M20,23 L20,0 C20,-7 34,-7 34,0 L34,20 Z" fill="#527D69" stroke="#24342F" strokeWidth="1.2" />

          {/* Scalloped pavilion roof */}
          <path d="M-54,-22 C-54,-56 54,-56 54,-22 C24,-10 -24,-10 -54,-22 Z" fill="#9BC995" stroke="#24342F" strokeWidth="1.5" />
          <circle cx="0" cy="-54" r="7" fill="#E8B77C" stroke="#24342F" strokeWidth="1.4" />
        </g>
      );

    case 'money-master':
      return (
        <g transform={`translate(235, 468) translate(0, ${hoverLift})`} style={{ transition: 'transform 0.25s ease' }}>
          <ellipse cx="0" cy="48" rx="82" ry="28" fill="rgba(36, 52, 47, 0.1)" />
          {/* Terraced sandstone plinth */}
          <polygon points="0,0 74,32 0,64 -74,32" fill="#FCF4E8" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="-74,32 0,64 0,76 -74,44" fill="#EBD0AC" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="74,32 0,64 0,76 74,44" fill="#E8B77C" stroke="#24342F" strokeWidth="1.4" />

          {/* Treasury pavilion body */}
          <polygon points="-44,18 0,38 0,-26 -44,-46" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="0,38 44,18 44,-46 0,-26" fill="#F5DFC2" stroke="#24342F" strokeWidth="1.4" />
          {/* Stepped roof */}
          <polygon points="0,-68 50,-46 0,-24 -50,-46" fill="#E8B77C" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="0,-86 28,-74 0,-62 -28,-74" fill="#F4EFE4" stroke="#24342F" strokeWidth="1.4" />

          {/* Circular vault door */}
          <circle cx="22" cy="10" r="11" fill="#8D5B20" stroke="#24342F" strokeWidth="1.4" />
          <circle cx="22" cy="10" r="5" fill="#E8B77C" stroke="#24342F" strokeWidth="1.2" />
        </g>
      );

    case 'campus-survival':
      return (
        <g transform={`translate(780, 565) translate(0, ${hoverLift})`} style={{ transition: 'transform 0.25s ease' }}>
          <ellipse cx="0" cy="44" rx="84" ry="28" fill="rgba(36, 52, 47, 0.1)" />
          {/* Courtyard deck */}
          <polygon points="0,-2 76,30 0,62 -76,30" fill="#FBF0EC" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="-76,30 0,62 0,74 -76,42" fill="#E6BFB0" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="76,30 0,62 0,74 76,42" fill="#D99A83" stroke="#24342F" strokeWidth="1.4" />

          {/* Commons Hall */}
          <polygon points="-48,16 -4,36 -4,-22 -48,-42" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="-4,36 48,14 48,-44 -4,-22" fill="#F0C7B8" stroke="#24342F" strokeWidth="1.4" />
          {/* Rooftop garden terrace */}
          <polygon points="0,-64 52,-42 -2,-20 -52,-42" fill="#B9D8B4" stroke="#24342F" strokeWidth="1.4" />
          {/* Warm archway */}
          <path d="M-32,22 L-32,-2 C-32,-12 -16,-12 -16,-2 L-16,29 Z" fill="#8C4730" stroke="#24342F" strokeWidth="1.3" />
          {/* Rooftop planter shrubs */}
          <circle cx="-12" cy="-46" r="8" fill="#527D69" stroke="#24342F" strokeWidth="1.2" />
          <circle cx="14" cy="-44" r="6.5" fill="#6D9B84" stroke="#24342F" strokeWidth="1.2" />
        </g>
      );

    case 'final-challenge':
      return (
        <g transform={`translate(600, 148) translate(0, ${hoverLift})`} style={{ transition: 'transform 0.25s ease' }}>
          <ellipse cx="0" cy="48" rx="76" ry="26" fill="rgba(36, 52, 47, 0.12)" />
          {/* Grand octagonal base */}
          <polygon points="0,4 66,30 0,56 -66,30" fill={isLocked ? '#E4E2DA' : '#E8F0EC'} stroke="#24342F" strokeWidth="1.4" />
          <polygon points="-66,30 0,56 0,68 -66,42" fill={isLocked ? '#CDCCC3' : '#85AD99'} stroke="#24342F" strokeWidth="1.4" />
          <polygon points="66,30 0,56 0,68 66,42" fill={isLocked ? '#B9B8AE' : '#527D69'} stroke="#24342F" strokeWidth="1.4" />

          {/* Central Monument Spire */}
          <polygon points="-28,18 0,32 0,-56 -28,-42" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="0,32 28,18 28,-42 0,-56" fill={isLocked ? '#DFDDD5' : '#C8E0D2'} stroke="#24342F" strokeWidth="1.4" />
          <polygon points="0,-92 28,-42 0,-56 -28,-42" fill={isLocked ? '#C7C5BC' : '#527D69'} stroke="#24342F" strokeWidth="1.4" />

          {/* Floating Capstone Halo */}
          {!isLocked && (
            <g style={{ animation: 'gentleFloat 2.8s ease-in-out infinite' }}>
              <circle cx="0" cy="-108" r="10" fill="#E8B77C" stroke="#24342F" strokeWidth="1.5" />
              <circle cx="0" cy="-108" r="17" fill="none" stroke="#527D69" strokeWidth="1.6" strokeDasharray="4 4" />
            </g>
          )}
          {isLocked && (
            <circle cx="0" cy="-104" r="8" fill="#D5D3C9" stroke="#24342F" strokeWidth="1.3" />
          )}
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
  completedZones,
  capstoneUnlocked,
  selectedZoneId,
  onSelectBuilding,
}) {
  const [hoveredId, setHoveredId] = useState(null);

  const allBuildings = [...CAMPUS_ZONES, CAPSTONE_ZONE];

  // Deduplicate path edges for rendering stone walkways cleanly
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
        background: 'radial-gradient(circle at 50% 38%, #FFFFFF 0%, #F5F4EF 65%, #EAE8DF 100%)',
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

        {/* Soft ambient clouds in warm daylight */}
        <g opacity="0.55" style={{ animation: 'cloudDrift 28s ease-in-out infinite' }}>
          <rect x="90" y="54" width="110" height="24" rx="12" fill="#FFFFFF" />
          <rect x="980" y="72" width="130" height="26" rx="13" fill="#FFFFFF" />
        </g>

        {/* Main Isometric Campus Ground Island */}
        <g>
          {/* Floating island thickness */}
          <polygon points="85,375 600,665 600,695 85,405" fill="#DDDAD0" stroke="#24342F" strokeWidth="1.4" />
          <polygon points="1115,375 600,665 600,695 1115,405" fill="#CCC9BE" stroke="#24342F" strokeWidth="1.4" />
          {/* Top terrace */}
          <polygon
            points="600,85 1115,375 600,665 85,375"
            fill="url(#lawnGrad)"
            stroke="#24342F"
            strokeWidth="1.6"
          />

          {/* Subtle architectural lawn contours */}
          <polygon
            points="600,130 1035,375 600,620 165,375"
            fill="none"
            stroke="rgba(82, 125, 105, 0.14)"
            strokeWidth="1.5"
            strokeDasharray="6 6"
          />
        </g>

        {/* Predefined Walkable Stone Pathways */}
        <g>
          {renderedEdges.map(([p1, p2], idx) => (
            <g key={idx}>
              <line
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="#DFDDD2"
                strokeWidth="24"
                strokeLinecap="round"
              />
              <line
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="#F5F4EF"
                strokeWidth="18"
                strokeLinecap="round"
              />
            </g>
          ))}
        </g>

        {/* Central Botanical Garden & Reflecting Pool */}
        <g transform="translate(600, 392)">
          <ellipse cx="0" cy="0" rx="110" ry="54" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.4" />
          <ellipse cx="0" cy="0" rx="84" ry="39" fill="#B9D8B4" fillOpacity="0.45" />
          <ellipse cx="0" cy="2" rx="52" ry="23" fill="url(#poolGrad)" stroke="#24342F" strokeWidth="1.3" />
          {/* Center sundial pillar */}
          <ellipse cx="0" cy="2" rx="12" ry="6" fill="#FFFFFF" stroke="#24342F" strokeWidth="1.2" />
          <polygon points="-5,0 5,0 2,-18 -2,-18" fill="#527D69" stroke="#24342F" strokeWidth="1.2" />
          <circle cx="0" cy="-21" r="4" fill="#E8B77C" stroke="#24342F" strokeWidth="1.2" />
        </g>

        {/* Organic Campus Landscaping Trees */}
        <Tree x={445} y={195} scale={0.92} />
        <Tree x={755} y={195} scale={0.92} tint="#CBE3C6" />
        <Tree x={375} y={375} scale={1.0} />
        <Tree x={845} y={345} scale={0.95} tint="#A9CFA4" />
        <Tree x={515} y={550} scale={1.05} />
        <Tree x={645} y={548} scale={0.9} tint="#CBE3C6" />
        <Tree x={390} y={565} scale={0.85} />
        <Tree x={925} y={530} scale={0.92} tint="#A9CFA4" />

        {/* Interactive Buildings (sorted back-to-front by Y for clean 2.5D overlap) */}
        {[CAPSTONE_ZONE, ...CAMPUS_ZONES]
          .slice()
          .sort((a, b) => a.buildingCenter.y - b.buildingCenter.y)
          .map((zone) => {
            const isCapstone = zone.id === 'final-challenge';
            const isLocked = isCapstone && !capstoneUnlocked;
            const isCompleted = isCapstone ? false : completedZones.includes(zone.id);
            const isHovered = hoveredId === zone.id || selectedZoneId === zone.id;
            const door = PATH_NODES[zone.nodeId];

            return (
              <g
                key={zone.id}
                role="button"
                tabIndex={0}
                aria-label={`${zone.name}${isCompleted ? ' (Completed)' : ''}${isLocked ? ' (Locked until all 5 zones are complete)' : ''}`}
                style={{ cursor: 'pointer', outline: 'none' }}
                onMouseEnter={() => setHoveredId(zone.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelectBuilding(zone)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectBuilding(zone);
                  }
                }}
              >
                {/* Entrance Interaction Ring */}
                <ellipse
                  cx={door.x}
                  cy={door.y}
                  rx={isHovered ? 24 : 18}
                  ry={isHovered ? 12 : 9}
                  fill={zone.accent}
                  fillOpacity={isHovered ? 0.45 : 0.24}
                  stroke={zone.deepAccent}
                  strokeWidth={isHovered ? 2 : 1.2}
                />

                {/* Architectural Building Art */}
                <BuildingArt
                  zoneId={zone.id}
                  isHovered={isHovered}
                  isCompleted={isCompleted}
                  isLocked={isLocked}
                />

                {/* Contextual Building Nameplate */}
                <g transform={`translate(${zone.labelPos.x}, ${zone.labelPos.y})`}>
                  <rect
                    x="-92"
                    y="-22"
                    width="184"
                    height="38"
                    rx="19"
                    fill="#FFFFFF"
                    fillOpacity={isHovered ? 1 : 0.94}
                    stroke={isHovered ? zone.deepAccent : 'rgba(36, 52, 47, 0.16)'}
                    strokeWidth={isHovered ? 2 : 1.2}
                  />
                  {/* Accent dot or completion check */}
                  <circle
                    cx="-72"
                    cy="-3"
                    r="8"
                    fill={isCompleted ? '#527D69' : isLocked ? '#D5D3C9' : zone.accent}
                  />
                  {isCompleted && (
                    <path
                      d="M-75.5 -3 L-73 -0.5 L-68.5 -5.5"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="none"
                    />
                  )}
                  <text
                    x="-56"
                    y="-4"
                    fontSize="12.5"
                    fontWeight="800"
                    fill="#24342F"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {zone.name}
                  </text>
                  <text
                    x="-56"
                    y="9"
                    fontSize="9.5"
                    fontWeight="600"
                    fill="#5A6B65"
                    fontFamily="Manrope, sans-serif"
                  >
                    {isCapstone
                      ? isLocked
                        ? `Unlocks at ${completedZones.length}/5 zones`
                        : 'Ready · Enter Finale'
                      : `${zone.skillName} · Key ${zone.hotkey}`}
                  </text>
                </g>
              </g>
            );
          })}

        {/* Animated Student Character */}
        <IsometricWalker
          x={walkerPos.x}
          y={walkerPos.y}
          avatarId={avatarId}
          isWalking={isWalking}
          facingLeft={facingLeft}
          username={username}
        />
      </svg>

      {/* Subtle bottom-center contextual hint bar */}
      <div
        style={{
          position: 'absolute',
          bottom: 18,
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(255, 255, 255, 0.92)',
          border: '1px solid rgba(36, 52, 47, 0.12)',
          borderRadius: '999px',
          padding: '8px 18px',
          boxShadow: '0 6px 20px rgba(36, 52, 47, 0.08)',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          fontSize: '0.82rem',
          color: '#4D5E58',
          pointerEvents: 'none',
        }}
      >
        <span>Click any campus building or press keys <strong>1–5</strong> to walk & enter</span>
        <span style={{ color: 'rgba(36,52,47,0.25)' }}>|</span>
        <span>
          {capstoneUnlocked ? (
            <strong style={{ color: '#527D69' }}>Capstone Spire Unlocked (Key 6)</strong>
          ) : (
            <span>Complete all 5 zones to unlock the Ultimate Capstone Spire</span>
          )}
        </span>
      </div>
    </div>
  );
}
