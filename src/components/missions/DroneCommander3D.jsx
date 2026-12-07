import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createOrthoViewport } from '../../engine/threeUtils';
import { createUniversityBuilding, makeMaterial } from '../../engine/builders3d';
import { getAsphaltPBR, getGrassPBR } from '../../engine/textures';
import { GameShell } from '../GameShell';
import { soundEngine } from '../../audio/soundEngine';

const FLIGHT_Y = 2.4;

// Miniature 2.5D Isometric Obstacle Course (X in [-10, 10], Z in [-9, 9])
const RINGS = [
  [-6.5, -2.5],
  [0.5, -6.5],
  [6.5, -1.5],
  [5.0, 5.5],
];
const PACKAGE_PAD = [-1.0, 6.2];
const DEST_PAD = [-7.5, 5.8];
const TOWERS = [
  [-3.2, 1.5, 2.8, 3.8, 2.8],
  [3.4, -3.2, 2.8, 4.2, 2.8],
  [2.5, 2.2, 2.6, 3.6, 2.6],
];

export function DroneCommander3D({ graphicsQuality, onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [hud, setHud] = useState({ ringIdx: 0, hasPackage: false, battery: 100 });
  const [won, setWon] = useState(false);

  const containerRef = useRef(null);
  const simRef = useRef(null);
  const manualRef = useRef({});

  const initSim = () => {
    simRef.current = {
      x: -7.5,
      z: -6.5,
      vx: 0,
      vz: 0,
      ringIdx: 0,
      hasPackage: false,
      battery: 100,
      hitCooldown: 0,
    };
  };

  const handleStart = () => {
    soundEngine.playClick();
    initSim();
    setHud({ ringIdx: 0, hasPackage: false, battery: 100 });
    setWon(false);
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing' || !containerRef.current) return;
    const container = containerRef.current;

    const { scene, camera, renderer, dispose } = createOrthoViewport(container, {
      graphicsQuality,
      frustumSize: 18,
      cameraPos: [16, 17, 16],
      lookAt: [0, 0.5, 0],
      shadowExtent: 20,
    });

    const lawn = new THREE.Mesh(
      new THREE.BoxGeometry(22, 0.4, 20),
      makeMaterial(0xffffff, getGrassPBR(6))
    );
    lawn.position.y = -0.2;
    lawn.receiveShadow = true;
    scene.add(lawn);

    // Building Obstacles
    TOWERS.forEach(([x, z, w, h, d], idx) => {
      const b = createUniversityBuilding({
        name: `BLOCK 0${idx + 1}`,
        subtitle: 'OBSTACLE',
        width: w,
        height: h,
        depth: d,
        accentHex: '#D99A83',
        style: 'brick-eng',
        restored: false,
      });
      b.group.position.set(x, 0, z);
      scene.add(b.group);
    });

    // Checkpoint Rings at FLIGHT_Y
    const ringMeshes = RINGS.map(([rx, rz], idx) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.15, 0.14, 10, 24),
        makeMaterial(idx === 0 ? 0xe9b949 : 0xa8cbe8, {
          emissive: idx === 0 ? 0xe9b949 : 0x000000,
          emissiveIntensity: idx === 0 ? 0.5 : 0,
        })
      );
      ring.position.set(rx, FLIGHT_Y, rz);
      scene.add(ring);
      return ring;
    });

    // Package Pickup Pad & Crate
    const pkgPad = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.5, 0.2, 24), makeMaterial(0xe8b77c));
    pkgPad.position.set(PACKAGE_PAD[0], 0.1, PACKAGE_PAD[1]);
    const pkgCrate = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.6, 0.75),
      makeMaterial(0xe9b949, { emissive: 0xe9b949, emissiveIntensity: 0.35 })
    );
    pkgCrate.position.set(PACKAGE_PAD[0], 0.55, PACKAGE_PAD[1]);
    pkgCrate.castShadow = true;
    scene.add(pkgPad, pkgCrate);

    // Destination Helipad
    const destPad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.7, 1.85, 0.22, 24),
      makeMaterial(0xffffff, getAsphaltPBR(2, 2))
    );
    destPad.position.set(DEST_PAD[0], 0.11, DEST_PAD[1]);
    const destRing = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.35, 24), makeMaterial(0x36845b));
    destRing.rotation.x = -Math.PI / 2;
    destRing.position.set(DEST_PAD[0], 0.23, DEST_PAD[1]);
    scene.add(destPad, destRing);

    // 3D Quadcopter Drone + Ground Shadow Marker
    const drone = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.24, 1.0), makeMaterial(0x2e648f, { metalness: 0.4 }));
    body.castShadow = true;
    const carriedPkg = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.36, 0.48), makeMaterial(0xe9b949));
    carriedPkg.position.y = -0.32;
    carriedPkg.visible = false;
    drone.add(body, carriedPkg);

    const rotors = [];
    [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]].forEach(([rx, rz]) => {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.04, 0.12), makeMaterial(0xffffff));
      blade.position.set(rx, 0.16, rz);
      drone.add(blade);
      rotors.push(blade);
    });
    scene.add(drone);

    const shadowDisc = new THREE.Mesh(
      new THREE.CircleGeometry(0.7, 16),
      new THREE.MeshBasicMaterial({ color: 0x24342f, transparent: true, opacity: 0.24 })
    );
    shadowDisc.rotation.x = -Math.PI / 2;
    shadowDisc.position.y = 0.05;
    scene.add(shadowDisc);

    const keys = {};
    const onKeyDown = (e) => {
      keys[e.key.toLowerCase()] = true;
    };
    const onKeyUp = (e) => {
      keys[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let rafId;
    let lastTs = performance.now();

    const animate = (now) => {
      const dt = Math.min(0.04, (now - lastTs) / 1000);
      lastTs = now;
      const st = simRef.current;
      if (!st) return;

      st.battery = Math.max(0, st.battery - dt * 1.9);
      if (st.battery <= 0) {
        soundEngine.playIncorrect();
        setWon(false);
        setPhase('result');
        return;
      }

      const active = { ...keys, ...manualRef.current };
      let mx = 0;
      let mz = 0;
      // Map WASD cleanly relative to isometric view
      if (active['w'] || active['arrowup']) { mx -= 1; mz -= 1; }
      if (active['s'] || active['arrowdown']) { mx += 1; mz += 1; }
      if (active['a'] || active['arrowleft']) { mx -= 1; mz += 1; }
      if (active['d'] || active['arrowright']) { mx += 1; mz -= 1; }

      if (mx !== 0 || mz !== 0) {
        const mag = Math.hypot(mx, mz);
        st.vx = (mx / mag) * 7.2;
        st.vz = (mz / mag) * 7.2;
      } else {
        st.vx *= 0.85;
        st.vz *= 0.85;
      }

      st.x = Math.max(-9.8, Math.min(9.8, st.x + st.vx * dt));
      st.z = Math.max(-8.8, Math.min(8.8, st.z + st.vz * dt));
      if (st.hitCooldown > 0) st.hitCooldown -= dt;

      // Building obstacle collision check + bounce
      for (const [tx, tz, tw, , td] of TOWERS) {
        if (Math.abs(st.x - tx) < tw * 0.55 + 0.55 && Math.abs(st.z - tz) < td * 0.55 + 0.55) {
          st.x -= st.vx * dt * 2.5;
          st.z -= st.vz * dt * 2.5;
          if (st.hitCooldown <= 0) {
            soundEngine.playIncorrect();
            st.battery = Math.max(0, st.battery - 12);
            st.hitCooldown = 0.8;
          }
        }
      }

      drone.position.set(st.x, FLIGHT_Y + Math.sin(now * 0.005) * 0.12, st.z);
      drone.rotation.z = -st.vx * 0.03;
      drone.rotation.x = st.vz * 0.03;
      shadowDisc.position.set(st.x, 0.05, st.z);
      rotors.forEach((r) => {
        r.rotation.y += dt * 30;
      });

      // Checkpoint Ring Collection
      if (st.ringIdx < RINGS.length) {
        const [rx, rz] = RINGS[st.ringIdx];
        ringMeshes[st.ringIdx].rotation.y += dt * 1.8;
        if (Math.hypot(st.x - rx, st.z - rz) < 1.35) {
          soundEngine.playMemoryNote(st.ringIdx % 4);
          ringMeshes[st.ringIdx].material.color.setHex(0x36845b);
          ringMeshes[st.ringIdx].material.emissive.setHex(0x000000);
          st.ringIdx += 1;
          if (st.ringIdx < RINGS.length) {
            ringMeshes[st.ringIdx].material.color.setHex(0xe9b949);
            ringMeshes[st.ringIdx].material.emissive.setHex(0xe9b949);
          }
        }
      } else if (!st.hasPackage) {
        // Pick up package
        pkgCrate.rotation.y += dt * 2;
        if (Math.hypot(st.x - PACKAGE_PAD[0], st.z - PACKAGE_PAD[1]) < 1.45) {
          soundEngine.playCoin();
          st.hasPackage = true;
          pkgCrate.visible = false;
          carriedPkg.visible = true;
        }
      } else {
        // Deliver to destination helipad
        if (Math.hypot(st.x - DEST_PAD[0], st.z - DEST_PAD[1]) < 1.75) {
          soundEngine.playCorrect();
          setHud({ ringIdx: RINGS.length, hasPackage: true, battery: Math.round(st.battery) });
          setWon(true);
          setPhase('result');
          return;
        }
      }

      setHud({ ringIdx: st.ringIdx, hasPackage: st.hasPackage, battery: Math.round(st.battery) });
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
    manualRef.current[k] = active;
  };

  const objectiveLabel =
    hud.ringIdx < RINGS.length
      ? `Fly through Golden Ring ${hud.ringIdx + 1}/${RINGS.length}`
      : !hud.hasPackage
      ? 'Pick up the Supply Package at the Amber Pad'
      : 'Deliver the Package to the Green Helipad';

  const finalScore = hud.ringIdx * 55 + (hud.hasPackage ? 60 : 0) + (won ? hud.battery * 2 : 0);
  const skillPoints = 14 + Math.round(finalScore / 60);
  const xpEarned = 60 + Math.round(finalScore / 10);
  const coinsEarned = 40 + (won ? 50 : 10);

  return (
    <GameShell
      title="Drone Commander"
      levelLabel="2.5D Isometric Flight"
      objective={objectiveLabel}
      tutorialType="drone-flight"
      accentColor="#2E648F"
      phase={phase}
      instructions="Pilot the quadcopter at a steady flight height through all 4 checkpoint rings in order, pick up the supply crate, and deliver it to the destination helipad before battery runs out."
      controlsText="WASD or Arrow Keys to fly (or touch controls) · Avoid colliding with campus towers."
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700 }}>
          <span>Rings {hud.ringIdx}/{RINGS.length}</span>
          <span>{hud.hasPackage ? 'Cargo: Loaded' : 'Cargo: None'}</span>
          <span style={{ color: hud.battery <= 25 ? '#8C4730' : '#36845B' }}>Battery {hud.battery}%</span>
        </div>
      }
      hintAction={
        <div style={{ display: 'flex', gap: 6 }}>
          {[['w', 'Up'], ['a', 'Left'], ['s', 'Down'], ['d', 'Right']].map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              className="btn btn-secondary btn-sm"
              onPointerDown={() => holdKey(k, true)}
              onPointerUp={() => holdKey(k, false)}
              onPointerLeave={() => holdKey(k, false)}
            >
              {lbl}
            </button>
          ))}
        </div>
      }
      resultSummary={{
        won,
        headline: won ? 'Cargo Delivered Safely!' : 'Drone Battery Depleted!',
        detail: `Passed ${hud.ringIdx}/${RINGS.length} rings with ${hud.battery}% battery left.`,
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
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
    </GameShell>
  );
}
