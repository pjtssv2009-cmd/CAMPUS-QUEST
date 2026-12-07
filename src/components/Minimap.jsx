import React from 'react';
import { CAMPUS_LOCATIONS, FESTIVAL_STAGE_LOCATION } from '../data/campusWorld';

export function Minimap({
  playerTelemetry,
  completedMissions,
  activeObjectiveLoc,
  festivalUnlocked,
  onSelectLocation,
}) {
  // Campus world bounds roughly [-38, 38] -> map to [0, 164] SVG
  const size = 164;
  const scale = size / 78;
  const toMap = (wx, wz) => [size / 2 + wx * scale, size / 2 + wz * scale];

  const [px, pz] = toMap(playerTelemetry.x, playerTelemetry.z);
  // yaw 0 faces -Z (North = up in minimap), +yaw rotates counter-clockwise in Three.js
  const deg = (-playerTelemetry.yaw * 180) / Math.PI;

  return (
    <div
      style={{
        backgroundColor: 'rgba(255, 255, 255, 0.94)',
        border: '1.5px solid rgba(36, 52, 47, 0.16)',
        borderRadius: 12,
        padding: 8,
        boxShadow: '0 10px 28px rgba(36, 52, 47, 0.12)',
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
      }}
      aria-label="Campus Minimap"
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.68rem', fontWeight: 800, color: '#64736C', letterSpacing: '0.06em' }}>
        <span>CAMPUS MAP</span>
        <span>N ↑</span>
      </div>

      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{
          backgroundColor: '#EAF0E8',
          borderRadius: 8,
          border: '1px solid rgba(36, 52, 47, 0.12)',
        }}
      >
        {/* Main Boulevard & Courtyard */}
        <line x1={size / 2} y1={14} x2={size / 2} y2={size - 12} stroke="#F5F4EF" strokeWidth="7" />
        <circle cx={size / 2} cy={size / 2 + 2 * scale} r={11 * scale} fill="#F5F4EF" />
        <circle cx={size / 2} cy={size / 2 + 2 * scale} r={3.6 * scale} fill="#A8CBE8" />

        {/* Pathways to locations */}
        {[...CAMPUS_LOCATIONS, FESTIVAL_STAGE_LOCATION].map((loc) => {
          const [lx, lz] = toMap(loc.doorPos[0], loc.doorPos[1]);
          return (
            <line
              key={`path-${loc.id}`}
              x1={size / 2}
              y1={size / 2 + 2 * scale}
              x2={lx}
              y2={lz}
              stroke="#F5F4EF"
              strokeWidth="3.5"
            />
          );
        })}

        {/* Highlighted line to active objective */}
        {activeObjectiveLoc && (() => {
          const [ax, az] = toMap(activeObjectiveLoc.doorPos[0], activeObjectiveLoc.doorPos[1]);
          return (
            <line
              x1={px}
              y1={pz}
              x2={ax}
              y2={az}
              stroke="#E9B949"
              strokeWidth="2"
              strokeDasharray="3 3"
            />
          );
        })()}

        {/* Mission Buildings */}
        {[...CAMPUS_LOCATIONS, FESTIVAL_STAGE_LOCATION].map((loc) => {
          const [bx, bz] = toMap(loc.pos[0], loc.pos[1]);
          const restored = loc.missionId ? completedMissions.includes(loc.missionId) : festivalUnlocked;
          const isActive = activeObjectiveLoc?.id === loc.id;
          return (
            <g
              key={loc.id}
              style={{ cursor: 'pointer' }}
              onClick={() => onSelectLocation?.(loc)}
            >
              <title>{loc.name}</title>
              {isActive && (
                <circle cx={bx} cy={bz} r="8.5" fill="none" stroke="#E9B949" strokeWidth="2" />
              )}
              <rect
                x={bx - 4.5}
                y={bz - 4.5}
                width="9"
                height="9"
                rx="2"
                fill={isActive ? '#E9B949' : restored ? '#36845B' : '#FFFFFF'}
                stroke="#24342F"
                strokeWidth="1.2"
              />
            </g>
          );
        })}

        {/* Player Arrow */}
        <g transform={`translate(${px}, ${pz}) rotate(${deg})`}>
          <polygon points="0,-7 5,5 0,2.5 -5,5" fill="#527D69" stroke="#FFFFFF" strokeWidth="1.2" />
        </g>
      </svg>
    </div>
  );
}
