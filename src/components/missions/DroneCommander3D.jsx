import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createThreeViewport } from '../../engine/threeUtils';
import { createUniversityBuilding, makeMaterial } from '../../engine/builders3d';
import { getAsphaltPBR, getGrassPBR } from '../../engine/textures';
import { GameShell } from '../GameShell';
import { soundEngine } from '../../audio/soundEngine';

const RINGS = [
  [0, 3.2, -10],
  [5, 4.4, -20],
  [-4, 5.2, -30],
  [2, 3.6, -40],
  [-5, 4.8, -50],
  [0, 3.4, -60],
];
const DELIVERY_PAD = [0, 0.3, -72];
const OBSTACLE_TOWERS = [
  [-6, 0, -16, 3.5, 7, 3.5],
  [7, 0, -26, 3.5, 8, 3.5],
  [0, 0, -35, 3.2, 6, 3.2],
  [-7, 0, -45, 3.8, 8, 3.8],
  [6, 0, -55, 3.5, 7, 3.5],
];

export function DroneCommander3D({ graphicsQuality, onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [hud, setHud] = useState({ ringIdx: 0, battery: 100, timeLeft: 60 });
  const [won, setWon] = useState(false);

  const containerRef = useRef(null);
  const droneStateRef = useRef(null);
  const manualInputRef = useRef({});

  const initDrone = () => {
    droneStateRef.current = {
      x: 0,
      y: 2.5,
      z: 0,
      ringIdx: 0,
      battery: 100,
      timeLeft: 60,
    };
  };

  const handleStart = () => {
    soundEngine.playClick();
    initDrone();
    setHud({ ringIdx: 0, battery: 100, timeLeft: 60 });
    setWon(false);
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing' || !containerRef.current) return;
    const container = containerRef.current;

    const { scene, camera, renderer, dispose } = createThreeViewport(container, {
      graphicsQuality,
      fov: 55,
      fogNear: 30,
      fogFar: 95,
      cameraPos: [0, 6, 8],
      shadowExtent: 24,
    });

    // Textured Grass Flight Course Ground
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(75, 120), makeMaterial(0xffffff, getGrassPBR(16)));
    ground.rotation.x = -Math.PI / 2;
    ground.position.z = -38;
    ground.receiveShadow = true;
    scene.add(ground);

    // Building Towers & Obstacles
    OBSTACLE_TOWERS.forEach(([x, y, z, w, h, d], idx) => {
      const b = createUniversityBuilding({
        name: `BLOCK 0${idx + 1}`,
        subtitle: 'CAMPUS TOWER',
        width: w,
        height: h,
        depth: d,
        accentHex: '#A8CBE8',
        style: idx % 2 === 0 ? 'brick-eng' : 'glass-lab',
        restored: true,
      });
      b.group.position.set(x, y, z);
      scene.add(b.group);
    });

    // Floating Checkpoint Rings
    const ringMeshes = RINGS.map(([rx, ry, rz], idx) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(2.1, 0.2, 12, 28),
        makeMaterial(idx === 0 ? 0xe8b77c : 0xa8cbe8, {
          emissive: idx === 0 ? 0xe8b77c : 0x000000,
          emissiveIntensity: idx === 0 ? 0.45 : 0,
        })
      );
      ring.position.set(rx, ry, rz);
      scene.add(ring);
      return ring;
    });

    // Asphalt Delivery Pad
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.2, 0.3, 28), makeMaterial(0xffffff, getAsphaltPBR(2, 2)));
    pad.position.set(DELIVERY_PAD[0], 0.15, DELIVERY_PAD[2]);
    scene.add(pad);

    // 3D Quadcopter Drone + Package
    const drone = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.24, 1.1), makeMaterial(0x2e648f));
    const cargo = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.38, 0.55), makeMaterial(0xe8b77c));
    cargo.position.y = -0.32;
    drone.add(hull, cargo);
    const rotors = [];
    [[-0.65, -0.65], [0.65, -0.65], [-0.65, 0.65], [0.65, 0.65]].forEach(([rx, rz]) => {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 0.12), makeMaterial(0xffffff));
      blade.position.set(rx, 0.16, rz);
      drone.add(blade);
      rotors.push(blade);
    });
    scene.add(drone);

    const keys = {};
    const onKeyDown = (e) => {
      keys[e.key.toLowerCase()] = true;
      if (e.code === 'Space') {
        e.preventDefault();
        keys['space'] = true;
      }
    };
    const onKeyUp = (e) => {
      keys[e.key.toLowerCase()] = false;
      if (e.code === 'Space') keys['space'] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let rafId;
    let lastTs = performance.now();

    const animate = (now) => {
      const dt = Math.min(0.04, (now - lastTs) / 1000);
      lastTs = now;
      const st = droneStateRef.current;
      if (!st) return;

      st.timeLeft = Math.max(0, st.timeLeft - dt);
      st.battery = Math.max(0, st.battery - dt * 1.65);

      if (st.timeLeft <= 0 || st.battery <= 0) {
        soundEngine.playIncorrect();
        setWon(false);
        setPhase('result');
        return;
      }

      const activeKeys = { ...keys, ...manualInputRef.current };
      const speed = 11.5;
      if (activeKeys['w'] || activeKeys['arrowup']) st.z -= speed * dt;
      if (activeKeys['s'] || activeKeys['arrowdown']) st.z += speed * dt;
      if (activeKeys['a'] || activeKeys['arrowleft']) st.x -= speed * dt;
      if (activeKeys['d'] || activeKeys['arrowright']) st.x += speed * dt;
      if (activeKeys['space']) st.y = Math.min(9.5, st.y + 6.5 * dt);
      if (activeKeys['shift']) st.y = Math.max(0.8, st.y - 6.5 * dt);

      st.x = Math.max(-14, Math.min(14, st.x));
      st.z = Math.max(-76, Math.min(4, st.z));

      drone.position.set(st.x, st.y, st.z);
      rotors.forEach((r) => {
        r.rotation.y += dt * 28;
      });

      camera.position.set(st.x * 0.55, st.y + 3.2, st.z + 8.5);
      camera.lookAt(st.x, st.y, st.z - 6);

      // Tower collision check
      for (const [tx, , tz, tw, th, td] of OBSTACLE_TOWERS) {
        if (Math.abs(st.x - tx) < tw * 0.5 + 0.5 && Math.abs(st.z - tz) < td * 0.5 + 0.5 && st.y < th) {
          soundEngine.playIncorrect();
          setWon(false);
          setPhase('result');
          return;
        }
      }

      // Checkpoint Ring Pass
      if (st.ringIdx < RINGS.length) {
        const [rx, ry, rz] = RINGS[st.ringIdx];
        if (Math.hypot(st.x - rx, st.y - ry, st.z - rz) < 2.35) {
          soundEngine.playMemoryNote(st.ringIdx % 4);
          ringMeshes[st.ringIdx].material.color.setHex(0x527d69);
          st.ringIdx += 1;
          if (st.ringIdx < RINGS.length) {
            ringMeshes[st.ringIdx].material.color.setHex(0xe8b77c);
          }
        }
      } else {
        // Delivery Pad Landing Check
        if (Math.hypot(st.x - DELIVERY_PAD[0], st.z - DELIVERY_PAD[2]) < 3.0 && st.y < 1.8) {
          soundEngine.playCorrect();
          setWon(true);
          setPhase('result');
          return;
        }
      }

      setHud({ ringIdx: st.ringIdx, battery: Math.round(st.battery), timeLeft: Math.ceil(st.timeLeft) });
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      dispose();
    };
  }, [phase, graphicsQuality]);

  const holdKey = (k, active) => {
    manualInputRef.current[k] = active;
  };

  const finalScore = hud.ringIdx * 50 + (won ? hud.battery * 2 + hud.timeLeft * 4 : 0);
  const skillPoints = 12 + Math.round(finalScore / 55);
  const xpEarned = 55 + Math.round(finalScore / 10);
  const coinsEarned = 40 + (won ? 50 : 10);

  return (
    <GameShell
      title="Drone Commander"
      subtitle="Mission 05 · Drone Landing Area"
      accentColor="#2E648F"
      softColor="#EDF5FC"
      phase={phase}
      instructions="Pilot the supply drone through all 6 floating checkpoint rings, avoid campus towers, and land gently below 1.8m on the green Delivery Pad before battery or time runs out."
      controlsText="WASD / Arrow Keys for horizontal flight · Space to Ascend · Shift to Descend (or use on-screen controls)."
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700 }}>
          <span>Rings {hud.ringIdx}/{RINGS.length}</span>
          <span>Battery {hud.battery}%</span>
          <span>{hud.timeLeft}s</span>
        </div>
      }
      resultSummary={{
        won,
        headline: won ? 'Festival Hardware Delivered!' : 'Drone Mission Aborted!',
        detail: `Passed ${hud.ringIdx} of ${RINGS.length} rings with ${hud.battery}% battery remaining.`,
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
          missionId: 'drone-commander',
          skillId: 'reflexes',
          skillPoints,
          xp: xpEarned,
          coins: coinsEarned,
          score: finalScore,
          won,
          achievementIds: ['first-mission', 'sky-courier'],
        })
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div ref={containerRef} style={{ width: '100%', height: 360, borderRadius: 18, overflow: 'hidden', border: '1.5px solid rgba(36,52,47,0.14)' }} />
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
          {[
            ['w', 'Forward (W)'],
            ['s', 'Back (S)'],
            ['a', 'Left (A)'],
            ['d', 'Right (D)'],
            ['space', 'Ascend (Space)'],
            ['shift', 'Descend (Shift)'],
          ].map(([k, label]) => (
            <button
              key={k}
              type="button"
              className="btn btn-secondary btn-sm"
              onPointerDown={() => holdKey(k, true)}
              onPointerUp={() => holdKey(k, false)}
              onPointerLeave={() => holdKey(k, false)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </GameShell>
  );
}
