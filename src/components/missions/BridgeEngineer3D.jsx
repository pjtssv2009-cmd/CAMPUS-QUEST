import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createOrthoViewport } from '../../engine/threeUtils';
import { makeGlassMaterial, makeMaterial } from '../../engine/builders3d';
import { getGrassPBR, getStonePavingPBR, getWoodPBR } from '../../engine/textures';
import { GameShell } from '../GameShell';
import { soundEngine } from '../../audio/soundEngine';

export const BRIDGE_LEVELS = [
  {
    name: 'Level 1 · Brook Crossing',
    budget: 3,
    leftBankX: -5.6,
    rightBankX: 5.6,
    slots: [
      { id: 'd1', label: 'West Deck', kind: 'deck', pos: [-2.0, 1.5, 0], size: [3.9, 0.35, 2.2], rotZ: 0 },
      { id: 'd2', label: 'East Deck', kind: 'deck', pos: [2.0, 1.5, 0], size: [3.9, 0.35, 2.2], rotZ: 0 },
      { id: 'p1', label: 'Center Pier', kind: 'pier', pos: [0, 0.65, 0], size: [0.65, 1.5, 2.0], rotZ: 0 },
    ],
    requiredIds: ['d1', 'd2', 'p1'],
  },
  {
    name: 'Level 2 · Campus Canal',
    budget: 5,
    leftBankX: -7.5,
    rightBankX: 7.5,
    slots: [
      { id: 'd1', label: 'West Deck', kind: 'deck', pos: [-3.9, 1.5, 0], size: [3.8, 0.35, 2.2], rotZ: 0 },
      { id: 'd2', label: 'Center Deck', kind: 'deck', pos: [0, 1.5, 0], size: [3.8, 0.35, 2.2], rotZ: 0 },
      { id: 'd3', label: 'East Deck', kind: 'deck', pos: [3.9, 1.5, 0], size: [3.8, 0.35, 2.2], rotZ: 0 },
      { id: 'p1', label: 'West Pier', kind: 'pier', pos: [-2.0, 0.65, 0], size: [0.65, 1.5, 2.0], rotZ: 0 },
      { id: 'p2', label: 'East Pier', kind: 'pier', pos: [2.0, 0.65, 0], size: [0.65, 1.5, 2.0], rotZ: 0 },
    ],
    requiredIds: ['d1', 'd2', 'd3', 'p1', 'p2'],
  },
  {
    name: 'Level 3 · Deep Gorge Truss',
    budget: 6,
    leftBankX: -7.5,
    rightBankX: 7.5,
    slots: [
      { id: 'd1', label: 'West Deck', kind: 'deck', pos: [-3.9, 1.5, 0], size: [3.8, 0.35, 2.2], rotZ: 0 },
      { id: 'd2', label: 'Center Deck', kind: 'deck', pos: [0, 1.5, 0], size: [3.8, 0.35, 2.2], rotZ: 0 },
      { id: 'd3', label: 'East Deck', kind: 'deck', pos: [3.9, 1.5, 0], size: [3.8, 0.35, 2.2], rotZ: 0 },
      { id: 'pc', label: 'Deep Pier', kind: 'pier', pos: [0, 0.65, 0], size: [0.7, 1.5, 2.0], rotZ: 0 },
      { id: 'tl', label: 'West Truss', kind: 'truss', pos: [-3.9, 2.15, 0], size: [2.6, 0.24, 1.8], rotZ: 0.42 },
      { id: 'tr', label: 'East Truss', kind: 'truss', pos: [3.9, 2.15, 0], size: [2.6, 0.24, 1.8], rotZ: -0.42 },
    ],
    requiredIds: ['d1', 'd2', 'd3', 'pc', 'tl', 'tr'],
  },
];

export function BridgeEngineer3D({ graphicsQuality, onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [levelIdx, setLevelIdx] = useState(0);
  const [placed, setPlaced] = useState([]);
  const [history, setHistory] = useState([]);
  const [testStatus, setTestStatus] = useState('idle'); // 'idle' | 'driving' | 'failed' | 'passed'
  const [statusMsg, setStatusMsg] = useState('Click glowing anchor slots to place deck beams and supports.');
  const [score, setScore] = useState(0);

  const containerRef = useRef(null);
  const truckProgRef = useRef(0);
  const level = BRIDGE_LEVELS[levelIdx];

  const handleStart = () => {
    soundEngine.playClick();
    setLevelIdx(0);
    setPlaced([]);
    setHistory([]);
    setTestStatus('idle');
    truckProgRef.current = 0;
    setScore(0);
    setStatusMsg('Click glowing 2.5D anchor slots to place beams, then press Test Bridge.');
    setPhase('playing');
  };

  const toggleSlot = (slotId) => {
    if (phase !== 'playing' || testStatus === 'driving' || testStatus === 'passed') return;
    setTestStatus('idle');
    setHistory((h) => [...h, placed]);

    if (placed.includes(slotId)) {
      soundEngine.playClick();
      setPlaced((prev) => prev.filter((id) => id !== slotId));
      return;
    }

    if (placed.length >= level.budget) {
      soundEngine.playIncorrect();
      setStatusMsg(`Budget limit reached (${level.budget}/${level.budget})! Remove a beam or Undo.`);
      return;
    }

    soundEngine.playMemoryNote(placed.length % 4);
    setPlaced((prev) => [...prev, slotId]);
    setStatusMsg('Beam placed. Click Test Bridge when your route is supported.');
  };

  const handleUndo = () => {
    if (history.length === 0 || testStatus === 'driving') return;
    soundEngine.playEcho();
    setPlaced(history[history.length - 1]);
    setHistory((h) => h.slice(0, -1));
    setTestStatus('idle');
  };

  const handleHint = () => {
    const missing = level.requiredIds.find((id) => !placed.includes(id));
    if (!missing || placed.length >= level.budget) return;
    soundEngine.playEcho();
    setPlaced((prev) => [...prev, missing]);
    setStatusMsg('Hint placed one needed structural beam!');
  };

  const handleTestBridge = () => {
    if (testStatus === 'driving') return;
    const valid = level.requiredIds.every((id) => placed.includes(id));
    if (!valid) {
      soundEngine.playIncorrect();
      setTestStatus('failed');
      setStatusMsg('Structure incomplete or unsupported! Ensure all deck spans and supports are anchored.');
      return;
    }
    soundEngine.playSkillUp();
    truckProgRef.current = 0;
    setTestStatus('driving');
    setStatusMsg('Bridge stable! Delivery vehicle crossing...');
  };

  useEffect(() => {
    if (phase !== 'playing' || !containerRef.current) return;
    const container = containerRef.current;

    const { scene, camera, renderer, dispose } = createOrthoViewport(container, {
      graphicsQuality,
      frustumSize: 9.8,
      cameraPos: [0, 3.2, 18],
      lookAt: [0, 1.5, 0],
      shadowExtent: 16,
    });

    // River Water & Valley Banks
    const water = new THREE.Mesh(
      new THREE.BoxGeometry(16, 0.35, 9),
      makeGlassMaterial(0x7abde8, 0.82)
    );
    water.position.y = -0.15;
    scene.add(water);

    const grassMat = makeMaterial(0xffffff, getGrassPBR(4));
    const stoneMat = makeMaterial(0xffffff, getStonePavingPBR(2, 2));
    [level.leftBankX - 2.2, level.rightBankX + 2.2].forEach((bx) => {
      const cliff = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.5, 8), stoneMat);
      cliff.position.set(bx, 0.75, 0);
      cliff.receiveShadow = true;
      const topGrass = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.16, 8), grassMat);
      topGrass.position.set(bx, 1.58, 0);
      scene.add(cliff, topGrass);
    });

    // Predefined Anchor Slots
    const clickTargets = [];
    const woodMat = makeMaterial(0xffffff, getWoodPBR(2, 1));
    level.slots.forEach((slot) => {
      const isPlaced = placed.includes(slot.id);
      const isFailed = testStatus === 'failed' && isPlaced;
      const mat = isPlaced
        ? isFailed
          ? makeMaterial(0xd99a83)
          : slot.kind === 'deck'
          ? woodMat
          : makeMaterial(slot.kind === 'pier' ? 0x527d69 : 0x566560, { metalness: 0.45 })
        : makeGlassMaterial(0xa8cbe8, 0.38);

      const mesh = new THREE.Mesh(new THREE.BoxGeometry(...slot.size), mat);
      mesh.position.set(...slot.pos);
      mesh.rotation.z = slot.rotZ;
      mesh.castShadow = isPlaced;
      mesh.userData = { slotId: slot.id };
      scene.add(mesh);
      clickTargets.push(mesh);
    });

    // Delivery Vehicle
    const truck = new THREE.Group();
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.9, 1.15), makeMaterial(0x527d69));
    chassis.position.y = 0.65;
    chassis.castShadow = true;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 1.1), makeMaterial(0xffffff));
    cab.position.set(1.0, 0.56, 0);
    truck.add(chassis, cab);
    truck.position.set(level.leftBankX - 1.2, 1.68, 0);
    scene.add(truck);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onClick = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickTargets);
      if (hits.length > 0 && hits[0].object.userData?.slotId) {
        toggleSlot(hits[0].object.userData.slotId);
      }
    };
    renderer.domElement.addEventListener('click', onClick);
    renderer.domElement.style.cursor = 'pointer';

    let rafId;
    let lastTs = performance.now();
    const animate = (now) => {
      const dt = Math.min(0.04, (now - lastTs) / 1000);
      lastTs = now;

      if (testStatus === 'driving') {
        truckProgRef.current += dt * 0.48;
        const p = Math.min(1, truckProgRef.current);
        const startX = level.leftBankX - 1.2;
        const endX = level.rightBankX + 1.2;
        truck.position.x = startX + p * (endX - startX);
        if (p >= 1) {
          soundEngine.playCorrect();
          setTestStatus('passed');
          setScore((sc) => sc + 150);
          setTimeout(() => {
            if (levelIdx + 1 >= BRIDGE_LEVELS.length) {
              setPhase('result');
            } else {
              setLevelIdx((i) => i + 1);
              setPlaced([]);
              setHistory([]);
              setTestStatus('idle');
              setStatusMsg('Next canyon span! Place decks and supports within budget.');
            }
          }, 550);
          return;
        }
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('click', onClick);
      dispose();
    };
  }, [phase, level, placed, testStatus, graphicsQuality]);

  const skillPoints = 14 + Math.round(score / 75);
  const xpEarned = 65 + Math.round(score / 8);
  const coinsEarned = 50 + BRIDGE_LEVELS.length * 15;

  return (
    <GameShell
      title="Bridge Engineer"
      levelLabel={level.name}
      objective={statusMsg}
      tutorialType="bridge-build"
      accentColor="#8D5B20"
      phase={phase}
      instructions="Place wooden deck beams and steel supports between the canyon anchor points within your material budget, then press Test Bridge to drive the supply truck across."
      controlsText="Click translucent 3D anchor slots to add/remove beams · Press Test Bridge to validate."
      headerStats={
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>
            Beams {placed.length}/{level.budget}
          </span>
          <button type="button" className="btn btn-primary btn-sm" disabled={testStatus === 'driving'} onClick={handleTestBridge}>
            Test Bridge
          </button>
        </div>
      }
      undoAction={
        <button type="button" className="btn btn-secondary btn-sm" disabled={history.length === 0 || testStatus === 'driving'} onClick={handleUndo}>
          Undo
        </button>
      }
      hintAction={
        <button type="button" className="btn btn-secondary btn-sm" disabled={testStatus === 'driving'} onClick={handleHint}>
          Hint
        </button>
      }
      resultSummary={{
        won: true,
        headline: 'All 3 Bridges Reinforced!',
        detail: 'Campus supply routes restored across every canyon.',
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
          missionId: 'bridge-engineer',
          skillId: 'creativity',
          skillPoints,
          xp: xpEarned,
          coins: coinsEarned,
          score,
          won: true,
          achievementIds: ['first-mission', 'bridge-builder'],
        })
      }
    >
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
    </GameShell>
  );
}
