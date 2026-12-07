import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GameShell } from '../GameShell';
import {
  ParticlePool,
  drawBotanicalTree,
  drawSoftCloud,
  fillRoundedRect,
  gameSfx,
  getMissionBest,
  saveMissionBest,
  syncCanvasSize,
} from '../../engine/canvas2d';

export const BRIDGE_LEVELS = [
  {
    id: 1,
    name: 'Level 1 · West Canal Span',
    subtitle: 'Connect both roadway decks and brace the center joint within the $3 material budget.',
    budget: 3,
    hasPier: false,
    nodes: [
      { id: 'L', x: 0.24, y: 0.56, anchor: true },
      { id: 'M1', x: 0.5, y: 0.56, anchor: false },
      { id: 'R', x: 0.76, y: 0.56, anchor: true },
      { id: 'BL', x: 0.24, y: 0.72, anchor: true },
      { id: 'BR', x: 0.76, y: 0.72, anchor: true },
    ],
    slots: [
      { id: 'd1', a: 'L', b: 'M1', kind: 'deck', cost: 1, label: 'Road Deck ($1)' },
      { id: 'd2', a: 'M1', b: 'R', kind: 'deck', cost: 1, label: 'Road Deck ($1)' },
      { id: 's1', a: 'BL', b: 'M1', kind: 'timber', cost: 1, label: 'Timber Brace ($1)' },
      { id: 's2', a: 'BR', b: 'M1', kind: 'steel', cost: 2, label: 'Heavy Steel ($2)' },
    ],
  },
  {
    id: 2,
    name: 'Level 2 · Twin-Arch Gorge',
    subtitle: 'Span 3 segments across the river pier and support both mid-air joints within $5.',
    budget: 5,
    hasPier: true,
    pierX: 0.5,
    nodes: [
      { id: 'L', x: 0.2, y: 0.55, anchor: true },
      { id: 'J1', x: 0.4, y: 0.55, anchor: false },
      { id: 'J2', x: 0.6, y: 0.55, anchor: false },
      { id: 'R', x: 0.8, y: 0.55, anchor: true },
      { id: 'BL', x: 0.2, y: 0.72, anchor: true },
      { id: 'P0', x: 0.5, y: 0.73, anchor: true },
      { id: 'BR', x: 0.8, y: 0.72, anchor: true },
    ],
    slots: [
      { id: 'd1', a: 'L', b: 'J1', kind: 'deck', cost: 1, label: 'Road Deck ($1)' },
      { id: 'd2', a: 'J1', b: 'J2', kind: 'deck', cost: 1, label: 'Road Deck ($1)' },
      { id: 'd3', a: 'J2', b: 'R', kind: 'deck', cost: 1, label: 'Road Deck ($1)' },
      { id: 's1', a: 'BL', b: 'J1', kind: 'timber', cost: 1, label: 'West Timber ($1)' },
      { id: 's2', a: 'P0', b: 'J1', kind: 'steel', cost: 2, label: 'Pier Mast ($2)' },
      { id: 's3', a: 'P0', b: 'J2', kind: 'timber', cost: 1, label: 'Pier Brace ($1)' },
      { id: 's4', a: 'BR', b: 'J2', kind: 'steel', cost: 2, label: 'East Steel ($2)' },
    ],
  },
  {
    id: 3,
    name: 'Level 3 · Deep Ravine Viaduct',
    subtitle: 'Engineer a 4-span supply viaduct supporting all 3 suspended joints within $7.',
    budget: 7,
    hasPier: true,
    pierX: 0.5,
    nodes: [
      { id: 'L', x: 0.16, y: 0.54, anchor: true },
      { id: 'J1', x: 0.33, y: 0.54, anchor: false },
      { id: 'J2', x: 0.5, y: 0.54, anchor: false },
      { id: 'J3', x: 0.67, y: 0.54, anchor: false },
      { id: 'R', x: 0.84, y: 0.54, anchor: true },
      { id: 'BL', x: 0.16, y: 0.72, anchor: true },
      { id: 'P0', x: 0.5, y: 0.73, anchor: true },
      { id: 'BR', x: 0.84, y: 0.72, anchor: true },
    ],
    slots: [
      { id: 'd1', a: 'L', b: 'J1', kind: 'deck', cost: 1, label: 'Road Deck ($1)' },
      { id: 'd2', a: 'J1', b: 'J2', kind: 'deck', cost: 1, label: 'Road Deck ($1)' },
      { id: 'd3', a: 'J2', b: 'J3', kind: 'deck', cost: 1, label: 'Road Deck ($1)' },
      { id: 'd4', a: 'J3', b: 'R', kind: 'deck', cost: 1, label: 'Road Deck ($1)' },
      { id: 's1', a: 'BL', b: 'J1', kind: 'timber', cost: 1, label: 'West Brace ($1)' },
      { id: 's2', a: 'P0', b: 'J2', kind: 'steel', cost: 1, label: 'Pier Column ($1)' },
      { id: 's3', a: 'BR', b: 'J3', kind: 'timber', cost: 1, label: 'East Brace ($1)' },
      { id: 's4', a: 'P0', b: 'J1', kind: 'steel', cost: 2, label: 'Long Strut ($2)' },
      { id: 's5', a: 'P0', b: 'J3', kind: 'steel', cost: 2, label: 'Long Strut ($2)' },
    ],
  },
];

// Deterministic support validation (no unverified physics simulation claims)
export function validateBridgeLayout(level, activeIds) {
  const placed = level.slots.filter((s) => activeIds.includes(s.id));
  const spent = placed.reduce((acc, s) => acc + s.cost, 0);

  if (spent > level.budget) {
    return { valid: false, reason: 'Over material budget!', failNodeX: 0.25, spent };
  }

  const decks = level.slots.filter((s) => s.kind === 'deck');
  const firstMissingDeck = decks.find((d) => !activeIds.includes(d.id));
  if (firstMissingDeck) {
    const nA = level.nodes.find((n) => n.id === firstMissingDeck.a);
    const nB = level.nodes.find((n) => n.id === firstMissingDeck.b);
    return {
      valid: false,
      reason: 'Missing road deck span across canal.',
      failNodeX: (nA.x + nB.x) * 0.5,
      spent,
    };
  }

  // Every suspended deck joint must be supported by at least one diagonal timber or pier brace from an anchor
  const supports = placed.filter((s) => s.kind !== 'deck');
  const suspendedJoints = level.nodes.filter((n) => !n.anchor);
  for (const joint of suspendedJoints) {
    const supported = supports.some(
      (s) =>
        (s.b === joint.id && level.nodes.find((n) => n.id === s.a)?.anchor) ||
        (s.a === joint.id && level.nodes.find((n) => n.id === s.b)?.anchor)
    );
    if (!supported) {
      return {
        valid: false,
        reason: `Joint ${joint.id} lacks a support brace to a grounded anchor.`,
        failNodeX: joint.x,
        spent,
      };
    }
  }

  return { valid: true, reason: 'Span structurally braced!', failNodeX: 1, spent };
}

export function BridgeEngineer3D({ onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [levelIdx, setLevelIdx] = useState(0);
  const [activeIds, setActiveIds] = useState([]);
  const [history, setHistory] = useState([]);
  const [testState, setTestState] = useState(null); // null | { running, truckX, failed, reason, failAtX }
  const [hintText, setHintText] = useState('');
  const [score, setScore] = useState(0);
  const [personalBest, setPersonalBest] = useState(() => getMissionBest('bridge-engineer'));

  const canvasRef = useRef(null);
  const particlesRef = useRef(new ParticlePool());
  const hitSlotsRef = useRef([]);
  const hoverSlotRef = useRef(null);
  const animRef = useRef({ timer: null });

  const level = BRIDGE_LEVELS[levelIdx];
  const check = useMemo(() => validateBridgeLayout(level, activeIds), [level, activeIds]);

  const loadLevel = useCallback((idx) => {
    setLevelIdx(idx);
    setActiveIds([]);
    setHistory([]);
    setTestState(null);
    setHintText('');
  }, []);

  const handleStart = () => {
    gameSfx.click();
    setScore(0);
    loadLevel(0);
    setPhase('playing');
  };

  const handleRestart = () => {
    gameSfx.click();
    if (animRef.current.timer) clearTimeout(animRef.current.timer);
    loadLevel(levelIdx);
    setPhase('playing');
  };

  const handleUndo = () => {
    if (history.length === 0 || testState?.running) return;
    gameSfx.click();
    setActiveIds(history[history.length - 1]);
    setHistory((h) => h.slice(0, -1));
    setTestState(null);
  };

  const handleHint = () => {
    gameSfx.click();
    if (!check.valid) {
      setHintText(`Hint: ${check.reason}`);
    } else {
      setHintText('Structure looks ready! Click Test Bridge to drive the supply truck across.');
    }
  };

  const handleTestBridge = () => {
    if (testState?.running || phase !== 'playing') return;
    gameSfx.whoosh();
    setHintText('');
    setTestState({
      running: true,
      truckX: 0.1,
      valid: check.valid,
      failAtX: check.failNodeX,
      reason: check.reason,
      failed: false,
    });
  };

  // Truck drive & structural verification animation
  useEffect(() => {
    if (phase !== 'playing' || !testState?.running) return;
    let raf;
    let last = performance.now();

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      setTestState((prev) => {
        if (!prev || !prev.running) return prev;
        const nextX = prev.truckX + dt * 0.28;

        if (!prev.valid && nextX >= prev.failAtX - 0.02) {
          gameSfx.error();
          setHintText(prev.reason);
          if (canvasRef.current) {
            const rect = canvasRef.current.getBoundingClientRect();
            particlesRef.current.burst(rect.width * prev.failAtX, rect.height * 0.56, '#D99A83', 18, 150);
          }
          animRef.current.timer = setTimeout(() => setTestState(null), 1500);
          return { ...prev, running: false, failed: true, truckX: prev.failAtX - 0.02 };
        }

        if (prev.valid && nextX >= 0.9) {
          gameSfx.laserLock();
          if (canvasRef.current) {
            const rect = canvasRef.current.getBoundingClientRect();
            particlesRef.current.confetti(rect.width, rect.height, 26);
          }
          const levelPts = Math.max(200, 340 + (level.budget - check.spent) * 40);
          animRef.current.timer = setTimeout(() => {
            const nextScore = score + levelPts;
            setScore(nextScore);
            if (levelIdx + 1 < BRIDGE_LEVELS.length) {
              loadLevel(levelIdx + 1);
            } else {
              const saved = saveMissionBest('bridge-engineer', nextScore);
              setPersonalBest(saved.best);
              gameSfx.victory();
              setPhase('result');
            }
          }, 950);
          return { ...prev, running: false, truckX: 0.9 };
        }

        return { ...prev, truckX: nextX };
      });

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      if (animRef.current.timer) clearTimeout(animRef.current.timer);
    };
  }, [phase, testState?.running, level.budget, check.spent, levelIdx, score, loadLevel]);

  // 2D Side-View Gorge & Bridge Canvas Render Loop
  useEffect(() => {
    if (phase !== 'playing' || !canvasRef.current) return;
    const canvas = canvasRef.current;
    let raf;
    let time = 0;
    let last = performance.now();

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      time += dt;

      const { ctx, width, height } = syncCanvasSize(canvas);
      particlesRef.current.update(dt);

      // Daylight Gorge Sky + Distant Hills
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, '#DCEEF8');
      sky.addColorStop(0.65, '#F5F4EF');
      sky.addColorStop(1, '#E6E2D5');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      drawSoftCloud(ctx, width * 0.24 + Math.sin(time * 0.2) * 14, height * 0.14, 0.8, 0.8);
      drawSoftCloud(ctx, width * 0.74 - Math.sin(time * 0.16) * 12, height * 0.18, 0.9, 0.75);

      ctx.fillStyle = '#D6E4D3';
      ctx.beginPath();
      ctx.moveTo(0, height * 0.65);
      ctx.quadraticCurveTo(width * 0.28, height * 0.42, width * 0.55, height * 0.58);
      ctx.quadraticCurveTo(width * 0.78, height * 0.44, width, height * 0.62);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();

      // Animated Rippling Canal Water
      const waterTop = height * 0.72;
      const waterGrad = ctx.createLinearGradient(0, waterTop, 0, height);
      waterGrad.addColorStop(0, '#8EC2E2');
      waterGrad.addColorStop(1, '#5592B8');
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, waterTop, width, height - waterTop);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 2;
      for (let w = 0; w < 5; w++) {
        const wy = waterTop + 18 + w * 18;
        ctx.beginPath();
        ctx.moveTo(width * 0.22, wy + Math.sin(time * 2 + w) * 3);
        ctx.quadraticCurveTo(width * 0.5, wy - Math.sin(time * 2 + w) * 4, width * 0.78, wy + Math.cos(time * 2 + w) * 3);
        ctx.stroke();
      }

      // Grassy Stone Canal Banks (Left & Right Abutments)
      const deckY = height * 0.55;
      const bankLeftW = level.nodes[0].x * width;
      const bankRightX = level.nodes.find((n) => n.id === 'R').x * width;

      fillRoundedRect(ctx, -10, deckY, bankLeftW + 18, height - deckY + 10, 12, '#A7B5A5', '#24342F', 2);
      fillRoundedRect(ctx, -10, deckY, bankLeftW + 18, 22, 8, '#B9D8B4', '#24342F', 1.6);

      fillRoundedRect(ctx, bankRightX - 8, deckY, width - bankRightX + 18, height - deckY + 10, 12, '#A7B5A5', '#24342F', 2);
      fillRoundedRect(ctx, bankRightX - 8, deckY, width - bankRightX + 18, 22, 8, '#B9D8B4', '#24342F', 1.6);

      drawBotanicalTree(ctx, bankLeftW * 0.35, deckY + 2, 0.76, '#6E9E76', Math.sin(time * 1.4) * 2);
      drawBotanicalTree(ctx, bankRightX + (width - bankRightX) * 0.65, deckY + 2, 0.78, '#527D69', Math.cos(time * 1.3) * 2);

      // Center Stone River Pier (Levels 2 & 3)
      if (level.hasPier) {
        const px = level.pierX * width;
        const pierTopY = height * 0.72 - 12;
        fillRoundedRect(ctx, px - 22, pierTopY, 44, height - pierTopY + 8, 8, '#8E9B94', '#24342F', 2);
        fillRoundedRect(ctx, px - 28, pierTopY - 8, 56, 14, 5, '#D9D6CA', '#24342F', 1.6);
      }

      // Build Node Screen Coords
      const nodePos = {};
      level.nodes.forEach((n) => {
        nodePos[n.id] = { x: n.x * width, y: n.y * height, anchor: n.anchor };
      });

      // Candidate & Placed Bridge Beams
      const slotRegions = [];
      level.slots.forEach((slot) => {
        const a = nodePos[slot.a];
        const b = nodePos[slot.b];
        const placed = activeIds.includes(slot.id);
        const hovered = hoverSlotRef.current === slot.id;
        const isFailSpot =
          testState?.failed &&
          Math.abs((a.x + b.x) * 0.5 / width - testState.failAtX) < 0.14;

        const mx = (a.x + b.x) * 0.5;
        const my = (a.y + b.y) * 0.5;
        slotRegions.push({ id: slot.id, ax: a.x, ay: a.y, bx: b.x, by: b.y, mx, my });

        ctx.save();
        ctx.lineCap = 'round';
        if (!placed) {
          ctx.setLineDash([7, 6]);
          ctx.strokeStyle = hovered ? '#527D69' : 'rgba(36, 52, 47, 0.28)';
          ctx.lineWidth = hovered ? 6 : 4;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          const beamColor =
            isFailSpot
              ? '#D96B4E'
              : slot.kind === 'deck'
              ? '#4D615A'
              : slot.kind === 'timber'
              ? '#D49A5A'
              : '#4888B8';

          ctx.strokeStyle = '#24342F';
          ctx.lineWidth = slot.kind === 'deck' ? 14 : 10;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();

          ctx.strokeStyle = beamColor;
          ctx.lineWidth = slot.kind === 'deck' ? 9 : 6;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }

        // Interactive Click Badge (Cost Pill)
        fillRoundedRect(
          ctx,
          mx - 17,
          my - 12,
          34,
          24,
          8,
          placed ? '#ECF6EA' : hovered ? '#FCF4E8' : '#FFFFFF',
          hovered ? '#527D69' : placed ? '#3C6A44' : '#62736C',
          hovered ? 2.2 : 1.4
        );
        ctx.fillStyle = '#24342F';
        ctx.font = '800 10.5px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`$${slot.cost}`, mx, my + 4);
        ctx.restore();
      });

      hitSlotsRef.current = slotRegions;

      // Construction Steel Anchor Pins
      level.nodes.forEach((n) => {
        const p = nodePos[n.id];
        ctx.fillStyle = n.anchor ? '#E8B77C' : '#FFFFFF';
        ctx.strokeStyle = '#24342F';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Delivery Supply Truck
      const tx = (testState ? testState.truckX : 0.11) * width;
      const ty = deckY - 12;
      ctx.save();
      ctx.translate(tx, ty + (testState?.failed ? 16 : 0));
      if (testState?.failed) ctx.rotate(0.32);

      // Cargo box + Cabin + Rotating Wheels
      fillRoundedRect(ctx, -36, -24, 42, 24, 6, '#527D69', '#24342F', 1.8);
      fillRoundedRect(ctx, 6, -18, 22, 18, 5, '#E8B77C', '#24342F', 1.8);
      fillRoundedRect(ctx, 11, -15, 13, 8, 2, '#DCEEF8', '#24342F', 1.2);
      ctx.fillStyle = '#24342F';
      ctx.beginPath();
      ctx.arc(-22, 3, 7.5, 0, Math.PI * 2);
      ctx.arc(17, 3, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-22, 3, 3, 0, Math.PI * 2);
      ctx.arc(17, 3, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      particlesRef.current.draw(ctx);

      if (hintText) {
        fillRoundedRect(ctx, width / 2 - 220, 14, 440, 30, 9, '#FCF4E8', '#E8B77C', 1.4);
        ctx.fillStyle = '#8D5B20';
        ctx.font = '700 12px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(hintText, width / 2, 33);
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [phase, level, activeIds, testState, hintText]);

  const hitTestSlot = (clientX, clientY) => {
    if (!canvasRef.current) return null;
    const rect = canvasRef.current.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;

    for (const s of hitSlotsRef.current) {
      if (Math.hypot(px - s.mx, py - s.my) <= 22) return s.id;
    }
    return null;
  };

  const handlePointerMove = (e) => {
    hoverSlotRef.current = hitTestSlot(e.clientX, e.clientY);
    if (canvasRef.current) {
      canvasRef.current.style.cursor = hoverSlotRef.current ? 'pointer' : 'default';
    }
  };

  const handleCanvasClick = (e) => {
    if (phase !== 'playing' || testState?.running) return;
    const slotId = hitTestSlot(e.clientX, e.clientY);
    if (!slotId) return;

    const slot = level.slots.find((s) => s.id === slotId);
    const isPlaced = activeIds.includes(slotId);
    if (!isPlaced && check.spent + slot.cost > level.budget) {
      gameSfx.error();
      setHintText(`Not enough budget! Need $${slot.cost}, only $${level.budget - check.spent} remaining.`);
      return;
    }

    setHintText('');
    setTestState(null);
    setHistory((h) => [...h, [...activeIds]]);
    gameSfx.snap();
    setActiveIds((prev) =>
      isPlaced ? prev.filter((id) => id !== slotId) : [...prev, slotId]
    );
  };

  const finalScore = Math.max(260, score);
  const skillPoints = 15 + Math.min(8, Math.round(finalScore / 150));
  const xpEarned = 85 + Math.round(finalScore / 13);
  const coinsEarned = 65 + Math.round(finalScore / 18);

  return (
    <GameShell
      title="Bridge Engineer"
      levelLabel={level.name}
      objective={level.subtitle}
      tutorialType="bridge-build"
      accentColor="#8D5B20"
      phase={phase}
      personalBest={personalBest}
      instructions="Place continuous Road Decks and support braces from grounded bank/pier pins within the budget, then click Test Bridge to drive the supply truck across."
      controlsText="Click beam cost badges ($1/$2) to place or remove members · Click Test Bridge when ready"
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700, alignItems: 'center' }}>
          <span style={{ color: check.spent > level.budget ? '#8C4730' : '#24342F' }}>
            Budget: ${check.spent} / ${level.budget}
          </span>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleTestBridge}
            disabled={Boolean(testState?.running)}
          >
            {testState?.running ? 'Testing...' : 'Test Bridge'}
          </button>
        </div>
      }
      undoAction={
        <button type="button" className="btn btn-secondary btn-sm" onClick={handleUndo} disabled={history.length === 0 || Boolean(testState?.running)}>
          Undo
        </button>
      }
      hintAction={
        <button type="button" className="btn btn-secondary btn-sm" onClick={handleHint} disabled={Boolean(testState?.running)}>
          Structural Hint
        </button>
      }
      resultSummary={{
        won: true,
        headline: 'All Campus Canal Spans Built!',
        detail: 'Engineered all 3 supply bridges cleanly within material budget using deterministic support rules.',
        score: finalScore,
        xp: xpEarned,
        coins: coinsEarned,
        skillPoints,
        skillName: 'Creativity',
      }}
      onStart={handleStart}
      onPause={() => setPhase('paused')}
      onResume={() => setPhase('playing')}
      onRestart={handleRestart}
      onExit={onExit}
      onCollectAndExit={() =>
        onComplete({
          missionId: 'bridge-engineer',
          skillId: 'creativity',
          skillPoints,
          xp: xpEarned,
          coins: coinsEarned,
          score: finalScore,
          won: true,
          achievementIds: ['first-mission', 'bridge-builder'],
        })
      }
    >
      <canvas
        ref={canvasRef}
        onPointerMove={handlePointerMove}
        onClick={handleCanvasClick}
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
    </GameShell>
  );
}
