import React, { useEffect, useRef, useState } from 'react';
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

const WORLD_W = 3150;
const WORLD_H = 520;

function createCourse() {
  // Architectural roof/passage walls forming narrow corridors & wind shafts
  const passages = [
    { x: 460, y: 0, w: 72, h: 175 },
    { x: 460, y: 345, w: 72, h: 175 },
    { x: 960, y: 0, w: 84, h: 135 },
    { x: 960, y: 315, w: 84, h: 205 },
    { x: 1470, y: 0, w: 82, h: 210 },
    { x: 1470, y: 375, w: 82, h: 145 },
    { x: 2220, y: 0, w: 88, h: 150 },
    { x: 2220, y: 310, w: 88, h: 210 },
    { x: 2630, y: 0, w: 76, h: 225 },
  ];

  // Moving environmental obstacles (vertical crane lifts & weather balloons)
  const movers = [
    { id: 'm1', x: 720, baseY: 255, r: 28, ampY: 120, speed: 1.8, phase: 0, kind: 'balloon' },
    { id: 'm2', x: 1230, baseY: 245, r: 30, ampY: 135, speed: 2.1, phase: 1.3, kind: 'crane' },
    { id: 'm3', x: 1710, baseY: 250, r: 28, ampY: 130, speed: 2.0, phase: 0.7, kind: 'balloon' },
    { id: 'm4', x: 2040, baseY: 250, r: 30, ampY: 135, speed: 2.2, phase: 2.1, kind: 'crane' },
    { id: 'm5', x: 2475, baseY: 240, r: 30, ampY: 125, speed: 2.3, phase: 1.0, kind: 'balloon' },
  ];

  const batteries = [
    { id: 'bat1', x: 600, y: 240, collected: false },
    { id: 'bat2', x: 1350, y: 155, collected: false },
    { id: 'bat3', x: 1960, y: 340, collected: false },
    { id: 'bat4', x: 2565, y: 350, collected: false },
  ];

  const checkpoints = [
    { id: 'cp1', x: 1110, y: 215, reached: false },
    { id: 'cp2', x: 2120, y: 235, reached: false },
  ];

  const pkg = { x: 1860, y: 265, collected: false };
  const helipad = { x: 2945, y: 392, w: 124, h: 26 };

  return { passages, movers, batteries, checkpoints, pkg, helipad };
}

export function DroneCommander3D({ onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [battery, setBattery] = useState(100);
  const [hasPackage, setHasPackage] = useState(false);
  const [batsCollected, setBatsCollected] = useState(0);
  const [statusMsg, setStatusMsg] = useState('');
  const [won, setWon] = useState(false);
  const [personalBest, setPersonalBest] = useState(() => getMissionBest('drone-commander'));

  const canvasRef = useRef(null);
  const keysRef = useRef({ up: false, down: false, left: false, right: false });
  const particlesRef = useRef(new ParticlePool());
  const simRef = useRef(null);

  const resetFlight = () => {
    const c = createCourse();
    simRef.current = {
      ...c,
      time: 0,
      dx: 130,
      dy: 255,
      vx: 0,
      vy: 0,
      respawnX: 130,
      respawnY: 255,
      battery: 100,
      invuln: 0,
      camX: 0,
      bats: 0,
      carrying: false,
      delivering: false,
      deliverAnim: 0,
      ended: false,
    };
    particlesRef.current = new ParticlePool();
    setBattery(100);
    setHasPackage(false);
    setBatsCollected(0);
    setStatusMsg('');
    setWon(false);
  };

  if (!simRef.current) resetFlight();

  const handleStart = () => {
    gameSfx.click();
    resetFlight();
    setPhase('playing');
  };

  const triggerHint = () => {
    if (!simRef.current) return;
    gameSfx.click();
    if (!simRef.current.carrying) {
      const dist = Math.max(0, Math.round((simRef.current.pkg.x - simRef.current.dx) / 10));
      setStatusMsg(`Fly right ~${dist}m to pick up the Emergency Supply Package!`);
    } else {
      const dist = Math.max(0, Math.round((simRef.current.helipad.x - simRef.current.dx) / 10));
      setStatusMsg(`Package secured! Descend onto the green Roof Helipad ~${dist}m ahead.`);
    }
    setTimeout(() => setStatusMsg(''), 2600);
  };

  // WASD / Arrow Keyboard Controls
  useEffect(() => {
    if (phase !== 'playing') {
      keysRef.current = { up: false, down: false, left: false, right: false };
      return;
    }
    const setKey = (e, val) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') {
        e.preventDefault();
        keysRef.current.up = val;
      }
      if (k === 's' || e.key === 'ArrowDown') {
        e.preventDefault();
        keysRef.current.down = val;
      }
      if (k === 'a' || e.key === 'ArrowLeft') {
        e.preventDefault();
        keysRef.current.left = val;
      }
      if (k === 'd' || e.key === 'ArrowRight') {
        e.preventDefault();
        keysRef.current.right = val;
      }
    };
    const onDown = (e) => setKey(e, true);
    const onUp = (e) => setKey(e, false);
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [phase]);

  // 2D Side-Scrolling Drone Physics & Render Loop
  useEffect(() => {
    if (phase !== 'playing' || !canvasRef.current) return;
    const canvas = canvasRef.current;
    let rafId;
    let last = performance.now();

    const frame = (now) => {
      const dt = Math.min(0.038, (now - last) / 1000);
      last = now;

      const s = simRef.current;
      const { ctx, width, height } = syncCanvasSize(canvas);
      const scale = Math.min(1.2, Math.max(0.84, height / WORLD_H));
      const viewW = width / scale;
      const viewH = height / scale;

      s.time += dt;
      particlesRef.current.update(dt);

      if (!s.delivering && !s.ended) {
        const ax = (keysRef.current.right ? 1 : 0) - (keysRef.current.left ? 1 : 0);
        const ay = (keysRef.current.down ? 1 : 0) - (keysRef.current.up ? 1 : 0);

        s.vx += ax * 860 * dt;
        s.vy += ay * 820 * dt;
        // Aerodynamic drag for responsive arcade handling
        s.vx *= Math.pow(0.035, dt);
        s.vy *= Math.pow(0.035, dt);

        s.dx = Math.max(28, Math.min(WORLD_W - 28, s.dx + s.vx * dt));
        s.dy = Math.max(28, Math.min(WORLD_H - 36, s.dy + s.vy * dt));

        // Drain battery faster under thrust
        const thrusting = ax !== 0 || ay !== 0;
        s.battery = Math.max(0, s.battery - (thrusting ? 2.4 : 1.0) * dt);
        setBattery(Math.ceil(s.battery));

        if (s.battery <= 0) {
          s.ended = true;
          gameSfx.error();
          setWon(false);
          setPhase('result');
          return;
        }

        // Update Moving Obstacles
        s.movers.forEach((m) => {
          m.currY = m.baseY + Math.sin(s.time * m.speed + m.phase) * m.ampY;
        });

        // Hazard / Wall Collisions
        s.invuln = Math.max(0, s.invuln - dt);
        let hitHazard = false;
        if (s.invuln <= 0) {
          for (const p of s.passages) {
            if (s.dx + 19 > p.x && s.dx - 19 < p.x + p.w && s.dy + 13 > p.y && s.dy - 13 < p.y + p.h) {
              hitHazard = true;
              break;
            }
          }
          if (!hitHazard) {
            for (const m of s.movers) {
              if (Math.hypot(s.dx - m.x, s.dy - m.currY) < m.r + 17) {
                hitHazard = true;
                break;
              }
            }
          }
        }

        if (hitHazard) {
          gameSfx.error();
          particlesRef.current.burst(s.dx, s.dy, '#D99A83', 16, 150);
          s.battery = Math.max(0, s.battery - 14);
          s.dx = s.respawnX;
          s.dy = s.respawnY;
          s.vx = 0;
          s.vy = 0;
          s.invuln = 1.4;
          setStatusMsg('Obstacle bump (-14% Battery)! Respawned at last checkpoint.');
          setTimeout(() => setStatusMsg(''), 1800);
        }

        // Collect Battery Power-ups
        for (const b of s.batteries) {
          if (!b.collected && Math.hypot(s.dx - b.x, s.dy - b.y) < 32) {
            b.collected = true;
            s.bats += 1;
            s.battery = Math.min(100, s.battery + 24);
            setBatsCollected(s.bats);
            setBattery(Math.ceil(s.battery));
            gameSfx.pickup();
            particlesRef.current.burst(b.x, b.y, '#B9D8B4', 14, 140);
          }
        }

        // Checkpoints
        for (const cp of s.checkpoints) {
          if (!cp.reached && s.dx >= cp.x - 10) {
            cp.reached = true;
            s.respawnX = cp.x;
            s.respawnY = cp.y;
            gameSfx.checkpoint();
            particlesRef.current.burst(cp.x, cp.y, '#A8CBE8', 14, 130);
            setStatusMsg('Sky Checkpoint Synced!');
            setTimeout(() => setStatusMsg(''), 1600);
          }
        }

        // Collect Emergency Package
        if (!s.pkg.collected && Math.hypot(s.dx - s.pkg.x, s.dy - s.pkg.y) < 36) {
          s.pkg.collected = true;
          s.carrying = true;
          setHasPackage(true);
          gameSfx.laserLock();
          particlesRef.current.burst(s.pkg.x, s.pkg.y, '#E8B77C', 18, 165);
          setStatusMsg('Emergency Package Picked Up! Fly to the Roof Helipad!');
          setTimeout(() => setStatusMsg(''), 2400);
        }

        // Deliver onto Medical Roof Helipad
        const pad = s.helipad;
        if (
          s.dx >= pad.x - 35 &&
          s.dx <= pad.x + pad.w + 35 &&
          s.dy >= pad.y - 42 &&
          s.dy <= pad.y + 12
        ) {
          if (s.carrying) {
            s.delivering = true;
            s.vx = 0;
            s.vy = 0;
            gameSfx.victory();
            particlesRef.current.confetti(viewW, viewH, 42);
            setStatusMsg('Emergency Supplies Delivered Cleanly!');
          } else {
            setStatusMsg('Grab the Emergency Supply Package (186m) first before landing!');
          }
        }
      } else if (s.delivering && !s.ended) {
        s.deliverAnim += dt;
        s.dx += (s.helipad.x + s.helipad.w * 0.5 - s.dx) * Math.min(1, dt * 5);
        s.dy += (s.helipad.y - 26 - s.dy) * Math.min(1, dt * 5);
        if (s.deliverAnim >= 1.15) {
          s.ended = true;
          const totalScore = Math.round(480 + s.battery * 4 + s.bats * 60);
          const saved = saveMissionBest('drone-commander', totalScore);
          setPersonalBest(saved.best);
          setWon(true);
          setPhase('result');
          return;
        }
      }

      // Camera Follow
      const targetCam = Math.max(0, Math.min(WORLD_W - viewW, s.dx - viewW * 0.34));
      s.camX += (targetCam - s.camX) * Math.min(1, dt * 8);

      // ========== LAYERED 2D PARALLAX RENDER ==========
      ctx.save();
      ctx.scale(scale, scale);

      const skyGrad = ctx.createLinearGradient(0, 0, 0, viewH);
      skyGrad.addColorStop(0, '#D4EAF8');
      skyGrad.addColorStop(0.7, '#F5F4EF');
      skyGrad.addColorStop(1, '#E6E4D8');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, viewW, viewH);

      for (let i = 0; i < 6; i++) {
        const cx = ((i * 410 - s.camX * 0.16) % (viewW + 220)) - 90;
        drawSoftCloud(ctx, cx < -90 ? cx + viewW + 220 : cx, 64 + (i % 3) * 38, 0.78, 0.8);
      }

      // Campus Skyline Silhouette (0.35x parallax)
      for (let bx = -100; bx < viewW + 250; bx += 260) {
        const anchor = bx + Math.floor((s.camX * 0.35) / 260) * 260;
        const dx = anchor - s.camX * 0.35;
        const bh = 95 + ((Math.abs(anchor) / 260) % 3) * 30;
        fillRoundedRect(ctx, dx, WORLD_H - bh, 150, bh, 8, '#DFE4DE', 'rgba(36,52,47,0.08)', 1.2);
      }

      // Midground Botanical Trees along Bottom Campus Edge (0.6x)
      for (let tx = 80; tx < WORLD_W; tx += 280) {
        const sx = tx - s.camX * 0.6;
        if (sx < -80 || sx > viewW + 80) continue;
        drawBotanicalTree(ctx, sx, WORLD_H, 0.72, '#6E9E76', Math.sin(s.time * 1.3 + tx) * 2);
      }

      // WORLD LAYER
      ctx.save();
      ctx.translate(-s.camX, 0);

      // Architectural Passage Pillars & Archways
      for (const p of s.passages) {
        fillRoundedRect(ctx, p.x, p.y, p.w, p.h, 8, '#D7DCD8', '#24342F', 1.8);
        fillRoundedRect(ctx, p.x + 8, p.y + 8, p.w - 16, p.h - 16, 4, '#EFECE1');
        // Caution edge strip facing flight corridor
        ctx.fillStyle = '#D99A83';
        if (p.y === 0) fillRoundedRect(ctx, p.x + 2, p.h - 12, p.w - 4, 10, 3, '#D99A83');
        else fillRoundedRect(ctx, p.x + 2, p.y + 2, p.w - 4, 10, 3, '#D99A83');
      }

      // Moving Hazards (Balloons & Suspended Cargo Cranes)
      for (const m of s.movers) {
        if (m.kind === 'crane') {
          ctx.strokeStyle = '#62736C';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(m.x, 0);
          ctx.lineTo(m.x, m.currY);
          ctx.stroke();
          fillRoundedRect(ctx, m.x - m.r, m.currY - m.r, m.r * 2, m.r * 2, 10, '#D99A83', '#24342F', 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.font = '800 13px Plus Jakarta Sans, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('!', m.x, m.currY + 5);
        } else {
          ctx.strokeStyle = '#62736C';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(m.x, m.currY + m.r);
          ctx.lineTo(m.x, m.currY + m.r + 18);
          ctx.stroke();
          ctx.fillStyle = '#E8B77C';
          ctx.strokeStyle = '#24342F';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(m.x, m.currY, m.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          fillRoundedRect(ctx, m.x - 10, m.currY + m.r + 14, 20, 12, 3, '#8D5B20', '#24342F', 1.4);
        }
      }

      // Checkpoints
      for (const cp of s.checkpoints) {
        ctx.fillStyle = cp.reached ? '#B9D8B4' : '#DCEEF8';
        ctx.strokeStyle = cp.reached ? '#3C6A44' : '#2E648F';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(cp.x, cp.y, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#24342F';
        ctx.font = '800 11px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(cp.reached ? 'SYNC' : 'CP', cp.x, cp.y + 4);
      }

      // Battery Power-Ups
      for (const b of s.batteries) {
        if (b.collected) continue;
        const bob = Math.sin(s.time * 4 + b.x * 0.02) * 5;
        fillRoundedRect(ctx, b.x - 13, b.y - 16 + bob, 26, 32, 6, '#ECF6EA', '#3C6A44', 2);
        fillRoundedRect(ctx, b.x - 5, b.y - 21 + bob, 10, 5, 2, '#3C6A44');
        ctx.fillStyle = '#527D69';
        ctx.font = '800 13px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('+%', b.x, b.y + 5 + bob);
      }

      // Emergency Supply Package (Pickup)
      if (!s.pkg.collected) {
        const bob = Math.sin(s.time * 3.8) * 5;
        ctx.fillStyle = 'rgba(232, 183, 124, 0.34)';
        ctx.beginPath();
        ctx.arc(s.pkg.x, s.pkg.y + bob, 32, 0, Math.PI * 2);
        ctx.fill();
        fillRoundedRect(ctx, s.pkg.x - 18, s.pkg.y - 16 + bob, 36, 32, 7, '#E8B77C', '#24342F', 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(s.pkg.x - 10, s.pkg.y - 3 + bob, 20, 6);
        ctx.fillRect(s.pkg.x - 3, s.pkg.y - 10 + bob, 6, 20);
        ctx.fillStyle = '#24342F';
        ctx.font = '800 11px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('SUPPLY', s.pkg.x, s.pkg.y - 24 + bob);
      }

      // Roof Helipad Destination
      const pad = s.helipad;
      fillRoundedRect(ctx, pad.x - 18, pad.y + 20, pad.w + 36, 110, 10, '#DDE2DC', '#24342F', 2);
      fillRoundedRect(ctx, pad.x, pad.y, pad.w, pad.h, 8, s.carrying ? '#B9D8B4' : '#ECEAE1', '#24342F', 2);
      ctx.fillStyle = '#24342F';
      ctx.font = '800 13px Plus Jakarta Sans, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('H · MED PAD', pad.x + pad.w / 2, pad.y + 17);

      // Illustrated Quad-Rotor Drone Sprite
      if (!(s.invuln > 0 && Math.floor(s.time * 16) % 2 === 0)) {
        ctx.save();
        ctx.translate(s.dx, s.dy);
        const tilt = Math.max(-0.28, Math.min(0.28, s.vx * 0.0008));
        ctx.rotate(tilt);

        // Carried emergency crate tethered smoothly beneath drone
        if (s.carrying) {
          ctx.strokeStyle = '#24342F';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, 10);
          ctx.lineTo(0, 22);
          ctx.stroke();
          fillRoundedRect(ctx, -12, 20, 24, 20, 5, '#E8B77C', '#24342F', 1.6);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(-6, 28, 12, 4);
        }

        // Carbon rotor arms & spinning propellers
        fillRoundedRect(ctx, -28, -4, 56, 7, 3, '#4D5E58', '#24342F', 1.4);
        const propW = 11 + Math.abs(Math.sin(s.time * 42)) * 12;
        [-24, 24].forEach((rx) => {
          fillRoundedRect(ctx, rx - 3, -12, 6, 9, 2, '#24342F');
          ctx.fillStyle = '#A8CBE8';
          ctx.strokeStyle = '#2E648F';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(rx, -13, propW, 3.2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });

        // Main streamlined aero chassis
        fillRoundedRect(ctx, -16, -10, 32, 20, 8, '#527D69', '#24342F', 1.8);
        fillRoundedRect(ctx, -9, -6, 18, 9, 4, '#A8CBE8', '#24342F', 1.2);
        ctx.fillStyle = s.battery < 25 ? '#D96B4E' : '#B9D8B4';
        ctx.beginPath();
        ctx.arc(10, 3, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      particlesRef.current.draw(ctx, 0, 0);
      ctx.restore();

      if (statusMsg) {
        fillRoundedRect(ctx, viewW / 2 - 215, 14, 430, 30, 9, 'rgba(255,255,255,0.95)', '#2E648F', 1.5);
        ctx.fillStyle = '#24342F';
        ctx.font = '700 12.5px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(statusMsg, viewW / 2, 33);
      }

      ctx.restore();
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [phase, statusMsg]);

  const finalScore = Math.max(
    180,
    Math.round((won ? 480 : 120) + battery * 4 + batsCollected * 60)
  );
  const skillPoints = won ? 14 + batsCollected * 2 : 7;
  const xpEarned = won ? 80 + batsCollected * 15 : 35;
  const coinsEarned = won ? 60 + batsCollected * 15 : 20;

  return (
    <GameShell
      title="Drone Rescue"
      levelLabel="Aerial Supply Corridor"
      objective={hasPackage ? 'Fly to the Roof Helipad and touch down safely!' : 'Fly right, grab batteries, and pick up the Emergency Package!'}
      tutorialType="drone-flight"
      accentColor="#2E648F"
      phase={phase}
      personalBest={personalBest}
      instructions="Pilot the campus rescue drone horizontally and vertically through architectural arches, dodge cranes & weather balloons, grab batteries, collect the emergency package, and land on the roof helipad."
      controlsText="WASD or Arrow Keys to Fly"
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700, alignItems: 'center' }}>
          <span>Package: {hasPackage ? 'LOCKED' : 'MISSING'}</span>
          <span style={{ color: battery < 25 ? '#8C4730' : '#3C6A44' }}>Battery: {battery}%</span>
        </div>
      }
      hintAction={
        <button type="button" className="btn btn-secondary btn-sm" onClick={triggerHint}>
          Radar Ping
        </button>
      }
      resultSummary={{
        won,
        headline: won ? 'Emergency Supply Delivered!' : 'Drone Battery Depleted!',
        detail: won
          ? `Delivered emergency supplies safely with ${battery}% battery remaining and ${batsCollected}/4 power cells.`
          : 'The drone ran out of battery in the corridor. Grab floating +% power cells and keep thrusters smooth!',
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
          missionId: 'drone-commander',
          skillId: 'reflexes',
          skillPoints,
          xp: xpEarned,
          coins: coinsEarned,
          score: finalScore,
          won,
          achievementIds: won ? ['first-mission', 'sky-courier'] : ['first-mission'],
        })
      }
    >
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
    </GameShell>
  );
}
