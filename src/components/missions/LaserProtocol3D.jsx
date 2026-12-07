import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GameShell } from '../GameShell';
import {
  ParticlePool,
  fillRoundedRect,
  gameSfx,
  getMissionBest,
  saveMissionBest,
  syncCanvasSize,
} from '../../engine/canvas2d';

// Optical bounce physics on '/' (mode 0) and '\' (mode 1)
function bounceDir(dir, mode) {
  if (mode === 0) {
    // '/'
    if (dir === 'E') return 'N';
    if (dir === 'N') return 'E';
    if (dir === 'W') return 'S';
    if (dir === 'S') return 'W';
  } else {
    // '\'
    if (dir === 'E') return 'S';
    if (dir === 'S') return 'E';
    if (dir === 'W') return 'N';
    if (dir === 'N') return 'W';
  }
  return dir;
}

const STEP = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };

export const LASER_LEVELS = [
  {
    id: 1,
    name: 'Level 1 · Single Mirror Alignment',
    subtitle: 'Rotate the optical mirror so the amber beam bypasses the steel baffle into the lock receiver.',
    cols: 7,
    rows: 5,
    parMoves: 1,
    emitters: [{ x: 0, y: 3, dir: 'E', color: 'amber' }],
    receivers: [{ id: 'r1', x: 4, y: 0, color: 'amber', label: 'Vault Lock' }],
    obstacles: [
      [5, 3],
      [2, 1],
      [4, 4],
    ],
    splitters: [],
    mirrors: [
      { id: 'm1', x: 4, y: 3, mode: 1, solveMode: 0 }, // Starts '\', solve '/'
    ],
    sliders: [],
  },
  {
    id: 2,
    name: 'Level 2 · Dichroic Beam Splitter',
    subtitle: 'Route both split colors simultaneously—Amber passes straight while Sky Light splits north.',
    cols: 8,
    rows: 6,
    parMoves: 3,
    emitters: [{ x: 0, y: 3, dir: 'E', color: 'amber' }],
    receivers: [
      { id: 'r1', x: 7, y: 1, color: 'amber', label: 'Amber Lock' },
      { id: 'r2', x: 0, y: 1, color: 'sky', label: 'Sky Lock' },
    ],
    obstacles: [
      [6, 3],
      [3, 1],
      [4, 1],
      [5, 4],
      [1, 5],
    ],
    splitters: [
      {
        id: 'sp1',
        x: 2,
        y: 3,
        expectDir: 'E',
        outputs: [
          { dir: 'E', color: 'amber' },
          { dir: 'N', color: 'sky' },
        ],
      },
    ],
    mirrors: [
      { id: 'm1', x: 5, y: 3, mode: 1, solveMode: 0 }, // solve '/' -> N
      { id: 'm2', x: 5, y: 1, mode: 1, solveMode: 0 }, // solve '/' -> E
      { id: 'm3', x: 2, y: 1, mode: 0, solveMode: 1 }, // solve '\' -> W
    ],
    sliders: [],
  },
  {
    id: 3,
    name: 'Level 3 · Dual Rail Optical Vault',
    subtitle: 'Slide carriage mirrors along optical rails and align rotatable mirrors to unlock all 3 seals.',
    cols: 9,
    rows: 6,
    parMoves: 6,
    emitters: [
      { x: 0, y: 3, dir: 'E', color: 'amber' },
      { x: 0, y: 5, dir: 'E', color: 'lavender' },
    ],
    receivers: [
      { id: 'r1', x: 8, y: 1, color: 'amber', label: 'Amber Seal' },
      { id: 'r2', x: 8, y: 4, color: 'sky', label: 'Sky Seal' },
      { id: 'r3', x: 7, y: 2, color: 'lavender', label: 'Iris Seal' },
    ],
    obstacles: [
      [1, 1],
      [4, 3],
      [4, 4],
      [6, 3],
      [1, 2],
    ],
    splitters: [
      {
        id: 'sp1',
        x: 5,
        y: 1,
        expectDir: 'E',
        outputs: [
          { dir: 'E', color: 'amber' },
          { dir: 'S', color: 'sky' },
        ],
      },
    ],
    mirrors: [
      { id: 'm1', x: 2, y: 1, mode: 1, solveMode: 0 }, // solve '/' -> E
      { id: 'm2', x: 5, y: 4, mode: 0, solveMode: 1 }, // solve '\' -> E
      { id: 'm3', x: 3, y: 5, mode: 1, solveMode: 0 }, // solve '/' -> N
    ],
    sliders: [
      // Vertical carriage tracks; clicking slider advances/cycles rail slot
      { id: 's1', x: 2, ys: [3, 4, 5], idx: 2, solveIdx: 0, mode: 0 }, // solve [2,3] '/'
      { id: 's2', x: 3, ys: [2, 3, 4], idx: 2, solveIdx: 0, mode: 0 }, // solve [3,2] '/'
    ],
  },
];

const BEAM_COLORS = {
  amber: { core: '#FFF3D1', mid: '#E89C3C', glow: 'rgba(232, 183, 124, 0.52)' },
  sky: { core: '#EAF7FF', mid: '#4895D4', glow: 'rgba(168, 203, 232, 0.56)' },
  lavender: { core: '#F5F2FF', mid: '#786EC4', glow: 'rgba(185, 181, 232, 0.56)' },
};

export function traceLaserNetwork(level, mirrorModes, sliderIndices) {
  const { cols, rows, emitters, receivers, obstacles, splitters, mirrors, sliders } = level;
  const obstacleSet = new Set(obstacles.map(([ox, oy]) => `${ox},${oy}`));
  const mirrorMap = new Map();
  mirrors.forEach((m, i) => mirrorMap.set(`${m.x},${m.y}`, mirrorModes[i]));
  sliders.forEach((s, i) => {
    const sy = s.ys[sliderIndices[i] ?? s.idx];
    mirrorMap.set(`${s.x},${sy}`, s.mode);
  });

  const splitterMap = new Map();
  splitters.forEach((sp) => splitterMap.set(`${sp.x},${sp.y}`, sp));

  const receiverMap = new Map();
  receivers.forEach((r) => receiverMap.set(`${r.x},${r.y}`, r));

  const segments = [];
  const litReceiverIds = new Set();
  const impactPoints = [];
  const visitedRays = new Set();

  const queue = emitters.map((em) => ({
    x: em.x,
    y: em.y,
    dir: em.dir,
    color: em.color,
  }));

  let safety = 0;
  while (queue.length > 0 && safety < 240) {
    safety++;
    const ray = queue.shift();
    const rayKey = `${ray.x},${ray.y},${ray.dir},${ray.color}`;
    if (visitedRays.has(rayKey)) continue;
    visitedRays.add(rayKey);

    let cx = ray.x;
    let cy = ray.y;
    let dir = ray.dir;
    const path = [{ x: cx, y: cy }];

    for (let stepCount = 0; stepCount < cols * rows + 4; stepCount++) {
      const [dx, dy] = STEP[dir];
      cx += dx;
      cy += dy;

      if (cx < 0 || cy < 0 || cx >= cols || cy >= rows) {
        path.push({ x: cx - dx * 0.45, y: cy - dy * 0.45 });
        break;
      }

      path.push({ x: cx, y: cy });
      const key = `${cx},${cy}`;

      if (obstacleSet.has(key)) {
        impactPoints.push({ x: cx, y: cy, color: ray.color, hit: 'obstacle' });
        break;
      }

      const rec = receiverMap.get(key);
      if (rec) {
        const matched = rec.color === ray.color;
        if (matched) litReceiverIds.add(rec.id);
        impactPoints.push({ x: cx, y: cy, color: ray.color, hit: matched ? 'receiver' : 'mismatch' });
        break;
      }

      const sp = splitterMap.get(key);
      if (sp && dir === sp.expectDir) {
        sp.outputs.forEach((out) => {
          queue.push({ x: cx, y: cy, dir: out.dir, color: out.color });
        });
        break;
      }

      if (mirrorMap.has(key)) {
        dir = bounceDir(dir, mirrorMap.get(key));
        const nextVisited = `${cx},${cy},${dir},${ray.color}`;
        if (visitedRays.has(nextVisited)) break;
        visitedRays.add(nextVisited);
      }
    }

    segments.push({ color: ray.color, path });
  }

  const allLit = receivers.every((r) => litReceiverIds.has(r.id));
  return { segments, litReceiverIds, impactPoints, allLit };
}

export function LaserProtocol3D({ fusionBonuses, onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [levelIdx, setLevelIdx] = useState(0);
  const [mirrorModes, setMirrorModes] = useState(() => LASER_LEVELS[0].mirrors.map((m) => m.mode));
  const [sliderIndices, setSliderIndices] = useState(() => LASER_LEVELS[0].sliders.map((s) => s.idx));
  const [history, setHistory] = useState([]);
  const [moves, setMoves] = useState(0);
  const [totalMoves, setTotalMoves] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintToast, setHintToast] = useState('');
  const [doorUnlockProg, setDoorUnlockProg] = useState(0);
  const [score, setScore] = useState(0);
  const [personalBest, setPersonalBest] = useState(() => getMissionBest('laser-protocol'));

  const canvasRef = useRef(null);
  const particlesRef = useRef(new ParticlePool());
  const hoverTargetRef = useRef(null);
  const layoutRef = useRef(null);
  const animStateRef = useRef({ time: 0, transitionTimer: null });

  const level = LASER_LEVELS[levelIdx];

  const trace = useMemo(
    () => traceLaserNetwork(level, mirrorModes, sliderIndices),
    [level, mirrorModes, sliderIndices]
  );

  const loadLevel = useCallback((idx) => {
    const lv = LASER_LEVELS[idx];
    setLevelIdx(idx);
    setMirrorModes(lv.mirrors.map((m) => m.mode));
    setSliderIndices(lv.sliders.map((s) => s.idx));
    setHistory([]);
    setMoves(0);
    setHintToast('');
    setDoorUnlockProg(0);
    hoverTargetRef.current = null;
  }, []);

  const handleStart = () => {
    gameSfx.click();
    setTotalMoves(0);
    setHintsUsed(0);
    setScore(0);
    loadLevel(0);
    setPhase('playing');
  };

  const handleRestart = () => {
    gameSfx.click();
    if (animStateRef.current.transitionTimer) {
      clearTimeout(animStateRef.current.transitionTimer);
      animStateRef.current.transitionTimer = null;
    }
    loadLevel(levelIdx);
    setPhase('playing');
  };

  const handleUndo = () => {
    if (history.length === 0 || trace.allLit) return;
    gameSfx.click();
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setMirrorModes(prev.mirrorModes);
    setSliderIndices(prev.sliderIndices);
    setMoves((m) => Math.max(0, m - 1));
  };

  const handleHint = () => {
    if (trace.allLit) return;
    const unalignedSlider = level.sliders.findIndex((s, i) => sliderIndices[i] !== s.solveIdx);
    if (unalignedSlider !== -1) {
      setHistory((h) => [...h, { mirrorModes: [...mirrorModes], sliderIndices: [...sliderIndices] }]);
      setSliderIndices((prev) =>
        prev.map((v, i) => (i === unalignedSlider ? level.sliders[unalignedSlider].solveIdx : v))
      );
      setMoves((m) => m + 1);
      setTotalMoves((t) => t + 1);
      setHintsUsed((n) => n + 1);
      setHintToast('Carriage mirror slid into optical focal slot.');
      gameSfx.snap();
      return;
    }
    const unalignedMirror = level.mirrors.findIndex((m, i) => mirrorModes[i] !== m.solveMode);
    if (unalignedMirror !== -1) {
      setHistory((h) => [...h, { mirrorModes: [...mirrorModes], sliderIndices: [...sliderIndices] }]);
      setMirrorModes((prev) =>
        prev.map((v, i) => (i === unalignedMirror ? level.mirrors[unalignedMirror].solveMode : v))
      );
      setMoves((m) => m + 1);
      setTotalMoves((t) => t + 1);
      setHintsUsed((n) => n + 1);
      setHintToast(`Mirror rotated to ${level.mirrors[unalignedMirror].solveMode === 0 ? '/' : '\\'} angle.`);
      gameSfx.rotate();
    }
  };

  // Trigger lock animation and level advance / win when all receivers match
  useEffect(() => {
    if (phase !== 'playing' || !trace.allLit) return;
    gameSfx.laserLock();

    if (layoutRef.current) {
      const { originX, originY, cell } = layoutRef.current;
      level.receivers.forEach((r) => {
        particlesRef.current.burst(
          originX + (r.x + 0.5) * cell,
          originY + (r.y + 0.5) * cell,
          BEAM_COLORS[r.color].mid,
          20,
          170
        );
      });
    }

    let raf;
    let prog = 0;
    const animateDoor = () => {
      prog = Math.min(1, prog + 0.055);
      setDoorUnlockProg(prog);
      if (prog < 1) {
        raf = requestAnimationFrame(animateDoor);
      }
    };
    raf = requestAnimationFrame(animateDoor);

    const efficiency = Math.max(0, 120 - Math.max(0, moves - level.parMoves) * 18);
    const levelPoints = 220 + efficiency - hintsUsed * 25;

    animStateRef.current.transitionTimer = setTimeout(() => {
      const nextScore = score + Math.max(120, levelPoints);
      setScore(nextScore);
      if (levelIdx + 1 < LASER_LEVELS.length) {
        loadLevel(levelIdx + 1);
      } else {
        const saved = saveMissionBest('laser-protocol', nextScore);
        setPersonalBest(saved.best);
        gameSfx.victory();
        setPhase('result');
      }
    }, 1150);

    return () => {
      cancelAnimationFrame(raf);
      if (animStateRef.current.transitionTimer) {
        clearTimeout(animStateRef.current.transitionTimer);
        animStateRef.current.transitionTimer = null;
      }
    };
  }, [phase, trace.allLit, levelIdx, level, moves, hintsUsed, score, loadLevel]);

  // 2D Illustrated Optical Laboratory Canvas Render Loop
  useEffect(() => {
    if (phase !== 'playing' || !canvasRef.current) return;
    const canvas = canvasRef.current;
    let rafId;
    let lastTime = performance.now();

    const renderFrame = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      animStateRef.current.time += dt;
      const t = animStateRef.current.time;

      const { ctx, width, height } = syncCanvasSize(canvas);
      particlesRef.current.update(dt);

      // Daylight Laboratory Wall & Sunlit Skylight Gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, '#F7F6F0');
      bgGrad.addColorStop(0.65, '#EFECE2');
      bgGrad.addColorStop(1, '#E3E0D4');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle architectural skylight shafts
      ctx.save();
      ctx.fillStyle = 'rgba(255, 251, 236, 0.45)';
      ctx.beginPath();
      ctx.moveTo(width * 0.14, 0);
      ctx.lineTo(width * 0.34, 0);
      ctx.lineTo(width * 0.48, height);
      ctx.lineTo(width * 0.04, height);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Compute centered grid metrics
      const padX = Math.max(46, width * 0.09);
      const padY = Math.max(36, height * 0.11);
      const cell = Math.floor(
        Math.min((width - padX * 2) / level.cols, (height - padY * 2) / level.rows, 88)
      );
      const gridW = cell * level.cols;
      const gridH = cell * level.rows;
      const originX = Math.round((width - gridW) / 2);
      const originY = Math.round((height - gridH) / 2);
      layoutRef.current = { originX, originY, cell, gridW, gridH };

      // Ambient botanical shelf silhouettes on left/right lab margins
      if (originX > 70) {
        const plantX = originX * 0.46;
        const plantY = originY + gridH - 12;
        fillRoundedRect(ctx, plantX - 18, plantY - 26, 36, 26, 5, '#D99A83', '#24342F', 1.4);
        ctx.fillStyle = '#527D69';
        for (let leaf = -2; leaf <= 2; leaf++) {
          ctx.save();
          ctx.translate(plantX, plantY - 24);
          ctx.rotate(leaf * 0.28 + Math.sin(t * 1.8 + leaf) * 0.04);
          ctx.beginPath();
          ctx.ellipse(0, -18, 6, 18, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      // Vaulted Lab Security Door framed on the right lab wall
      const doorX = originX + gridW + 16;
      const doorY = originY + gridH * 0.18;
      if (width - doorX > 42) {
        const doorW = Math.min(46, width - doorX - 14);
        const doorH = gridH * 0.64;
        fillRoundedRect(ctx, doorX, doorY, doorW, doorH, 8, '#D7DCD8', '#24342F', 1.8);
        const openGap = doorUnlockProg * (doorH * 0.36);
        fillRoundedRect(ctx, doorX + 5, doorY + 6, doorW - 10, doorH * 0.44 - openGap, 4, '#527D69', '#24342F', 1.2);
        fillRoundedRect(ctx, doorX + 5, doorY + doorH * 0.52 + openGap, doorW - 10, doorH * 0.42 - openGap, 4, '#527D69', '#24342F', 1.2);
        ctx.fillStyle = trace.allLit ? '#3C6A44' : '#D99A83';
        ctx.beginPath();
        ctx.arc(doorX + doorW / 2, doorY - 12, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Optical workbench chassis shadow + frame
      fillRoundedRect(ctx, originX - 14, originY - 10, gridW + 28, gridH + 28, 22, 'rgba(36, 52, 47, 0.14)');
      fillRoundedRect(ctx, originX - 14, originY - 14, gridW + 28, gridH + 28, 22, '#FFFFFF', '#24342F', 2);
      fillRoundedRect(ctx, originX - 4, originY - 4, gridW + 8, gridH + 8, 12, '#F7F6F1', 'rgba(36, 52, 47, 0.14)', 1.2);

      // Precision laboratory grid grooves & calibration crosshairs
      for (let gx = 0; gx < level.cols; gx++) {
        for (let gy = 0; gy < level.rows; gy++) {
          const cx = originX + gx * cell;
          const cy = originY + gy * cell;
          ctx.fillStyle = (gx + gy) % 2 === 0 ? '#FBFBF8' : '#F3F1E8';
          ctx.fillRect(cx + 1, cy + 1, cell - 2, cell - 2);
          ctx.fillStyle = 'rgba(36, 52, 47, 0.13)';
          ctx.beginPath();
          ctx.arc(cx + cell / 2, cy + cell / 2, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw Slider Optical Rails first
      level.sliders.forEach((s, i) => {
        const rx = originX + (s.x + 0.5) * cell;
        const y0 = originY + (s.ys[0] + 0.35) * cell;
        const y1 = originY + (s.ys[s.ys.length - 1] + 0.65) * cell;
        fillRoundedRect(ctx, rx - 7, y0, 14, y1 - y0, 7, '#DCE2DE', '#62736C', 1.4);
        s.ys.forEach((slotY, sIdx) => {
          const sy = originY + (slotY + 0.5) * cell;
          const isActive = (sliderIndices[i] ?? s.idx) === sIdx;
          ctx.fillStyle = isActive ? '#527D69' : '#FFFFFF';
          ctx.strokeStyle = '#24342F';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.arc(rx, sy, isActive ? 7 : 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
      });

      // Steel / Ceramic Lab Obstacles (detailed machined blocks with warning bevels)
      level.obstacles.forEach(([ox, oy]) => {
        const bx = originX + ox * cell + cell * 0.12;
        const by = originY + oy * cell + cell * 0.12;
        const bw = cell * 0.76;
        fillRoundedRect(ctx, bx + 2, by + 5, bw, bw, 11, 'rgba(36,52,47,0.16)');
        const obsGrad = ctx.createLinearGradient(bx, by, bx + bw, by + bw);
        obsGrad.addColorStop(0, '#6B7C75');
        obsGrad.addColorStop(1, '#41524C');
        fillRoundedRect(ctx, bx, by, bw, bw, 11, obsGrad, '#24342F', 1.8);
        // Machined cross-brace detail
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx + 10, by + 10);
        ctx.lineTo(bx + bw - 10, by + bw - 10);
        ctx.moveTo(bx + bw - 10, by + 10);
        ctx.lineTo(bx + 10, by + bw - 10);
        ctx.stroke();
      });

      // Dichroic Beam Splitters
      level.splitters.forEach((sp) => {
        const cx = originX + (sp.x + 0.5) * cell;
        const cy = originY + (sp.y + 0.5) * cell;
        const r = cell * 0.36;
        ctx.save();
        ctx.translate(cx, cy);
        fillRoundedRect(ctx, -r, -r, r * 2, r * 2, 10, '#EDF5FC', '#2E648F', 2);
        // Crystal diamond + direction arrows
        ctx.fillStyle = 'rgba(168, 203, 232, 0.75)';
        ctx.strokeStyle = '#2E648F';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.72);
        ctx.lineTo(r * 0.72, 0);
        ctx.lineTo(0, r * 0.72);
        ctx.lineTo(-r * 0.72, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Chromatic output dot indicators
        sp.outputs.forEach((out) => {
          const [dx, dy] = STEP[out.dir];
          ctx.fillStyle = BEAM_COLORS[out.color].mid;
          ctx.beginPath();
          ctx.arc(dx * r * 0.68, dy * r * 0.68, 4.8, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      });

      // Animated Multi-Color Laser Beams
      trace.segments.forEach((seg) => {
        if (seg.path.length < 2) return;
        const pal = BEAM_COLORS[seg.color];
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        const tracePath = () => {
          ctx.beginPath();
          seg.path.forEach((pt, idx) => {
            const px = originX + (pt.x + 0.5) * cell;
            const py = originY + (pt.y + 0.5) * cell;
            if (idx === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
        };

        // Soft ambient outer bloom
        tracePath();
        ctx.strokeStyle = pal.glow;
        ctx.lineWidth = 14 + Math.sin(t * 7) * 1.5;
        ctx.stroke();

        // Saturated beam body
        tracePath();
        ctx.strokeStyle = pal.mid;
        ctx.lineWidth = 5.5;
        ctx.stroke();

        // Crisp photon core pulse
        tracePath();
        ctx.strokeStyle = pal.core;
        ctx.lineWidth = 2.2;
        ctx.setLineDash([12, 16]);
        ctx.lineDashOffset = -t * 72;
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      });

      // Beam termination sparks on obstacles
      trace.impactPoints.forEach((pt) => {
        const px = originX + (pt.x + 0.5) * cell;
        const py = originY + (pt.y + 0.5) * cell;
        const pal = BEAM_COLORS[pt.color];
        ctx.save();
        ctx.fillStyle = pt.hit === 'receiver' ? pal.core : pal.mid;
        ctx.beginPath();
        ctx.arc(px, py, 6 + Math.sin(t * 14) * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Laser Emitters
      level.emitters.forEach((em) => {
        const cx = originX + (em.x + 0.5) * cell;
        const cy = originY + (em.y + 0.5) * cell;
        const pal = BEAM_COLORS[em.color];
        const sz = cell * 0.38;
        fillRoundedRect(ctx, cx - sz, cy - sz, sz * 2, sz * 2, 12, '#24342F', '#182420', 2);
        fillRoundedRect(ctx, cx - sz * 0.62, cy - sz * 0.62, sz * 1.24, sz * 1.24, 8, pal.mid);
        // Brass nozzle pointing east
        const [dx, dy] = STEP[em.dir];
        fillRoundedRect(ctx, cx + dx * sz * 0.72 - 6, cy + dy * sz * 0.72 - 7, 14, 14, 4, '#E8B77C', '#24342F', 1.5);
      });

      // Energy Receivers (matched by color)
      level.receivers.forEach((rec) => {
        const cx = originX + (rec.x + 0.5) * cell;
        const cy = originY + (rec.y + 0.5) * cell;
        const pal = BEAM_COLORS[rec.color];
        const isLit = trace.litReceiverIds.has(rec.id);
        const r = cell * 0.36;

        if (isLit) {
          ctx.fillStyle = pal.glow;
          ctx.beginPath();
          ctx.arc(cx, cy, r * (1.28 + Math.sin(t * 7) * 0.08), 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = isLit ? pal.mid : '#FFFFFF';
        ctx.strokeStyle = isLit ? '#24342F' : pal.mid;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const ang = (Math.PI / 3) * i - Math.PI / 6;
          const hx = Math.cos(ang) * r;
          const hy = Math.sin(ang) * r;
          if (i === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Inner energy core
        ctx.fillStyle = isLit ? '#FFFFFF' : pal.mid;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Rotatable Optical Mirrors
      level.mirrors.forEach((m, i) => {
        const cx = originX + (m.x + 0.5) * cell;
        const cy = originY + (m.y + 0.5) * cell;
        const hovered = hoverTargetRef.current?.type === 'mirror' && hoverTargetRef.current?.index === i;
        const mode = mirrorModes[i];
        const angle = mode === 0 ? -Math.PI / 4 : Math.PI / 4;

        ctx.save();
        ctx.translate(cx, cy);

        // Hover / interactive highlight halo
        ctx.fillStyle = hovered ? 'rgba(82, 125, 105, 0.22)' : 'rgba(82, 125, 105, 0.08)';
        ctx.strokeStyle = hovered ? '#527D69' : 'rgba(82, 125, 105, 0.35)';
        ctx.lineWidth = hovered ? 2.2 : 1.2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(0, 0, cell * 0.39, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);

        // Rotating brass mount & polished silver mirror blade
        ctx.rotate(angle);
        fillRoundedRect(ctx, -cell * 0.36, -6.5, cell * 0.72, 13, 6, '#3B564C', '#24342F', 1.6);
        fillRoundedRect(ctx, -cell * 0.33, -3.5, cell * 0.66, 7, 3.5, '#E9F5FB', '#A8CBE8', 1.2);
        ctx.fillStyle = '#E8B77C';
        ctx.beginPath();
        ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Movable Rail Mirrors
      level.sliders.forEach((s, i) => {
        const cy = originY + (s.ys[sliderIndices[i] ?? s.idx] + 0.5) * cell;
        const cx = originX + (s.x + 0.5) * cell;
        const hovered = hoverTargetRef.current?.type === 'slider' && hoverTargetRef.current?.index === i;

        ctx.save();
        ctx.translate(cx, cy);
        fillRoundedRect(
          ctx,
          -cell * 0.34,
          -cell * 0.34,
          cell * 0.68,
          cell * 0.68,
          12,
          hovered ? '#FCF4E8' : '#FFFFFF',
          hovered ? '#8D5B20' : '#24342F',
          hovered ? 2.4 : 1.8
        );
        ctx.rotate(-Math.PI / 4);
        fillRoundedRect(ctx, -cell * 0.3, -5, cell * 0.6, 10, 4, '#5C569E', '#24342F', 1.4);
        fillRoundedRect(ctx, -cell * 0.27, -2.2, cell * 0.54, 4.4, 2.2, '#F1F0FA');
        ctx.restore();
      });

      particlesRef.current.draw(ctx);

      if (hintToast) {
        fillRoundedRect(ctx, originX, originY + gridH + 18, gridW, 28, 9, '#FCF4E8', '#E8B77C', 1.4);
        ctx.fillStyle = '#8D5B20';
        ctx.font = '700 12.5px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(hintToast, width / 2, originY + gridH + 36);
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(rafId);
  }, [phase, level, mirrorModes, sliderIndices, trace, doorUnlockProg, hintToast]);

  const hitTestGrid = (clientX, clientY) => {
    if (!canvasRef.current || !layoutRef.current) return null;
    const rect = canvasRef.current.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const { originX, originY, cell } = layoutRef.current;
    const gx = Math.floor((px - originX) / cell);
    const gy = Math.floor((py - originY) / cell);

    const mIdx = level.mirrors.findIndex((m) => m.x === gx && m.y === gy);
    if (mIdx !== -1) return { type: 'mirror', index: mIdx, gx, gy };

    const sIdx = level.sliders.findIndex((s) => s.x === gx && s.ys.includes(gy));
    if (sIdx !== -1) return { type: 'slider', index: sIdx, slotIdx: level.sliders[sIdx].ys.indexOf(gy), gx, gy };

    return null;
  };

  const handleCanvasPointerMove = (e) => {
    hoverTargetRef.current = hitTestGrid(e.clientX, e.clientY);
    if (canvasRef.current) {
      canvasRef.current.style.cursor = hoverTargetRef.current ? 'pointer' : 'default';
    }
  };

  const handleCanvasClick = (e) => {
    if (phase !== 'playing' || trace.allLit) return;
    const target = hitTestGrid(e.clientX, e.clientY);
    if (!target) return;

    setHintToast('');
    setHistory((h) => [...h, { mirrorModes: [...mirrorModes], sliderIndices: [...sliderIndices] }]);
    setMoves((m) => m + 1);
    setTotalMoves((t) => t + 1);

    if (target.type === 'mirror') {
      gameSfx.rotate();
      setMirrorModes((prev) => prev.map((v, i) => (i === target.index ? (v === 0 ? 1 : 0) : v)));
      if (layoutRef.current) {
        const { originX, originY, cell } = layoutRef.current;
        particlesRef.current.sparkle?.(
          originX + (target.gx + 0.5) * cell,
          originY + (target.gy + 0.5) * cell
        );
        particlesRef.current.burst(
          originX + (target.gx + 0.5) * cell,
          originY + (target.gy + 0.5) * cell,
          '#A8CBE8',
          8,
          85
        );
      }
    } else if (target.type === 'slider') {
      gameSfx.snap();
      const s = level.sliders[target.index];
      setSliderIndices((prev) =>
        prev.map((v, i) => {
          if (i !== target.index) return v;
          if (v === target.slotIdx) return (v + 1) % s.ys.length;
          return target.slotIdx;
        })
      );
    }
  };

  const finalScore = Math.max(250, score);
  const skillPoints = 14 + Math.min(10, Math.round(finalScore / 150));
  const xpEarned = 75 + Math.round(finalScore / 12);
  const coinsEarned = 55 + Math.round(finalScore / 22);
  const remainingHints = Math.max(1, (fusionBonuses?.circuitHintCharges || 0) + 1) - hintsUsed;

  return (
    <GameShell
      title="Laser Protocol"
      levelLabel={level.name}
      objective={level.subtitle}
      tutorialType="click-rotate"
      accentColor="#5C569E"
      phase={phase}
      personalBest={personalBest}
      instructions="Align mirrors and slide optical rail carriages so colored laser beams split and power every matching receiver simultaneously."
      controlsText="Click rotatable mirrors to flip angle · Click rail slots to slide carriage · Press Hint anytime"
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700, alignItems: 'center' }}>
          <span>Receivers: {trace.litReceiverIds.size}/{level.receivers.length}</span>
          <span>Moves: {moves} (Par {level.parMoves})</span>
        </div>
      }
      undoAction={
        <button type="button" className="btn btn-secondary btn-sm" onClick={handleUndo} disabled={history.length === 0 || trace.allLit}>
          Undo
        </button>
      }
      hintAction={
        <button type="button" className="btn btn-secondary btn-sm" onClick={handleHint} disabled={remainingHints <= 0 || trace.allLit}>
          Hint ({Math.max(0, remainingHints)})
        </button>
      }
      resultSummary={{
        won: true,
        headline: 'Innovation Lab Vault Unlocked!',
        detail: `All 3 optical protocols aligned in ${totalMoves} total moves across beam splitters and rail mirrors.`,
        score: finalScore,
        xp: xpEarned,
        coins: coinsEarned,
        skillPoints,
        skillName: 'Logic',
      }}
      onStart={handleStart}
      onPause={() => setPhase('paused')}
      onResume={() => setPhase('playing')}
      onRestart={handleRestart}
      onExit={onExit}
      onCollectAndExit={() =>
        onComplete({
          missionId: 'laser-protocol',
          skillId: 'logic',
          skillPoints,
          xp: xpEarned,
          coins: coinsEarned,
          score: finalScore,
          won: true,
          achievementIds: ['first-mission', 'laser-architect'],
        })
      }
    >
      <canvas
        ref={canvasRef}
        onPointerMove={handleCanvasPointerMove}
        onClick={handleCanvasClick}
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
    </GameShell>
  );
}
