import React, { useEffect, useRef, useState } from 'react';
import { GameShell } from '../GameShell';
import { soundEngine } from '../../audio/soundEngine';

// Snap-grid geometric assembly puzzles (each slot defines x, y, w, h, shape, targetRot)
// Symmetric shapes like 'square' accept any rotation; 'bar' accepts rot % 2; 'tri' requires exact rot % 4
const SHAPE_PUZZLES = [
  {
    name: 'Puzzle 1 · Campus Archway',
    slots: [
      { id: 's1', x: 70, y: 120, w: 50, h: 120, shape: 'bar', targetRot: 0, color: '#A8CBE8' },
      { id: 's2', x: 220, y: 120, w: 50, h: 120, shape: 'bar', targetRot: 0, color: '#A8CBE8' },
      { id: 's3', x: 70, y: 70, w: 200, h: 50, shape: 'bar', targetRot: 1, color: '#B9D8B4' },
      { id: 's4', x: 145, y: 20, w: 50, h: 50, shape: 'tri', targetRot: 0, color: '#E8B77C' },
    ],
  },
  {
    name: 'Puzzle 2 · Observatory Dome',
    slots: [
      { id: 's1', x: 120, y: 120, w: 100, h: 100, shape: 'square', targetRot: 0, color: '#B9B5E8' },
      { id: 's2', x: 70, y: 120, w: 50, h: 100, shape: 'tri', targetRot: 3, color: '#A8CBE8' },
      { id: 's3', x: 220, y: 120, w: 50, h: 100, shape: 'tri', targetRot: 1, color: '#A8CBE8' },
      { id: 's4', x: 120, y: 60, w: 100, h: 60, shape: 'tri', targetRot: 0, color: '#E8B77C' },
    ],
  },
  {
    name: 'Puzzle 3 · Stepped Pavilion',
    slots: [
      { id: 's1', x: 60, y: 170, w: 220, h: 50, shape: 'bar', targetRot: 1, color: '#527D69' },
      { id: 's2', x: 95, y: 120, w: 150, h: 50, shape: 'bar', targetRot: 1, color: '#B9D8B4' },
      { id: 's3', x: 95, y: 70, w: 50, h: 50, shape: 'square', targetRot: 0, color: '#D99A83' },
      { id: 's4', x: 195, y: 70, w: 50, h: 50, shape: 'square', targetRot: 0, color: '#D99A83' },
      { id: 's5', x: 145, y: 20, w: 50, h: 50, shape: 'tri', targetRot: 0, color: '#E8B77C' },
    ],
  },
];

function rotationMatches(shape, rot, targetRot) {
  if (shape === 'square') return true;
  if (shape === 'bar') return rot % 2 === targetRot % 2;
  return ((rot % 4) + 4) % 4 === ((targetRot % 4) + 4) % 4;
}

function PieceVisual({ shape, w, h, rot, color, selected }) {
  const isRotatedBar = shape === 'bar' && rot % 2 === 1;
  const drawW = isRotatedBar ? Math.max(w, h) : shape === 'bar' ? Math.min(w, h) : w;
  const drawH = isRotatedBar ? Math.min(w, h) : shape === 'bar' ? Math.max(w, h) : h;

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: 'visible' }}>
      <g transform={shape === 'tri' ? `rotate(${rot * 90} ${w / 2} ${h / 2})` : undefined}>
        {shape === 'tri' ? (
          <polygon
            points={`${w / 2},2 ${w - 2},${h - 2} 2,${h - 2}`}
            fill={color}
            stroke={selected ? '#24342F' : 'rgba(36,52,47,0.65)'}
            strokeWidth={selected ? 2.6 : 1.6}
          />
        ) : (
          <rect
            x="1"
            y="1"
            width={Math.max(20, (shape === 'bar' ? w : drawW) - 2)}
            height={Math.max(20, (shape === 'bar' ? h : drawH) - 2)}
            rx="8"
            fill={color}
            stroke={selected ? '#24342F' : 'rgba(36,52,47,0.65)'}
            strokeWidth={selected ? 2.6 : 1.6}
          />
        )}
      </g>
    </svg>
  );
}

export function ShapeArchitectGame({ fusionBonuses, onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [pieces, setPieces] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [hintsLeft, setHintsLeft] = useState(fusionBonuses.shapeHintCharges);
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const boardRef = useRef(null);
  const dragRef = useRef(null);

  const loadPuzzle = (idx) => {
    const puz = SHAPE_PUZZLES[idx];
    const trayPieces = puz.slots.map((s, i) => ({
      id: `p_${s.id}`,
      targetSlotId: s.id,
      shape: s.shape,
      w: s.w,
      h: s.h,
      targetRot: s.targetRot,
      rot: (s.targetRot + (i % 2 === 0 ? 1 : 0)) % 4,
      color: s.color,
      x: 375 + (i % 2) * 145,
      y: 24 + Math.floor(i / 2) * 98,
      snappedSlotId: null,
    }));
    setPieces(trayPieces);
    setSelectedId(trayPieces[0]?.id || null);
  };

  const handleStart = () => {
    soundEngine.playClick();
    setPuzzleIdx(0);
    setScore(0);
    setMoves(0);
    setHintsLeft(fusionBonuses.shapeHintCharges);
    loadPuzzle(0);
    setPhase('playing');
  };

  const checkSolved = (nextPieces) => {
    const slots = SHAPE_PUZZLES[puzzleIdx].slots;
    const allCorrect = slots.every((slot) =>
      nextPieces.some(
        (p) =>
          p.snappedSlotId === slot.id &&
          rotationMatches(p.shape, p.rot, slot.targetRot)
      )
    );
    if (allCorrect) {
      soundEngine.playCorrect();
      const gained = Math.max(100, 220 - moves * 4);
      setScore((sc) => sc + gained);
      setTimeout(() => {
        if (puzzleIdx + 1 >= SHAPE_PUZZLES.length) {
          setPhase('result');
        } else {
          const np = puzzleIdx + 1;
          setPuzzleIdx(np);
          loadPuzzle(np);
        }
      }, 550);
    }
  };

  const handlePointerDown = (e, piece) => {
    if (phase !== 'playing') return;
    e.stopPropagation();
    setSelectedId(piece.id);
    const rect = boardRef.current.getBoundingClientRect();
    dragRef.current = {
      id: piece.id,
      offsetX: e.clientX - rect.left - piece.x,
      offsetY: e.clientY - rect.top - piece.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragRef.current || !boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const nx = Math.max(0, Math.min(620, e.clientX - rect.left - dragRef.current.offsetX));
    const ny = Math.max(0, Math.min(250, e.clientY - rect.top - dragRef.current.offsetY));
    const id = dragRef.current.id;
    setPieces((prev) =>
      prev.map((p) => (p.id === id ? { ...p, x: nx, y: ny, snappedSlotId: null } : p))
    );
  };

  const handlePointerUp = () => {
    if (!dragRef.current) return;
    const id = dragRef.current.id;
    dragRef.current = null;
    const slots = SHAPE_PUZZLES[puzzleIdx].slots;

    setPieces((prev) => {
      const piece = prev.find((p) => p.id === id);
      if (!piece) return prev;

      // Snap to closest matching unoccupied slot within 44px
      let targetSlot = null;
      let bestDist = 44;
      for (const s of slots) {
        const occupied = prev.some((other) => other.id !== id && other.snappedSlotId === s.id);
        if (occupied) continue;
        if (s.shape !== piece.shape || s.w !== piece.w || s.h !== piece.h) continue;
        const d = Math.hypot(piece.x - s.x, piece.y - s.y);
        if (d < bestDist) {
          bestDist = d;
          targetSlot = s;
        }
      }

      const next = prev.map((p) =>
        p.id === id
          ? targetSlot
            ? { ...p, x: targetSlot.x, y: targetSlot.y, snappedSlotId: targetSlot.id }
            : p
          : p
      );

      if (targetSlot) {
        soundEngine.playMemoryNote(1);
        setMoves((m) => m + 1);
        checkSolved(next);
      }
      return next;
    });
  };

  const rotateSelected = () => {
    if (!selectedId || phase !== 'playing') return;
    soundEngine.playClick();
    setMoves((m) => m + 1);
    setPieces((prev) => {
      const next = prev.map((p) =>
        p.id === selectedId ? { ...p, rot: (p.rot + 1) % 4 } : p
      );
      checkSolved(next);
      return next;
    });
  };

  const handleHint = () => {
    if (hintsLeft <= 0 || phase !== 'playing') return;
    const slots = SHAPE_PUZZLES[puzzleIdx].slots;
    const unplaced = pieces.find((p) => {
      const target = slots.find((s) => s.id === p.targetSlotId);
      return p.snappedSlotId !== target.id || !rotationMatches(p.shape, p.rot, target.targetRot);
    });
    if (!unplaced) return;
    const target = slots.find((s) => s.id === unplaced.targetSlotId);
    soundEngine.playEcho();
    setHintsLeft((h) => h - 1);

    setPieces((prev) => {
      const next = prev.map((p) =>
        p.id === unplaced.id
          ? { ...p, x: target.x, y: target.y, rot: target.targetRot, snappedSlotId: target.id }
          : p
      );
      checkSolved(next);
      return next;
    });
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    const onKey = (e) => {
      if (e.key.toLowerCase() === 'r') rotateSelected();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const skillPoints = 12 + Math.round(score / 65);
  const xpEarned = 55 + Math.round(score / 10);
  const coinsEarned = 45 + Math.round(score / 18);

  return (
    <GameShell
      title="Shape Architect"
      subtitle="Innovation Lab · Geometric Assembly Puzzle"
      accentColor="#2E648F"
      softColor="#EDF5FC"
      phase={phase}
      instructions="Drag geometric pieces from the right tray onto the target silhouette on the left. Rotate pieces until every block snaps cleanly into its matching orientation."
      controlsText="Drag & drop with mouse or touch. Click 'Rotate 90°' or press R to rotate the selected piece. Creativity Fusion unlocks Placement Hints."
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700 }}>
          <span>Puzzle {puzzleIdx + 1}/{SHAPE_PUZZLES.length}</span>
          <span>Score {score}</span>
        </div>
      }
      headerActions={
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={rotateSelected}>
            Rotate 90° (R)
          </button>
          <button type="button" className="btn btn-secondary btn-sm" disabled={hintsLeft <= 0} onClick={handleHint}>
            Hint ({hintsLeft})
          </button>
        </div>
      }
      resultSummary={{
        won: true,
        headline: 'All Silhouettes Constructed!',
        detail: `Completed all ${SHAPE_PUZZLES.length} architectural tangrams with score ${score}.`,
        score,
        xp: xpEarned,
        coins: coinsEarned,
        skillPoints,
        skillName: 'Creativity',
      }}
      onStart={handleStart}
      onPause={() => setPhase('paused')}
      onResume={() => setPhase('playing')}
      onRestart={handleStart}
      onExit={onExit}
      onCollectAndExit={() =>
        onComplete({
          gameId: 'shape-architect',
          skillId: 'creativity',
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
        <div style={{ fontWeight: 700, color: '#2E648F' }}>{SHAPE_PUZZLES[puzzleIdx].name}</div>

        <div
          ref={boardRef}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          style={{
            position: 'relative',
            width: 680,
            maxWidth: '100%',
            height: 290,
            borderRadius: 20,
            backgroundColor: '#F5F4EF',
            border: '1.5px solid rgba(36, 52, 47, 0.14)',
            overflow: 'hidden',
            touchAction: 'none',
          }}
        >
          {/* Left Silhouette Target Zone */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: 340,
              borderRight: '1.5px dashed rgba(36,52,47,0.16)',
              backgroundColor: '#FFFFFF',
            }}
          >
            {SHAPE_PUZZLES[puzzleIdx].slots.map((slot) => (
              <div
                key={slot.id}
                style={{
                  position: 'absolute',
                  left: slot.x,
                  top: slot.y,
                  width: slot.w,
                  height: slot.h,
                  opacity: 0.35,
                  pointerEvents: 'none',
                }}
              >
                <PieceVisual
                  shape={slot.shape}
                  w={slot.w}
                  h={slot.h}
                  rot={slot.targetRot}
                  color="#95A8A1"
                  selected={false}
                />
              </div>
            ))}
          </div>

          {/* Draggable Pieces */}
          {pieces.map((p) => {
            const slotMatch = SHAPE_PUZZLES[puzzleIdx].slots.find((s) => s.id === p.snappedSlotId);
            const isCorrect =
              slotMatch && rotationMatches(p.shape, p.rot, slotMatch.targetRot);
            return (
              <div
                key={p.id}
                onPointerDown={(e) => handlePointerDown(e, p)}
                style={{
                  position: 'absolute',
                  left: p.x,
                  top: p.y,
                  cursor: 'grab',
                  filter: isCorrect ? 'drop-shadow(0 0 6px rgba(82,125,105,0.45))' : 'none',
                }}
              >
                <PieceVisual
                  shape={p.shape}
                  w={p.w}
                  h={p.h}
                  rot={p.rot}
                  color={p.color}
                  selected={selectedId === p.id}
                />
              </div>
            );
          })}
        </div>
      </div>
    </GameShell>
  );
}
