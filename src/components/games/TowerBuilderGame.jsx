import React, { useEffect, useRef, useState } from 'react';
import { GameShell } from '../GameShell';
import { soundEngine } from '../../audio/soundEngine';

const CANVAS_W = 560;
const CANVAS_H = 400;
const BLOCK_H = 26;
const BASE_WIDTH = 190;

const TOWER_PALETTE = ['#B9D8B4', '#A8CBE8', '#B9B5E8', '#E8B77C', '#D99A83'];

export function TowerBuilderGame({
  onComplete,
  onExit,
  championshipStage = false,
  onChampionshipDone,
}) {
  const targetFloors = championshipStage ? 8 : 15;
  const [phase, setPhase] = useState(championshipStage ? 'playing' : 'intro');
  const [floors, setFloors] = useState(1);
  const [score, setScore] = useState(0);
  const [perfectStreak, setPerfectStreak] = useState(0);
  const [won, setWon] = useState(false);

  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const stateRef = useRef(null);

  const initTower = () => {
    const startX = (CANVAS_W - BASE_WIDTH) / 2;
    stateRef.current = {
      stack: [{ x: startX, w: BASE_WIDTH, color: '#527D69' }],
      mover: {
        x: 40,
        w: BASE_WIDTH,
        vx: 195,
        color: TOWER_PALETTE[0],
      },
      fallingSlices: [],
      perfectMsg: '',
      perfectAlpha: 0,
      score: 0,
      streak: 0,
    };
  };

  useEffect(() => {
    if (championshipStage) initTower();
    return () => cancelAnimationFrame(rafRef.current);
  }, [championshipStage]);

  const handleStart = () => {
    soundEngine.playClick();
    initTower();
    setFloors(1);
    setScore(0);
    setPerfectStreak(0);
    setWon(false);
    setPhase('playing');
  };

  const dropBlock = () => {
    const s = stateRef.current;
    if (!s || phase !== 'playing') return;

    const top = s.stack[s.stack.length - 1];
    const m = s.mover;

    const diff = m.x - top.x;
    const isPerfect = Math.abs(diff) <= 6;

    let overlapLeft = Math.max(top.x, m.x);
    let overlapRight = Math.min(top.x + top.w, m.x + m.w);
    let overlapW = overlapRight - overlapLeft;

    if (isPerfect) {
      overlapLeft = top.x;
      overlapW = top.w;
    }

    if (overlapW <= 2) {
      soundEngine.playIncorrect();
      s.fallingSlices.push({
        x: m.x,
        y: CANVAS_H - (s.stack.length + 1) * BLOCK_H,
        w: m.w,
        vy: 60,
        color: m.color,
      });
      setWon(false);
      if (championshipStage && onChampionshipDone) {
        onChampionshipDone(Math.min(100, Math.round((s.stack.length / targetFloors) * 100)));
      } else {
        setPhase('result');
      }
      return;
    }

    // Spawn cut overhang slice animation
    if (!isPerfect && m.w - overlapW > 2) {
      const sliceX = diff < 0 ? m.x : overlapRight;
      s.fallingSlices.push({
        x: sliceX,
        y: CANVAS_H - (s.stack.length + 1) * BLOCK_H,
        w: m.w - overlapW,
        vy: 30,
        color: m.color,
      });
    }

    s.stack.push({ x: overlapLeft, w: overlapW, color: m.color });

    if (isPerfect) {
      soundEngine.playSkillUp();
      s.streak += 1;
      s.score += 50 + s.streak * 15;
      s.perfectMsg = `PERFECT! +${50 + s.streak * 15}`;
      s.perfectAlpha = 1;
    } else {
      soundEngine.playMemoryNote(s.stack.length % 4);
      s.streak = 0;
      s.score += 25;
    }

    setFloors(s.stack.length);
    setScore(s.score);
    setPerfectStreak(s.streak);

    if (s.stack.length >= targetFloors) {
      soundEngine.playCorrect();
      const winScore = s.score + 120;
      s.score = winScore;
      setScore(winScore);
      setWon(true);
      if (championshipStage && onChampionshipDone) {
        onChampionshipDone(100);
      } else {
        setPhase('result');
      }
      return;
    }

    // Next sweeping block with increasing speed
    const nextSpeed = Math.min(430, 195 + s.stack.length * 16);
    const spawnLeft = s.stack.length % 2 === 0;
    s.mover = {
      x: spawnLeft ? 16 : CANVAS_W - overlapW - 16,
      w: overlapW,
      vx: spawnLeft ? nextSpeed : -nextSpeed,
      color: TOWER_PALETTE[s.stack.length % TOWER_PALETTE.length],
    };
  };

  useEffect(() => {
    if (phase !== 'playing') {
      cancelAnimationFrame(rafRef.current);
      return;
    }

    const onKey = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        dropBlock();
      }
    };
    window.addEventListener('keydown', onKey);

    let lastTs = performance.now();

    const loop = (now) => {
      const dt = Math.min(0.04, (now - lastTs) / 1000);
      lastTs = now;

      const s = stateRef.current;
      const canvas = canvasRef.current;
      if (!s || !canvas) return;
      const ctx = canvas.getContext('2d');

      // Move oscillating top block
      s.mover.x += s.mover.vx * dt;
      if (s.mover.x <= 10) {
        s.mover.x = 10;
        s.mover.vx = Math.abs(s.mover.vx);
      } else if (s.mover.x + s.mover.w >= CANVAS_W - 10) {
        s.mover.x = CANVAS_W - 10 - s.mover.w;
        s.mover.vx = -Math.abs(s.mover.vx);
      }

      // Falling trimmed slices
      for (let i = s.fallingSlices.length - 1; i >= 0; i--) {
        const sl = s.fallingSlices[i];
        sl.vy += 900 * dt;
        sl.y += sl.vy * dt;
        if (sl.y > CANVAS_H + 50) s.fallingSlices.splice(i, 1);
      }

      if (s.perfectAlpha > 0) s.perfectAlpha = Math.max(0, s.perfectAlpha - dt * 1.1);

      // Camera vertical scroll once tower rises past mid-canvas
      const camOffset = Math.max(0, (s.stack.length + 3) * BLOCK_H - (CANVAS_H - 90));

      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.fillStyle = '#F5F4EF';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Draw stacked tower
      s.stack.forEach((b, i) => {
        const y = CANVAS_H - (i + 1) * BLOCK_H + camOffset;
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x, y, b.w, BLOCK_H - 2);
        ctx.strokeStyle = '#24342F';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(b.x, y, b.w, BLOCK_H - 2);
      });

      // Draw moving block above top
      const moverY = CANVAS_H - (s.stack.length + 1) * BLOCK_H + camOffset;
      ctx.fillStyle = s.mover.color;
      ctx.fillRect(s.mover.x, moverY, s.mover.w, BLOCK_H - 2);
      ctx.strokeStyle = '#24342F';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(s.mover.x, moverY, s.mover.w, BLOCK_H - 2);

      // Draw falling slices
      s.fallingSlices.forEach((sl) => {
        ctx.fillStyle = sl.color;
        ctx.fillRect(sl.x, sl.y + camOffset, sl.w, BLOCK_H - 2);
        ctx.strokeStyle = '#24342F';
        ctx.strokeRect(sl.x, sl.y + camOffset, sl.w, BLOCK_H - 2);
      });

      if (s.perfectAlpha > 0) {
        ctx.fillStyle = `rgba(61, 98, 81, ${s.perfectAlpha})`;
        ctx.font = '800 18px Plus Jakarta Sans, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(s.perfectMsg, CANVAS_W / 2, 42);
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('keydown', onKey);
    };
  }, [phase, targetFloors, championshipStage, onChampionshipDone]);

  const skillPoints = 10 + Math.round(score / 60);
  const xpEarned = 45 + Math.round(score / 12);
  const coinsEarned = 30 + floors * 3 + (won ? 40 : 0);

  return (
    <GameShell
      title="Tower Builder"
      subtitle="Sports Arena · Precision Timing Arcade"
      accentColor="#8C4730"
      softColor="#FBF0EC"
      phase={phase}
      instructions={`Drop oscillating blocks onto the tower to reach Floor ${targetFloors}. Non-overlapping edges are sliced off—hit within 6px for a Perfect Drop bonus!`}
      controlsText="Click/Tap the canvas or press Space to drop the moving block."
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700 }}>
          <span>Floor {floors}/{targetFloors}</span>
          <span>Streak {perfectStreak}</span>
          <span>Score {score}</span>
        </div>
      }
      resultSummary={{
        won,
        headline: won ? 'Campus Spire Constructed!' : 'Tower Block Missed!',
        detail: `Stacked ${floors} floors with final precision score ${score}.`,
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
          gameId: 'tower-builder',
          skillId: 'creativity',
          skillPoints,
          xp: xpEarned,
          coins: coinsEarned,
          score,
          won,
          achievementIds: won ? ['first-victory', 'sky-architect'] : ['first-victory'],
        })
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onClick={dropBlock}
          style={{
            width: '100%',
            maxWidth: 560,
            borderRadius: 18,
            border: '1.5px solid rgba(36, 52, 47, 0.16)',
            cursor: 'pointer',
            touchAction: 'manipulation',
          }}
        />
        <button type="button" className="btn btn-primary" onClick={dropBlock}>
          Drop Block (Space)
        </button>
      </div>
    </GameShell>
  );
}
