import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { createOrthoViewport } from '../../engine/threeUtils';
import { makeGlassMaterial, makeMaterial } from '../../engine/builders3d';
import { getConcretePBR, getStonePavingPBR } from '../../engine/textures';
import { GameShell } from '../GameShell';
import { soundEngine } from '../../audio/soundEngine';

export const LASER_LEVELS = [
  {
    name: 'Level 1 · Dual Prism Intro',
    size: 5,
    emitter: { r: 2, c: 0, dir: 1 },
    obstacles: [[1, 1], [3, 3]],
    receivers: [[0, 4]],
    mirrors: [
      { id: 'm1', r: 2, c: 2, kind: '\\', sol: '/' },
      { id: 'm2', r: 0, c: 2, kind: '\\', sol: '/' },
    ],
  },
  {
    name: 'Level 2 · Split Optics',
    size: 5,
    emitter: { r: 4, c: 0, dir: 1 },
    obstacles: [[4, 3], [2, 1], [1, 3]],
    receivers: [[0, 4]],
    mirrors: [
      { id: 'm1', r: 4, c: 2, kind: '\\', sol: '/' },
      { id: 'm2', r: 2, c: 2, kind: '\\', sol: '/' },
      { id: 'm3', r: 2, c: 4, kind: '\\', sol: '/' },
    ],
  },
  {
    name: 'Level 3 · Resonance Vault',
    size: 6,
    emitter: { r: 3, c: 0, dir: 1 },
    obstacles: [[3, 3], [1, 1], [4, 3], [0, 3]],
    receivers: [[5, 5]],
    mirrors: [
      { id: 'm1', r: 3, c: 2, kind: '/', sol: '\\' },
      { id: 'm2', r: 5, c: 2, kind: '/', sol: '\\' },
      { id: 'm3', r: 5, c: 4, kind: '\\', sol: '/' },
      { id: 'm4', r: 1, c: 4, kind: '\\', sol: '/' },
      { id: 'm5', r: 1, c: 5, kind: '/', sol: '\\' },
    ],
  },
];

export function traceLaser(level, mirrorStates) {
  const dirs = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  const obsSet = new Set(level.obstacles.map(([r, c]) => `${r},${c}`));
  const recSet = new Set(level.receivers.map(([r, c]) => `${r},${c}`));
  const mirrorMap = new Map();
  level.mirrors.forEach((m) => mirrorMap.set(`${m.r},${m.c}`, mirrorStates[m.id] || m.kind));

  let r = level.emitter.r;
  let c = level.emitter.c;
  let dir = level.emitter.dir;
  const points = [[r, c]];
  const poweredReceivers = new Set();
  const visited = new Set();

  for (let step = 0; step < 50; step++) {
    const sk = `${r},${c},${dir}`;
    if (visited.has(sk)) break;
    visited.add(sk);

    const [dr, dc] = dirs[dir];
    const nr = r + dr;
    const nc = c + dc;
    if (nr < 0 || nr >= level.size || nc < 0 || nc >= level.size) {
      points.push([r + dr * 0.45, c + dc * 0.45]);
      break;
    }

    const cellKey = `${nr},${nc}`;
    if (obsSet.has(cellKey)) {
      points.push([nr - dr * 0.35, nc - dc * 0.35]);
      break;
    }

    points.push([nr, nc]);
    r = nr;
    c = nc;

    if (recSet.has(cellKey)) {
      poweredReceivers.add(cellKey);
      break;
    }

    const mKind = mirrorMap.get(cellKey);
    if (mKind) dir = mKind === '/' ? dir ^ 1 : 3 - dir;
  }

  return {
    points,
    poweredReceivers,
    solved: level.receivers.every(([rr, cc]) => poweredReceivers.has(`${rr},${cc}`)),
  };
}

export function LaserProtocol3D({ fusionBonuses, graphicsQuality, onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [levelIdx, setLevelIdx] = useState(0);
  const [mirrorStates, setMirrorStates] = useState({});
  const [moves, setMoves] = useState(0);
  const [score, setScore] = useState(0);
  const [hintsLeft, setHintsLeft] = useState(Math.max(1, fusionBonuses.circuitHintCharges));
  const [hoveredId, setHoveredId] = useState(null);

  const containerRef = useRef(null);
  const level = LASER_LEVELS[levelIdx];

  const initLevel = (idx) => {
    const lvl = LASER_LEVELS[idx];
    const map = {};
    lvl.mirrors.forEach((m) => {
      map[m.id] = m.kind;
    });
    setMirrorStates(map);
  };

  const handleStart = () => {
    soundEngine.playClick();
    setLevelIdx(0);
    setMoves(0);
    setScore(0);
    setHintsLeft(Math.max(1, fusionBonuses.circuitHintCharges));
    initLevel(0);
    setPhase('playing');
  };

  const trace = useMemo(() => traceLaser(level, mirrorStates), [level, mirrorStates]);

  const toggleMirror = (id) => {
    if (phase !== 'playing' || trace.solved) return;
    soundEngine.playClick();
    const nextMap = { ...mirrorStates, [id]: mirrorStates[id] === '/' ? '\\' : '/' };
    setMirrorStates(nextMap);
    const nextMoves = moves + 1;
    setMoves(nextMoves);

    const check = traceLaser(level, nextMap);
    if (check.solved) {
      soundEngine.playCorrect();
      const lvlPts = Math.max(100, 260 - nextMoves * 8);
      setScore((s) => s + lvlPts);
      setTimeout(() => {
        if (levelIdx + 1 >= LASER_LEVELS.length) setPhase('result');
        else {
          const nl = levelIdx + 1;
          setLevelIdx(nl);
          initLevel(nl);
        }
      }, 900);
    }
  };

  const handleHint = () => {
    if (hintsLeft <= 0 || trace.solved) return;
    const unaligned = level.mirrors.find((m) => mirrorStates[m.id] !== m.sol);
    if (!unaligned) return;
    soundEngine.playEcho();
    setHintsLeft((h) => h - 1);
    const nextMap = { ...mirrorStates, [unaligned.id]: unaligned.sol };
    setMirrorStates(nextMap);
    const check = traceLaser(level, nextMap);
    if (check.solved) {
      soundEngine.playCorrect();
      setScore((s) => s + 180);
      setTimeout(() => {
        if (levelIdx + 1 >= LASER_LEVELS.length) setPhase('result');
        else {
          const nl = levelIdx + 1;
          setLevelIdx(nl);
          initLevel(nl);
        }
      }, 900);
    }
  };

  useEffect(() => {
    if (phase !== 'playing' || !containerRef.current) return;
    const container = containerRef.current;

    const { scene, camera, renderer, dispose } = createOrthoViewport(container, {
      graphicsQuality,
      frustumSize: level.size === 6 ? 15.5 : 13.5,
      cameraPos: [14, 15, 14],
      lookAt: [0, 0.2, 0],
      shadowExtent: 16,
    });

    const cellStep = 2.0;
    const offset = ((level.size - 1) * cellStep) / 2;
    const toWorld = (r, c) => [c * cellStep - offset, r * cellStep - offset];

    // Beveled Lab Optical Table
    const tableSpan = level.size * cellStep + 2.4;
    const tableBase = new THREE.Mesh(
      new THREE.BoxGeometry(tableSpan, 0.7, tableSpan),
      makeMaterial(0xffffff, getConcretePBR('#E8E5DB', 2, 2))
    );
    tableBase.position.y = -0.35;
    tableBase.receiveShadow = true;
    scene.add(tableBase);

    // Back Glass Lab Wall + Equipment Console
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(tableSpan, 3.2, 0.24),
      makeGlassMaterial(0xd9f2ff, 0.48)
    );
    backWall.position.set(0, 1.6, -tableSpan / 2 + 0.12);
    scene.add(backWall);

    const tileMat = makeMaterial(0xffffff, getStonePavingPBR(1, 1));
    for (let r = 0; r < level.size; r++) {
      for (let c = 0; c < level.size; c++) {
        const [wx, wz] = toWorld(r, c);
        const pad = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.08, 1.82), tileMat);
        pad.position.set(wx, 0.04, wz);
        pad.receiveShadow = true;
        scene.add(pad);
      }
    }

    // Laser Emitter
    const [ex, ez] = toWorld(level.emitter.r, level.emitter.c);
    const emGroup = new THREE.Group();
    const emBase = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.75, 0.65, 16), makeMaterial(0x527d69, { metalness: 0.45 }));
    emBase.position.y = 0.325;
    emBase.castShadow = true;
    const emBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.7, 12), makeMaterial(0x24342f, { metalness: 0.65 }));
    emBarrel.rotation.z = Math.PI / 2;
    emBarrel.position.set(0.55, 0.65, 0);
    emGroup.add(emBase, emBarrel);
    emGroup.position.set(ex, 0, ez);
    scene.add(emGroup);

    // Solid Obstacles
    const obsMat = makeMaterial(0x5d6d68, { roughness: 0.55, metalness: 0.25 });
    level.obstacles.forEach(([r, c]) => {
      const [ox, oz] = toWorld(r, c);
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.55, 1.45), obsMat);
      pillar.position.set(ox, 0.775, oz);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      scene.add(pillar);
    });

    // Crystal Receivers
    const crystals = [];
    level.receivers.forEach(([r, c]) => {
      const [rx, rz] = toWorld(r, c);
      const powered = trace.poweredReceivers.has(`${r},${c}`);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.74, 0.45, 16), makeMaterial(0x566560, { metalness: 0.5 }));
      base.position.set(rx, 0.225, rz);
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.48, 0),
        makeMaterial(powered ? 0x36845b : 0xcbc7bc, {
          emissive: powered ? 0x52c488 : 0x000000,
          emissiveIntensity: powered ? 0.95 : 0,
          roughness: 0.15,
        })
      );
      crystal.position.set(rx, 0.98, rz);
      crystal.castShadow = true;
      scene.add(base, crystal);
      crystals.push(crystal);
    });

    // Rotatable Mirrors with Hover Highlight Rings
    const mirrorTargets = [];
    const glassMat = makeGlassMaterial(0xdbeeff, 0.88);
    level.mirrors.forEach((m) => {
      const [mx, mz] = toWorld(m.r, m.c);
      const mGroup = new THREE.Group();
      mGroup.position.set(mx, 0, mz);
      mGroup.userData = { mirrorId: m.id };

      const isHov = hoveredId === m.id;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.7, 0.85, 24),
        makeMaterial(isHov ? 0xe9b949 : 0xa8cbe8, { emissive: isHov ? 0xe9b949 : 0x000000, emissiveIntensity: isHov ? 0.5 : 0 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.09;

      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.64, 0.22, 16), makeMaterial(0xffffff));
      pedestal.position.y = 0.12;

      const kind = mirrorStates[m.id] || m.kind;
      const rotAngle = kind === '/' ? Math.PI / 4 : -Math.PI / 4;

      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(1.66, 1.04, 0.12),
        makeMaterial(isHov ? 0xe9b949 : 0x2e648f, { metalness: 0.5, roughness: 0.35 })
      );
      frame.position.y = 0.68;
      frame.rotation.y = rotAngle;

      const plate = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.92, 0.16), glassMat);
      plate.position.y = 0.68;
      plate.rotation.y = rotAngle;
      plate.castShadow = true;

      mGroup.add(ring, pedestal, frame, plate);
      scene.add(mGroup);
      mirrorTargets.push(mGroup);
    });

    // Laser Beam + Animated Photon Pulses
    const beamMat = makeMaterial(0xe76f51, { emissive: 0xe76f51, emissiveIntensity: 1.15, roughness: 0.15 });
    const worldPts = trace.points.map(([r, c]) => {
      const [wx, wz] = toWorld(r, c);
      return new THREE.Vector3(wx, 0.65, wz);
    });

    for (let i = 0; i < worldPts.length - 1; i++) {
      const p1 = worldPts[i];
      const p2 = worldPts[i + 1];
      const len = p1.distanceTo(p2);
      if (len < 0.05) continue;
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, len, 10), beamMat);
      beam.position.copy(p1).add(p2).multiplyScalar(0.5);
      beam.rotation.x = Math.PI / 2;
      beam.rotation.z = -Math.atan2(p2.x - p1.x, p2.z - p1.z);
      scene.add(beam);
    }

    const pulseOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 10),
      makeMaterial(0xffe09d, { emissive: 0xe9b949, emissiveIntensity: 1.2 })
    );
    scene.add(pulseOrb);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const getHitMirror = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(mirrorTargets, true);
      if (hits.length === 0) return null;
      let cur = hits[0].object;
      while (cur && !cur.userData?.mirrorId) cur = cur.parent;
      return cur?.userData?.mirrorId || null;
    };

    const onMove = (e) => {
      const id = getHitMirror(e);
      setHoveredId((prev) => (prev === id ? prev : id));
      renderer.domElement.style.cursor = id ? 'pointer' : 'default';
    };

    const onClick = (e) => {
      const id = getHitMirror(e);
      if (id) toggleMirror(id);
    };

    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('click', onClick);

    let rafId;
    const animate = (now) => {
      crystals.forEach((cr) => {
        cr.rotation.y += 0.025;
      });
      if (worldPts.length >= 2) {
        const segCount = worldPts.length - 1;
        const progress = ((now * 0.0018) % 1) * segCount;
        const segIdx = Math.min(segCount - 1, Math.floor(progress));
        const t = progress - segIdx;
        pulseOrb.position.lerpVectors(worldPts[segIdx], worldPts[segIdx + 1], t);
      }
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('pointermove', onMove);
      renderer.domElement.removeEventListener('click', onClick);
      dispose();
    };
  }, [phase, level, mirrorStates, trace, hoveredId, graphicsQuality]);

  const skillPoints = 14 + Math.round(score / 60);
  const xpEarned = 65 + Math.round(score / 10);
  const coinsEarned = 50 + LASER_LEVELS.length * 15;

  return (
    <GameShell
      title="Laser Protocol"
      levelLabel={level.name}
      objective="Rotate mirrors to route the laser beam into the crystal receiver"
      tutorialType="click-rotate"
      accentColor="#5C569E"
      phase={phase}
      instructions="Click any angled glass mirror on the 2.5D laboratory board to rotate it by 90 degrees and guide the laser beam into the crystal receiver."
      controlsText="Click any 3D mirror to rotate 90° · Avoid solid pillars · Power the receiver crystal."
      headerStats={
        <span style={{ fontSize: '0.84rem', fontWeight: 700, color: '#24342F' }}>
          Level {levelIdx + 1}/{LASER_LEVELS.length} · Moves {moves}
        </span>
      }
      hintAction={
        <button type="button" className="btn btn-secondary btn-sm" disabled={hintsLeft <= 0 || trace.solved} onClick={handleHint}>
          Hint ({hintsLeft})
        </button>
      }
      resultSummary={{
        won: true,
        headline: 'Innovation Laboratory Unlocked!',
        detail: `Aligned all 3 optical laser grids cleanly in ${moves} rotations.`,
        score,
        xp: xpEarned,
        coins: coinsEarned,
        skillPoints,
        skillName: 'Logic',
      }}
      onStart={handleStart}
      onPause={() => setPhase('paused')}
      onResume={() => setPhase('playing')}
      onRestart={handleStart}
      onExit={onExit}
      onCollectAndExit={() =>
        onComplete({
          missionId: 'laser-protocol',
          skillId: 'logic',
          skillPoints,
          xp: xpEarned,
          coins: coinsEarned,
          score,
          won: true,
          achievementIds: ['first-mission', 'laser-architect'],
        })
      }
    >
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
    </GameShell>
  );
}
