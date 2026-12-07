import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createThreeViewport } from '../../engine/threeUtils';
import { makeGlassMaterial, makeMaterial } from '../../engine/builders3d';
import { GameShell } from '../GameShell';
import { soundEngine } from '../../audio/soundEngine';

const SYMBOLS = ['SUN', 'HEX', 'WAVE'];
const SYMBOL_COLORS = { SUN: 0xe8b77c, HEX: 0xb9b5e8, WAVE: 0xa8cbe8 };

export function LockedLab3D({ graphicsQuality, onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [powerOn, setPowerOn] = useState(false);
  const [cardFound, setCardFound] = useState(false);
  const [cabinetOpen, setCabinetOpen] = useState(false);
  const [dials, setDials] = useState([1, 2, 0]); // Target: [0 (SUN), 1 (HEX), 2 (WAVE)]
  const [lockSolved, setLockSolved] = useState(false);
  const [inventory, setInventory] = useState([]); // max 4 items
  const [clueText, setClueText] = useState('Inspect the 3D lab objects to unlock the exit door.');
  const [moves, setMoves] = useState(0);

  const containerRef = useRef(null);
  const stateRef = useRef({});
  stateRef.current = { powerOn, cardFound, cabinetOpen, dials, lockSolved, inventory, moves };

  const handleStart = () => {
    soundEngine.playClick();
    setPowerOn(false);
    setCardFound(false);
    setCabinetOpen(false);
    setDials([1, 2, 0]);
    setLockSolved(false);
    setInventory([]);
    setClueText('Power appears offline. Inspect the wall breaker switch, desk, cabinet, and symbol lock.');
    setMoves(0);
    setPhase('playing');
  };

  const addToInventory = (item) => {
    setInventory((prev) => {
      if (prev.includes(item) || prev.length >= 4) return prev;
      return [...prev, item];
    });
  };

  const handleInteractObject = (objId) => {
    if (phase !== 'playing') return;
    const st = stateRef.current;
    setMoves((m) => m + 1);

    if (objId === 'switch') {
      if (!st.powerOn) {
        soundEngine.playSkillUp();
        setPowerOn(true);
        setClueText('Auxiliary power restored! The lab desk drawer magnet released.');
      } else {
        setClueText('Breaker switch is already ON.');
      }
      return;
    }

    if (objId === 'desk') {
      if (!st.powerOn) {
        soundEngine.playClick();
        setClueText('Desk note reads: "Dial code = SUN (Amber) → HEX (Lavender) → WAVE (Sky)". Drawer is magnetically locked without power.');
      } else if (!st.cardFound) {
        soundEngine.playCoin();
        setCardFound(true);
        addToInventory('Access Card');
        setClueText('Drawer opened! Found Access Card (+added to inventory). Note: SUN → HEX → WAVE.');
      } else {
        setClueText('Desk note reminder: Set the 3 mechanical dials to SUN → HEX → WAVE.');
      }
      return;
    }

    if (objId === 'cabinet') {
      if (st.cabinetOpen) {
        setClueText('Cabinet is empty—you already took the Brass Key.');
      } else if (st.inventory.includes('Access Card')) {
        soundEngine.playCorrect();
        setCabinetOpen(true);
        addToInventory('Brass Key');
        setClueText('Access Card swiped! Retrieved Brass Key from cabinet.');
      } else {
        soundEngine.playIncorrect();
        setClueText('Cabinet requires an Access Card to unlock.');
      }
      return;
    }

    if (objId.startsWith('dial-')) {
      if (st.lockSolved) return;
      const idx = Number(objId.split('-')[1]);
      soundEngine.playClick();
      const nextDials = st.dials.map((v, i) => (i === idx ? (v + 1) % 3 : v));
      setDials(nextDials);
      if (nextDials[0] === 0 && nextDials[1] === 1 && nextDials[2] === 2) {
        soundEngine.playCorrect();
        setLockSolved(true);
        addToInventory('Festival Token');
        setClueText('Mechanical symbol lock disengaged! Collected the Festival Token.');
      } else {
        setClueText(`Dial ${idx + 1} turned to ${SYMBOLS[nextDials[idx]]}.`);
      }
      return;
    }

    if (objId === 'door') {
      if (st.lockSolved && st.inventory.includes('Brass Key')) {
        soundEngine.playAchievement();
        setClueText('Exit Door unlocked! Escaping to campus...');
        setTimeout(() => setPhase('result'), 600);
      } else {
        soundEngine.playIncorrect();
        setClueText('Exit Door requires BOTH the Brass Key (from cabinet) and the Symbol Lock disengaged!');
      }
    }
  };

  useEffect(() => {
    if (phase !== 'playing' || !containerRef.current) return;
    const container = containerRef.current;

    const { scene, camera, renderer, dispose } = createThreeViewport(container, {
      graphicsQuality,
      fov: 45,
      fogNear: 24,
      fogFar: 60,
      cameraPos: [0, 6.2, 10.2],
      shadowExtent: 12,
    });
    camera.lookAt(0, 1.4, -1);

    // Lab Room Floor & Walls
    const floor = new THREE.Mesh(new THREE.BoxGeometry(13, 0.3, 9), makeMaterial(0xf2efe6));
    floor.position.y = -0.15;
    floor.receiveShadow = true;
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(13, 5.2, 0.4), makeMaterial(0xffffff));
    backWall.position.set(0, 2.6, -4.3);
    backWall.receiveShadow = true;
    scene.add(floor, backWall);

    const targets = [];

    // 1. Lab Desk (Left)
    const deskGroup = new THREE.Group();
    deskGroup.position.set(-3.6, 0, -1.5);
    deskGroup.userData = { objId: 'desk' };
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 1.4), makeMaterial(0xb98b60));
    deskTop.position.y = 1.05;
    deskTop.castShadow = true;
    const deskBase = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.0, 1.2), makeMaterial(0xe4e1d6));
    deskBase.position.y = 0.5;
    const note = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.04, 0.45), makeMaterial(0xe8b77c));
    note.position.set(0.3, 1.15, 0.2);
    deskGroup.add(deskTop, deskBase, note);
    if (powerOn && !cardFound) {
      const cardMesh = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.3), makeMaterial(0x527d69));
      cardMesh.position.set(-0.5, 1.16, 0.3);
      deskGroup.add(cardMesh);
    }
    scene.add(deskGroup);
    targets.push(deskGroup);

    // 2. Power Breaker Switch (Far Left Wall)
    const swGroup = new THREE.Group();
    swGroup.position.set(-4.8, 2.0, -4.0);
    swGroup.userData = { objId: 'switch' };
    const swBox = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.2, 0.28), makeMaterial(0x6c7c76));
    const swLever = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.55, 0.25),
      makeMaterial(powerOn ? 0x527d69 : 0xd99a83, { emissive: powerOn ? 0x527d69 : 0x000000, emissiveIntensity: 0.4 })
    );
    swLever.position.set(0, powerOn ? 0.15 : -0.15, 0.18);
    swGroup.add(swBox, swLever);
    scene.add(swGroup);
    targets.push(swGroup);

    // 3. Locked Metal Cabinet (Right)
    const cabGroup = new THREE.Group();
    cabGroup.position.set(3.8, 0, -2.5);
    cabGroup.userData = { objId: 'cabinet' };
    const cabBody = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 2.7, 1.2),
      makeMaterial(cabinetOpen ? 0xb9d8b4 : 0xa8cbe8, { metalness: 0.25 })
    );
    cabBody.position.y = 1.35;
    cabBody.castShadow = true;
    const cabLock = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.14), makeMaterial(cabinetOpen ? 0x527d69 : 0x2e648f));
    cabLock.position.set(-0.4, 1.4, 0.65);
    cabGroup.add(cabBody, cabLock);
    scene.add(cabGroup);
    targets.push(cabGroup);

    // 4. Symbol Mechanical Lock (3 Clickable Dials on Wall)
    dials.forEach((val, idx) => {
      const dial = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.42, 0.26, 6),
        makeMaterial(SYMBOL_COLORS[SYMBOLS[val]], {
          emissive: lockSolved ? 0x527d69 : 0x000000,
          emissiveIntensity: lockSolved ? 0.25 : 0,
        })
      );
      dial.rotation.x = Math.PI / 2;
      dial.position.set(-1.1 + idx * 1.1, 3.3, -4.0);
      dial.userData = { objId: `dial-${idx}` };
      scene.add(dial);
      targets.push(dial);
    });

    // 5. Exit Door (Center Back Wall)
    const doorGroup = new THREE.Group();
    doorGroup.position.set(0, 0, -4.05);
    doorGroup.userData = { objId: 'door' };
    const doorPanel = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 3.0, 0.24),
      makeMaterial(lockSolved && inventory.includes('Brass Key') ? 0x527d69 : 0x8d6c53)
    );
    doorPanel.position.y = 1.5;
    const doorWindow = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 0.28), makeGlassMaterial(0xdbeeff, 0.8));
    doorWindow.position.y = 2.15;
    doorGroup.add(doorPanel, doorWindow);
    scene.add(doorGroup);
    targets.push(doorGroup);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const onClick = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(targets, true);
      if (hits.length > 0) {
        let cur = hits[0].object;
        while (cur && !cur.userData?.objId) cur = cur.parent;
        if (cur?.userData?.objId) handleInteractObject(cur.userData.objId);
      }
    };
    renderer.domElement.addEventListener('click', onClick);
    renderer.domElement.style.cursor = 'pointer';

    let rafId;
    const animate = () => {
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      renderer.domElement.removeEventListener('click', onClick);
      dispose();
    };
  }, [phase, powerOn, cardFound, cabinetOpen, dials, lockSolved, inventory, graphicsQuality]);

  const finalScore = Math.max(120, 340 - moves * 12);
  const skillPoints = 14;
  const xpEarned = 75;
  const coinsEarned = 65;

  return (
    <GameShell
      title="The Locked Lab"
      subtitle="Mission 02 · Engineering Department Escape"
      accentColor="#2E648F"
      softColor="#EDF5FC"
      phase={phase}
      instructions="Inspect the 3D lab desk, breaker switch, locked cabinet, and 3-dial symbol lock to recover the Festival Token and Brass Key, then unlock the Exit Door."
      controlsText="Click 3D objects directly in the room (or use quick-inspect buttons below). Inventory holds up to 4 items."
      headerStats={
        <div style={{ display: 'flex', gap: 12, fontSize: '0.84rem', fontWeight: 700 }}>
          <span>Inventory {inventory.length}/4</span>
          <span>Actions {moves}</span>
        </div>
      }
      resultSummary={{
        won: true,
        headline: 'Engineering Lab Unlocked!',
        detail: `Recovered the Festival Token and escaped cleanly in ${moves} interactions.`,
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
          missionId: 'locked-lab',
          skillId: 'strategy',
          skillPoints,
          xp: xpEarned,
          coins: coinsEarned,
          score: finalScore,
          won: true,
          achievementIds: ['first-mission', 'escape-engineer'],
        })
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div ref={containerRef} style={{ width: '100%', height: 320, borderRadius: 18, overflow: 'hidden', border: '1.5px solid rgba(36,52,47,0.14)' }} />

        <div style={{ padding: '10px 14px', borderRadius: 12, backgroundColor: '#EDF5FC', fontSize: '0.9rem', fontWeight: 700, color: '#2E648F' }}>
          {clueText}
        </div>

        {/* 4-Slot Inventory Bar + Symbol Dial Readout */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <strong style={{ fontSize: '0.84rem' }}>Inventory:</strong>
            {[0, 1, 2, 3].map((slot) => (
              <span
                key={slot}
                style={{
                  padding: '5px 12px',
                  borderRadius: 10,
                  backgroundColor: inventory[slot] ? '#ECF6EA' : '#F5F4EF',
                  border: '1px solid rgba(36,52,47,0.14)',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                }}
              >
                {inventory[slot] || 'Empty'}
              </span>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 6 }}>
            {dials.map((d, i) => (
              <button
                key={i}
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => handleInteractObject(`dial-${i}`)}
              >
                Dial {i + 1}: {SYMBOLS[d]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </GameShell>
  );
}
