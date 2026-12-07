import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createOrthoViewport } from '../../engine/threeUtils';
import {
  createInstancedBenches,
  createInstancedStreetlights,
  createInstancedTrees,
  createStudentCharacter3D,
  createUniversityBuilding,
  makeMaterial,
} from '../../engine/builders3d';
import { getGrassPBR, getStonePavingPBR } from '../../engine/textures';
import { GameShell } from '../GameShell';
import { soundEngine } from '../../audio/soundEngine';

const GOAL_X = 82;
const LEVEL_SECONDS = 75;

// Deterministic 2.5D Side-Scrolling Platform Level (Platforms, Stairs, Pit Gaps, Obstacles, Documents, Checkpoints)
const PLATFORMS = [
  { x: 4, y: 0, w: 18, h: 1.4 },     // Start ground [-5..13]
  { x: 16, y: 1.5, w: 4.5, h: 0.6 }, // Elevated step platform
  { x: 22, y: 2.8, w: 4.5, h: 0.6 }, // High platform
  { x: 31, y: 0, w: 16, h: 1.4 },    // Mid ground [23..39] (Checkpoint 1 at 28)
  { x: 38, y: 1.1, w: 2.2, h: 0.5 }, // Stair 1
  { x: 40, y: 2.1, w: 2.2, h: 0.5 }, // Stair 2
  { x: 45, y: 2.8, w: 5.5, h: 0.6 }, // Upper bridge platform
  { x: 56, y: 0, w: 15, h: 1.4 },    // Courtyard ground [48.5..63.5] (Checkpoint 2 at 55)
  { x: 67, y: 1.8, w: 4.5, h: 0.6 }, // Jump step
  { x: 78, y: 0, w: 15, h: 1.4 },    // Classroom finish ground [70.5..85.5]
];

const OBSTACLES = [
  { x: 9.5, y: 0.7, w: 1.0, h: 0.9 },
  { x: 33.5, y: 0.7, w: 1.1, h: 0.95 },
  { x: 59.0, y: 0.7, w: 1.1, h: 0.95 },
  { x: 73.5, y: 0.7, w: 1.0, h: 0.9 },
];

const DOC_COORDS = [
  [6.5, 1.6],
  [16.0, 2.7],
  [22.0, 4.0],
  [30.5, 1.6],
  [45.0, 4.0],
  [53.0, 1.6],
  [67.0, 3.0],
  [76.5, 1.6],
];

const CHECKPOINTS = [28, 55];

export function DeadlineRush3D({ avatarId, fusionBonuses, graphicsQuality, onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [hud, setHud] = useState({ docs: 0, timeLeft: LEVEL_SECONDS, hearts: 3, progressPct: 0 });
  const [slowMoLeft, setSlowMoLeft] = useState(fusionBonuses.slowMoCharges);
  const [slowActive, setSlowActive] = useState(false);
  const [won, setWon] = useState(false);

  const containerRef = useRef(null);
  const simRef = useRef(null);
  const manualKeysRef = useRef({});
  const slowTimerRef = useRef(null);

  const initLevel = () => {
    simRef.current = {
      x: 0,
      y: 0.7,
      vx: 0,
      vy: 0,
      grounded: true,
      facing: 1,
      checkpointX: 0,
      hearts: 3,
      invuln: 0,
      docs: DOC_COORDS.map(([dx, dy]) => ({ x: dx, y: dy, collected: false })),
      docsCount: 0,
      timeLeft: LEVEL_SECONDS,
      slowFactor: 1,
      stride: 0,
    };
  };

  useEffect(() => () => clearTimeout(slowTimerRef.current), []);

  const handleStart = () => {
    soundEngine.playClick();
    initLevel();
    setHud({ docs: 0, timeLeft: LEVEL_SECONDS, hearts: 3, progressPct: 0 });
    setSlowMoLeft(fusionBonuses.slowMoCharges);
    setSlowActive(false);
    setWon(false);
    setPhase('playing');
  };

  const triggerSlowMo = () => {
    if (slowMoLeft <= 0 || slowActive || phase !== 'playing' || !simRef.current) return;
    soundEngine.playEcho();
    setSlowMoLeft((c) => c - 1);
    setSlowActive(true);
    simRef.current.slowFactor = 0.6;
    clearTimeout(slowTimerRef.current);
    slowTimerRef.current = setTimeout(() => {
      if (simRef.current) simRef.current.slowFactor = 1;
      setSlowActive(false);
    }, 4000);
  };

  useEffect(() => {
    if (phase !== 'playing' || !containerRef.current) return;
    const container = containerRef.current;

    const { scene, camera, renderer, dispose } = createOrthoViewport(container, {
      graphicsQuality,
      frustumSize: 10.2,
      cameraPos: [4, 3.8, 18],
      lookAt: [4, 2.2, 0],
      shadowExtent: 28,
    });

    // Parallax Background Campus Buildings & Landscaping (z = -9 to -3)
    const lawn = new THREE.Mesh(new THREE.BoxGeometry(120, 0.4, 22), makeMaterial(0xffffff, getGrassPBR(16)));
    lawn.position.set(42, -0.9, -7);
    scene.add(lawn);

    [8, 28, 50, 72].forEach((bx, idx) => {
      const b = createUniversityBuilding({
        name: ['SCIENCE', 'ENGINEERING', 'LIBRARY', 'EXAM HALL'][idx],
        subtitle: 'CAMPUS',
        width: 9,
        height: 6,
        depth: 5,
        accentHex: ['#B9B5E8', '#D99A83', '#A8CBE8', '#527D69'][idx],
        style: idx % 2 === 0 ? 'glass-lab' : 'brick-eng',
        restored: true,
      });
      b.group.position.set(bx, -0.7, -9);
      scene.add(b.group);
    });

    createInstancedTrees(scene, [[2, -4, 1], [18, -4.2, 1.1], [36, -4, 1], [54, -4.3, 1.1], [70, -4, 1]]);
    createInstancedStreetlights(scene, [[10, -2.2], [32, -2.2], [58, -2.2], [78, -2.2]], true);
    createInstancedBenches(scene, [[29, -2.0, 0], [56, -2.0, 0]]);

    // Walkable Platforms & Stairs
    const platMat = makeMaterial(0xffffff, getStonePavingPBR(4, 1));
    PLATFORMS.forEach((p) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(p.w, p.h, 3.2), platMat);
      mesh.position.set(p.x, p.y, 0);
      mesh.receiveShadow = true;
      mesh.castShadow = true;
      scene.add(mesh);
    });

    // Obstacles
    const obsMat = makeMaterial(0xd99a83);
    OBSTACLES.forEach((ob) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(ob.w, ob.h, 1.4), obsMat);
      mesh.position.set(ob.x, ob.y + ob.h / 2, 0);
      mesh.castShadow = true;
      scene.add(mesh);
    });

    // Checkpoint Flags
    const cpFlags = CHECKPOINTS.map((cx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.4, 8), makeMaterial(0x566560));
      pole.position.set(cx, 1.9, -0.8);
      const flag = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.5, 0.1), makeMaterial(0xe9b949));
      flag.position.set(cx + 0.4, 2.8, -0.8);
      scene.add(pole, flag);
      return flag;
    });

    // Finish Classroom Door
    const finishDoor = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.8, 0.6), makeMaterial(0x36845b));
    finishDoor.position.set(GOAL_X, 2.1, -0.4);
    scene.add(finishDoor);

    // Assignment Document Collectibles
    const st = simRef.current;
    const docMeshes = st.docs.map((d) => {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.72, 0.14),
        makeMaterial(0xe8b77c, { emissive: 0xe9b949, emissiveIntensity: 0.35 })
      );
      m.position.set(d.x, d.y, 0);
      m.castShadow = true;
      scene.add(m);
      return { d, m };
    });

    // 3D Student Character
    const student = createStudentCharacter3D(avatarId);
    student.group.scale.set(0.85, 0.85, 0.85);
    student.group.rotation.y = Math.PI / 2;
    scene.add(student.group);

    const keys = {};
    const onKeyDown = (e) => {
      const k = e.key.toLowerCase();
      keys[k] = true;
      if (e.code === 'Space' || e.key === 'ArrowUp' || k === 'w') {
        e.preventDefault();
        if (simRef.current && simRef.current.grounded) {
          simRef.current.vy = 11.8;
          simRef.current.grounded = false;
          soundEngine.playMemoryNote(1);
        }
      } else if (k === 'r') {
        handleStart();
      } else if (k === 's') {
        triggerSlowMo();
      }
    };
    const onKeyUp = (e) => {
      keys[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let rafId;
    let lastTs = performance.now();

    const loop = (now) => {
      const dt = Math.min(0.035, (now - lastTs) / 1000);
      lastTs = now;
      const s = simRef.current;
      if (!s) return;

      s.timeLeft = Math.max(0, s.timeLeft - dt * s.slowFactor);
      if (s.timeLeft <= 0) {
        soundEngine.playIncorrect();
        setWon(false);
        setPhase('result');
        return;
      }

      const active = { ...keys, ...manualKeysRef.current };
      let moveDir = 0;
      if (active['a'] || active['arrowleft']) moveDir -= 1;
      if (active['d'] || active['arrowright']) moveDir += 1;

      if (active['jump'] && s.grounded) {
        s.vy = 11.8;
        s.grounded = false;
        soundEngine.playMemoryNote(1);
      }

      s.vx = moveDir * 7.8;
      if (moveDir !== 0) s.facing = moveDir;

      const prevY = s.y;
      s.x = Math.max(-3, Math.min(GOAL_X + 2, s.x + s.vx * dt));
      s.vy -= 27 * dt;
      s.y += s.vy * dt;
      s.grounded = false;

      // Platform top collision
      for (const p of PLATFORMS) {
        const halfW = p.w / 2 + 0.28;
        const topY = p.y + p.h / 2;
        if (s.x >= p.x - halfW && s.x <= p.x + halfW) {
          if (s.vy <= 0 && prevY >= topY - 0.15 && s.y <= topY) {
            s.y = topY;
            s.vy = 0;
            s.grounded = true;
          }
        }
      }

      // Pit fall -> respawn at checkpoint
      const respawnAtCheckpoint = () => {
        soundEngine.playIncorrect();
        s.hearts -= 1;
        if (s.hearts <= 0) {
          setWon(false);
          setPhase('result');
          return true;
        }
        s.x = s.checkpointX;
        s.y = 2.2;
        s.vy = 0;
        s.invuln = 1.4;
        return false;
      };

      if (s.y < -3.5) {
        if (respawnAtCheckpoint()) return;
      }

      if (s.invuln > 0) s.invuln = Math.max(0, s.invuln - dt);

      // Obstacles collision
      if (s.invuln <= 0) {
        for (const ob of OBSTACLES) {
          if (Math.abs(s.x - ob.x) < ob.w * 0.5 + 0.25 && s.y < ob.y + ob.h - 0.08 && s.y + 1.4 > ob.y) {
            if (respawnAtCheckpoint()) return;
            break;
          }
        }
      }

      // Checkpoints
      CHECKPOINTS.forEach((cx, idx) => {
        if (s.x >= cx && s.checkpointX < cx) {
          s.checkpointX = cx;
          cpFlags[idx].material.color.setHex(0x36845b);
          soundEngine.playSkillUp();
        }
      });

      // Documents
      docMeshes.forEach(({ d, m }) => {
        m.rotation.y += dt * 2.5;
        if (!d.collected && Math.hypot(s.x - d.x, s.y + 0.8 - d.y) < 1.15) {
          d.collected = true;
          m.visible = false;
          s.docsCount += 1;
          soundEngine.playXp();
        }
      });

      // Goal Classroom Reached
      if (s.x >= GOAL_X - 0.8 && s.y >= 0.4) {
        soundEngine.playCorrect();
        setHud({ docs: s.docsCount, timeLeft: Math.ceil(s.timeLeft), hearts: s.hearts, progressPct: 100 });
        setWon(true);
        setPhase('result');
        return;
      }

      // Character animation & camera horizontal follow
      student.group.position.set(s.x, s.y, 0);
      student.group.rotation.y = s.facing > 0 ? Math.PI / 2 : -Math.PI / 2;
      student.group.visible = s.invuln <= 0 || Math.floor(now / 80) % 2 === 0;
      if (Math.abs(s.vx) > 0.2 && s.grounded) {
        s.stride += dt * 12;
        student.leftLeg.rotation.x = Math.sin(s.stride) * 0.6;
        student.rightLeg.rotation.x = -Math.sin(s.stride) * 0.6;
      } else {
        student.leftLeg.rotation.x *= 0.8;
        student.rightLeg.rotation.x *= 0.8;
      }

      const targetCamX = Math.max(4, Math.min(GOAL_X - 4, s.x + 3.5));
      camera.position.x += (targetCamX - camera.position.x) * Math.min(1, dt * 7);
      camera.lookAt(camera.position.x, 2.2, 0);

      setHud({
        docs: s.docsCount,
        timeLeft: Math.ceil(s.timeLeft),
        hearts: s.hearts,
        progressPct: Math.min(100, Math.max(0, Math.round((s.x / GOAL_X) * 100))),
      });

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      dispose();
    };
  }, [phase, avatarId, graphicsQuality]);

  const holdKey = (k, active) => {
    manualKeysRef.current[k] = active;
  };

  const finalScore = hud.progressPct * 3 + hud.docs * 40 + (won ? hud.timeLeft * 6 : 0);
  const skillPoints = 14 + Math.round(finalScore / 85);
  const xpEarned = 55 + Math.round(finalScore / 15);
  const coinsEarned = 35 + hud.docs * 5 + (won ? 45 : 0);

  return (
    <GameShell
      title="Deadline Rush"
      levelLabel="2.5D Platformer"
      objective="Collect assignment documents, jump obstacles, and reach the Library Classroom before time runs out"
      tutorialType="platformer"
      accentColor="#2E648F"
      phase={phase}
      instructions="Guide the student across campus platforms and stairs to the Classroom Door before the deadline timer expires. Checkpoints save your progress along the way."
      controlsText="A/D or Left/Right to Move · Space to Jump · R to Restart · S for Slow-Motion."
      headerStats={
        <div style={{ display: 'flex', gap: 10, fontSize: '0.84rem', fontWeight: 700 }}>
          <span>Docs {hud.docs}/{DOC_COORDS.length}</span>
          <span>Hearts {hud.hearts}</span>
          <span>{hud.progressPct}%</span>
          <span style={{ color: hud.timeLeft <= 12 ? '#8C4730' : '#24342F' }}>{hud.timeLeft}s</span>
        </div>
      }
      hintAction={
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-secondary btn-sm" onPointerDown={() => holdKey('a', true)} onPointerUp={() => holdKey('a', false)} onPointerLeave={() => holdKey('a', false)}>Left</button>
          <button type="button" className="btn btn-secondary btn-sm" onPointerDown={() => holdKey('d', true)} onPointerUp={() => holdKey('d', false)} onPointerLeave={() => holdKey('d', false)}>Right</button>
          <button type="button" className="btn btn-primary btn-sm" onPointerDown={() => holdKey('jump', true)} onPointerUp={() => holdKey('jump', false)} onPointerLeave={() => holdKey('jump', false)}>Jump</button>
          {slowMoLeft > 0 && (
            <button type="button" className="btn btn-secondary btn-sm" disabled={slowActive} onClick={triggerSlowMo}>
              Slow-Mo ({slowMoLeft})
            </button>
          )}
        </div>
      }
      resultSummary={{
        won,
        headline: won ? 'Documents Submitted On Time!' : 'Missed the Deadline!',
        detail: `Collected ${hud.docs} of ${DOC_COORDS.length} assignment documents (${hud.progressPct}% course).`,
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
          achievementIds: ['first-mission', 'deadline-sprinter'],
        })
      }
    >
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
    </GameShell>
  );
}
