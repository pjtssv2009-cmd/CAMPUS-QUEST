import React, { useEffect, useRef, useState } from 'react';
import { GameShell } from '../GameShell';
import {
  ParticlePool,
  drawBotanicalTree,
  drawIllustratedStudent,
  drawSoftCloud,
  fillRoundedRect,
  gameSfx,
  getMissionBest,
  saveMissionBest,
  syncCanvasSize,
} from '../../engine/canvas2d';

const WORLD_WIDTH = 4450;
const GROUND_Y = 420;
const FINISH_X = 4250;
const REQUIRED_DOCS = 6;
const COURSE_SECONDS = 80;

function createCourseData() {
  // Static ground segments with canal/courtyard gaps
  const solids = [
    { x: 0, y: GROUND_Y, w: 690, h: 160, kind: 'stone' },
    // Staircase up toward Library Terrace
    { x: 420, y: 370, w: 90, h: 50, kind: 'stairs' },
    { x: 510, y: 320, w: 120, h: 100, kind: 'stairs' },
    // Canal gap 690..850 bridged cleanly by high step & moving platform
    { x: 850, y: GROUND_Y, w: 680, h: 160, kind: 'stone' },
    // Elevated Library Arcade Platforms
    { x: 980, y: 315, w: 150, h: 24, kind: 'wood' },
    { x: 1180, y: 240, w: 170, h: 24, kind: 'wood' },
    // Secret Upper Conservatory Balcony (Shortcut + Bonus Notebooks!)
    { x: 1410, y: 175, w: 290, h: 24, kind: 'secret' },
    // Quad Courtyard
    { x: 1700, y: GROUND_Y, w: 720, h: 160, kind: 'grass' },
    { x: 1850, y: 330, w: 140, h: 24, kind: 'wood' },
    { x: 2050, y: 270, w: 150, h: 24, kind: 'wood' },
    // Science Bridge Approach & Twin Steps
    { x: 2630, y: GROUND_Y, w: 610, h: 160, kind: 'stone' },
    { x: 2790, y: 350, w: 105, h: 70, kind: 'stairs' },
    { x: 2895, y: 295, w: 130, h: 125, kind: 'stairs' },
    { x: 3060, y: 225, w: 150, h: 24, kind: 'secret' },
    // Final Academic Wing & Classroom Interior Promenade
    { x: 3440, y: GROUND_Y, w: 1010, h: 160, kind: 'classroom' },
    { x: 3560, y: 318, w: 155, h: 24, kind: 'wood' },
  ];

  // Moving shuttle / elevator platforms
  const movers = [
    { id: 'mv1', baseX: 705, baseY: 378, w: 115, h: 22, ampX: 45, ampY: 0, speed: 1.5, phase: 0 },
    { id: 'mv2', baseX: 1520, baseY: 340, w: 115, h: 22, ampX: 0, ampY: 75, speed: 1.35, phase: 0.6 },
    { id: 'mv3', baseX: 2445, baseY: 365, w: 125, h: 22, ampX: 55, ampY: 0, speed: 1.65, phase: 1.1 },
    { id: 'mv4', baseX: 3255, baseY: 345, w: 115, h: 22, ampX: 35, ampY: 45, speed: 1.5, phase: 2.0 },
  ];

  // Spring awnings for fun bouncy elevation
  const springs = [
    { x: 905, y: GROUND_Y - 18, w: 54, h: 18, boost: -760 },
    { x: 2135, y: GROUND_Y - 18, w: 54, h: 18, boost: -760 },
  ];

  // Obstacles (coned spills & rolling book carts — bumping costs brief knockback, never unfair instant-kill)
  const hazards = [
    { id: 'hz1', x: 300, y: GROUND_Y - 34, w: 34, h: 34, kind: 'cone', patMin: 0, patMax: 0 },
    { id: 'hz2', x: 1120, y: GROUND_Y - 40, w: 48, h: 40, kind: 'cart', patMin: 1040, patMax: 1380, speed: 95 },
    { id: 'hz3', x: 1960, y: GROUND_Y - 34, w: 38, h: 34, kind: 'cone', patMin: 0, patMax: 0 },
    { id: 'hz4', x: 2950, y: 295 - 40, w: 46, h: 40, kind: 'cart', patMin: 2905, patMax: 3005, speed: 75 },
    { id: 'hz5', x: 3680, y: GROUND_Y - 34, w: 38, h: 34, kind: 'cone', patMin: 0, patMax: 0 },
    { id: 'hz6', x: 3880, y: GROUND_Y - 40, w: 48, h: 40, kind: 'cart', patMin: 3770, patMax: 4020, speed: 115 },
  ];

  // 6 Required Assignment Documents along main route
  const docs = [
    { id: 'd1', x: 565, y: 274, collected: false, bonus: false, label: 'Algorithm Lab' },
    { id: 'd2', x: 1265, y: 194, collected: false, bonus: false, label: 'Circuit Report' },
    { id: 'd3', x: 1920, y: 282, collected: false, bonus: false, label: 'Data Thesis' },
    { id: 'd4', x: 2510, y: 315, collected: false, bonus: false, label: 'Optics Notes' },
    { id: 'd5', x: 2955, y: 245, collected: false, bonus: false, label: 'CAD Blueprint' },
    { id: 'd6', x: 3635, y: 268, collected: false, bonus: false, label: 'Final Cover' },
  ];

  // 3 Optional Golden Bonus Notebooks in secret rooftop / shortcut spots
  const bonuses = [
    { id: 'b1', x: 1555, y: 128, collected: false, bonus: true, label: 'Dean Distinction' },
    { id: 'b2', x: 2125, y: 222, collected: false, bonus: true, label: 'Quad Honor Note' },
    { id: 'b3', x: 3135, y: 176, collected: false, bonus: true, label: 'Roof Shortcut Star' },
  ];

  const checkpoints = [
    { id: 'cp1', x: 1750, y: GROUND_Y, reached: false },
    { id: 'cp2', x: 3480, y: GROUND_Y, reached: false },
  ];

  return { solids, movers, springs, hazards, docs, bonuses, checkpoints };
}

export function DeadlineRush3D({ avatarId, fusionBonuses, onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [timeLeft, setTimeLeft] = useState(COURSE_SECONDS);
  const [docsCount, setDocsCount] = useState(0);
  const [bonusCount, setBonusCount] = useState(0);
  const [slowMoCharges, setSlowMoCharges] = useState(fusionBonuses?.slowMoCharges || 0);
  const [slowMoActive, setSlowMoActive] = useState(false);
  const [statusBanner, setStatusBanner] = useState('');
  const [won, setWon] = useState(false);
  const [personalBest, setPersonalBest] = useState(() => getMissionBest('deadline-rush'));

  const canvasRef = useRef(null);
  const particlesRef = useRef(new ParticlePool());
  const keysRef = useRef({ left: false, right: false, jump: false });
  const simRef = useRef(null);
  const hintTimerRef = useRef(0);

  const resetCourse = () => {
    const course = createCourseData();
    simRef.current = {
      ...course,
      time: 0,
      timeLeft: COURSE_SECONDS,
      respawnX: 85,
      respawnY: GROUND_Y,
      px: 85,
      py: GROUND_Y,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: true,
      coyote: 0,
      jumpBuf: 0,
      hurtFlash: 0,
      invuln: 0,
      camX: 0,
      docsCollected: 0,
      bonusCollected: 0,
      finishLock: false,
      hintAlpha: 0,
    };
    particlesRef.current = new ParticlePool();
    setTimeLeft(COURSE_SECONDS);
    setDocsCount(0);
    setBonusCount(0);
    setSlowMoCharges(fusionBonuses?.slowMoCharges || 0);
    setSlowMoActive(false);
    setStatusBanner('');
    setWon(false);
    hintTimerRef.current = 0;
  };

  if (!simRef.current) {
    resetCourse();
  }

  const handleStart = () => {
    gameSfx.click();
    resetCourse();
    setPhase('playing');
  };

  const triggerSlowMo = () => {
    if (slowMoCharges <= 0 || slowMoActive || phase !== 'playing') return;
    gameSfx.whoosh();
    setSlowMoCharges((c) => c - 1);
    setSlowMoActive(true);
    setStatusBanner('Reflexes Focus Active — Time Slowed!');
    setTimeout(() => {
      setSlowMoActive(false);
      setStatusBanner('');
    }, 4500);
  };

  const triggerHint = () => {
    if (phase !== 'playing' || !simRef.current) return;
    gameSfx.click();
    hintTimerRef.current = 4.0;
    const missing = simRef.current.docs.find((d) => !d.collected);
    if (missing) {
      const dir = missing.x >= simRef.current.px ? 'ahead to the right' : 'back to the left';
      setStatusBanner(`Next Assignment "${missing.label}" is ${dir}.`);
    } else {
      setStatusBanner('All 6 assignments collected! Sprint right into the Classroom!');
    }
  };

  // Keyboard bindings (active during play)
  useEffect(() => {
    if (phase !== 'playing') {
      keysRef.current = { left: false, right: false, jump: false };
      return;
    }
    const onDown = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'a' || e.key === 'ArrowLeft') keysRef.current.left = true;
      if (k === 'd' || e.key === 'ArrowRight') keysRef.current.right = true;
      if (e.code === 'Space' || k === 'w' || e.key === 'ArrowUp') {
        e.preventDefault();
        keysRef.current.jump = true;
        if (simRef.current) simRef.current.jumpBuf = 0.14;
      }
      if (k === 'r') handleStart();
      if (k === 's') triggerSlowMo();
    };
    const onUp = (e) => {
      const k = e.key.toLowerCase();
      if (k === 'a' || e.key === 'ArrowLeft') keysRef.current.left = false;
      if (k === 'd' || e.key === 'ArrowRight') keysRef.current.right = false;
      if (e.code === 'Space' || k === 'w' || e.key === 'ArrowUp') keysRef.current.jump = false;
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  });

  // 2D Side-Scrolling Platformer Loop
  useEffect(() => {
    if (phase !== 'playing' || !canvasRef.current) return;
    const canvas = canvasRef.current;
    let rafId;
    let last = performance.now();

    const stepFrame = (now) => {
      const rawDt = Math.min(0.038, (now - last) / 1000);
      last = now;

      const s = simRef.current;
      const { ctx, width, height } = syncCanvasSize(canvas);
      const scale = Math.min(1.22, Math.max(0.84, height / 520));
      const viewW = width / scale;
      const viewH = height / scale;

      const worldTimeDt = slowMoActive ? rawDt * 0.45 : rawDt;
      s.time += worldTimeDt;
      s.timeLeft = Math.max(0, s.timeLeft - worldTimeDt);
      setTimeLeft(Math.ceil(s.timeLeft));

      if (hintTimerRef.current > 0) {
        hintTimerRef.current = Math.max(0, hintTimerRef.current - rawDt);
        if (hintTimerRef.current === 0) setStatusBanner('');
      }

      if (s.timeLeft <= 0 && !s.finishLock) {
        s.finishLock = true;
        gameSfx.error();
        setWon(false);
        setPhase('result');
        return;
      }

      // Update Moving Platforms
      s.movers.forEach((m) => {
        const prevX = m.currX ?? m.baseX;
        const prevY = m.currY ?? m.baseY;
        m.currX = m.baseX + Math.sin(s.time * m.speed + m.phase) * m.ampX;
        m.currY = m.baseY + Math.cos(s.time * m.speed + m.phase) * m.ampY;
        m.dx = m.currX - prevX;
        m.dy = m.currY - prevY;
      });

      // Update Patrolling Carts
      s.hazards.forEach((h) => {
        if (h.kind === 'cart' && h.patMax > h.patMin) {
          if (h.dir === undefined) h.dir = 1;
          h.x += h.dir * h.speed * worldTimeDt;
          if (h.x > h.patMax) {
            h.x = h.patMax;
            h.dir = -1;
          } else if (h.x < h.patMin) {
            h.x = h.patMin;
            h.dir = 1;
          }
        }
      });

      // Player Horizontal Physics
      const moveInput = (keysRef.current.right ? 1 : 0) - (keysRef.current.left ? 1 : 0);
      const maxSpeed = 335;
      if (moveInput !== 0) {
        s.facing = moveInput;
        s.vx += moveInput * 1950 * rawDt;
        if (Math.abs(s.vx) > maxSpeed) s.vx = moveInput * maxSpeed;
      } else {
        s.vx *= Math.pow(0.0012, rawDt);
        if (Math.abs(s.vx) < 8) s.vx = 0;
      }

      // Coyote + Jump Buffering
      s.coyote = s.onGround ? 0.11 : Math.max(0, s.coyote - rawDt);
      s.jumpBuf = Math.max(0, s.jumpBuf - rawDt);

      if (s.jumpBuf > 0 && s.coyote > 0) {
        s.vy = -595;
        s.onGround = false;
        s.coyote = 0;
        s.jumpBuf = 0;
        gameSfx.jump();
        particlesRef.current.dust(s.px, s.py, 7);
      }

      // Gravity
      s.vy = Math.min(820, s.vy + 1480 * rawDt);
      const prevPy = s.py;
      s.px = Math.max(24, Math.min(WORLD_WIDTH - 24, s.px + s.vx * rawDt));
      s.py += s.vy * rawDt;
      s.onGround = false;

      // Solid & Moving Platform Landing Collisions (top-surface one-way + solid stone floors)
      const footHalfW = 14;
      const allPlatforms = [
        ...s.solids.map((p) => ({ x: p.x, y: p.y, w: p.w, h: p.h, dx: 0, dy: 0 })),
        ...s.movers.map((m) => ({ x: m.currX, y: m.currY, w: m.w, h: m.h, dx: m.dx, dy: m.dy })),
      ];

      for (const plat of allPlatforms) {
        if (s.px + footHalfW > plat.x && s.px - footHalfW < plat.x + plat.w) {
          if (s.vy >= 0 && prevPy <= plat.y + 12 && s.py >= plat.y) {
            if (prevPy < plat.y - 2 && s.vy > 220) {
              particlesRef.current.dust(s.px, plat.y, 5);
            }
            s.py = plat.y;
            s.vy = 0;
            s.onGround = true;
            s.px += plat.dx;
          }
        }
      }

      // Spring Canopies
      for (const sp of s.springs) {
        if (s.px + 14 > sp.x && s.px - 14 < sp.x + sp.w && s.py >= sp.y && prevPy <= sp.y + 14 && s.vy >= 0) {
          s.vy = sp.boost;
          s.onGround = false;
          sp.bounceT = 0.25;
          gameSfx.jump();
          particlesRef.current.burst(sp.x + sp.w / 2, sp.y, '#E8B77C', 10, 120);
        }
        if (sp.bounceT > 0) sp.bounceT = Math.max(0, sp.bounceT - rawDt);
      }

      // Fall into canal pit -> respawn cleanly at checkpoint
      if (s.py > GROUND_Y + 185) {
        gameSfx.error();
        s.px = s.respawnX;
        s.py = s.respawnY;
        s.vx = 0;
        s.vy = 0;
        s.invuln = 1.2;
        setStatusBanner('Splashed into canal! Respawned at last checkpoint.');
        setTimeout(() => setStatusBanner(''), 2000);
      }

      // Hazard Collisions
      s.invuln = Math.max(0, s.invuln - rawDt);
      if (s.invuln <= 0) {
        for (const h of s.hazards) {
          if (
            s.px + 12 > h.x + 4 &&
            s.px - 12 < h.x + h.w - 4 &&
            s.py > h.y + 4 &&
            s.py - 54 < h.y + h.h
          ) {
            gameSfx.error();
            s.invuln = 1.1;
            s.vy = -310;
            s.vx = -s.facing * 220;
            particlesRef.current.burst(s.px, s.py - 26, '#D99A83', 12, 130);
            break;
          }
        }
      }

      // Collectibles (Required Documents + Bonus Notebooks)
      for (const d of s.docs) {
        if (!d.collected && Math.hypot(s.px - d.x, s.py - 28 - d.y) < 34) {
          d.collected = true;
          s.docsCollected += 1;
          setDocsCount(s.docsCollected);
          gameSfx.pickup();
          particlesRef.current.burst(d.x, d.y, '#527D69', 14, 145);
        }
      }
      for (const b of s.bonuses) {
        if (!b.collected && Math.hypot(s.px - b.x, s.py - 28 - b.y) < 34) {
          b.collected = true;
          s.bonusCollected += 1;
          setBonusCount(s.bonusCollected);
          gameSfx.laserLock();
          particlesRef.current.burst(b.x, b.y, '#E8B77C', 18, 175);
        }
      }

      // Checkpoints
      for (const cp of s.checkpoints) {
        if (!cp.reached && s.px >= cp.x) {
          cp.reached = true;
          s.respawnX = cp.x;
          s.respawnY = cp.y;
          gameSfx.checkpoint();
          particlesRef.current.burst(cp.x, cp.y - 45, '#B9D8B4', 16, 140);
          setStatusBanner('Checkpoint Activated!');
          setTimeout(() => setStatusBanner(''), 1800);
        }
      }

      // Classroom Finish Check
      if (s.px >= FINISH_X && !s.finishLock) {
        if (s.docsCollected >= REQUIRED_DOCS) {
          s.finishLock = true;
          const totalScore = Math.round(
            450 + s.timeLeft * 8 + s.bonusCollected * 150 + s.docsCollected * 40
          );
          const saved = saveMissionBest('deadline-rush', totalScore);
          setPersonalBest(saved.best);
          particlesRef.current.confetti(viewW, viewH, 45);
          gameSfx.victory();
          setWon(true);
          setPhase('result');
          return;
        } else if (hintTimerRef.current <= 0) {
          setStatusBanner(`Need ${REQUIRED_DOCS - s.docsCollected} more assignment(s) before submitting!`);
        }
      }

      // Smooth Camera Follow
      const targetCamX = Math.max(0, Math.min(WORLD_WIDTH - viewW, s.px - viewW * 0.36));
      s.camX += (targetCamX - s.camX) * Math.min(1, rawDt * 8.5);
      particlesRef.current.update(rawDt);

      // ========== LAYERED 2D PARALLAX RENDER ==========
      ctx.save();
      ctx.scale(scale, scale);

      // 1. Daylight Sky + Sunlit Halo
      const skyGrad = ctx.createLinearGradient(0, 0, 0, viewH);
      skyGrad.addColorStop(0, '#DCEEF8');
      skyGrad.addColorStop(0.55, '#F5F4EF');
      skyGrad.addColorStop(1, '#EBE7D8');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, viewW, viewH);

      const sunGrad = ctx.createRadialGradient(viewW * 0.82, 74, 8, viewW * 0.82, 74, 150);
      sunGrad.addColorStop(0, 'rgba(255, 245, 210, 0.95)');
      sunGrad.addColorStop(1, 'rgba(255, 245, 210, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, viewW, viewH);

      // Slow Clouds & Hills (0.14x parallax)
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 420 - s.camX * 0.14) % (viewW + 240)) - 90;
        drawSoftCloud(ctx, cx < -100 ? cx + viewW + 240 : cx, 68 + (i % 3) * 32, 0.72 + (i % 2) * 0.25, 0.82);
      }
      ctx.fillStyle = '#DAE7D7';
      ctx.beginPath();
      ctx.moveTo(0, viewH);
      for (let hx = -40; hx <= viewW + 80; hx += 60) {
        const wx = hx + s.camX * 0.16;
        const hy = GROUND_Y - 78 - Math.sin(wx * 0.0045) * 34 - Math.cos(wx * 0.0022) * 20;
        ctx.lineTo(hx, hy);
      }
      ctx.lineTo(viewW, viewH);
      ctx.closePath();
      ctx.fill();

      // 2. Distant Campus Towers & Library Arches (0.32x parallax)
      for (let bx = -120; bx < viewW + 260; bx += 290) {
        const worldAnchor = bx + Math.floor((s.camX * 0.32) / 290) * 290;
        const drawX = worldAnchor - s.camX * 0.32;
        const h = 115 + ((Math.abs(worldAnchor) / 290) % 3) * 36;
        fillRoundedRect(ctx, drawX, GROUND_Y - h, 145, h, 8, '#E4E2D7', 'rgba(36,52,47,0.08)', 1.2);
        // Arch windows
        ctx.fillStyle = 'rgba(168, 203, 232, 0.55)';
        for (let wx = 18; wx < 120; wx += 32) {
          fillRoundedRect(ctx, drawX + wx, GROUND_Y - h + 22, 16, 26, 8, 'rgba(168, 203, 232, 0.55)');
        }
        // Steep terracotta roof
        ctx.fillStyle = '#D99A83';
        ctx.beginPath();
        ctx.moveTo(drawX - 6, GROUND_Y - h);
        ctx.lineTo(drawX + 72.5, GROUND_Y - h - 30);
        ctx.lineTo(drawX + 151, GROUND_Y - h);
        ctx.closePath();
        ctx.fill();
      }

      // 3. Midground Trees & Quad Streetlamps (0.58x parallax)
      for (let tx = 60; tx < WORLD_WIDTH * 0.65; tx += 260) {
        const sx = tx - s.camX * 0.58;
        if (sx < -90 || sx > viewW + 90) continue;
        drawBotanicalTree(ctx, sx, GROUND_Y + 6, 0.88, tx % 520 === 60 ? '#6E9E76' : '#527D69', Math.sin(s.time * 1.4 + tx) * 2);
      }

      // Canal water shimmer behind gap areas
      const canalY = GROUND_Y + 42;
      const waterGrad = ctx.createLinearGradient(0, canalY, 0, viewH);
      waterGrad.addColorStop(0, '#8EC0DE');
      waterGrad.addColorStop(1, '#5D98BE');
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, canalY, viewW, viewH - canalY);

      // ========== WORLD LAYER (1.0x) ==========
      ctx.save();
      ctx.translate(-s.camX, 0);

      // Static Platforms & Walkways
      for (const p of s.solids) {
        if (p.x + p.w < s.camX - 40 || p.x > s.camX + viewW + 40) continue;
        if (p.kind === 'stone' || p.kind === 'grass' || p.kind === 'classroom') {
          fillRoundedRect(ctx, p.x, p.y, p.w, p.h, 8, p.kind === 'classroom' ? '#EAE4D3' : '#DCD9CE', '#24342F', 1.6);
          const capColor = p.kind === 'grass' ? '#B9D8B4' : p.kind === 'classroom' ? '#E8B77C' : '#527D69';
          fillRoundedRect(ctx, p.x, p.y, p.w, 15, 6, capColor, '#24342F', 1.4);
        } else if (p.kind === 'stairs') {
          fillRoundedRect(ctx, p.x, p.y, p.w, p.h, 6, '#E8D9C3', '#24342F', 1.6);
          fillRoundedRect(ctx, p.x, p.y, p.w, 10, 4, '#E8B77C', '#24342F', 1.2);
        } else {
          const isSecret = p.kind === 'secret';
          fillRoundedRect(ctx, p.x, p.y, p.w, p.h, 8, isSecret ? '#F1F0FA' : '#E8B77C', isSecret ? '#5C569E' : '#24342F', 1.6);
        }
      }

      // Moving Shuttle / Elevator Platforms
      for (const m of s.movers) {
        if (m.currX + m.w < s.camX - 40 || m.currX > s.camX + viewW + 40) continue;
        // Guide rail line
        ctx.strokeStyle = 'rgba(36, 52, 47, 0.2)';
        ctx.lineWidth = 3;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(m.baseX - m.ampX + m.w / 2, m.baseY - m.ampY + m.h / 2);
        ctx.lineTo(m.baseX + m.ampX + m.w / 2, m.baseY + m.ampY + m.h / 2);
        ctx.stroke();
        ctx.setLineDash([]);

        fillRoundedRect(ctx, m.currX, m.currY, m.w, m.h, 9, '#A8CBE8', '#24342F', 1.8);
        ctx.fillStyle = '#2E648F';
        ctx.beginPath();
        ctx.arc(m.currX + 14, m.currY + m.h / 2, 4, 0, Math.PI * 2);
        ctx.arc(m.currX + m.w - 14, m.currY + m.h / 2, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Spring Awnings
      for (const sp of s.springs) {
        const comp = sp.bounceT > 0 ? Math.sin((sp.bounceT / 0.25) * Math.PI) * 7 : 0;
        fillRoundedRect(ctx, sp.x, sp.y + comp, sp.w, sp.h - comp, 7, '#E8B77C', '#24342F', 1.8);
        fillRoundedRect(ctx, sp.x + 6, sp.y + comp + 3, sp.w - 12, 4, 2, '#FFFFFF');
      }

      // Detailed Classroom Interior Finish Zone (x = 4160..4410)
      const roomX = 4150;
      const roomY = GROUND_Y - 195;
      fillRoundedRect(ctx, roomX, roomY, 260, 195, 14, '#FFFFFF', '#24342F', 2);
      // Warm classroom wall + chalkboard
      fillRoundedRect(ctx, roomX + 14, roomY + 14, 232, 165, 8, '#FAF7EE');
      fillRoundedRect(ctx, roomX + 44, roomY + 34, 150, 62, 6, '#3D6251', '#8D5B20', 3);
      ctx.fillStyle = '#ECF6EA';
      ctx.font = '700 13px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('CS-401 SUBMISSION', roomX + 119, roomY + 69);
      // Glowing Submission Desk
      fillRoundedRect(ctx, FINISH_X - 18, GROUND_Y - 46, 68, 46, 6, '#E8B77C', '#24342F', 1.6);
      fillRoundedRect(
        ctx,
        FINISH_X - 6,
        GROUND_Y - 58,
        44,
        12,
        4,
        s.docsCollected >= REQUIRED_DOCS ? '#B9D8B4' : '#FBF0EC',
        '#24342F',
        1.4
      );

      // Checkpoints with Waving Pennant Flags
      for (const cp of s.checkpoints) {
        ctx.fillStyle = '#24342F';
        ctx.fillRect(cp.x - 2, cp.y - 76, 4, 76);
        ctx.fillStyle = cp.reached ? '#527D69' : '#D99A83';
        ctx.beginPath();
        ctx.moveTo(cp.x + 2, cp.y - 74);
        ctx.lineTo(cp.x + 36, cp.y - 62 + Math.sin(s.time * 6) * 3);
        ctx.lineTo(cp.x + 2, cp.y - 50);
        ctx.closePath();
        ctx.fill();
      }

      // Obstacles (Caution Cones & Rolling Book Carts)
      for (const h of s.hazards) {
        if (h.x + h.w < s.camX - 40 || h.x > s.camX + viewW + 40) continue;
        if (h.kind === 'cone') {
          ctx.fillStyle = '#D99A83';
          ctx.strokeStyle = '#24342F';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(h.x + h.w * 0.5, h.y);
          ctx.lineTo(h.x + h.w - 3, h.y + h.h);
          ctx.lineTo(h.x + 3, h.y + h.h);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(h.x + 10, h.y + 15, h.w - 20, 6);
        } else {
          fillRoundedRect(ctx, h.x, h.y, h.w, h.h - 8, 6, '#8D5B20', '#24342F', 1.6);
          fillRoundedRect(ctx, h.x + 6, h.y - 10, 14, 10, 2, '#A8CBE8', '#24342F', 1.2);
          fillRoundedRect(ctx, h.x + 24, h.y - 14, 14, 14, 2, '#B9B5E8', '#24342F', 1.2);
          ctx.fillStyle = '#24342F';
          ctx.beginPath();
          ctx.arc(h.x + 10, h.y + h.h - 4, 5, 0, Math.PI * 2);
          ctx.arc(h.x + h.w - 10, h.y + h.h - 4, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Collectible Assignment Documents + Bonus Stars
      const drawDocItem = (item, isBonus) => {
        if (item.collected) return;
        const bob = Math.sin(s.time * 4 + item.x * 0.02) * 5;
        const ix = item.x;
        const iy = item.y + bob;
        ctx.save();
        ctx.translate(ix, iy);
        ctx.fillStyle = isBonus ? 'rgba(232, 183, 124, 0.36)' : 'rgba(82, 125, 105, 0.25)';
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();

        fillRoundedRect(ctx, -12, -15, 24, 30, 5, isBonus ? '#FCF4E8' : '#FFFFFF', isBonus ? '#8D5B20' : '#527D69', 2);
        ctx.fillStyle = isBonus ? '#E8B77C' : '#527D69';
        ctx.fillRect(-7, -7, 14, 3.5);
        ctx.fillRect(-7, 0, 10, 3);
        ctx.fillRect(-7, 6, 12, 3);

        // Directional hint glow if active
        if (hintTimerRef.current > 0 && !isBonus) {
          ctx.strokeStyle = '#E8B77C';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 26 + Math.sin(s.time * 8) * 3, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      };
      s.docs.forEach((d) => drawDocItem(d, false));
      s.bonuses.forEach((b) => drawDocItem(b, true));

      // Student Hero Sprite
      if (!(s.invuln > 0 && Math.floor(s.time * 16) % 2 === 0)) {
        const animState = !s.onGround
          ? s.vy < 0
            ? 'jump'
            : 'fall'
          : Math.abs(s.vx) > 25
          ? 'run'
          : 'idle';
        drawIllustratedStudent(ctx, {
          x: s.px,
          y: s.py,
          scale: 1,
          facing: s.facing,
          avatarId,
          state: animState,
          time: s.time,
          speedNorm: Math.min(1, Math.abs(s.vx) / 300),
          scarfColor: slowMoActive ? '#B9B5E8' : null,
        });
      }

      particlesRef.current.draw(ctx, 0, 0);
      ctx.restore();

      // Foreground Botanical Framing Corner Leaves (1.18x subtle depth)
      ctx.fillStyle = 'rgba(61, 98, 81, 0.22)';
      ctx.beginPath();
      ctx.ellipse(26, viewH + 8, 56, 22, -0.35, 0, Math.PI * 2);
      ctx.ellipse(viewW - 26, viewH + 8, 56, 22, 0.35, 0, Math.PI * 2);
      ctx.fill();

      if (statusBanner) {
        fillRoundedRect(ctx, viewW / 2 - 205, 14, 410, 32, 10, 'rgba(255, 255, 255, 0.94)', '#527D69', 1.6);
        ctx.fillStyle = '#24342F';
        ctx.font = '700 13px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(statusBanner, viewW / 2, 34);
      }

      ctx.restore();
      rafId = requestAnimationFrame(stepFrame);
    };

    rafId = requestAnimationFrame(stepFrame);
    return () => cancelAnimationFrame(rafId);
  }, [phase, avatarId, slowMoActive, statusBanner]);

  const s = simRef.current;
  const finalScore = Math.max(
    180,
    Math.round(
      (won ? 450 : 120) + timeLeft * 8 + bonusCount * 150 + docsCount * 40
    )
  );
  const skillPoints = won ? 15 + bonusCount * 2 : 7;
  const xpEarned = won ? 85 + bonusCount * 20 : 35;
  const coinsEarned = won ? 60 + bonusCount * 20 : 20;

  return (
    <GameShell
      title="Deadline Rush"
      levelLabel="Library Quad Promenade"
      objective={`Collect ${docsCount}/${REQUIRED_DOCS} Assignments & submit in CS-401 Classroom`}
      tutorialType="platformer"
      accentColor="#2E648F"
      phase={phase}
      personalBest={personalBest}
      instructions="Sprint across the illustrated university promenade, ride moving platforms, discover the high-road shortcut for bonus notes, and deliver all 6 assignments before time runs out."
      controlsText="A / D or Arrows to Move · Space / W / Up to Jump · R Restart"
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700, alignItems: 'center' }}>
          <span>Docs: {docsCount}/{REQUIRED_DOCS}</span>
          {bonusCount > 0 && <span style={{ color: '#8D5B20' }}>Bonus: {bonusCount}/3</span>}
          <span style={{ color: timeLeft <= 15 ? '#8C4730' : '#3C6A44' }}>{timeLeft}s</span>
        </div>
      }
      hintAction={
        <div style={{ display: 'flex', gap: 8 }}>
          {slowMoCharges > 0 && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={triggerSlowMo} disabled={slowMoActive}>
              Focus Slow-Mo [S] ({slowMoCharges})
            </button>
          )}
          <button type="button" className="btn btn-secondary btn-sm" onClick={triggerHint}>
            Locate Assignment
          </button>
        </div>
      }
      resultSummary={{
        won,
        headline: won ? 'All Filings Submitted On Time!' : 'Campus Deadline Expired!',
        detail: won
          ? `Delivered ${docsCount}/${REQUIRED_DOCS} assignments with ${timeLeft}s left and ${bonusCount}/3 secret bonus notes.`
          : `Collected ${docsCount}/${REQUIRED_DOCS} assignments before the bell. Try the spring awnings to reach higher platforms faster!`,
        score: finalScore,
        xp: xpEarned,
        coins: coinsEarned,
        skillPoints,
        skillName: 'Reflexes',
      }}
      onStart={handleStart}
      onPause={() => setPhase('paused')}
      onResume={() => setPhase('playing')}
      onRestart={handleStart}
      onExit={onExit}
      onCollectAndExit={() =>
        onComplete({
          missionId: 'deadline-rush',
          skillId: 'reflexes',
          skillPoints,
          xp: xpEarned,
          coins: coinsEarned,
          score: finalScore,
          won,
          achievementIds: won ? ['first-mission', 'deadline-sprinter'] : ['first-mission'],
        })
      }
    >
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
    </GameShell>
  );
}
