import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createThreeViewport } from '../../engine/threeUtils';
import { makeMaterial } from '../../engine/builders3d';
import { GameShell } from '../GameShell';
import { soundEngine } from '../../audio/soundEngine';

const MAX_BUDGET = 5;

const SLOTS = [
  { id: 'deck-1', label: 'West Deck Span', kind: 'deck', pos: [-4, 1.5, 0], size: [3.8, 0.35, 2.2] },
  { id: 'deck-2', label: 'Center Deck Span', kind: 'deck', pos: [0, 1.5, 0], size: [3.8, 0.35, 2.2] },
  { id: 'deck-3', label: 'East Deck Span', kind: 'deck', pos: [4, 1.5, 0], size: [3.8, 0.35, 2.2] },
  { id: 'pier-1', label: 'West Support Pier', kind: 'pier', pos: [-2.1, 0.65, 0], size: [0.65, 1.5, 2.0] },
  { id: 'pier-2', label: 'East Support Pier', kind: 'pier', pos: [2.1, 0.65, 0], size: [0.65, 1.5, 2.0] },
];

export function BridgeEngineer3D({ graphicsQuality, onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [placed, setPlaced] = useState([]);
  const [history, setHistory] = useState([]);
  const [testStatus, setTestStatus] = useState('idle'); // 'idle' | 'driving' | 'failed' | 'passed'
  const [statusMsg, setStatusMsg] = useState('Place deck spans and support piers within the 5-unit budget.');

  const containerRef = useRef(null);
  const truckProgressRef = useRef(0);

  const handleStart = () => {
    soundEngine.playClick();
    setPlaced([]);
    setHistory([]);
    setTestStatus('idle');
    truckProgressRef.current = 0;
    setStatusMsg('Click glowing 3D bridge slots (or buttons) to construct a continuous supported span.');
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

    if (placed.length >= MAX_BUDGET) {
      soundEngine.playIncorrect();
      setStatusMsg('Budget reached (5/5 units)! Remove a beam or Undo before adding another.');
      return;
    }

    soundEngine.playMemoryNote(placed.length % 4);
    setPlaced((prev) => [...prev, slotId]);
    setStatusMsg('Structure updated. Click "Test Bridge" when ready.');
  };

  const handleUndo = () => {
    if (history.length === 0 || testStatus === 'driving') return;
    soundEngine.playEcho();
    const prev = history[history.length - 1];
    setPlaced(prev);
    setHistory((h) => h.slice(0, -1));
    setTestStatus('idle');
  };

  const handleTestBridge = () => {
    if (testStatus === 'driving') return;
    const hasAllDecks = ['deck-1', 'deck-2', 'deck-3'].every((d) => placed.includes(d));
    const hasAllPiers = ['pier-1', 'pier-2'].every((p) => placed.includes(p));

    if (!hasAllDecks) {
      soundEngine.playIncorrect();
      setTestStatus('failed');
      setStatusMsg('Structural Gap: All three deck spans must connect from West bank to East bank!');
      return;
    }
    if (!hasAllPiers) {
      soundEngine.playIncorrect();
      setTestStatus('failed');
      setStatusMsg('Insufficient Support: Center span buckled! Place both Support Piers beneath the deck.');
      return;
    }

    soundEngine.playSkillUp();
    truckProgressRef.current = 0;
    setTestStatus('driving');
    setStatusMsg('Bridge holds steady! Delivery vehicle crossing...');
  };

  useEffect(() => {
    if (phase !== 'playing' || !containerRef.current) return;
    const container = containerRef.current;

    const { scene, camera, renderer, dispose } = createThreeViewport(container, {
      graphicsQuality,
      fov: 44,
      fogNear: 28,
      fogFar: 80,
      cameraPos: [0, 7.5, 13.5],
      shadowExtent: 14,
    });
    camera.lookAt(0, 1.2, 0);

    // Canal Water & Banks
    const water = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.3, 12), makeMaterial(0x9bc4e6, { roughness: 0.2 }));
    water.position.y = -0.15;
    scene.add(water);

    [-8.5, 8.5].forEach((bx) => {
      const bank = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.5, 12), makeMaterial(0xe3ece1));
      bank.position.set(bx, 0.75, 0);
      bank.receiveShadow = true;
      scene.add(bank);
    });

    // Bridge Slots (Solid when placed, translucent wireframe/ghost when empty)
    const clickTargets = [];
    SLOTS.forEach((slot) => {
      const isPlaced = placed.includes(slot.id);
      const isFailed = testStatus === 'failed' && isPlaced;
      const mat = makeMaterial(
        isPlaced ? (isFailed ? 0xd99a83 : slot.kind === 'deck' ? 0xe8b77c : 0x527d69) : 0xffffff,
        {
          roughness: 0.6,
          emissive: isPlaced ? 0x000000 : 0xa8cbe8,
          emissiveIntensity: isPlaced ? 0 : 0.25,
        }
      );
      if (!isPlaced) {
        mat.transparent = true;
        mat.opacity = 0.42;
      }
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(...slot.size), mat);
      mesh.position.set(...slot.pos);
      mesh.castShadow = isPlaced;
      mesh.userData = { slotId: slot.id };
      scene.add(mesh);
      clickTargets.push(mesh);
    });

    // Delivery Vehicle
    const truck = new THREE.Group();
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.9, 1.15), makeMaterial(0x527d69));
    chassis.position.y = 0.65;
    chassis.castShadow = true;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.7, 1.1), makeMaterial(0xffffff));
    cab.position.set(0.95, 0.55, 0);
    truck.add(chassis, cab);
    truck.position.set(-7.5, 1.65, 0);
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
        truckProgressRef.current += dt * 0.42;
        const p = Math.min(1, truckProgressRef.current);
        truck.position.x = -7.5 + p * 15;
        if (p >= 1) {
          soundEngine.playCorrect();
          setTestStatus('passed');
          setPhase('result');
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
  }, [phase, placed, testStatus, graphicsQuality]);

  const skillPoints = 14;
  const xpEarned = 75;
  const coinsEarned = 65;

  return (
    <GameShell
      title="Bridge Engineer"
      subtitle="Mission 03 · Sports Ground Canal"
      accentColor="#8D5B20"
      softColor="#FCF4E8"
      phase={phase}
      instructions="Rebuild the broken campus supply bridge within the 5-beam construction budget. Connect all 3 horizontal deck spans and reinforce them with both vertical support piers so the delivery truck can cross safely."
      controlsText="Click glowing 3D bridge slots (or use slot buttons below), then click Test Bridge."
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700 }}>
          <span>Budget: {placed.length}/{MAX_BUDGET} beams</span>
        </div>
      }
      headerActions={
        <button type="button" className="btn btn-secondary btn-sm" disabled={history.length === 0 || testStatus === 'driving'} onClick={handleUndo}>
          Undo
        </button>
      }
      resultSummary={{
        won: true,
        headline: 'Supply Route Restored!',
        detail: 'The delivery truck crossed safely across the 3-span reinforced bridge.',
        score: 280,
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
          score: 280,
          won: true,
          achievementIds: ['first-mission', 'bridge-builder'],
        })
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div ref={containerRef} style={{ width: '100%', height: 310, borderRadius: 18, overflow: 'hidden', border: '1.5px solid rgba(36,52,47,0.14)' }} />

        <div style={{ padding: '10px 14px', borderRadius: 12, backgroundColor: testStatus === 'failed' ? '#FBF0EC' : '#FCF4E8', color: testStatus === 'failed' ? '#8C4730' : '#8D5B20', fontSize: '0.9rem', fontWeight: 700 }}>
          {statusMsg}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {SLOTS.map((s) => {
              const active = placed.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  className={active ? 'btn btn-primary btn-sm' : 'btn btn-secondary btn-sm'}
                  onClick={() => toggleSlot(s.id)}
                >
                  {s.label}
                </button>
              );
            })}
          </div>

          <button type="button" className="btn btn-primary" disabled={testStatus === 'driving'} onClick={handleTestBridge}>
            Test Bridge
          </button>
        </div>
      </div>
    </GameShell>
  );
}
