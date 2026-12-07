import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createOrthoViewport } from '../../engine/threeUtils';
import { makeGlassMaterial, makeMaterial } from '../../engine/builders3d';
import { getConcretePBR, getWoodPBR } from '../../engine/textures';
import { GameShell } from '../GameShell';
import { soundEngine } from '../../audio/soundEngine';

const SYMBOLS = ['SUN', 'HEX', 'WAVE'];
const SYMBOL_COLORS = { SUN: 0xe8b77c, HEX: 0xb9b5e8, WAVE: 0xa8cbe8 };

function ItemThumbnail({ item }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {item === 'Access Card' && (
        <>
          <rect x="3" y="6" width="18" height="12" rx="2" fill="#A8CBE8" stroke="#24342F" strokeWidth="1.6" />
          <rect x="6" y="10" width="5" height="4" fill="#E8B77C" />
        </>
      )}
      {item === 'Brass Key' && (
        <>
          <circle cx="8" cy="12" r="4" fill="#E8B77C" stroke="#24342F" strokeWidth="1.6" />
          <path d="M12 12 H21 M18 12 V16 M21 12 V15" stroke="#24342F" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      {item === 'Festival Token' && (
        <polygon points="12,3 20,12 12,21 4,12" fill="#B9D8B4" stroke="#24342F" strokeWidth="1.6" />
      )}
    </svg>
  );
}

export function LockedLab3D({ graphicsQuality, onComplete, onExit }) {
  const [phase, setPhase] = useState('intro');
  const [powerOn, setPowerOn] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cardFound, setCardFound] = useState(false);
  const [cabinetOpen, setCabinetOpen] = useState(false);
  const [dials, setDials] = useState([1, 2, 0]); // Target: [0=SUN, 1=HEX, 2=WAVE]
  const [lockSolved, setLockSolved] = useState(false);
  const [inventory, setInventory] = useState([]);
  const [statusMsg, setStatusMsg] = useState('Inspect the lab breaker switch, microscope, desk drawer, cabinet, and symbol lock.');
  const [hoveredId, setHoveredId] = useState(null);
  const [moves, setMoves] = useState(0);

  const containerRef = useRef(null);
  const stateRef = useRef({});
  stateRef.current = { powerOn, drawerOpen, cardFound, cabinetOpen, dials, lockSolved, inventory };

  const handleStart = () => {
    soundEngine.playClick();
    setPowerOn(false);
    setDrawerOpen(false);
    setCardFound(false);
    setCabinetOpen(false);
    setDials([1, 2, 0]);
    setLockSolved(false);
    setInventory([]);
    setStatusMsg('Click objects in the 2.5D room to inspect. Start with the wall breaker switch or microscope!');
    setMoves(0);
    setPhase('playing');
  };

  const addToInventory = (item) => {
    setInventory((prev) => (prev.includes(item) || prev.length >= 4 ? prev : [...prev, item]));
  };

  const handleInteract = (objId) => {
    if (phase !== 'playing') return;
    const st = stateRef.current;
    setMoves((m) => m + 1);

    if (objId === 'switch') {
      if (!st.powerOn) {
        soundEngine.playSkillUp();
        setPowerOn(true);
        setStatusMsg('Breaker ON! Desk power restored—click the Desk Drawer to slide it open.');
      } else {
        setStatusMsg('Breaker power is already ON.');
      }
      return;
    }

    if (objId === 'microscope') {
      soundEngine.playEcho();
      setStatusMsg('Microscope slide reveals engraved code: SUN (Amber) → HEX (Lavender) → WAVE (Sky).');
      return;
    }

    if (objId === 'desk') {
      if (!st.powerOn) {
        soundEngine.playIncorrect();
        setStatusMsg('Desk drawer latch is magnetized. Flip the Wall Breaker Switch first!');
      } else if (!st.drawerOpen) {
        soundEngine.playClick();
        setDrawerOpen(true);
        setStatusMsg('Drawer slid open! Click the glowing Access Card inside to collect it.');
      } else if (!st.cardFound) {
        soundEngine.playCoin();
        setCardFound(true);
        addToInventory('Access Card');
        setStatusMsg('Collected Access Card! Use it on the Metal Storage Cabinet.');
      } else {
        setStatusMsg('Desk drawer already emptied.');
      }
      return;
    }

    if (objId === 'cabinet') {
      if (st.cabinetOpen) {
        setStatusMsg('Cabinet open — Brass Key already in your inventory.');
      } else if (st.inventory.includes('Access Card')) {
        soundEngine.playCorrect();
        setCabinetOpen(true);
        addToInventory('Brass Key');
        setStatusMsg('Access Card accepted! Cabinet swung open—collected Brass Key.');
      } else {
        soundEngine.playIncorrect();
        setStatusMsg('Cabinet badge reader needs the Access Card from the desk drawer.');
      }
      return;
    }

    if (objId.startsWith('dial-')) {
      if (st.lockSolved) return;
      const idx = Number(objId.split('-')[1]);
      soundEngine.playClick();
      const next = st.dials.map((v, i) => (i === idx ? (v + 1) % 3 : v));
      setDials(next);
      if (next[0] === 0 && next[1] === 1 && next[2] === 2) {
        soundEngine.playCorrect();
        setLockSolved(true);
        addToInventory('Festival Token');
        setStatusMsg('Mechanical Symbol Lock unlocked (SUN-HEX-WAVE)! Click the Exit Door to escape.');
      } else {
        setStatusMsg(`Dial ${idx + 1} turned to ${SYMBOLS[next[idx]]}. (Code clue is on the microscope!)`);
      }
      return;
    }

    if (objId === 'door') {
      if (st.lockSolved && st.inventory.includes('Brass Key')) {
        soundEngine.playAchievement();
        setStatusMsg('Exit Door unlocked! Escaping Engineering Department...');
        setTimeout(() => setPhase('result'), 650);
      } else {
        soundEngine.playIncorrect();
        setStatusMsg('Exit Door requires BOTH the Brass Key (cabinet) and the Symbol Lock solved (SUN-HEX-WAVE)!');
      }
    }
  };

  const handleContextualHint = () => {
    soundEngine.playEcho();
    if (!powerOn) setStatusMsg('Hint: Click the Wall Breaker Switch on the left wall to power the desk.');
    else if (!cardFound) setStatusMsg('Hint: Click the Lab Desk to open its drawer and take the Access Card.');
    else if (!cabinetOpen) setStatusMsg('Hint: Click the blue Metal Cabinet on the right to swipe your Access Card.');
    else if (!lockSolved) setStatusMsg('Hint: Set the 3 wall dials from left to right to Amber (SUN), Lavender (HEX), Sky (WAVE).');
    else setStatusMsg('Hint: Click the green Exit Door to escape!');
  };

  useEffect(() => {
    if (phase !== 'playing' || !containerRef.current) return;
    const container = containerRef.current;

    const { scene, camera, renderer, dispose } = createOrthoViewport(container, {
      graphicsQuality,
      frustumSize: 11.2,
      cameraPos: [12, 11.5, 12],
      lookAt: [0, 1.3, 0],
      shadowExtent: 14,
    });

    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(11.5, 0.4, 9.5),
      makeMaterial(0xffffff, getConcretePBR('#EFECE3', 2, 2))
    );
    floor.position.y = -0.2;
    floor.receiveShadow = true;

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(11.5, 4.8, 0.35), makeMaterial(0xffffff));
    backWall.position.set(0, 2.4, -4.6);
    backWall.receiveShadow = true;

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4.8, 9.5), makeMaterial(0xf7f5ee));
    leftWall.position.set(-5.6, 2.4, 0);
    leftWall.receiveShadow = true;

    scene.add(floor, backWall, leftWall);

    const targets = [];
    const woodMat = makeMaterial(0xffffff, getWoodPBR(2, 1));
    const metalMat = makeMaterial(0x566560, { metalness: 0.55, roughness: 0.35 });
    const hl = (id, baseHex) => (hoveredId === id ? 0xe9b949 : baseHex);

    // 1. Breaker Switch (Left Wall)
    const swGroup = new THREE.Group();
    swGroup.position.set(-5.3, 2.1, -1.8);
    swGroup.userData = { objId: 'switch' };
    const swBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.1, 0.85), makeMaterial(hl('switch', 0x5d6d68)));
    const swLever = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.5, 0.28),
      makeMaterial(powerOn ? 0x36845b : 0xd99a83, { emissive: powerOn ? 0x36845b : 0x000000, emissiveIntensity: 0.45 })
    );
    swLever.position.set(0.18, powerOn ? 0.16 : -0.16, 0);
    swGroup.add(swBox, swLever);
    scene.add(swGroup);
    targets.push(swGroup);

    // 2. Laboratory Desk + Sliding Drawer + Access Card
    const deskGroup = new THREE.Group();
    deskGroup.position.set(-3.0, 0, -1.5);
    deskGroup.userData = { objId: 'desk' };
    const dTop = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 1.5), woodMat);
    dTop.position.y = 1.1;
    dTop.castShadow = true;
    const dBody = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.0, 1.3), makeMaterial(hl('desk', 0xe4e1d6)));
    dBody.position.y = 0.52;
    const drawer = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.36, 1.25), makeMaterial(0xffffff));
    drawer.position.set(-0.55, 0.78, drawerOpen ? 0.55 : 0.08);
    deskGroup.add(dTop, dBody, drawer);
    if (drawerOpen && !cardFound) {
      const card = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.3), makeMaterial(0x36845b, { emissive: 0x36845b, emissiveIntensity: 0.4 }));
      card.position.set(-0.55, 1.0, 0.85);
      deskGroup.add(card);
    }
    scene.add(deskGroup);
    targets.push(deskGroup);

    // 3. Scientific Microscope & Beaker Rack (On Desk)
    const scopeGroup = new THREE.Group();
    scopeGroup.position.set(-2.3, 1.18, -1.5);
    scopeGroup.userData = { objId: 'microscope' };
    const scopeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.14, 12), makeMaterial(hl('microscope', 0x2e648f)));
    const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.65, 10), metalMat);
    scopeTube.position.y = 0.38;
    scopeTube.rotation.z = -0.25;
    const beaker = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.35, 12), makeGlassMaterial(0xb9b5e8, 0.8));
    beaker.position.set(0.45, 0.18, 0.15);
    scopeGroup.add(scopeBase, scopeTube, beaker);
    scene.add(scopeGroup);
    targets.push(scopeGroup);

    // 4. Metal Storage Cabinet (Right) with Swinging Door
    const cabGroup = new THREE.Group();
    cabGroup.position.set(3.6, 0, -2.6);
    cabGroup.userData = { objId: 'cabinet' };
    const cabBody = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.7, 1.2), makeMaterial(hl('cabinet', 0xa8cbe8), { metalness: 0.25 }));
    cabBody.position.y = 1.35;
    cabBody.castShadow = true;
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-0.82, 1.35, 0.62);
    doorPivot.rotation.y = cabinetOpen ? -1.4 : 0;
    const cabDoor = new THREE.Mesh(new THREE.BoxGeometry(1.62, 2.55, 0.1), makeMaterial(cabinetOpen ? 0xb9d8b4 : 0x7cb0d8));
    cabDoor.position.x = 0.81;
    doorPivot.add(cabDoor);
    cabGroup.add(cabBody, doorPivot);
    scene.add(cabGroup);
    targets.push(cabGroup);

    // 5. Mechanical Symbol Lock (3 Clickable Wall Dials)
    dials.forEach((val, idx) => {
      const dial = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.4, 0.26, 6),
        makeMaterial(hoveredId === `dial-${idx}` ? 0xe9b949 : SYMBOL_COLORS[SYMBOLS[val]], {
          emissive: lockSolved ? 0x36845b : 0x000000,
          emissiveIntensity: lockSolved ? 0.35 : 0,
        })
      );
      dial.rotation.x = Math.PI / 2;
      dial.position.set(-1.05 + idx * 1.05, 3.15, -4.32);
      dial.userData = { objId: `dial-${idx}` };
      scene.add(dial);
      targets.push(dial);
    });

    // 6. Exit Door (Center Back Wall)
    const exitGroup = new THREE.Group();
    exitGroup.position.set(0, 0, -4.35);
    exitGroup.userData = { objId: 'door' };
    const unlocked = lockSolved && inventory.includes('Brass Key');
    const ePanel = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 2.9, 0.22),
      makeMaterial(hl('door', unlocked ? 0x36845b : 0x8d6c53))
    );
    ePanel.position.y = 1.45;
    const eGlass = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.85, 0.26), makeGlassMaterial(0xdbeeff, 0.82));
    eGlass.position.y = 2.05;
    exitGroup.add(ePanel, eGlass);
    scene.add(exitGroup);
    targets.push(exitGroup);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const getHitId = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(targets, true);
      if (hits.length === 0) return null;
      let cur = hits[0].object;
      while (cur && !cur.userData?.objId) cur = cur.parent;
      return cur?.userData?.objId || null;
    };

    const onMove = (e) => {
      const id = getHitId(e);
      setHoveredId((prev) => (prev === id ? prev : id));
      renderer.domElement.style.cursor = id ? 'pointer' : 'default';
    };

    const onClick = (e) => {
      const id = getHitId(e);
      if (id) handleInteract(id);
    };

    renderer.domElement.addEventListener('pointermove', onMove);
    renderer.domElement.addEventListener('click', onClick);

    let rafId;
    const animate = () => {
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
  }, [phase, powerOn, drawerOpen, cardFound, cabinetOpen, dials, lockSolved, inventory, hoveredId, graphicsQuality]);

  const finalScore = Math.max(120, 350 - moves * 10);
  const skillPoints = 14;
  const xpEarned = 75;
  const coinsEarned = 65;

  return (
    <GameShell
      title="The Locked Lab"
      levelLabel="Escape Room"
      objective={statusMsg}
      tutorialType="inspect-room"
      accentColor="#2E648F"
      phase={phase}
      instructions="Inspect the 2.5D isometric laboratory room: flip the wall breaker switch, open the desk drawer, inspect the microscope for the symbol code, unlock the cabinet, set the 3 wall dials, and open the Exit Door."
      controlsText="Hover and click objects in the 3D laboratory room."
      headerStats={
        <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>
          Actions {moves} · Dials [{dials.map((d) => SYMBOLS[d]).join('-')}]
        </span>
      }
      hintAction={
        <button type="button" className="btn btn-secondary btn-sm" onClick={handleContextualHint}>
          Hint
        </button>
      }
      inventoryBar={
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 800, color: '#64736C' }}>INVENTORY:</span>
          {[0, 1, 2, 3].map((slot) => {
            const item = inventory[slot];
            return (
              <div
                key={slot}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '4px 10px',
                  borderRadius: 8,
                  backgroundColor: item ? '#ECF6EA' : '#F5F4EF',
                  border: '1px solid rgba(36,52,47,0.14)',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                }}
              >
                {item ? <ItemThumbnail item={item} /> : null}
                <span>{item || 'Empty'}</span>
              </div>
            );
          })}
        </div>
      }
      resultSummary={{
        won: true,
        headline: 'Engineering Lab Unlocked!',
        detail: `Recovered the Festival Token and escaped in ${moves} steps.`,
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
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />
    </GameShell>
  );
}
