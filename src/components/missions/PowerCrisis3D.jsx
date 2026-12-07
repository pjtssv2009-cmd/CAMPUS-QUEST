import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createOrthoViewport } from '../../engine/threeUtils';
import { createUniversityBuilding, makeMaterial } from '../../engine/builders3d';
import { getGrassPBR } from '../../engine/textures';
import { GameShell } from '../GameShell';
import { soundEngine } from '../../audio/soundEngine';

export const POWER_LEVELS = [
  {
    name: 'Level 1 · North Quad Grid',
    supplyMw: 70,
    nodes: [
      { id: 'lab', name: 'Innovation Lab', reqMw: 30, critical: true, pos: [-5.5, -3.5], accent: '#B9B5E8', initialOn: true },
      { id: 'library', name: 'Library', reqMw: 20, critical: true, pos: [5.5, -3.5], accent: '#A8CBE8', initialOn: false },
      { id: 'stage', name: 'Festival Stage', reqMw: 20, critical: true, pos: [0, -6.2], accent: '#527D69', initialOn: false },
      { id: 'fountain', name: 'Aux Fountain', reqMw: 25, critical: false, pos: [0, 5.5], accent: '#CFCBC2', initialOn: true },
    ],
  },
  {
    name: 'Level 2 · Academic Sector',
    supplyMw: 100,
    nodes: [
      { id: 'lab', name: 'Innovation Lab', reqMw: 25, critical: true, pos: [-6, -4], accent: '#B9B5E8', initialOn: true },
      { id: 'eng', name: 'Engineering', reqMw: 30, critical: true, pos: [6, -4], accent: '#D99A83', initialOn: false },
      { id: 'library', name: 'Library', reqMw: 25, critical: true, pos: [-5.5, 4.5], accent: '#A8CBE8', initialOn: true },
      { id: 'stage', name: 'Festival Stage', reqMw: 20, critical: true, pos: [0, -6.5], accent: '#527D69', initialOn: false },
      { id: 'fountain', name: 'Aux Fountain', reqMw: 30, critical: false, pos: [5.5, 4.5], accent: '#CFCBC2', initialOn: true },
      { id: 'lights', name: 'Billboard Drain', reqMw: 15, critical: false, pos: [0, 6.2], accent: '#CFCBC2', initialOn: true },
    ],
  },
  {
    name: 'Level 3 · Full Campus Grid',
    supplyMw: 120,
    nodes: [
      { id: 'lab', name: 'Innovation Lab', reqMw: 30, critical: true, pos: [-6.5, -4], accent: '#B9B5E8', initialOn: true },
      { id: 'library', name: 'Library', reqMw: 20, critical: true, pos: [6.5, -4], accent: '#A8CBE8', initialOn: true },
      { id: 'auditorium', name: 'Auditorium', reqMw: 35, critical: true, pos: [-6.5, 4.2], accent: '#B9D8B4', initialOn: false },
      { id: 'sports', name: 'Sports Ground', reqMw: 15, critical: true, pos: [6.5, 4.2], accent: '#A8CBE8', initialOn: true },
      { id: 'stage', name: 'Festival Stage', reqMw: 20, critical: true, pos: [0, -6.8], accent: '#527D69', initialOn: false },
      { id: 'fountain', name: 'Aux Fountain', reqMw: 30, critical: false, pos: [-2.2, 6.4], accent: '#CFCBC2', initialOn: true },
      { id: 'heater', name: 'Stadium Heater', reqMw: 25, critical: false, pos: [2.4, 6.4], accent: '#CFCBC2', initialOn: true },
    ],
  },
];

function initSwitchesFor(lvl) {
  const map = {};
  lvl.nodes.forEach((n) => {
    map[n.id] = n.initialOn;
  });
  return map;
}

export function PowerCrisis3D({ graphicsQuality, onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [levelIdx, setLevelIdx] = useState(0);
  const [switches, setSwitches] = useState(() => initSwitchesFor(POWER_LEVELS[0]));
  const [history, setHistory] = useState([]);
  const [moves, setMoves] = useState(0);
  const [score, setScore] = useState(0);

  const containerRef = useRef(null);
  const level = POWER_LEVELS[levelIdx];

  const handleStart = () => {
    soundEngine.playClick();
    setLevelIdx(0);
    setSwitches(initSwitchesFor(POWER_LEVELS[0]));
    setHistory([]);
    setMoves(0);
    setScore(0);
    setPhase('playing');
  };

  const usedMw = level.nodes.reduce((sum, n) => sum + (switches[n.id] ? n.reqMw : 0), 0);
  const overloaded = usedMw > level.supplyMw;
  const criticalPowered = level.nodes.filter((n) => n.critical && switches[n.id]).length;
  const totalCritical = level.nodes.filter((n) => n.critical).length;
  const solved = !overloaded && criticalPowered === totalCritical;

  const checkSolved = (nextSw, nextMoves) => {
    const u = level.nodes.reduce((s, n) => s + (nextSw[n.id] ? n.reqMw : 0), 0);
    const crit = level.nodes.filter((n) => n.critical && nextSw[n.id]).length;
    if (u > level.supplyMw) {
      soundEngine.playIncorrect();
    } else if (crit === totalCritical) {
      soundEngine.playCorrect();
      setScore((sc) => sc + Math.max(90, 220 - nextMoves * 10));
      setTimeout(() => {
        if (levelIdx + 1 >= POWER_LEVELS.length) {
          setPhase('result');
        } else {
          const nl = levelIdx + 1;
          setLevelIdx(nl);
          setSwitches(initSwitchesFor(POWER_LEVELS[nl]));
          setHistory([]);
        }
      }, 900);
    } else {
      soundEngine.playClick();
    }
  };

  const toggleNode = (id) => {
    if (phase !== 'playing' || solved) return;
    setHistory((h) => [...h, switches]);
    const next = { ...switches, [id]: !switches[id] };
    const nextMoves = moves + 1;
    setSwitches(next);
    setMoves(nextMoves);
    checkSolved(next, nextMoves);
  };

  const handleUndo = () => {
    if (history.length === 0 || solved) return;
    soundEngine.playEcho();
    setSwitches(history[history.length - 1]);
    setHistory((h) => h.slice(0, -1));
  };

  const handleHint = () => {
    if (solved) return;
    const activeNonCrit = level.nodes.find((n) => !n.critical && switches[n.id]);
    if (activeNonCrit) {
      toggleNode(activeNonCrit.id);
      return;
    }
    const offCrit = level.nodes.find((n) => n.critical && !switches[n.id]);
    if (offCrit) toggleNode(offCrit.id);
  };

  useEffect(() => {
    if (phase !== 'playing' || !containerRef.current) return;
    const container = containerRef.current;

    const { scene, camera, renderer, dispose } = createOrthoViewport(container, {
      graphicsQuality,
      frustumSize: 15.5,
      cameraPos: [14, 15, 14],
      lookAt: [0, 0.5, 0],
      shadowExtent: 18,
    });

    const lawn = new THREE.Mesh(new THREE.BoxGeometry(20, 0.4, 19), makeMaterial(0xffffff, getGrassPBR(6)));
    lawn.position.y = -0.2;
    lawn.receiveShadow = true;
    scene.add(lawn);

    // Power Station Core
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.35, 2.4, 16),
      makeMaterial(overloaded ? 0xd99a83 : 0x527d69, {
        emissive: overloaded ? 0xd99a83 : 0x36845b,
        emissiveIntensity: 0.35,
      })
    );
    core.position.set(0, 1.2, 0);
    core.castShadow = true;
    scene.add(core);

    const clickables = [];
    const flowOrbs = [];

    level.nodes.forEach((node) => {
      const isOn = switches[node.id];
      const activeFlow = isOn && !overloaded;

      const built = createUniversityBuilding({
        name: node.name,
        subtitle: `${node.reqMw} MW · ${isOn ? 'ON' : 'OFF'}`,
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

      const len = Math.hypot(node.pos[0], node.pos[1]);
      const cable = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.12, len),
        makeMaterial(activeFlow ? 0xe9b949 : overloaded && isOn ? 0xd99a83 : 0xc6c3b8, {
          emissive: activeFlow ? 0xe9b949 : 0x000000,
          emissiveIntensity: activeFlow ? 0.55 : 0,
        })
      );
      cable.position.set(node.pos[0] / 2, 0.08, node.pos[1] / 2);
      cable.rotation.y = Math.atan2(node.pos[0], node.pos[1]);
      scene.add(cable);

      if (activeFlow) {
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.22, 10, 10),
          makeMaterial(0xffe09d, { emissive: 0xe9b949, emissiveIntensity: 0.95 })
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
        const t = ((now * 0.0009 + f.offset) % 1);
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
  }, [phase, level, switches, overloaded, graphicsQuality]);

  const skillPoints = 14 + Math.round(score / 80);
  const xpEarned = 70 + Math.round(score / 10);
  const coinsEarned = 65;

  return (
    <GameShell
      title="Power Crisis"
      levelLabel={level.name}
      objective={`Power all ${totalCritical} critical buildings without exceeding ${level.supplyMw} MW`}
      tutorialType="power-grid"
      accentColor="#8D5B20"
      phase={phase}
      instructions="Switch off non-critical drains and energize every critical campus building within the power station's megawatt limit across 3 grid levels."
      controlsText="Click 3D buildings on the grid or toggle switches below."
      headerStats={
        <div style={{ display: 'flex', gap: 10, fontSize: '0.84rem', fontWeight: 700 }}>
          <span style={{ color: overloaded ? '#8C4730' : '#36845B' }}>
            {usedMw}/{level.supplyMw} MW {overloaded ? '(OVERLOAD)' : ''}
          </span>
          <span>Critical {criticalPowered}/{totalCritical}</span>
        </div>
      }
      undoAction={
        <button type="button" className="btn btn-secondary btn-sm" disabled={history.length === 0 || solved} onClick={handleUndo}>
          Undo
        </button>
      }
      hintAction={
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          {level.nodes.map((n) => (
            <button
              key={n.id}
              type="button"
              className={switches[n.id] ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
              onClick={() => toggleNode(n.id)}
            >
              {n.name} ({n.reqMw})
            </button>
          ))}
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleHint}>
            Hint
          </button>
        </div>
      }
      resultSummary={{
        won: true,
        headline: 'Campus Electricity Restored!',
        detail: `Balanced all 3 power grids in ${moves} switch actions.`,
        score,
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
          score,
          won: true,
          achievementIds: ['first-mission', 'grid-balancer'],
        })
      }
    >
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
    </GameShell>
  );
}
