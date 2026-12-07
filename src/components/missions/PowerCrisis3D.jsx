import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createThreeViewport } from '../../engine/threeUtils';
import { createUniversityBuilding, makeMaterial } from '../../engine/builders3d';
import { getGrassPBR } from '../../engine/textures';
import { GameShell } from '../GameShell';
import { soundEngine } from '../../audio/soundEngine';

const TOTAL_SUPPLY_MW = 120;

export const GRID_NODES = [
  { id: 'lab', name: 'Innovation Lab', reqMw: 30, critical: true, pos: [-6, -4], accent: '#B9B5E8', initialOn: true },
  { id: 'library', name: 'Central Library', reqMw: 20, critical: true, pos: [6, -4], accent: '#D99A83', initialOn: true },
  { id: 'auditorium', name: 'Auditorium', reqMw: 35, critical: true, pos: [-6, 4.5], accent: '#B9D8B4', initialOn: false },
  { id: 'sports', name: 'Sports Ground', reqMw: 15, critical: true, pos: [6, 4.5], accent: '#A8CBE8', initialOn: true },
  { id: 'stage', name: 'Festival Stage', reqMw: 20, critical: true, pos: [0, -6.5], accent: '#527D69', initialOn: false },
  { id: 'fountain', name: 'Aux Fountain Pump', reqMw: 30, critical: false, pos: [0, 6.2], accent: '#CFCBC2', initialOn: true },
];

export function PowerCrisis3D({ graphicsQuality, onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [switches, setSwitches] = useState(() => {
    const init = {};
    GRID_NODES.forEach((n) => {
      init[n.id] = n.initialOn;
    });
    return init;
  });
  const [moves, setMoves] = useState(0);

  const containerRef = useRef(null);

  const handleStart = () => {
    soundEngine.playClick();
    const init = {};
    GRID_NODES.forEach((n) => {
      init[n.id] = n.initialOn;
    });
    setSwitches(init);
    setMoves(0);
    setPhase('playing');
  };

  const usedMw = GRID_NODES.reduce((sum, n) => sum + (switches[n.id] ? n.reqMw : 0), 0);
  const overloaded = usedMw > TOTAL_SUPPLY_MW;
  const criticalPowered = GRID_NODES.filter((n) => n.critical && switches[n.id]).length;
  const totalCritical = GRID_NODES.filter((n) => n.critical).length;
  const solved = !overloaded && criticalPowered === totalCritical;

  const toggleNode = (id) => {
    if (phase !== 'playing' || solved) return;
    const next = { ...switches, [id]: !switches[id] };
    setSwitches(next);
    setMoves((m) => m + 1);

    const nextUsed = GRID_NODES.reduce((s, n) => s + (next[n.id] ? n.reqMw : 0), 0);
    const nextCrit = GRID_NODES.filter((n) => n.critical && next[n.id]).length;
    if (nextUsed > TOTAL_SUPPLY_MW) {
      soundEngine.playIncorrect();
    } else if (nextCrit === totalCritical) {
      soundEngine.playCorrect();
      setTimeout(() => setPhase('result'), 850);
    } else {
      soundEngine.playClick();
    }
  };

  // Three.js Miniature Campus Power Network
  useEffect(() => {
    if (phase !== 'playing' || !containerRef.current) return;
    const container = containerRef.current;

    const { scene, camera, renderer, dispose } = createThreeViewport(container, {
      graphicsQuality,
      fov: 44,
      fogNear: 28,
      fogFar: 85,
      cameraPos: [0, 14, 15],
      shadowExtent: 16,
    });
    camera.lookAt(0, 0.5, 0);

    // Textured Campus Grass Board
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(19, 0.5, 18),
      makeMaterial(0xffffff, getGrassPBR(5))
    );
    board.position.y = -0.25;
    board.receiveShadow = true;
    scene.add(board);

    // Central Energy Core
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.3, 2.2, 16),
      makeMaterial(overloaded ? 0xd99a83 : 0x527d69, {
        emissive: overloaded ? 0xd99a83 : 0x527d69,
        emissiveIntensity: 0.35,
      })
    );
    core.position.set(0, 1.1, 0);
    core.castShadow = true;
    scene.add(core);

    const clickables = [];
    const flowOrbs = [];

    GRID_NODES.forEach((node) => {
      const isOn = switches[node.id];
      const activeFlow = isOn && !overloaded;

      const built = createUniversityBuilding({
        name: node.name,
        subtitle: `${node.reqMw} MW`,
        width: 2.8,
        height: 2.1,
        depth: 2.4,
        accentHex: node.accent,
        style: node.id === 'stage' ? 'stage' : 'brick-eng',
        restored: activeFlow,
      });
      built.group.position.set(node.pos[0], 0, node.pos[1]);
      built.group.userData = { nodeId: node.id };
      scene.add(built.group);
      clickables.push(built.group);

      // Conduit line from (0,0) to node.pos
      const len = Math.hypot(node.pos[0], node.pos[1]);
      const conduit = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.12, len),
        makeMaterial(activeFlow ? 0xe8b77c : overloaded && isOn ? 0xd99a83 : 0xc6c3b8, {
          emissive: activeFlow ? 0xe8b77c : 0x000000,
          emissiveIntensity: activeFlow ? 0.5 : 0,
        })
      );
      conduit.position.set(node.pos[0] / 2, 0.08, node.pos[1] / 2);
      conduit.rotation.y = Math.atan2(node.pos[0], node.pos[1]);
      scene.add(conduit);

      if (activeFlow) {
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.22, 10, 10),
          makeMaterial(0xffe09d, { emissive: 0xe8b77c, emissiveIntensity: 0.9 })
        );
        scene.add(orb);
        flowOrbs.push({ orb, tx: node.pos[0], tz: node.pos[1], offset: Math.random() });
      }
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onClick = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickables, true);
      if (hits.length > 0) {
        let cur = hits[0].object;
        while (cur && !cur.userData?.nodeId) cur = cur.parent;
        if (cur?.userData?.nodeId) toggleNode(cur.userData.nodeId);
      }
    };
    renderer.domElement.addEventListener('click', onClick);
    renderer.domElement.style.cursor = 'pointer';

    let rafId;
    const animate = (now) => {
      flowOrbs.forEach((f) => {
        const t = ((now * 0.0008 + f.offset) % 1);
        f.orb.position.set(f.tx * t, 0.3, f.tz * t);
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
  }, [phase, switches, overloaded, graphicsQuality]);

  const finalScore = Math.max(100, 320 - moves * 15);
  const skillPoints = 14;
  const xpEarned = 75;
  const coinsEarned = 65;

  return (
    <GameShell
      title="Power Crisis"
      subtitle="Mission 06 · Energy Control Center"
      accentColor="#8D5B20"
      softColor="#FCF4E8"
      phase={phase}
      instructions={`The campus microgrid has a strict ${TOTAL_SUPPLY_MW} MW capacity. Shut off non-critical drains and power all 5 critical campus buildings without overloading the core!`}
      controlsText="Click 3D buildings on the grid map or use the relay switches below to redistribute power."
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700 }}>
          <span style={{ color: overloaded ? '#8C4730' : '#3C6A44' }}>
            Load: {usedMw}/{TOTAL_SUPPLY_MW} MW {overloaded ? '(OVERLOAD!)' : ''}
          </span>
          <span>Critical: {criticalPowered}/{totalCritical}</span>
        </div>
      }
      resultSummary={{
        won: true,
        headline: 'Campus Electricity Restored!',
        detail: `Balanced all 5 critical buildings at ${TOTAL_SUPPLY_MW} MW in ${moves} switch actions.`,
        score: finalScore,
        xp: xpEarned,
        coins: coinsEarned,
        skillPoints,
        skillName: 'Strategy',
      }}
      onStart={handleStart}
      onPause={() => setPhase('paused')}
      onResume={() => setPhase('playing')}
      onRestart={handleStart}
      onExit={onExit}
      onCollectAndExit={() =>
        onComplete({
          missionId: 'power-crisis',
          skillId: 'strategy',
          skillPoints,
          xp: xpEarned,
          coins: coinsEarned,
          score: finalScore,
          won: true,
          achievementIds: ['first-mission', 'grid-balancer'],
        })
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div ref={containerRef} style={{ width: '100%', height: 320, borderRadius: 18, overflow: 'hidden', border: '1.5px solid rgba(36,52,47,0.14)' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {GRID_NODES.map((n) => {
            const on = switches[n.id];
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => toggleNode(n.id)}
                style={{
                  padding: '10px 12px',
                  borderRadius: 12,
                  backgroundColor: on ? (overloaded ? '#FBF0EC' : '#ECF6EA') : '#F5F4EF',
                  border: `1.5px solid ${on ? (overloaded ? '#D99A83' : '#527D69') : 'rgba(36,52,47,0.14)'}`,
                  textAlign: 'left',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                }}
              >
                <div>{n.name} ({n.reqMw} MW)</div>
                <div style={{ fontSize: '0.72rem', color: n.critical ? '#3D6251' : '#8C4730' }}>
                  {n.critical ? 'Critical' : 'Non-Critical'} · {on ? 'ON' : 'OFF'}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </GameShell>
  );
}
