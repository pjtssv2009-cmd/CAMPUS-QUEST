import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createThreeViewport } from '../engine/threeUtils';
import {
  createInstancedBenches,
  createInstancedStreetlights,
  createInstancedTrees,
  createStudentCharacter3D,
  createUniversityBuilding,
  makeMaterial,
} from '../engine/builders3d';
import { CAMPUS_LOCATIONS, FESTIVAL_STAGE_LOCATION } from '../data/campusWorld';

export function Campus3DWorld({
  avatarId = 'aria',
  completedMissions = [],
  festivalUnlocked = false,
  festivalActive = false,
  menuMode = false,
  graphicsQuality = 'high',
  onInteractLocation,
}) {
  const containerRef = useRef(null);
  const [nearbyLoc, setNearbyLoc] = useState(null);
  const [hoveredLoc, setHoveredLoc] = useState(null);
  const targetPosRef = useRef(null);
  const playerPosRef = useRef({ x: 0, z: 6.5 });
  const interactCbRef = useRef(onInteractLocation);
  interactCbRef.current = onInteractLocation;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const { scene, camera, renderer, dispose } = createThreeViewport(container, {
      graphicsQuality,
      fov: menuMode ? 42 : 46,
      fogNear: 44,
      fogFar: 120,
      cameraPos: menuMode ? [28, 22, 34] : [0, 14, 22],
      shadowExtent: 40,
    });

    // 1. Landscaped Ground Lawn & Stone Pathways
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(130, 130),
      makeMaterial(0xe3ece1, { roughness: 0.92 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Central Garden Circular Stone Plaza
    const pathMat = makeMaterial(0xf2efe6, { roughness: 0.86 });
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.8, 0.16, 36), pathMat);
    plaza.position.y = 0.08;
    plaza.receiveShadow = true;
    scene.add(plaza);

    // Reflecting Pool & Central Monument Sundial
    const poolRim = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.35, 10, 32), makeMaterial(0xffffff));
    poolRim.rotation.x = Math.PI / 2;
    poolRim.position.y = 0.18;
    scene.add(poolRim);

    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(3.25, 3.25, 0.12, 28),
      makeMaterial(0xa8cbe8, { roughness: 0.15, metalness: 0.1 })
    );
    water.position.y = 0.14;
    scene.add(water);

    const obelisk = new THREE.Mesh(new THREE.ConeGeometry(0.6, 3.4, 4), makeMaterial(0x527d69, { roughness: 0.5 }));
    obelisk.position.y = 1.85;
    obelisk.castShadow = true;
    scene.add(obelisk);

    // Pathways radiating from Central Garden to every building
    const allLocs = [...CAMPUS_LOCATIONS, FESTIVAL_STAGE_LOCATION];
    allLocs.forEach((loc) => {
      const dx = loc.doorPos[0];
      const dz = loc.doorPos[1];
      const len = Math.hypot(dx, dz);
      const pathStrip = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.1, len), pathMat);
      pathStrip.position.set(dx / 2, 0.05, dz / 2);
      pathStrip.rotation.y = Math.atan2(dx, dz);
      pathStrip.receiveShadow = true;
      scene.add(pathStrip);
    });

    // 2. Living Campus Prop: Canal & Broken/Restored Bridge near Sports Ground
    const canal = new THREE.Mesh(
      new THREE.BoxGeometry(5.5, 0.14, 18),
      makeMaterial(0x9bc4e6, { roughness: 0.18 })
    );
    canal.position.set(-20.5, 0.04, 10);
    scene.add(canal);

    const bridgeRestored = completedMissions.includes('bridge-engineer');
    if (bridgeRestored) {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.36, 3.2), makeMaterial(0xe8b77c));
      deck.position.set(-20.5, 0.55, 10);
      deck.castShadow = true;
      scene.add(deck);
      const van = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.0, 1.1), makeMaterial(0x527d69));
      van.position.set(-20.5, 1.25, 10);
      van.castShadow = true;
      scene.add(van);
    } else {
      // Broken abutments showing crisis state
      [-23.2, -17.8].forEach((bx) => {
        const stub = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.4, 3.0), makeMaterial(0xd99a83));
        stub.position.set(bx, 0.45, 10);
        scene.add(stub);
      });
    }

    // 3. Living Campus Prop: Drone Landing Pad & Docked Drone
    const droneRestored = completedMissions.includes('drone-commander');
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(2.4, 2.6, 0.18, 24),
      makeMaterial(droneRestored ? 0x527d69 : 0xc6c3b8)
    );
    pad.position.set(-11, 0.1, 14);
    scene.add(pad);
    if (droneRestored) {
      const droneBody = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.28, 1.1), makeMaterial(0xa8cbe8));
      droneBody.position.set(-11, 0.65, 14);
      droneBody.castShadow = true;
      scene.add(droneBody);
    }

    // 4. Build All Campus Buildings + Colliders + Click Hitboxes
    const colliders = [];
    const clickTargets = [];
    const animatedBeacons = [];

    CAMPUS_LOCATIONS.forEach((loc) => {
      const restored = completedMissions.includes(loc.missionId);
      const [w, h, d] = loc.size;
      const b = createUniversityBuilding({
        width: w,
        height: h,
        depth: d,
        accentHex: loc.accent,
        style: loc.style,
        restored,
      });
      b.group.position.set(loc.pos[0], 0, loc.pos[1]);
      // Face toward center (0,0)
      b.group.rotation.y = Math.atan2(-loc.pos[0], -loc.pos[1]);
      b.group.userData = { loc };
      scene.add(b.group);
      animatedBeacons.push(b.beacon);

      // Interaction ring on ground in front of door
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.35, 1.75, 28),
        makeMaterial(restored ? 0x527d69 : loc.accent, {
          emissive: restored ? 0x527d69 : 0x000000,
          emissiveIntensity: restored ? 0.35 : 0,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(loc.doorPos[0], 0.13, loc.doorPos[1]);
      ring.userData = { loc };
      scene.add(ring);
      clickTargets.push(b.group, ring);

      colliders.push({
        minX: loc.pos[0] - w * 0.55,
        maxX: loc.pos[0] + w * 0.55,
        minZ: loc.pos[1] - d * 0.55,
        maxZ: loc.pos[1] + d * 0.55,
      });
    });

    // Festival Stage
    const stageBuilt = createUniversityBuilding({
      width: FESTIVAL_STAGE_LOCATION.size[0],
      height: FESTIVAL_STAGE_LOCATION.size[1],
      depth: FESTIVAL_STAGE_LOCATION.size[2],
      accentHex: festivalActive || festivalUnlocked ? '#527D69' : '#CFCBC2',
      style: 'stage',
      restored: festivalUnlocked || festivalActive,
    });
    stageBuilt.group.position.set(FESTIVAL_STAGE_LOCATION.pos[0], 0, FESTIVAL_STAGE_LOCATION.pos[1]);
    stageBuilt.group.userData = { loc: FESTIVAL_STAGE_LOCATION };
    scene.add(stageBuilt.group);
    animatedBeacons.push(stageBuilt.beacon);

    const stageRing = new THREE.Mesh(
      new THREE.RingGeometry(1.6, 2.05, 32),
      makeMaterial(festivalUnlocked ? 0x527d69 : 0xc6c3b8)
    );
    stageRing.rotation.x = -Math.PI / 2;
    stageRing.position.set(FESTIVAL_STAGE_LOCATION.doorPos[0], 0.13, FESTIVAL_STAGE_LOCATION.doorPos[1]);
    stageRing.userData = { loc: FESTIVAL_STAGE_LOCATION };
    scene.add(stageRing);
    clickTargets.push(stageBuilt.group, stageRing);

    colliders.push({
      minX: -5.2,
      maxX: 5.2,
      minZ: -25.6,
      maxZ: -18.4,
    });

    // Festival Banners & Confetti Particles when Festival is Active
    const confettiGroup = new THREE.Group();
    if (festivalActive) {
      const bannerColors = [0xb9b5e8, 0xb9d8b4, 0xe8b77c, 0xa8cbe8, 0xd99a83];
      for (let i = 0; i < 10; i++) {
        const angle = (i / 10) * Math.PI * 2;
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.4, 8), makeMaterial(0x5d6e68));
        pole.position.set(Math.cos(angle) * 9.5, 2.2, Math.sin(angle) * 9.5);
        const flag = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.4, 0.8), makeMaterial(bannerColors[i % 5]));
        flag.position.set(Math.cos(angle) * 9.5, 3.6, Math.sin(angle) * 9.5);
        scene.add(pole, flag);
      }

      for (let p = 0; p < 55; p++) {
        const mote = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.18, 0),
          makeMaterial(bannerColors[p % 5], { emissive: bannerColors[p % 5], emissiveIntensity: 0.45 })
        );
        mote.position.set((Math.random() - 0.5) * 34, 1 + Math.random() * 14, (Math.random() - 0.5) * 34);
        confettiGroup.add(mote);
      }
      scene.add(confettiGroup);
    }

    // 5. Instanced Trees, Streetlights & Benches
    createInstancedTrees(scene, [
      [-10, -10, 1.05], [10, -10, 1.0], [-10, 10, 0.95], [10, 10, 1.05],
      [-26, -12, 1.1], [26, -12, 1.0], [-28, 16, 1.15], [28, 16, 1.05],
      [-8, -24, 0.9], [8, -24, 0.9], [-12, 26, 1.0], [12, 26, 1.0],
    ]);

    const powerRestored = completedMissions.includes('power-crisis') || festivalActive;
    createInstancedStreetlights(
      scene,
      [
        [-7, -5], [7, -5], [-7, 5], [7, 5],
        [-14, -7], [14, -7], [-14, 11], [14, 11],
      ],
      powerRestored
    );

    createInstancedBenches(scene, [
      [-5.5, 0, Math.PI / 2],
      [5.5, 0, -Math.PI / 2],
      [0, 6.2, Math.PI],
      [0, -6.2, 0],
    ]);

    // 6. 3D Student Character with Backpack
    const student = createStudentCharacter3D(avatarId);
    student.group.position.set(playerPosRef.current.x, 0, playerPosRef.current.z);
    if (!menuMode) scene.add(student.group);

    // Input Handling (WASD / Arrows / E / Raycast click)
    const keys = {};
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const findLocFromObject = (obj) => {
      let cur = obj;
      while (cur) {
        if (cur.userData?.loc) return cur.userData.loc;
        cur = cur.parent;
      }
      return null;
    };

    const onKeyDown = (e) => {
      if (menuMode || festivalActive) return;
      keys[e.key.toLowerCase()] = true;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        targetPosRef.current = null;
      }
      if (e.key.toLowerCase() === 'e') {
        const hit = allLocs.find(
          (l) => Math.hypot(student.group.position.x - l.doorPos[0], student.group.position.z - l.doorPos[1]) < 4.2
        );
        if (hit && interactCbRef.current) interactCbRef.current(hit);
      }
    };

    const onKeyUp = (e) => {
      keys[e.key.toLowerCase()] = false;
    };

    const onPointerMove = (e) => {
      if (menuMode || festivalActive) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickTargets, true);
      const loc = hits.length > 0 ? findLocFromObject(hits[0].object) : null;
      setHoveredLoc(loc);
      renderer.domElement.style.cursor = loc ? 'pointer' : 'default';
    };

    const onClick = (e) => {
      if (menuMode || festivalActive) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickTargets, true);
      if (hits.length > 0) {
        const loc = findLocFromObject(hits[0].object);
        if (loc) {
          const dist = Math.hypot(
            student.group.position.x - loc.doorPos[0],
            student.group.position.z - loc.doorPos[1]
          );
          if (dist < 3.4) {
            interactCbRef.current?.(loc);
          } else {
            targetPosRef.current = { x: loc.doorPos[0], z: loc.doorPos[1], loc };
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('click', onClick);

    let rafId;
    let lastTs = performance.now();
    let walkPhase = 0;
    let orbitAngle = 0;

    const animate = (now) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      // Rotate beacons & festival confetti
      animatedBeacons.forEach((b, idx) => {
        b.rotation.y += dt * 1.4;
        b.position.y += Math.sin(now * 0.002 + idx) * 0.0025;
      });
      if (festivalActive) {
        confettiGroup.children.forEach((m, i) => {
          m.rotation.x += dt * 1.8;
          m.rotation.y += dt * 2.1;
          m.position.y += Math.sin(now * 0.002 + i) * 0.012;
        });
      }

      if (menuMode || festivalActive) {
        orbitAngle += dt * (festivalActive ? 0.28 : 0.12);
        const rad = festivalActive ? 28 : 38;
        camera.position.set(Math.sin(orbitAngle) * rad, festivalActive ? 16 : 21, Math.cos(orbitAngle) * rad);
        camera.lookAt(0, 1.8, festivalActive ? -4 : 0);
      } else {
        // Movement vector from WASD / Arrows or Click-to-Walk target
        let mx = 0;
        let mz = 0;
        if (keys['w'] || keys['arrowup']) mz -= 1;
        if (keys['s'] || keys['arrowdown']) mz += 1;
        if (keys['a'] || keys['arrowleft']) mx -= 1;
        if (keys['d'] || keys['arrowright']) mx += 1;

        if (mx === 0 && mz === 0 && targetPosRef.current) {
          const dx = targetPosRef.current.x - student.group.position.x;
          const dz = targetPosRef.current.z - student.group.position.z;
          const d = Math.hypot(dx, dz);
          if (d < 0.7) {
            const arrivedLoc = targetPosRef.current.loc;
            targetPosRef.current = null;
            interactCbRef.current?.(arrivedLoc);
          } else {
            mx = dx / d;
            mz = dz / d;
          }
        }

        const moving = mx !== 0 || mz !== 0;
        if (moving) {
          const mag = Math.hypot(mx, mz);
          const nx = mx / mag;
          const nz = mz / mag;
          const speed = 10.5;
          let candX = Math.max(-31, Math.min(31, student.group.position.x + nx * speed * dt));
          let candZ = Math.max(-29, Math.min(29, student.group.position.z + nz * speed * dt));

          // Simple AABB collision check
          const blocked = (x, z) =>
            colliders.some((c) => x > c.minX && x < c.maxX && z > c.minZ && z < c.maxZ) ||
            Math.hypot(x, z) < 3.6; // Fountain center

          if (!blocked(candX, student.group.position.z)) student.group.position.x = candX;
          if (!blocked(student.group.position.x, candZ)) student.group.position.z = candZ;

          playerPosRef.current = { x: student.group.position.x, z: student.group.position.z };

          // Smooth character rotation
          const targetRot = Math.atan2(nx, nz);
          let diff = targetRot - student.group.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          student.group.rotation.y += diff * Math.min(1, dt * 12);

          // Walking swing animation
          walkPhase += dt * 11;
          student.leftLeg.rotation.x = Math.sin(walkPhase) * 0.55;
          student.rightLeg.rotation.x = -Math.sin(walkPhase) * 0.55;
          student.leftArm.rotation.x = -Math.sin(walkPhase) * 0.45;
          student.rightArm.rotation.x = Math.sin(walkPhase) * 0.45;
        } else {
          student.leftLeg.rotation.x *= 0.82;
          student.rightLeg.rotation.x *= 0.82;
          student.leftArm.rotation.x *= 0.82;
          student.rightArm.rotation.x *= 0.82;
        }

        // Smooth camera follow
        const camTargetX = student.group.position.x;
        const camTargetZ = student.group.position.z + 18;
        camera.position.x += (camTargetX - camera.position.x) * Math.min(1, dt * 6);
        camera.position.z += (camTargetZ - camera.position.z) * Math.min(1, dt * 6);
        camera.position.y += (14.5 - camera.position.y) * Math.min(1, dt * 6);
        camera.lookAt(student.group.position.x, 1.5, student.group.position.z - 2);

        // Proximity check for contextual interaction prompt
        const near = allLocs.find(
          (l) => Math.hypot(student.group.position.x - l.doorPos[0], student.group.position.z - l.doorPos[1]) < 4.2
        );
        setNearbyLoc((prev) => (prev?.id === near?.id ? prev : near || null));
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('click', onClick);
      dispose();
    };
  }, [avatarId, completedMissions, festivalUnlocked, festivalActive, menuMode, graphicsQuality]);

  const activePrompt = nearbyLoc || hoveredLoc;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />

      {!menuMode && !festivalActive && activePrompt && (
        <div
          style={{
            position: 'fixed',
            bottom: 70,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 22,
            backgroundColor: '#FFFFFF',
            border: `2px solid ${activePrompt.deepAccent}`,
            borderRadius: 16,
            padding: '12px 20px',
            boxShadow: '0 12px 30px rgba(36, 52, 47, 0.14)',
            display: 'flex',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <div>
            <div style={{ fontSize: '0.75rem', fontWeight: 800, color: activePrompt.deepAccent, textTransform: 'uppercase' }}>
              {activePrompt.name}
            </div>
            <div style={{ fontWeight: 800, fontSize: '1rem', color: '#24342F' }}>
              {activePrompt.missionTitle}
            </div>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onInteractLocation?.(activePrompt)}
          >
            {nearbyLoc ? 'Enter [E]' : 'Walk Here'}
          </button>
        </div>
      )}

      {!menuMode && !festivalActive && (
        <div
          style={{
            position: 'fixed',
            bottom: 16,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 20,
            backgroundColor: 'rgba(255, 255, 255, 0.92)',
            border: '1px solid rgba(36,52,47,0.12)',
            borderRadius: '999px',
            padding: '7px 18px',
            fontSize: '0.8rem',
            color: '#4D5E58',
            pointerEvents: 'none',
          }}
        >
          <strong>WASD / Arrows</strong> Move · <strong>Click</strong> Building to Walk · <strong>E</strong> Interact · Keys <strong>1–8</strong> Quick-Jump
        </div>
      )}
    </div>
  );
}
