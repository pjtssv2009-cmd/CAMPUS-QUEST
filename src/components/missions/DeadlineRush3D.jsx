import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createThreeViewport } from '../../engine/threeUtils';
import { createInstancedBenches, createInstancedStreetlights, createInstancedTrees, createStudentCharacter3D, makeMaterial } from '../../engine/builders3d';
import { getGrassPBR, getStonePavingPBR } from '../../engine/textures';
import { GameShell } from '../GameShell';
import { soundEngine } from '../../audio/soundEngine';

const LANES = [-2.8, 0, 2.8];
const COURSE_LENGTH = 560;
const COURSE_SECONDS = 50;

// Deterministic playable obstacle & document schedule
function buildDeterministicCourse() {
  const obstacles = [];
  const docs = [];
  for (let z = 34; z < COURSE_LENGTH - 30; z += 22) {
    const laneIdx = (z / 22) % 3;
    const altLane = (laneIdx + 1) % 3;
    obstacles.push({ z, lane: Math.floor(laneIdx), type: (z / 22) % 2 === 0 ? 'barrier' : 'crates' });
    // Safe collectible folder on open lane
    docs.push({ z: z + 8, lane: Math.floor(altLane), collected: false });
  }
  return { obstacles, docs };
}

export function DeadlineRush3D({ avatarId, fusionBonuses, graphicsQuality, onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [hud, setHud] = useState({ distance: 0, docs: 0, timeLeft: COURSE_SECONDS, hearts: 3 });
  const [slowMoLeft, setSlowMoLeft] = useState(fusionBonuses.slowMoCharges);
  const [slowActive, setSlowActive] = useState(false);
  const [won, setWon] = useState(false);

  const containerRef = useRef(null);
  const simRef = useRef(null);
  const slowTimerRef = useRef(null);

  const initSim = () => {
    const { obstacles, docs } = buildDeterministicCourse();
    simRef.current = {
      lane: 1,
      x: 0,
      y: 0,
      vy: 0,
      z: 0,
      speed: 14.5,
      docsCollected: 0,
      hearts: 3,
      invuln: 0,
      timeLeft: COURSE_SECONDS,
      slowFactor: 1,
      obstacles,
      docs,
      stride: 0,
    };
  };

  useEffect(() => () => clearTimeout(slowTimerRef.current), []);

  const handleStart = () => {
    soundEngine.playClick();
    initSim();
    setHud({ distance: 0, docs: 0, timeLeft: COURSE_SECONDS, hearts: 3 });
    setSlowMoLeft(fusionBonuses.slowMoCharges);
    setSlowActive(false);
    setWon(false);
    setPhase('playing');
  };

  const shiftLane = (delta) => {
    const s = simRef.current;
    if (!s || phase !== 'playing') return;
    const next = Math.max(0, Math.min(2, s.lane + delta));
    if (next !== s.lane) {
      s.lane = next;
      soundEngine.playClick();
    }
  };

  const triggerJump = () => {
    const s = simRef.current;
    if (!s || phase !== 'playing') return;
    if (s.y <= 0.02) {
      s.vy = 11.4;
      soundEngine.playMemoryNote(1);
    }
  };

  const triggerSlowMo = () => {
    if (slowMoLeft <= 0 || slowActive || phase !== 'playing' || !simRef.current) return;
    soundEngine.playEcho();
    setSlowMoLeft((c) => c - 1);
    setSlowActive(true);
    simRef.current.slowFactor = 0.55;
    clearTimeout(slowTimerRef.current);
    slowTimerRef.current = setTimeout(() => {
      if (simRef.current) simRef.current.slowFactor = 1;
      setSlowActive(false);
    }, 3500);
  };

  useEffect(() => {
    if (phase !== 'playing' || !containerRef.current) return;
    const container = containerRef.current;

    const { scene, camera, renderer, dispose } = createThreeViewport(container, {
      graphicsQuality,
      fov: 54,
      fogNear: 26,
      fogFar: 90,
      cameraPos: [0, 5.2, 8.5],
      shadowExtent: 22,
    });

    // Textured Stone Campus Promenade Track & Lush Grass Lawn
    const road = new THREE.Mesh(
      new THREE.BoxGeometry(10.5, 0.3, COURSE_LENGTH + 60),
      makeMaterial(0xffffff, getStonePavingPBR(3, 60))
    );
    road.position.set(0, -0.15, -COURSE_LENGTH / 2);
    road.receiveShadow = true;
    scene.add(road);

    const lawn = new THREE.Mesh(
      new THREE.PlaneGeometry(80, COURSE_LENGTH + 80),
      makeMaterial(0xffffff, getGrassPBR(18))
    );
    lawn.rotation.x = -Math.PI / 2;
    lawn.position.set(0, -0.02, -COURSE_LENGTH / 2);
    lawn.receiveShadow = true;
    scene.add(lawn);

    // Instanced Trees, Streetlights & Benches along the Campus Promenade
    const treePositions = [];
    const lightPositions = [];
    const benchPositions = [];
    for (let z = 12; z < COURSE_LENGTH; z += 20) {
      treePositions.push([-8.5, -z, 1.05], [8.5, -z, 1.0]);
      lightPositions.push([-5.8, -z], [5.8, -z]);
      if (z % 40 === 12) benchPositions.push([-6.5, -z - 6, Math.PI / 2], [6.5, -z - 6, -Math.PI / 2]);
    }
    createInstancedTrees(scene, treePositions);
    createInstancedStreetlights(scene, lightPositions, true);
    createInstancedBenches(scene, benchPositions);

    // Finish Arch at Exam Hall
    const archMat = makeMaterial(0x527d69);
    [-4.2, 4.2].forEach((ax) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.7, 4.4, 0.7), archMat);
      post.position.set(ax, 2.2, -COURSE_LENGTH);
      scene.add(post);
    });
    const banner = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.0, 0.6), makeMaterial(0xe8b77c));
    banner.position.set(0, 4.2, -COURSE_LENGTH);
    scene.add(banner);

    // Obstacle Meshes & Collectible Doc Meshes
    const s = simRef.current;
    const obsMeshes = s.obstacles.map((ob) => {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.85, ob.type === 'barrier' ? 1.05 : 1.35, 1.0),
        makeMaterial(ob.type === 'barrier' ? 0xd99a83 : 0xa8cbe8, { roughness: 0.6 })
      );
      mesh.position.set(LANES[ob.lane], ob.type === 'barrier' ? 0.525 : 0.675, -ob.z);
      mesh.castShadow = true;
      scene.add(mesh);
      return { ob, mesh };
    });

    const docMeshes = s.docs.map((doc) => {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.95, 0.16),
        makeMaterial(0xe8b77c, { emissive: 0xe8b77c, emissiveIntensity: 0.25 })
      );
      mesh.position.set(LANES[doc.lane], 1.1, -doc.z);
      mesh.castShadow = true;
      scene.add(mesh);
      return { doc, mesh };
    });

    // Student Avatar
    const student = createStudentCharacter3D(avatarId);
    student.group.rotation.y = Math.PI; // Face forward (-Z)
    scene.add(student.group);

    const onKey = (e) => {
      const k = e.key.toLowerCase();
      if (e.key === 'ArrowLeft' || k === 'a') shiftLane(-1);
      else if (e.key === 'ArrowRight' || k === 'd') shiftLane(1);
      else if (e.code === 'Space' || e.key === 'ArrowUp' || k === 'w') {
        e.preventDefault();
        triggerJump();
      } else if (k === 's') {
        triggerSlowMo();
      }
    };
    window.addEventListener('keydown', onKey);

    let rafId;
    let lastTs = performance.now();

    const loop = (now) => {
      const dt = Math.min(0.04, (now - lastTs) / 1000);
      lastTs = now;
      const st = simRef.current;
      if (!st) return;

      st.timeLeft = Math.max(0, st.timeLeft - dt);
      if (st.timeLeft <= 0) {
        soundEngine.playIncorrect();
        setWon(false);
        setPhase('result');
        return;
      }

      const effDt = dt * st.slowFactor;
      st.speed = Math.min(21, 14.5 + st.z * 0.012);
      st.z += st.speed * effDt;

      // Smooth lane X + Jump Y
      const targetX = LANES[st.lane];
      st.x += (targetX - st.x) * Math.min(1, dt * 14);
      if (st.y > 0 || st.vy > 0) {
        st.vy -= 29 * dt;
        st.y = Math.max(0, st.y + st.vy * dt);
        if (st.y === 0) st.vy = 0;
      }

      if (st.invuln > 0) st.invuln = Math.max(0, st.invuln - dt);

      student.group.position.set(st.x, st.y, -st.z);
      st.stride += effDt * 15;
      student.leftLeg.rotation.x = st.y > 0.1 ? 0.5 : Math.sin(st.stride) * 0.65;
      student.rightLeg.rotation.x = st.y > 0.1 ? -0.4 : -Math.sin(st.stride) * 0.65;
      student.group.visible = st.invuln <= 0 || Math.floor(now / 80) % 2 === 0;

      // Follow Camera
      camera.position.set(st.x * 0.45, 5.2, -st.z + 8.6);
      camera.lookAt(st.x * 0.5, 1.5, -st.z - 8);

      // Collisions
      if (st.invuln <= 0) {
        for (const { ob } of obsMeshes) {
          if (Math.abs(ob.z - st.z) < 1.0 && Math.abs(LANES[ob.lane] - st.x) < 1.15 && st.y < 1.05) {
            soundEngine.playIncorrect();
            st.hearts -= 1;
            st.invuln = 1.1;
            if (st.hearts <= 0) {
              setHud({ distance: Math.round(st.z), docs: st.docsCollected, timeLeft: Math.ceil(st.timeLeft), hearts: 0 });
              setWon(false);
              setPhase('result');
              return;
            }
          }
        }
      }

      docMeshes.forEach(({ doc, mesh }) => {
        mesh.rotation.y += dt * 2.5;
        if (!doc.collected && Math.abs(doc.z - st.z) < 1.3 && Math.abs(LANES[doc.lane] - st.x) < 1.3) {
          doc.collected = true;
          mesh.visible = false;
          st.docsCollected += 1;
          soundEngine.playXp();
        }
      });

      if (st.z >= COURSE_LENGTH) {
        soundEngine.playCorrect();
        setHud({ distance: COURSE_LENGTH, docs: st.docsCollected, timeLeft: Math.ceil(st.timeLeft), hearts: st.hearts });
        setWon(true);
        setPhase('result');
        return;
      }

      setHud({
        distance: Math.round(st.z),
        docs: st.docsCollected,
        timeLeft: Math.ceil(st.timeLeft),
        hearts: st.hearts,
      });

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKey);
      dispose();
    };
  }, [phase, avatarId, graphicsQuality]);

  const finalScore = hud.distance + hud.docs * 35 + (won ? hud.timeLeft * 10 : 0);
  const skillPoints = 12 + Math.round(finalScore / 85);
  const xpEarned = 50 + Math.round(finalScore / 15);
  const coinsEarned = 35 + hud.docs * 4 + (won ? 45 : 0);

  return (
    <GameShell
      title="Deadline Rush"
      subtitle="Mission 04 · Central Library Promenade"
      accentColor="#8C4730"
      softColor="#FBF0EC"
      phase={phase}
      instructions={`Sprint ${COURSE_LENGTH}m to the Exam Hall before the ${COURSE_SECONDS}s timer expires. Dodge barriers across three lanes and collect missing assignment documents!`}
      controlsText="A / D or Left / Right Arrows to switch lanes · Space / Up to Jump · S for Reflexes Slow-Motion."
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700 }}>
          <span>{hud.distance}/{COURSE_LENGTH}m</span>
          <span>Docs {hud.docs}</span>
          <span>Shields {hud.hearts}</span>
          <span style={{ color: hud.timeLeft <= 10 ? '#8C4730' : '#24342F' }}>{hud.timeLeft}s</span>
        </div>
      }
      headerActions={
        <button type="button" className="btn btn-secondary btn-sm" disabled={slowMoLeft <= 0 || slowActive} onClick={triggerSlowMo}>
          {slowActive ? 'Slow-Mo Active' : `Slow-Mo (${slowMoLeft})`}
        </button>
      }
      resultSummary={{
        won,
        headline: won ? 'Documents Delivered Before Deadline!' : 'Stopped Short of the Exam Hall!',
        detail: `Covered ${hud.distance}m and recovered ${hud.docs} assignment documents.`,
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div ref={containerRef} style={{ width: '100%', height: 390, borderRadius: 18, overflow: 'hidden', border: '1.5px solid rgba(36,52,47,0.14)' }} />
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => shiftLane(-1)}>Lane Left (A)</button>
          <button type="button" className="btn btn-primary btn-sm" onClick={triggerJump}>Jump (Space)</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => shiftLane(1)}>Lane Right (D)</button>
        </div>
      </div>
    </GameShell>
  );
}
