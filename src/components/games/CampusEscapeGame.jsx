import React, { useEffect, useState } from 'react';
import { GameShell } from '../GameShell';
import { soundEngine } from '../../audio/soundEngine';

// 6x6 Grid; College Bus is row 2, needs to reach col 4 (exit at right of row 2)
export const ESCAPE_LEVELS = [
  {
    name: 'Level 1 · Morning Gate',
    vehicles: [
      { id: 'bus', r: 2, c: 0, len: 2, dir: 'h', color: '#E8B77C', label: 'BUS' },
      { id: 'v1', r: 1, c: 2, len: 3, dir: 'v', color: '#A8CBE8', label: 'A' },
      { id: 'v2', r: 4, c: 1, len: 2, dir: 'h', color: '#B9D8B4', label: 'B' },
      { id: 'v3', r: 0, c: 4, len: 3, dir: 'v', color: '#B9B5E8', label: 'C' },
    ],
  },
  {
    name: 'Level 2 · Quad Rush',
    vehicles: [
      { id: 'bus', r: 2, c: 1, len: 2, dir: 'h', color: '#E8B77C', label: 'BUS' },
      { id: 'v1', r: 0, c: 0, len: 3, dir: 'v', color: '#A8CBE8', label: 'A' },
      { id: 'v2', r: 0, c: 3, len: 3, dir: 'v', color: '#B9B5E8', label: 'B' },
      { id: 'v3', r: 3, c: 2, len: 2, dir: 'h', color: '#B9D8B4', label: 'C' },
      { id: 'v4', r: 1, c: 5, len: 3, dir: 'v', color: '#D99A83', label: 'D' },
      { id: 'v5', r: 4, c: 4, len: 2, dir: 'h', color: '#A6D4C2', label: 'E' },
    ],
  },
  {
    name: 'Level 3 · Finals Gridlock',
    vehicles: [
      { id: 'bus', r: 2, c: 1, len: 2, dir: 'h', color: '#E8B77C', label: 'BUS' },
      { id: 'v1', r: 0, c: 0, len: 2, dir: 'v', color: '#A8CBE8', label: 'A' },
      { id: 'v2', r: 0, c: 3, len: 3, dir: 'v', color: '#B9B5E8', label: 'B' },
      { id: 'v3', r: 3, c: 2, len: 2, dir: 'h', color: '#B9D8B4', label: 'C' },
      { id: 'v4', r: 3, c: 4, len: 2, dir: 'v', color: '#D99A83', label: 'D' },
      { id: 'v5', r: 5, c: 3, len: 3, dir: 'h', color: '#A6D4C2', label: 'E' },
      { id: 'v6', r: 0, c: 5, len: 3, dir: 'v', color: '#CFCBE6', label: 'F' },
    ],
  },
];

function buildOccupancy(vehicles, excludeId = null) {
  const occ = Array.from({ length: 6 }, () => Array(6).fill(null));
  for (const v of vehicles) {
    if (v.id === excludeId) continue;
    for (let i = 0; i < v.len; i++) {
      const rr = v.dir === 'v' ? v.r + i : v.r;
      const cc = v.dir === 'h' ? v.c + i : v.c;
      if (rr >= 0 && rr < 6 && cc >= 0 && cc < 6) {
        occ[rr][cc] = v.id;
      }
    }
  }
  return occ;
}

function canPlace(vehicles, v, nextR, nextC) {
  if (nextR < 0 || nextC < 0) return false;
  if (v.dir === 'h' && nextC + v.len > 6) return false;
  if (v.dir === 'v' && nextR + v.len > 6) return false;
  const occ = buildOccupancy(vehicles, v.id);
  for (let i = 0; i < v.len; i++) {
    const rr = v.dir === 'v' ? nextR + i : nextR;
    const cc = v.dir === 'h' ? nextC + i : nextC;
    if (occ[rr][cc] !== null) return false;
  }
  return true;
}

export function CampusEscapeGame({ fusionBonuses, onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [levelIdx, setLevelIdx] = useState(0);
  const [vehicles, setVehicles] = useState(() => ESCAPE_LEVELS[0].vehicles.map((v) => ({ ...v })));
  const [selectedId, setSelectedId] = useState('bus');
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [score, setScore] = useState(0);
  const [undoLeft, setUndoLeft] = useState(fusionBonuses.undoCharges);
  const [history, setHistory] = useState(null);

  useEffect(() => {
    if (phase !== 'playing') return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  const handleStart = () => {
    soundEngine.playClick();
    setLevelIdx(0);
    setVehicles(ESCAPE_LEVELS[0].vehicles.map((v) => ({ ...v })));
    setSelectedId('bus');
    setMoves(0);
    setSeconds(0);
    setScore(0);
    setHistory(null);
    setUndoLeft(fusionBonuses.undoCharges);
    setPhase('playing');
  };

  const stepVehicle = (vid, delta) => {
    if (phase !== 'playing') return;
    const target = vehicles.find((v) => v.id === vid);
    if (!target) return;
    const nr = target.dir === 'v' ? target.r + delta : target.r;
    const nc = target.dir === 'h' ? target.c + delta : target.c;
    if (!canPlace(vehicles, target, nr, nc)) {
      soundEngine.playIncorrect();
      return;
    }

    soundEngine.playClick();
    setHistory({ vehicles: vehicles.map((v) => ({ ...v })), moves });
    const nextVehicles = vehicles.map((v) => (v.id === vid ? { ...v, r: nr, c: nc } : v));
    const nextMoves = moves + 1;
    setVehicles(nextVehicles);
    setMoves(nextMoves);

    const bus = nextVehicles.find((v) => v.id === 'bus');
    if (bus && bus.c === 4) {
      soundEngine.playCorrect();
      const lvlScore = Math.max(80, 240 - nextMoves * 5);
      const nextScore = score + lvlScore;
      setScore(nextScore);

      setTimeout(() => {
        if (levelIdx + 1 >= ESCAPE_LEVELS.length) {
          setPhase('result');
        } else {
          const nl = levelIdx + 1;
          setLevelIdx(nl);
          setVehicles(ESCAPE_LEVELS[nl].vehicles.map((v) => ({ ...v })));
          setSelectedId('bus');
          setHistory(null);
        }
      }, 500);
    }
  };

  const handleCellClick = (r, c) => {
    const occ = buildOccupancy(vehicles);
    const hitId = occ[r][c];
    if (hitId) {
      setSelectedId(hitId);
      soundEngine.playClick();
      return;
    }
    const sel = vehicles.find((v) => v.id === selectedId);
    if (!sel) return;
    if (sel.dir === 'h' && r === sel.r) {
      if (c < sel.c) stepVehicle(sel.id, -1);
      else if (c >= sel.c + sel.len) stepVehicle(sel.id, 1);
    } else if (sel.dir === 'v' && c === sel.c) {
      if (r < sel.r) stepVehicle(sel.id, -1);
      else if (r >= sel.r + sel.len) stepVehicle(sel.id, 1);
    }
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e) => {
      const sel = vehicles.find((v) => v.id === selectedId);
      if (!sel) return;
      if (sel.dir === 'h' && (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a')) {
        e.preventDefault();
        stepVehicle(sel.id, -1);
      } else if (sel.dir === 'h' && (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd')) {
        e.preventDefault();
        stepVehicle(sel.id, 1);
      } else if (sel.dir === 'v' && (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w')) {
        e.preventDefault();
        stepVehicle(sel.id, -1);
      } else if (sel.dir === 'v' && (e.key === 'ArrowDown' || e.key.toLowerCase() === 's')) {
        e.preventDefault();
        stepVehicle(sel.id, 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleUndo = () => {
    if (!history || undoLeft <= 0) return;
    soundEngine.playEcho();
    setVehicles(history.vehicles);
    setMoves(history.moves);
    setHistory(null);
    setUndoLeft((u) => u - 1);
  };

  const selectedVehicle = vehicles.find((v) => v.id === selectedId);
  const skillPoints = 12 + Math.round(score / 60);
  const xpEarned = 55 + Math.round(score / 10);
  const coinsEarned = 45 + Math.round(score / 20);

  return (
    <GameShell
      title="Campus Escape"
      subtitle="Strategy Zone · 6×6 Sliding Vehicle Puzzle"
      accentColor="#8D5B20"
      softColor="#FCF4E8"
      phase={phase}
      instructions="Clear a path for the amber College Bus to reach the EXIT gate on Row 3. Horizontal vehicles slide left/right; vertical vehicles slide up/down."
      controlsText="Click a vehicle to select it, then click an open square along its lane, use Arrow/WASD keys, or use Slide buttons. Strategy Skill Fusion grants Undo."
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700 }}>
          <span>Level {levelIdx + 1}/{ESCAPE_LEVELS.length}</span>
          <span>Moves {moves}</span>
          <span>{seconds}s</span>
        </div>
      }
      headerActions={
        <button type="button" className="btn btn-secondary btn-sm" disabled={undoLeft <= 0 || !history} onClick={handleUndo}>
          Undo ({undoLeft})
        </button>
      }
      resultSummary={{
        won: true,
        headline: 'College Bus Cleared All 3 Lots!',
        detail: `Solved all 3 parking puzzles in ${moves} total moves (${seconds}s).`,
        score,
        xp: xpEarned,
        coins: coinsEarned,
        skillPoints,
        skillName: 'Strategy',
      }}
      onStart={handleStart}
      onPause={() => setPhase('paused')}
      onResume={() => setPhase('playing')}
      onRestart={handleStart}
      onExit={onExit}
      onCollectAndExit={() =>
        onComplete({
          gameId: 'campus-escape',
          skillId: 'strategy',
          skillPoints,
          xp: xpEarned,
          coins: coinsEarned,
          score,
          won: true,
          achievementIds: ['first-victory'],
        })
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <div style={{ fontWeight: 700, color: '#8D5B20' }}>{ESCAPE_LEVELS[levelIdx].name}</div>

        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* 6x6 Grid Board */}
          <div
            style={{
              position: 'relative',
              width: 348,
              height: 348,
              padding: 6,
              borderRadius: 18,
              backgroundColor: '#DFDDD2',
              border: '2px solid #24342F',
              display: 'grid',
              gridTemplateColumns: 'repeat(6, 54px)',
              gridTemplateRows: 'repeat(6, 54px)',
              gap: 2,
            }}
          >
            {Array.from({ length: 36 }, (_, idx) => {
              const r = Math.floor(idx / 6);
              const c = idx % 6;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleCellClick(r, c)}
                  aria-label={`Grid cell ${r + 1},${c + 1}`}
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 8,
                    backgroundColor: r === 2 && c === 5 ? '#ECF6EA' : '#F5F4EF',
                    border: '1px solid rgba(36, 52, 47, 0.08)',
                  }}
                />
              );
            })}

            {/* Rendered Vehicles */}
            {vehicles.map((v) => {
              const isSel = v.id === selectedId;
              const width = v.dir === 'h' ? v.len * 56 - 4 : 52;
              const height = v.dir === 'v' ? v.len * 56 - 4 : 52;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedId(v.id);
                  }}
                  style={{
                    position: 'absolute',
                    left: 6 + v.c * 56 + 1,
                    top: 6 + v.r * 56 + 1,
                    width,
                    height,
                    borderRadius: 12,
                    backgroundColor: v.color,
                    border: `2.5px solid ${isSel ? '#24342F' : 'rgba(36,52,47,0.45)'}`,
                    boxShadow: isSel ? '0 0 0 3px rgba(82,125,105,0.35)' : '0 3px 0 rgba(36,52,47,0.16)',
                    fontWeight: 800,
                    fontSize: v.id === 'bus' ? '0.9rem' : '0.82rem',
                    color: '#24342F',
                    transition: 'left 0.14s ease, top 0.14s ease',
                  }}
                >
                  {v.label}
                </button>
              );
            })}
          </div>

          {/* Exit Marker aligned with Row 2 */}
          <div
            style={{
              position: 'relative',
              top: -28,
              padding: '8px 12px',
              borderRadius: 12,
              backgroundColor: '#527D69',
              color: '#FFFFFF',
              fontWeight: 800,
              fontSize: '0.78rem',
            }}
          >
            EXIT →
          </div>
        </div>

        {/* Slide Controls for selected vehicle */}
        {selectedVehicle && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#4D5E58' }}>
              Selected: {selectedVehicle.label} ({selectedVehicle.dir === 'h' ? 'Horizontal' : 'Vertical'})
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => stepVehicle(selectedVehicle.id, -1)}
            >
              {selectedVehicle.dir === 'h' ? 'Slide Left' : 'Slide Up'}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => stepVehicle(selectedVehicle.id, 1)}
            >
              {selectedVehicle.dir === 'h' ? 'Slide Right' : 'Slide Down'}
            </button>
          </div>
        )}
      </div>
    </GameShell>
  );
}
