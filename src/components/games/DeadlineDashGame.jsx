import React, { useEffect, useRef, useState } from 'react';
import { GameShell } from '../GameShell';
import { soundEngine } from '../../audio/soundEngine';

const CANVAS_W = 820;
const CANVAS_H = 340;
const GROUND_Y = 276;

export function DeadlineDashGame({
  fusionBonuses,
  onComplete,
  onExit,
  championshipStage = false,
  onChampionshipDone,
}) {
  const targetDistance = championshipStage ? 450 : 1000;
  const [phase, setPhase] = useState(championshipStage ? 'playing' : 'intro');
  const [hudState, setHudState] = useState({ distance: 0, docs: 0, coins: 0, score: 0 });
  const [slowMoLeft, setSlowMoLeft] = useState(fusionBonuses.slowMoCharges);
  const [slowMoActive, setSlowMoActive] = useState(false);
  const [won, setWon] = useState(false);

  const canvasRef = useRef(null);
  const rafRef = useRef(null);
  const slowMoTimerRef = useRef(null);

  const stateRef = useRef(null);

  const initSimState = () => {
    stateRef.current = {
      playerY: GROUND_Y,
      vy: 0,
      onGround: true,
      speed: 295,
      distance: 0,
      docs: 0,
      coins: 0,
      score: 0,
      bgOffset: 0,
      nextSpawnDist: 340,
      obstacles: [],
      pickups: [],
      slowFactor: 1,
      stride: 0,
    };
  };

  useEffect(() => {
    if (championshipStage) initSimState();
    return () => {
      cancelAnimationFrame(rafRef.current);
      clearTimeout(slowMoTimerRef.current);
    };
  }, [championshipStage]);

  const triggerJump = () => {
    const s = stateRef.current;
    if (!s || phase !== 'playing') return;
    if (s.onGround) {
      s.vy = -575;
      s.onGround = false;
      soundEngine.playMemoryNote(1);
    }
  };

  const triggerSlowMo = () => {
    if (slowMoLeft <= 0 || slowMoActive || phase !== 'playing' || !stateRef.current) return;
    soundEngine.playEcho();
    setSlowMoLeft((c) => c - 1);
    setSlowMoActive(true);
    stateRef.current.slowFactor = 0.52;
    clearTimeout(slowMoTimerRef.current);
    slowMoTimerRef.current = setTimeout(() => {
      if (stateRef.current) stateRef.current.slowFactor = 1;
      setSlowMoActive(false);
    }, 3500);
  };

  const handleStart = () => {
    soundEngine.playClick();
    initSimState();
    setHudState({ distance: 0, docs: 0, coins: 0, score: 0 });
    setSlowMoLeft(fusionBonuses.slowMoCharges);
    setSlowMoActive(false);
    setWon(false);
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing') {
      cancelAnimationFrame(rafRef.current);
      return;
    }

    const onKeyDown = (e) => {
      if (e.code === 'Space' || e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') {
        e.preventDefault();
        triggerJump();
      } else if (e.key.toLowerCase() === 's') {
        triggerSlowMo();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    let lastTs = performance.now();

    const step = (now) => {
      const dt = Math.min(0.04, (now - lastTs) / 1000);
      lastTs = now;

      const s = stateRef.current;
      const canvas = canvasRef.current;
      if (!s || !canvas) return;
      const ctx = canvas.getContext('2d');
      const effDt = dt * s.slowFactor;

      // Update physics & speed
      s.speed = Math.min(500, 295 + s.distance * 0.2);
      const dx = s.speed * effDt;
      s.distance += dx / 12;
      s.bgOffset = (s.bgOffset + dx * 0.35) % 410;
      s.stride += effDt * 14;

      if (!s.onGround) {
        s.vy += 1520 * effDt;
        s.playerY += s.vy * effDt;
        if (s.playerY >= GROUND_Y) {
          s.playerY = GROUND_Y;
          s.vy = 0;
          s.onGround = true;
        }
      }

      // Safe playable obstacle & pickup spawner
      s.nextSpawnDist -= dx;
      if (s.nextSpawnDist <= 0 && s.distance < targetDistance - 60) {
        const obsType = Math.random() < 0.5 ? 'books' : 'cone';
        const w = obsType === 'books' ? 32 : 26;
        const h = obsType === 'books' ? 38 : 34;
        s.obstacles.push({ x: CANVAS_W + 30, w, h, type: obsType });

        // Spawn collectible arc safely
        if (Math.random() < 0.8) {
          const isDoc = Math.random() < 0.55;
          s.pickups.push({
            x: CANVAS_W + 170,
            y: GROUND_Y - (Math.random() < 0.5 ? 78 : 26),
            kind: isDoc ? 'doc' : 'coin',
          });
        }
        s.nextSpawnDist = 280 + Math.random() * 170;
      }

      // Move obstacles & check collisions
      const px = 110;
      const py = s.playerY;
      const pLeft = px - 12;
      const pRight = px + 12;
      const pTop = py - 46;
      const pBottom = py - 2;

      for (let i = s.obstacles.length - 1; i >= 0; i--) {
        const ob = s.obstacles[i];
        ob.x -= dx;
        if (ob.x + ob.w < -20) {
          s.obstacles.splice(i, 1);
          continue;
        }
        // Forgiving hitbox
        const oLeft = ob.x + 4;
        const oRight = ob.x + ob.w - 4;
        const oTop = GROUND_Y - ob.h + 5;
        if (pRight > oLeft && pLeft < oRight && pBottom > oTop) {
          soundEngine.playIncorrect();
          const finalScore = Math.round(s.distance) + s.docs * 35 + s.coins * 15;
          s.score = finalScore;
          setHudState({
            distance: Math.round(s.distance),
            docs: s.docs,
            coins: s.coins,
            score: finalScore,
          });
          setWon(false);
          if (championshipStage && onChampionshipDone) {
            onChampionshipDone(Math.min(100, Math.round((s.distance / targetDistance) * 100)));
          } else {
            setPhase('result');
          }
          return;
        }
      }

      // Move pickups
      for (let i = s.pickups.length - 1; i >= 0; i--) {
        const pk = s.pickups[i];
        pk.x -= dx;
        if (pk.x < -30) {
          s.pickups.splice(i, 1);
          continue;
        }
        if (Math.abs(pk.x - px) < 26 && Math.abs(pk.y - (py - 24)) < 30) {
          if (pk.kind === 'doc') {
            s.docs += 1;
            soundEngine.playXp();
          } else {
            s.coins += 1;
            soundEngine.playCoin();
          }
          s.pickups.splice(i, 1);
        }
      }

      const currentScore = Math.round(s.distance) + s.docs * 35 + s.coins * 15;
      s.score = currentScore;

      // Victory distance check
      if (s.distance >= targetDistance) {
        soundEngine.playCorrect();
        setHudState({
          distance: targetDistance,
          docs: s.docs,
          coins: s.coins,
          score: currentScore + 150,
        });
        setWon(true);
        if (championshipStage && onChampionshipDone) {
          onChampionshipDone(100);
        } else {
          setPhase('result');
        }
        return;
      }

      setHudState({
        distance: Math.round(s.distance),
        docs: s.docs,
        coins: s.coins,
        score: currentScore,
      });

      // --- DRAW LIGHT-MODE INDIE CANVAS ---
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.fillStyle = s.slowFactor < 1 ? '#F1F0FA' : '#F5F4EF';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      // Sun & parallax campus silhouettes
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(690, 68, 32, 0, Math.PI * 2);
      ctx.fill();

      for (let k = -1; k < 4; k++) {
        const bx = k * 410 - s.bgOffset;
        ctx.fillStyle = '#E6EFE4';
        ctx.fillRect(bx + 40, 158, 120, 118);
        ctx.fillStyle = '#DDE8EC';
        ctx.fillRect(bx + 210, 182, 150, 94);
      }

      // Ground & track
      ctx.fillStyle = '#B9D8B4';
      ctx.fillRect(0, GROUND_Y, CANVAS_W, 12);
      ctx.fillStyle = '#E4E1D6';
      ctx.fillRect(0, GROUND_Y + 12, CANVAS_W, CANVAS_H - GROUND_Y - 12);

      // Obstacles
      s.obstacles.forEach((ob) => {
        if (ob.type === 'books') {
          ctx.fillStyle = '#D99A83';
          ctx.fillRect(ob.x, GROUND_Y - ob.h, ob.w, 18);
          ctx.fillStyle = '#A8CBE8';
          ctx.fillRect(ob.x + 2, GROUND_Y - ob.h + 18, ob.w - 4, 20);
          ctx.strokeStyle = '#24342F';
          ctx.lineWidth = 1.6;
          ctx.strokeRect(ob.x, GROUND_Y - ob.h, ob.w, ob.h);
        } else {
          ctx.fillStyle = '#E8B77C';
          ctx.beginPath();
          ctx.moveTo(ob.x + ob.w / 2, GROUND_Y - ob.h);
          ctx.lineTo(ob.x + ob.w, GROUND_Y);
          ctx.lineTo(ob.x, GROUND_Y);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#24342F';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
      });

      // Pickups
      s.pickups.forEach((pk) => {
        if (pk.kind === 'doc') {
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#527D69';
          ctx.lineWidth = 2;
          ctx.fillRect(pk.x - 10, pk.y - 13, 20, 26);
          ctx.strokeRect(pk.x - 10, pk.y - 13, 20, 26);
          ctx.fillStyle = '#527D69';
          ctx.fillRect(pk.x - 5, pk.y - 6, 10, 3);
          ctx.fillRect(pk.x - 5, pk.y, 10, 3);
        } else {
          ctx.fillStyle = '#E8B77C';
          ctx.strokeStyle = '#24342F';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(pk.x, pk.y, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      });

      // Animated Student with Backpack
      const legSwing = s.onGround ? Math.sin(s.stride) * 7 : 5;
      // Ground shadow
      ctx.fillStyle = 'rgba(36,52,47,0.16)';
      ctx.beginPath();
      ctx.ellipse(px, GROUND_Y + 3, 16, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Backpack
      ctx.fillStyle = '#E8B77C';
      ctx.strokeStyle = '#24342F';
      ctx.lineWidth = 1.6;
      ctx.fillRect(px - 17, py - 34, 9, 17);
      ctx.strokeRect(px - 17, py - 34, 9, 17);
      // Legs
      ctx.strokeStyle = '#24342F';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(px - 3, py - 14);
      ctx.lineTo(px - 3 - legSwing, py);
      ctx.moveTo(px + 3, py - 14);
      ctx.lineTo(px + 3 + legSwing, py);
      ctx.stroke();
      // Hoodie torso
      ctx.fillStyle = '#527D69';
      ctx.fillRect(px - 9, py - 36, 18, 22);
      ctx.strokeRect(px - 9, py - 36, 18, 22);
      // Head
      ctx.fillStyle = '#F0C7A8';
      ctx.beginPath();
      ctx.arc(px + 1, py - 44, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [phase, targetDistance, championshipStage, onChampionshipDone]);

  const skillPoints = 10 + Math.round(hudState.score / 85);
  const xpEarned = 45 + Math.round(hudState.score / 18);
  const coinsEarned = 30 + hudState.coins * 4 + (won ? 40 : 0);

  return (
    <GameShell
      title="Deadline Dash"
      subtitle="Sports Arena · Real-Time Arcade Runner"
      accentColor="#8C4730"
      softColor="#FBF0EC"
      phase={phase}
      instructions={`Sprint ${targetDistance}m across campus without hitting obstacles. Collect assignment papers and coins along the way!`}
      controlsText="Press Space, Up Arrow, or click/tap the canvas to jump. Press S (or button) for Reflexes Slow-Motion."
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700 }}>
          <span>{hudState.distance}/{targetDistance}m</span>
          <span>Docs {hudState.docs}</span>
          <span>Score {hudState.score}</span>
        </div>
      }
      headerActions={
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={slowMoLeft <= 0 || slowMoActive}
          onClick={triggerSlowMo}
        >
          {slowMoActive ? 'Slow-Mo Active' : `Slow-Mo (${slowMoLeft})`}
        </button>
      }
      resultSummary={{
        won,
        headline: won ? 'Submission Made Before Deadline!' : 'Tripped on Campus!',
        detail: `Covered ${hudState.distance}m · Collected ${hudState.docs} assignment docs & ${hudState.coins} coins.`,
        score: hudState.score,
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
          gameId: 'deadline-dash',
          skillId: 'reflexes',
          skillPoints,
          xp: xpEarned,
          coins: coinsEarned,
          score: hudState.score,
          won,
          achievementIds: won ? ['first-victory', 'dash-finisher'] : ['first-victory'],
        })
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <canvas
          ref={canvasRef}
          width={CANVAS_W}
          height={CANVAS_H}
          onClick={triggerJump}
          style={{
            width: '100%',
            maxWidth: 820,
            borderRadius: 18,
            border: '1.5px solid rgba(36, 52, 47, 0.16)',
            cursor: 'pointer',
            touchAction: 'manipulation',
          }}
        />
        <div style={{ fontSize: '0.84rem', color: '#5A6B65' }}>
          Click / Tap canvas or press <strong>Space</strong> to Jump · Progress: {Math.min(100, Math.round((hudState.distance / targetDistance) * 100))}%
        </div>
      </div>
    </GameShell>
  );
}
