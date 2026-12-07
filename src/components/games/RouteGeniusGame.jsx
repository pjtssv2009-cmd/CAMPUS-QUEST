import React, { useEffect, useState } from 'react';
import { GameShell } from '../GameShell';
import { soundEngine } from '../../audio/soundEngine';

// Legend: '#' = wall, '.' = path, 'P' = start, 'B' = Book, 'I' = ID Card, 'F' = Project Files, 'D' = Classroom Door
export const MAZE_LEVELS = [
  {
    name: 'Level 1 · Library Wing (7×7)',
    grid: [
      'P..#..B',
      '.#.#.#.',
      '.#...#.',
      '...#...',
      '##.#.##',
      'I..#..F',
      '..#D#..',
    ],
  },
  {
    name: 'Level 2 · Lab Corridor (8×8)',
    grid: [
      'P...#..B',
      '###.#.##',
      'I...#...',
      '.#####.#',
      '.....#.#',
      '.###.#F.',
      '.#...##.',
      '...#...D',
    ],
  },
  {
    name: 'Level 3 · Finals Labyrinth (9×9)',
    grid: [
      'P.#...#.B',
      '.##.#.#.#',
      '....#...#',
      '###.###.#',
      'I.#.....#',
      '.###.####',
      '.#...#..F',
      '.#.###.##',
      '...#....D',
    ],
  },
];

const ITEM_LABELS = { B: 'Books', I: 'ID Card', F: 'Project Files' };

function parseMaze(level) {
  const rows = level.grid.map((r) => r.split(''));
  let start = [0, 0];
  const items = [];
  let door = [0, 0];

  rows.forEach((row, r) =>
    row.forEach((ch, c) => {
      if (ch === 'P') start = [r, c];
      if (ch === 'B' || ch === 'I' || ch === 'F') items.push({ key: ch, r, c, label: ITEM_LABELS[ch] });
      if (ch === 'D') door = [r, c];
    })
  );
  return { rows, start, items, door };
}

export function RouteGeniusGame({ onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [levelIdx, setLevelIdx] = useState(0);
  const [maze, setMaze] = useState(() => parseMaze(MAZE_LEVELS[0]));
  const [pos, setPos] = useState(() => parseMaze(MAZE_LEVELS[0]).start);
  const [collected, setCollected] = useState([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [score, setScore] = useState(0);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (phase !== 'playing') return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  const loadLevel = (idx) => {
    const parsed = parseMaze(MAZE_LEVELS[idx]);
    setMaze(parsed);
    setPos(parsed.start);
    setCollected([]);
    setNotice('');
  };

  const handleStart = () => {
    soundEngine.playClick();
    setLevelIdx(0);
    setMoves(0);
    setSeconds(0);
    setScore(0);
    loadLevel(0);
    setPhase('playing');
  };

  const movePlayer = (dr, dc) => {
    if (phase !== 'playing') return;
    const nr = pos[0] + dr;
    const nc = pos[1] + dc;
    if (nr < 0 || nr >= maze.rows.length || nc < 0 || nc >= maze.rows[0].length) return;
    const cell = maze.rows[nr][nc];
    if (cell === '#') {
      soundEngine.playIncorrect();
      return;
    }

    soundEngine.playStep();
    setPos([nr, nc]);
    const nextMoves = moves + 1;
    setMoves(nextMoves);
    setNotice('');

    let nextCollected = collected;
    const itemHere = maze.items.find((it) => it.r === nr && it.c === nc);
    if (itemHere && !collected.includes(itemHere.key)) {
      soundEngine.playCoin();
      nextCollected = [...collected, itemHere.key];
      setCollected(nextCollected);
      setNotice(`Collected ${itemHere.label}!`);
    }

    if (nr === maze.door[0] && nc === maze.door[1]) {
      if (nextCollected.length < maze.items.length) {
        soundEngine.playIncorrect();
        setNotice(`Collect all 3 items first (${nextCollected.length}/3)!`);
        return;
      }

      soundEngine.playCorrect();
      const lvlScore = Math.max(90, 260 - nextMoves * 3);
      setScore((sc) => sc + lvlScore);
      setTimeout(() => {
        if (levelIdx + 1 >= MAZE_LEVELS.length) {
          setPhase('result');
        } else {
          const nl = levelIdx + 1;
          setLevelIdx(nl);
          loadLevel(nl);
        }
      }, 450);
    }
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e) => {
      const k = e.key.toLowerCase();
      if (e.key === 'ArrowUp' || k === 'w') {
        e.preventDefault();
        movePlayer(-1, 0);
      } else if (e.key === 'ArrowDown' || k === 's') {
        e.preventDefault();
        movePlayer(1, 0);
      } else if (e.key === 'ArrowLeft' || k === 'a') {
        e.preventDefault();
        movePlayer(0, -1);
      } else if (e.key === 'ArrowRight' || k === 'd') {
        e.preventDefault();
        movePlayer(0, 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const skillPoints = 12 + Math.round(score / 60);
  const xpEarned = 55 + Math.round(score / 10);
  const coinsEarned = 40 + Math.round(score / 16);

  return (
    <GameShell
      title="Route Genius"
      subtitle="Strategy Zone · Campus Maze & Pathfinding"
      accentColor="#8D5B20"
      softColor="#FCF4E8"
      phase={phase}
      instructions="Navigate the campus maze to collect your Books (B), Student ID (I), and Project Files (F), then reach the Classroom Door (D)."
      controlsText="Arrow Keys, WASD, or touch D-pad buttons."
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700 }}>
          <span>Level {levelIdx + 1}/{MAZE_LEVELS.length}</span>
          <span>Items {collected.length}/3</span>
          <span>Moves {moves}</span>
        </div>
      }
      resultSummary={{
        won: true,
        headline: 'All Classrooms Reached On Time!',
        detail: `Cleared all ${MAZE_LEVELS.length} campus mazes in ${moves} total steps (${seconds}s).`,
        score,
        xp: xpEarned,
        coins: coinsEarned,
        skillPoints,
        skillName: 'Memory',
      }}
      onStart={handleStart}
      onPause={() => setPhase('paused')}
      onResume={() => setPhase('playing')}
      onRestart={handleStart}
      onExit={onExit}
      onCollectAndExit={() =>
        onComplete({
          gameId: 'route-genius',
          skillId: 'memory',
          skillPoints,
          xp: xpEarned,
          coins: coinsEarned,
          score,
          won: true,
          achievementIds: ['first-victory'],
        })
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <strong style={{ color: '#8D5B20' }}>{MAZE_LEVELS[levelIdx].name}</strong>
          {notice && <span style={{ fontSize: '0.86rem', fontWeight: 700, color: '#527D69' }}>{notice}</span>}
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${maze.rows[0].length}, 40px)`,
            gap: 4,
            padding: 12,
            borderRadius: 18,
            backgroundColor: '#ECEAE1',
            border: '1.5px solid rgba(36, 52, 47, 0.14)',
          }}
        >
          {maze.rows.map((row, r) =>
            row.map((ch, c) => {
              const isPlayer = pos[0] === r && pos[1] === c;
              const isWall = ch === '#';
              const isItem = (ch === 'B' || ch === 'I' || ch === 'F') && !collected.includes(ch);
              const isDoor = ch === 'D';
              return (
                <div
                  key={`${r}-${c}`}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 8,
                    backgroundColor: isPlayer
                      ? '#527D69'
                      : isWall
                      ? '#4D5E58'
                      : isDoor
                      ? collected.length === 3
                        ? '#B9D8B4'
                        : '#D99A83'
                      : isItem
                      ? '#E8B77C'
                      : '#FFFFFF',
                    color: isPlayer || isWall ? '#FFFFFF' : '#24342F',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '0.85rem',
                  }}
                >
                  {isPlayer ? 'YOU' : isItem ? ch : isDoor ? 'D' : ''}
                </div>
              );
            })
          )}
        </div>

        {/* Touch D-Pad */}
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => movePlayer(0, -1)}>Left</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => movePlayer(-1, 0)}>Up</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => movePlayer(1, 0)}>Down</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => movePlayer(0, 1)}>Right</button>
        </div>
      </div>
    </GameShell>
  );
}
