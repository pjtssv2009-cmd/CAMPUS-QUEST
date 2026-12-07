import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameShell } from '../GameShell';
import { soundEngine } from '../../audio/soundEngine';

const TARGET_TILE = 256;

const TILE_COLORS = {
  0: { bg: '#ECEAE1', fg: '#24342F' },
  2: { bg: '#FFFFFF', fg: '#24342F' },
  4: { bg: '#F4EFE4', fg: '#24342F' },
  8: { bg: '#E8B77C', fg: '#24342F' },
  16: { bg: '#D99A83', fg: '#FFFFFF' },
  32: { bg: '#B9B5E8', fg: '#24342F' },
  64: { bg: '#A8CBE8', fg: '#24342F' },
  128: { bg: '#B9D8B4', fg: '#24342F' },
  256: { bg: '#527D69', fg: '#FFFFFF' },
  512: { bg: '#3D6251', fg: '#FFFFFF' },
};

function createEmptyBoard() {
  return Array.from({ length: 4 }, () => [0, 0, 0, 0]);
}

function spawnTile(board) {
  const empties = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (board[r][c] === 0) empties.push([r, c]);
    }
  }
  if (empties.length === 0) return board;
  const [r, c] = empties[Math.floor(Math.random() * empties.length)];
  const copy = board.map((row) => [...row]);
  copy[r][c] = Math.random() < 0.9 ? 2 : 4;
  return copy;
}

function slideLine(line) {
  const nonZero = line.filter((v) => v !== 0);
  const out = [];
  let gained = 0;
  let i = 0;
  while (i < nonZero.length) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const merged = nonZero[i] * 2;
      out.push(merged);
      gained += merged;
      i += 2; // Prevents double-merge in one move
    } else {
      out.push(nonZero[i]);
      i += 1;
    }
  }
  while (out.length < 4) out.push(0);
  return { line: out, gained };
}

function moveBoard(board, dir) {
  let next = createEmptyBoard();
  let gained = 0;
  let moved = false;

  for (let i = 0; i < 4; i++) {
    let line = [];
    for (let j = 0; j < 4; j++) {
      if (dir === 'left') line.push(board[i][j]);
      else if (dir === 'right') line.push(board[i][3 - j]);
      else if (dir === 'up') line.push(board[j][i]);
      else line.push(board[3 - j][i]);
    }
    const res = slideLine(line);
    gained += res.gained;
    for (let j = 0; j < 4; j++) {
      if (res.line[j] !== line[j]) moved = true;
      if (dir === 'left') next[i][j] = res.line[j];
      else if (dir === 'right') next[i][3 - j] = res.line[j];
      else if (dir === 'up') next[j][i] = res.line[j];
      else next[3 - j][i] = res.line[j];
    }
  }
  return { board: next, gained, moved };
}

function hasMovesLeft(board) {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (board[r][c] === 0) return true;
      if (r < 3 && board[r][c] === board[r + 1][c]) return true;
      if (c < 3 && board[r][c] === board[r][c + 1]) return true;
    }
  }
  return false;
}

export function NumberFusionGame({ fusionBonuses, onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [board, setBoard] = useState(() => spawnTile(spawnTile(createEmptyBoard())));
  const [score, setScore] = useState(0);
  const [won, setWon] = useState(false);
  const [undoLeft, setUndoLeft] = useState(fusionBonuses.undoCharges);
  const [history, setHistory] = useState(null);
  const touchStartRef = useRef(null);

  const handleStart = () => {
    soundEngine.playClick();
    setBoard(spawnTile(spawnTile(createEmptyBoard())));
    setScore(0);
    setWon(false);
    setHistory(null);
    setUndoLeft(fusionBonuses.undoCharges);
    setPhase('playing');
  };

  const applyMove = useCallback(
    (dir) => {
      if (phase !== 'playing') return;
      const res = moveBoard(board, dir);
      if (!res.moved) return;

      setHistory({ board: board.map((r) => [...r]), score });
      const withSpawn = spawnTile(res.board);
      const nextScore = score + res.gained;
      setBoard(withSpawn);
      setScore(nextScore);

      if (res.gained > 0) soundEngine.playMemoryNote(2);
      else soundEngine.playClick();

      const maxTile = Math.max(...withSpawn.flat());
      if (maxTile >= TARGET_TILE) {
        soundEngine.playCorrect();
        setWon(true);
        setPhase('result');
        return;
      }

      if (!hasMovesLeft(withSpawn)) {
        soundEngine.playIncorrect();
        setWon(false);
        setPhase('result');
      }
    },
    [phase, board, score]
  );

  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e) => {
      const k = e.key.toLowerCase();
      if (e.key === 'ArrowLeft' || k === 'a') {
        e.preventDefault();
        applyMove('left');
      } else if (e.key === 'ArrowRight' || k === 'd') {
        e.preventDefault();
        applyMove('right');
      } else if (e.key === 'ArrowUp' || k === 'w') {
        e.preventDefault();
        applyMove('up');
      } else if (e.key === 'ArrowDown' || k === 's') {
        e.preventDefault();
        applyMove('down');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, applyMove]);

  const handleUndo = () => {
    if (!history || undoLeft <= 0) return;
    soundEngine.playEcho();
    setBoard(history.board);
    setScore(history.score);
    setHistory(null);
    setUndoLeft((u) => u - 1);
  };

  const maxTile = Math.max(...board.flat());
  const skillPoints = 10 + Math.round(score / 120);
  const xpEarned = 50 + Math.round(score / 25);
  const coinsEarned = 35 + (won ? 50 : 15);

  return (
    <GameShell
      title="Number Fusion"
      subtitle="Brain Arena · 4×4 Mathematical Sliding Puzzle"
      accentColor="#5C569E"
      softColor="#F1F0FA"
      phase={phase}
      instructions={`Slide numbered tiles across the 4×4 grid to merge matching values. Reach the ${TARGET_TILE} tile to win before no valid moves remain.`}
      controlsText="Arrow Keys, WASD, Touch Swipe, or on-screen directional buttons. Strategy Skill Fusion grants Undo Move."
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700 }}>
          <span>Peak Tile {maxTile}</span>
          <span>Score {score}</span>
        </div>
      }
      headerActions={
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={undoLeft <= 0 || !history}
          onClick={handleUndo}
        >
          Undo ({undoLeft})
        </button>
      }
      resultSummary={{
        won,
        headline: won ? `${TARGET_TILE} Tile Fused!` : 'No Valid Moves Remaining',
        detail: `Highest tile reached: ${maxTile} · Total merge score: ${score}.`,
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
          gameId: 'number-fusion',
          skillId: 'strategy',
          skillPoints,
          xp: xpEarned,
          coins: coinsEarned,
          score,
          won,
          achievementIds: won ? ['first-victory', 'fusion-256'] : ['first-victory'],
        })
      }
    >
      <div
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}
        onTouchStart={(e) => {
          const t = e.touches[0];
          touchStartRef.current = { x: t.clientX, y: t.clientY };
        }}
        onTouchEnd={(e) => {
          if (!touchStartRef.current) return;
          const t = e.changedTouches[0];
          const dx = t.clientX - touchStartRef.current.x;
          const dy = t.clientY - touchStartRef.current.y;
          touchStartRef.current = null;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          if (Math.abs(dx) > Math.abs(dy)) applyMove(dx > 0 ? 'right' : 'left');
          else applyMove(dy > 0 ? 'down' : 'up');
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 78px)',
            gap: 10,
            padding: 14,
            borderRadius: 20,
            backgroundColor: '#DFDDD2',
            border: '1.5px solid rgba(36, 52, 47, 0.14)',
          }}
        >
          {board.flat().map((val, idx) => {
            const theme = TILE_COLORS[val] || { bg: '#3D6251', fg: '#FFFFFF' };
            return (
              <div
                key={idx}
                style={{
                  width: 78,
                  height: 78,
                  borderRadius: 14,
                  backgroundColor: theme.bg,
                  color: theme.fg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: val >= 100 ? '1.35rem' : '1.6rem',
                  fontWeight: 800,
                  boxShadow: val > 0 ? '0 3px 0 rgba(36,52,47,0.12)' : 'none',
                  transition: 'background-color 0.12s ease',
                }}
              >
                {val > 0 ? val : ''}
              </div>
            );
          })}
        </div>

        {/* Touch / Click D-Pad Controls */}
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => applyMove('left')}>Left</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => applyMove('up')}>Up</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => applyMove('down')}>Down</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => applyMove('right')}>Right</button>
        </div>
      </div>
    </GameShell>
  );
}
