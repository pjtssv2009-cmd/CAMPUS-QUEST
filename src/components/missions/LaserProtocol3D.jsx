import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { createThreeViewport } from '../../engine/threeUtils';
import { makeGlassMaterial, makeMaterial } from '../../engine/builders3d';
import { getConcretePBR, getStonePavingPBR } from '../../engine/textures';
import { GameShell } from '../GameShell';
import { soundEngine } from '../../audio/soundEngine';

// Mirror states: '/' (slash: N<->W, S<->E) vs '\' (backslash: N<->E, S<->W)
//Wait carefully verify reflection math for grid (r = row/z, c = col/x):
// Directions: 0=North(dr=-1,dc=0), 1=East(dr=0,dc=1), 2=South(dr=1,dc=0), 3=West(dr=0,dc=-1)
// Slash '/': incoming moving East(1) hits '/' -> goes North(0)! Incoming moving South(2) -> goes West(3)!
// Incoming moving North(0) -> goes East(1)! Incoming moving West(3) -> goes South(2)!
// Formula for '/': dir ^ 1! Check: 1^1=0 (E->N), 0^1=1 (N->E), 2^1=3 (S->W), 3^1=2 (W->S).
// Backslash '\': incoming moving East(1) -> goes South(2)! South(2) -> goes East(1)!
// Incoming moving North(0) -> goes West(3)! West(3) -> goes North(0)!
// Formula for '\': 3 - dir! Check: 3-1=2 (E->S), 3-2=1 (S->E), 3-0=3 (N->W), 3-3=0 (W->N).

export const LASER_LEVELS = [
  {
    name: 'Layout 1 · Dual Prism Lab (5×5)',
    size: 5,
    emitter: { r: 2, c: 0, dir: 1 }, // East
    obstacles: [[1, 1], [3, 3]],
    receivers: [[0, 4]],
    mirrors: [
      { id: 'm1', r: 2, c: 2, kind: '\\', sol: '/' },
      { id: 'm2', r: 0, c: 2, kind: '\\', sol: '/' },
    ],
  },
  {
    name: 'Layout 2 · Split Optics Chamber (5×5)',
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
    name: 'Layout 3 · Resonance Vault (6×6)',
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
  const dirs = [
    [-1, 0], // N
    [0, 1],  // E
    [1, 0],  // S
    [0, -1], // W
  ];
  const obsSet = new Set(level.obstacles.map(([r, c]) => `${r},${c}`));
  const recSet = new Set(level.receivers.map(([r, c]) => `${r},${c}`));
  const mirrorMap = new Map();
  level.mirrors.forEach((m) => {
    mirrorMap.set(`${m.r},${m.c}`, mirrorStates[m.id] || m.kind);
  });

  let r = level.emitter.r;
  let c = level.emitter.c;
  let dir = level.emitter.dir;
  const points = [[r, c]];
  const poweredReceivers = new Set();
  const visited = new Set();

  for (let step = 0; step < 50; step++) {
    const stateKey = `${r},${c},${dir}`;
    if (visited.has(stateKey)) break;
    visited.add(stateKey);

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
    if (mKind) {
      dir = mKind === '/' ? dir ^ 1 : 3 - dir;
    }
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
  const [hintsLeft, setHintsLeft] = useState(fusionBonuses.circuitHintCharges);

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
    setHintsLeft(fusionBonuses.circuitHintCharges);
    initLevel(0);
    setPhase('playing');
  };

  const trace = useMemo(() => traceLaser(level, mirrorStates), [level, mirrorStates]);

  const toggleMirror = (id) => {
    if (phase !== 'playing' || trace.solved) return;
    soundEngine.playClick();
    const nextMap = {
      ...mirrorStates,
      [id]: mirrorStates[id] === '/' ? '\\' : '/',
    };
    setMirrorStates(nextMap);
    const nextMoves = moves + 1;
    setMoves(nextMoves);

    const check = traceLaser(level, nextMap);
    if (check.solved) {
      soundEngine.playCorrect();
      const lvlPts = Math.max(100, 250 - nextMoves * 8);
      setScore((s) => s + lvlPts);
      setTimeout(() => {
        if (levelIdx + 1 >= LASER_LEVELS.length) {
          setPhase('result');
        } else {
          const nl = levelIdx + 1;
          setLevelIdx(nl);
          initLevel(nl);
        }
      }, 850);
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
      }, 850);
    }
  };

  // Three.js 3D Laboratory Scene
  useEffect(() => {
    if (phase !== 'playing' || !containerRef.current) return;
    const container = containerRef.current;

    const { scene, camera, renderer, dispose } = createThreeViewport(container, {
      graphicsQuality,
      fov: 42,
      fogNear: 28,
      fogFar: 80,
      cameraPos: [0, 12.5, 11.5],
      shadowExtent: 14,
    });
    camera.lookAt(0, 0.5, 0);

    const cellStep = 2.0;
    const offset = ((level.size - 1) * cellStep) / 2;
    const toWorld = (r, c) => [c * cellStep - offset, r * cellStep - offset];

    // Lab Metal Optical Bench + Stone Floor + Glass Perimeter Walls
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(level.size * cellStep + 3.2, 0.5, level.size * cellStep + 3.2),
      makeMaterial(0xffffff, getConcretePBR('#ECEAE1', 2, 2))
    );
    floor.position.y = -0.25;
    floor.receiveShadow = true;
    scene.add(floor);

    // Glass Laboratory Walls & Metal Frame Columns
    const labSpan = level.size * cellStep + 2.8;
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(labSpan, 3.8, 0.25),
      makeGlassMaterial(0xd9f2ff, 0.55)
    );
    backWall.position.set(0, 1.9, -labSpan / 2);
    scene.add(backWall);

    // Laboratory Scientific Equipment Console on back wall
    const labBench = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.9, 1.1),
      makeMaterial(0x566560, { metalness: 0.55, roughness: 0.35 })
    );
    labBench.position.set(-2.5, 0.45, -labSpan / 2 + 0.7);
    const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.65, 12), makeMaterial(0x2e648f));
    scope.position.set(-2.5, 1.2, -labSpan / 2 + 0.7);
    scene.add(labBench, scope);

    const tileMat = makeMaterial(0xffffff, getStonePavingPBR(1, 1));
    for (let r = 0; r < level.size; r++) {
      for (let c = 0; c < level.size; c++) {
        const [wx, wz] = toWorld(r, c);
        const pad = new THREE.Mesh(
          new THREE.BoxGeometry(1.82, 0.08, 1.82),
          tileMat
        );
        pad.position.set(wx, 0.04, wz);
        pad.receiveShadow = true;
        scene.add(pad);
      }
    }

    // Laser Emitter
    const [ex, ez] = toWorld(level.emitter.r, level.emitter.c);
    const emitterGroup = new THREE.Group();
    const emBase = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.75, 0.7, 16), makeMaterial(0x527d69, { metalness: 0.4 }));
    emBase.position.y = 0.35;
    emBase.castShadow = true;
    const emNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.65, 12), makeMaterial(0x24342f, { metalness: 0.6 }));
    emNozzle.rotation.z = Math.PI / 2;
    emNozzle.position.set(0.55, 0.65, 0);
    emitterGroup.add(emBase, emNozzle);
    emitterGroup.position.set(ex, 0, ez);
    scene.add(emitterGroup);

    // Obstacles (Heavy Concrete & Metal Pillars)
    level.obstacles.forEach(([r, c]) => {
      const [ox, oz] = toWorld(r, c);
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 1.65, 1.4),
        makeMaterial(0x6c7c76, { roughness: 0.6, metalness: 0.25 })
      );
      pillar.position.set(ox, 0.825, oz);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      scene.add(pillar);
    });

    // Receivers
    const receiverMeshes = [];
    level.receivers.forEach(([r, c]) => {
      const [rx, rz] = toWorld(r, c);
      const powered = trace.poweredReceivers.has(`${r},${c}`);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.72, 0.5, 16), makeMaterial(0x5d6e68, { metalness: 0.5 }));
      base.position.set(rx, 0.25, rz);
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.45, 0),
        makeMaterial(powered ? 0x527d69 : 0xcbc7bc, {
          emissive: powered ? 0x74c69d : 0x000000,
          emissiveIntensity: powered ? 0.95 : 0,
          roughness: 0.2,
        })
      );
      crystal.position.set(rx, 0.95, rz);
      crystal.castShadow = true;
      scene.add(base, crystal);
      receiverMeshes.push(crystal);
    });

    // Rotatable 3D Mirrors (Click Targets)
    const mirrorTargets = [];
    const glassMat = makeGlassMaterial(0xdbeeff, 0.85);
    const frameMat = makeMaterial(0x2e648f, { metalness: 0.5, roughness: 0.35 });

    level.mirrors.forEach((m) => {
      const [mx, mz] = toWorld(m.r, m.c);
      const mGroup = new THREE.Group();
      mGroup.position.set(mx, 0, mz);
      mGroup.userData = { mirrorId: m.id };

      const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.26, 16), makeMaterial(0xe4e1d6));
      pedestal.position.y = 0.13;
      const plate = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.95, 0.14), glassMat);
      plate.position.y = 0.68;
      plate.castShadow = true;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.04, 0.08), frameMat);
      frame.position.y = 0.68;

      const kind = mirrorStates[m.id] || m.kind;
      // '/' means slope +45deg in (X,Z): angle = -Math.PI/4; '\' means +Math.PI/4
      const rotAngle = kind === '/' ? Math.PI / 4 : -Math.PI / 4;
      plate.rotation.y = rotAngle;
      frame.rotation.y = rotAngle;

      mGroup.add(pedestal, frame, plate);
      scene.add(mGroup);
      mirrorTargets.push(mGroup);
    });

    // Render 3D Laser Beam Segments
    const beamMat = makeMaterial(0xd96b4e, { emissive: 0xe76f51, emissiveIntensity: 1.2, roughness: 0.15 });
    for (let i = 0; i < trace.points.length - 1; i++) {
      const [r1, c1] = trace.points[i];
      const [r2, c2] = trace.points[i + 1];
      const [x1, z1] = toWorld(r1, c1);
      const [x2, z2] = toWorld(r2, c2);
      const segLen = Math.hypot(x2 - x1, z2 - z1);
      if (segLen < 0.05) continue;

      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, segLen, 10), beamMat);
      beam.position.set((x1 + x2) / 2, 0.65, (z1 + z2) / 2);
      beam.rotation.x = Math.PI / 2;
      beam.rotation.z = -Math.atan2(x2 - x1, z2 - z1);
      scene.add(beam);
    }

    // Raycaster for Mirror Clicks
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const onClick = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(mirrorTargets, true);
      if (hits.length > 0) {
        let cur = hits[0].object;
        while (cur && !cur.userData?.mirrorId) cur = cur.parent;
        if (cur?.userData?.mirrorId) {
          toggleMirror(cur.userData.mirrorId);
        }
      }
    };
    renderer.domElement.addEventListener('click', onClick);
    renderer.domElement.style.cursor = 'pointer';

    let rafId;
    const animate = () => {
      receiverMeshes.forEach((c) => {
        c.rotation.y += 0.02;
      });
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('click', onClick);
      dispose();
    };
  }, [phase, level, mirrorStates, trace, graphicsQuality]);

  const skillPoints = 14 + Math.round(score / 60);
  const xpEarned = 65 + Math.round(score / 10);
  const coinsEarned = 50 + LASER_LEVELS.length * 15;

  return (
    <GameShell
      title="Laser Protocol"
      subtitle="Mission 01 · Innovation Laboratory"
      accentColor="#5C569E"
      softColor="#F1F0FA"
      phase={phase}
      instructions="Click the 3D angled glass mirrors inside the Innovation Lab to rotate them and bounce the laser beam around obstacles into the energy crystal receiver."
      controlsText="Click any 3D mirror on the lab table to toggle its reflection angle. Logic Skill Fusion unlocks Mirror Hints."
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700 }}>
          <span>{level.name}</span>
          <span>Moves {moves}</span>
        </div>
      }
      headerActions={
        <button type="button" className="btn btn-secondary btn-sm" disabled={hintsLeft <= 0 || trace.solved} onClick={handleHint}>
          Logic Hint ({hintsLeft})
        </button>
      }
      resultSummary={{
        won: true,
        headline: 'Innovation Laboratory Unlocked!',
        detail: `Aligned all 3 optical laser grids in ${moves} rotations.`,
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div ref={containerRef} style={{ width: '100%', height: 420, borderRadius: 18, overflow: 'hidden', border: '1.5px solid rgba(36,52,47,0.14)' }} />
        <div style={{ textAlign: 'center', fontSize: '0.85rem', fontWeight: 700, color: trace.solved ? '#3C6A44' : '#5A6B65' }}>
          {trace.solved ? 'Receiver Energized! Loading next optics layout...' : 'Click 3D mirrors to route the laser beam to the crystal receiver.'}
        </div>
      </div>
    </GameShell>
  );
}
