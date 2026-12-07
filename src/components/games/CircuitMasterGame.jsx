import React, { useEffect, useMemo, useState } from 'react';
import { GameShell } from '../GameShell';
import { soundEngine } from '../../audio/soundEngine';

// Ports bitmask: [N, E, S, W] => 0=N, 1=E, 2=S, 3=W
const BASE_PORTS = {
  source: [0, 1, 0, 0], // Fixed East output (or rotated via level)
  dest: [0, 0, 0, 1],   // Fixed West input
  straight: [1, 0, 1, 0],
  corner: [1, 1, 0, 0],
  tee: [1, 1, 0, 1],
  cross: [1, 1, 1, 1],
  empty: [0, 0, 0, 0],
};

function getPorts(type, rot = 0) {
  const base = BASE_PORTS[type] || [0, 0, 0, 0];
  const r = ((rot % 4) + 4) % 4;
  return [0, 1, 2, 3].map((dir) => base[(dir - r + 4) % 4]);
}

// Three verified solvable levels (solutionRot stored per tile so Hints are 100% accurate!)
const CIRCUIT_LEVELS = [
  {
    name: 'Level 1 · Basic Relay (4×4)',
    size: 4,
    grid: [
      [{ type: 'source', rot: 0, sol: 0 }, { type: 'straight', rot: 0, sol: 1 }, { type: 'corner', rot: 0, sol: 2 }, { type: 'empty', rot: 0, sol: 0 }],
      [{ type: 'empty', rot: 0, sol: 0 }, { type: 'empty', rot: 0, sol: 0 }, { type: 'straight', rot: 1, sol: 0 }, { type: 'empty', rot: 0, sol: 0 }],
      [{ type: 'empty', rot: 0, sol: 0 }, { type: 'corner', rot: 3, sol: 1 }, { type: 'corner', rot: 1, sol: 3 }, { type: 'empty', rot: 0, sol: 0 }],
      [{ type: 'empty', rot: 0, sol: 0 }, { type: 'corner', rot: 2, sol: 0 }, { type: 'straight', rot: 0, sol: 1 }, { type: 'dest', rot: 0, sol: 0 }],
    ],
  },
  {
    name: 'Level 2 · Lab Junctions (5×5)',
    size: 5,
    grid: [
      [{ type: 'source', rot: 0, sol: 0 }, { type: 'tee', rot: 1, sol: 2 }, { type: 'straight', rot: 0, sol: 1 }, { type: 'corner', rot: 1, sol: 2 }, { type: 'empty', rot: 0, sol: 0 }],
      [{ type: 'empty', rot: 0, sol: 0 }, { type: 'corner', rot: 1, sol: 0 }, { type: 'empty', rot: 0, sol: 0 }, { type: 'straight', rot: 1, sol: 0 }, { type: 'empty', rot: 0, sol: 0 }],
      [{ type: 'empty', rot: 0, sol: 0 }, { type: 'empty', rot: 0, sol: 0 }, { type: 'corner', rot: 0, sol: 1 }, { type: 'tee', rot: 0, sol: 3 }, { type: 'empty', rot: 0, sol: 0 }],
      [{ type: 'empty', rot: 0, sol: 0 }, { type: 'empty', rot: 0, sol: 0 }, { type: 'straight', rot: 1, sol: 0 }, { type: 'empty', rot: 0, sol: 0 }, { type: 'empty', rot: 0, sol: 0 }],
      [{ type: 'empty', rot: 0, sol: 0 }, { type: 'empty', rot: 0, sol: 0 }, { type: 'corner', rot: 2, sol: 0 }, { type: 'straight', rot: 0, sol: 1 }, { type: 'dest', rot: 0, sol: 0 }],
    ],
  },
  {
    name: 'Level 3 · Core Matrix Grid (5×5)',
    size: 5,
    grid: [
      [{ type: 'empty', rot: 0, sol: 0 }, { type: 'corner', rot: 3, sol: 1 }, { type: 'straight', rot: 0, sol: 1 }, { type: 'corner', rot: 0, sol: 2 }, { type: 'empty', rot: 0, sol: 0 }],
      [{ type: 'empty', rot: 0, sol: 0 }, { type: 'straight', rot: 1, sol: 0 }, { type: 'empty', rot: 0, sol: 0 }, { type: 'straight', rot: 1, sol: 0 }, { type: 'empty', rot: 0, sol: 0 }],
      [{ type: 'source', rot: 0, sol: 0 }, { type: 'tee', rot: 0, sol: 3 }, { type: 'empty', rot: 0, sol: 0 }, { type: 'corner', rot: 1, sol: 0 }, { type: 'dest', rot: 0, sol: 0 }],
      [{ type: 'empty', rot: 0, sol: 0 }, { type: 'corner', rot: 1, sol: 0 }, { type: 'straight', rot: 0, sol: 1 }, { type: 'corner', rot: 2, sol: 3 }, { type: 'empty', rot: 0, sol: 0 }],
      [{ type: 'empty', rot: 0, sol: 0 }, { type: 'empty', rot: 0, sol: 0 }, { type: 'empty', rot: 0, sol: 0 }, { type: 'empty', rot: 0, sol: 0 }, { type: 'empty', rot: 0, sol: 0 }],
    ],
  },
];

export function evaluateCircuitPower(grid) {
  const rows = grid.length;
  const cols = grid[0].length;
  let sourcePos = null;
  let destPos = null;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c].type === 'source') sourcePos = [r, c];
      if (grid[r][c].type === 'dest') destPos = [r, c];
    }
  }
  if (!sourcePos || !destPos) return { powered: new Set(), solved: false };

  const dirs = [
    [-1, 0, 0, 2], // N -> neighbor S
    [0, 1, 1, 3],  // E -> neighbor W
    [1, 0, 2, 0],  // S -> neighbor N
    [0, -1, 3, 1], // W -> neighbor E
  ];

  const key = (r, c) => `${r},${c}`;
  const powered = new Set([key(sourcePos[0], sourcePos[1])]);
  const queue = [sourcePos];

  while (queue.length > 0) {
    const [r, c] = queue.shift();
    const cell = grid[r][c];
    const ports = getPorts(cell.type, cell.rot);

    for (const [dr, dc, outDir, inDir] of dirs) {
      if (!ports[outDir]) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      const neighbor = grid[nr][nc];
      const nPorts = getPorts(neighbor.type, neighbor.rot);
      if (nPorts[inDir] && !powered.has(key(nr, nc))) {
        powered.add(key(nr, nc));
        queue.push([nr, nc]);
      }
    }
  }

  return {
    powered,
    solved: powered.has(key(destPos[0], destPos[1])),
  };
}

function TileSvg({ type, rot, powered }) {
  const stroke = powered ? '#2E648F' : '#8CA098';
  const fillBg = powered ? '#EDF5FC' : '#FFFFFF';
  return (
    <svg viewBox="0 0 64 64" width="100%" height="100%">
      <rect width="64" height="64" rx="10" fill={fillBg} />
      <g transform={`rotate(${rot * 90} 32 32)`}>
        {type === 'source' && (
          <>
            <line x1="32" y1="32" x2="64" y2="32" stroke="#527D69" strokeWidth="8" strokeLinecap="round" />
            <circle cx="30" cy="32" r="14" fill="#527D69" stroke="#24342F" strokeWidth="2" />
            <text x="30" y="36" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFFFF">SRC</text>
          </>
        )}
        {type === 'dest' && (
          <>
            <line x1="0" y1="32" x2="32" y2="32" stroke={powered ? '#527D69' : '#8CA098'} strokeWidth="8" strokeLinecap="round" />
            <circle cx="34" cy="32" r="14" fill={powered ? '#E8B77C' : '#F5F4EF'} stroke="#24342F" strokeWidth="2" />
            <text x="34" y="36" textAnchor="middle" fontSize="11" fontWeight="800" fill="#24342F">OUT</text>
          </>
        )}
        {type === 'straight' && (
          <line x1="32" y1="0" x2="32" y2="64" stroke={stroke} strokeWidth="8" strokeLinecap="round" />
        )}
        {type === 'corner' && (
          <path d="M32 0 L32 32 L64 32" fill="none" stroke={stroke} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        )}
        {type === 'tee' && (
          <>
            <line x1="0" y1="32" x2="64" y2="32" stroke={stroke} strokeWidth="8" strokeLinecap="round" />
            <line x1="32" y1="0" x2="32" y2="32" stroke={stroke} strokeWidth="8" strokeLinecap="round" />
          </>
        )}
        {type === 'cross' && (
          <>
            <line x1="0" y1="32" x2="64" y2="32" stroke={stroke} strokeWidth="8" strokeLinecap="round" />
            <line x1="32" y1="0" x2="32" y2="64" stroke={stroke} strokeWidth="8" strokeLinecap="round" />
          </>
        )}
      </g>
    </svg>
  );
}

export function CircuitMasterGame({ fusionBonuses, onComplete, onExit, championshipStage = false, onChampionshipDone }) {
  const targetLevels = championshipStage ? 1 : CIRCUIT_LEVELS.length;
  const [phase, setPhase] = useState(championshipStage ? 'playing' : 'intro');
  const [levelIdx, setLevelIdx] = useState(0);
  const [grid, setGrid] = useState(() => CIRCUIT_LEVELS[0].grid.map((row) => row.map((c) => ({ ...c }))));
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [hintsLeft, setHintsLeft] = useState(fusionBonuses.circuitHintCharges);
  const [totalScore, setTotalScore] = useState(0);

  useEffect(() => {
    if (phase !== 'playing') return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  const { powered, solved } = useMemo(() => evaluateCircuitPower(grid), [grid]);

  const loadLevel = (idx) => {
    const template = CIRCUIT_LEVELS[idx];
    setGrid(template.grid.map((row) => row.map((c) => ({ ...c }))));
  };

  const handleStart = () => {
    soundEngine.playClick();
    setLevelIdx(0);
    setMoves(0);
    setSeconds(0);
    setTotalScore(0);
    setHintsLeft(fusionBonuses.circuitHintCharges);
    loadLevel(0);
    setPhase('playing');
  };

  const handleRotate = (r, c) => {
    if (phase !== 'playing' || solved) return;
    const cell = grid[r][c];
    if (cell.type === 'source' || cell.type === 'dest' || cell.type === 'empty') return;

    soundEngine.playClick();
    const nextGrid = grid.map((row, ri) =>
      row.map((item, ci) => (ri === r && ci === c ? { ...item, rot: (item.rot + 1) % 4 } : item))
    );
    setGrid(nextGrid);
    const nextMoves = moves + 1;
    setMoves(nextMoves);

    const check = evaluateCircuitPower(nextGrid);
    if (check.solved) {
      soundEngine.playCorrect();
      const levelPts = Math.max(80, 220 - nextMoves * 4 - seconds);
      const updatedTotal = totalScore + levelPts;
      setTotalScore(updatedTotal);

      setTimeout(() => {
        if (levelIdx + 1 >= targetLevels) {
          if (championshipStage && onChampionshipDone) {
            onChampionshipDone(Math.min(100, Math.round((updatedTotal / 220) * 100)));
          } else {
            setPhase('result');
          }
        } else {
          const nl = levelIdx + 1;
          setLevelIdx(nl);
          loadLevel(nl);
        }
      }, 650);
    }
  };

  const handleHint = () => {
    if (hintsLeft <= 0 || solved) return;
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        const cell = grid[r][c];
        if (cell.type !== 'empty' && cell.type !== 'source' && cell.type !== 'dest' && cell.rot !== cell.sol) {
          soundEngine.playEcho();
          setHintsLeft((h) => h - 1);
          const nextGrid = grid.map((row, ri) =>
            row.map((item, ci) => (ri === r && ci === c ? { ...item, rot: item.sol } : item))
          );
          setGrid(nextGrid);
          const check = evaluateCircuitPower(nextGrid);
          if (check.solved) {
            soundEngine.playCorrect();
            const updatedTotal = totalScore + 150;
            setTotalScore(updatedTotal);
            setTimeout(() => {
              if (levelIdx + 1 >= targetLevels) {
                if (championshipStage && onChampionshipDone) {
                  onChampionshipDone(Math.min(100, Math.round((updatedTotal / 220) * 100)));
                } else {
                  setPhase('result');
                }
              } else {
                const nl = levelIdx + 1;
                setLevelIdx(nl);
                loadLevel(nl);
              }
            }, 650);
          }
          return;
        }
      }
    }
  };

  const skillPoints = 12 + Math.round(totalScore / 50);
  const xpEarned = 55 + Math.round(totalScore / 8);
  const coinsEarned = 40 + targetLevels * 15;

  return (
    <GameShell
      title="Circuit Master"
      subtitle="Innovation Lab · Interactive Circuit Puzzle"
      accentColor="#2E648F"
      softColor="#EDF5FC"
      phase={phase}
      instructions="Click or tap rotatable conduit pieces to route live energy from SRC to OUT across three verified circuit levels. Connected paths illuminate automatically."
      controlsText="Click/tap any conduit piece to rotate 90°. Logic Skill Fusion grants Circuit Hints."
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700 }}>
          <span>Level {levelIdx + 1}/{targetLevels}</span>
          <span>Moves {moves}</span>
          <span>{seconds}s</span>
        </div>
      }
      headerActions={
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={hintsLeft <= 0 || solved}
          onClick={handleHint}
        >
          Circuit Hint ({hintsLeft})
        </button>
      }
      resultSummary={{
        won: true,
        headline: 'All Circuits Energized!',
        detail: `Solved ${targetLevels} levels in ${moves} total rotations (${seconds}s).`,
        score: totalScore,
        xp: xpEarned,
        coins: coinsEarned,
        skillPoints,
        skillName: 'Logic',
      }}
      onStart={handleStart}
      onPause={() => setPhase('paused')}
      onResume={() => setPhase('playing')}
      onRestart={handleStart}
      onExit={onExit}
      onCollectAndExit={() =>
        onComplete({
          gameId: 'circuit-master',
          skillId: 'logic',
          skillPoints,
          xp: xpEarned,
          coins: coinsEarned,
          score: totalScore,
          won: true,
          achievementIds: ['first-victory', 'circuit-ace'],
        })
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        <div style={{ fontSize: '0.94rem', fontWeight: 700, color: '#2E648F' }}>
          {CIRCUIT_LEVELS[levelIdx].name} {solved ? '— Powered!' : ''}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${grid[0].length}, ${grid.length === 4 ? 76 : 64}px)`,
            gap: 8,
            padding: 16,
            borderRadius: 20,
            backgroundColor: '#F5F4EF',
            border: '1.5px solid rgba(36, 52, 47, 0.14)',
          }}
        >
          {grid.map((row, r) =>
            row.map((cell, c) => {
              const isPowered = powered.has(`${r},${c}`);
              const clickable = cell.type !== 'empty' && cell.type !== 'source' && cell.type !== 'dest';
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  disabled={!clickable || solved}
                  onClick={() => handleRotate(r, c)}
                  aria-label={`Circuit tile ${r + 1},${c + 1} ${cell.type}`}
                  style={{
                    width: grid.length === 4 ? 76 : 64,
                    height: grid.length === 4 ? 76 : 64,
                    padding: 0,
                    borderRadius: 12,
                    border: `2px solid ${isPowered ? '#2E648F' : 'rgba(36,52,47,0.14)'}`,
                    overflow: 'hidden',
                    cursor: clickable ? 'pointer' : 'default',
                  }}
                >
                  <TileSvg type={cell.type} rot={cell.rot} powered={isPowered} />
                </button>
              );
            })
          )}
        </div>
      </div>
    </GameShell>
  );
}
