import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { createThreeViewport } from '../engine/threeUtils';
import {
  createArchitecturalFountain,
  createInstancedBenches,
  createInstancedStreetlights,
  createInstancedTrees,
  createLandscapedFlowerBeds,
  createStudentCharacter3D,
  createUniversityBuilding,
  makeMaterial,
} from '../engine/builders3d';
import {
  getAsphaltPBR,
  getGrassPBR,
  getStonePavingPBR,
} from '../engine/textures';
import { CAMPUS_LOCATIONS, FESTIVAL_STAGE_LOCATION } from '../data/campusWorld';

// Predefined NPC strolling waypoints around the central courtyard & avenues
const NPC_LOOPS = [
  { avatar: 'rohan', points: [[-9, 8], [9, 8], [9, -6], [-9, -6]], speed: 2.1 },
  { avatar: 'mira', points: [[11, 9], [11, -11], [-2, -16], [-11, -9]], speed: 1.9 },
  { avatar: 'aria', points: [[-12, -4], [-12, 11], [4, 14], [12, 4]], speed: 2.0 },
  { avatar: 'rohan', points: [[-6, 18], [6, 18], [8, 25], [-8, 25]], speed: 1.85 },
];

export function Campus3DWorld({
  avatarId = 'aria',
  completedMissions = [],
  activeObjectiveLoc = null,
  festivalUnlocked = false,
  festivalActive = false,
  menuMode = false,
  overviewMode = false,
  showGuidance = true,
  graphicsQuality = 'high',
  onInteractLocation,
  onTelemetryUpdate,
}) {
  const containerRef = useRef(null);
  const [nearbyLoc, setNearbyLoc] = useState(null);
  const [floatingLabels, setFloatingLabels] = useState([]);

  const targetWalkRef = useRef(null);
  const playerPosRef = useRef({ x: 0, z: 24, yaw: Math.PI }); // Start near Main Entrance looking North toward Fountain!
  const camStateRef = useRef({ yaw: 0, pitch: 0.36, dist: 5.8 });
  const interactCbRef = useRef(onInteractLocation);
  const telemetryCbRef = useRef(onTelemetryUpdate);
  interactCbRef.current = onInteractLocation;
  telemetryCbRef.current = onTelemetryUpdate;

  const overviewRef = useRef(overviewMode);
  const guidanceRef = useRef(showGuidance);
  const activeObjRef = useRef(activeObjectiveLoc);
  overviewRef.current = overviewMode;
  guidanceRef.current = showGuidance;
  activeObjRef.current = activeObjectiveLoc;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const { scene, camera, renderer, dispose } = createThreeViewport(container, {
      graphicsQuality,
      fov: menuMode ? 48 : 58,
      cameraPos: menuMode ? [32, 20, 36] : [0, 4.5, 29.5],
      shadowExtent: 46,
    });

    // 1. Rich Textured Grass Campus Grounds & Stone Courtyard Paving
    const grassMat = makeMaterial(0xffffff, getGrassPBR(22));
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), grassMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const stoneMat = makeMaterial(0xffffff, getStonePavingPBR(8, 8));
    const asphaltMat = makeMaterial(0xffffff, getAsphaltPBR(6, 6));

    // Main North-South Grand Boulevard from Entrance Gate (0, 34) to Festival Stage (-2, -21)
    const mainWalk = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.12, 60), stoneMat);
    mainWalk.position.set(0, 0.06, 5);
    mainWalk.receiveShadow = true;
    scene.add(mainWalk);

    // Central Landscaped Courtyard Plaza
    const courtyard = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 11.8, 0.15, 36), stoneMat);
    courtyard.position.set(0, 0.075, 2);
    courtyard.receiveShadow = true;
    scene.add(courtyard);

    // Connecting Walkways to all Asymmetric Buildings
    const allLocs = [...CAMPUS_LOCATIONS, FESTIVAL_STAGE_LOCATION];
    allLocs.forEach((loc) => {
      const sx = 0;
      const sz = 2;
      const ex = loc.doorPos[0];
      const ez = loc.doorPos[1];
      const len = Math.hypot(ex - sx, ez - sz);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, len), stoneMat);
      strip.position.set((sx + ex) / 2, 0.055, (sz + ez) / 2);
      strip.rotation.y = Math.atan2(ex - sx, ez - sz);
      strip.receiveShadow = true;
      scene.add(strip);
    });

    // Main University Entrance Archway at (0, 34)
    const gateGroup = new THREE.Group();
    gateGroup.position.set(0, 0, 34);
    const gateStoneMat = makeMaterial(0xffffff, getStonePavingPBR(2, 2));
    [-3.6, 3.6].forEach((gx) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(1.4, 4.6, 1.4), gateStoneMat);
      col.position.set(gx, 2.3, 0);
      col.castShadow = true;
      gateGroup.add(col);
    });
    const gateBeam = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.9, 1.2), makeMaterial(0x527d69));
    gateBeam.position.set(0, 4.7, 0);
    gateBeam.castShadow = true;
    gateGroup.add(gateBeam);
    scene.add(gateGroup);

    // 2. Architectural 3-Tier Courtyard Fountain at (0, 2)
    const fountain = createArchitecturalFountain();
    fountain.group.position.set(0, 0, 2);
    scene.add(fountain.group);

    // Landscaped Flower Beds around Courtyard
    createLandscapedFlowerBeds(scene, [
      [-7.2, -3.5, 3.4, 1.5],
      [7.2, -3.5, 3.4, 1.5],
      [-7.2, 7.5, 3.4, 1.5],
      [7.2, 7.5, 3.4, 1.5],
    ]);

    // 3. West Canal & Broken/Restored Supply Bridge
    const canal = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.14, 24), makeMaterial(0x88c5eb, { roughness: 0.15 }));
    canal.position.set(-19, 0.05, 22);
    scene.add(canal);

    const bridgeRestored = completedMissions.includes('bridge-engineer');
    if (bridgeRestored) {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.4, 3.4), makeMaterial(0xe8b77c));
      deck.position.set(-19, 0.65, 22);
      deck.castShadow = true;
      const truck = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.0, 1.2), makeMaterial(0x527d69));
      truck.position.set(-19, 1.35, 22);
      truck.castShadow = true;
      scene.add(deck, truck);
    } else {
      [-22.2, -15.8].forEach((bx) => {
        const stub = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 3.2), makeMaterial(0xd99a83));
        stub.position.set(bx, 0.5, 22);
        scene.add(stub);
      });
    }

    // 4. Asphalt Drone Helipad at Drone Landing Area
    const droneRestored = completedMissions.includes('drone-commander');
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 0.16, 28), asphaltMat);
    pad.position.set(-10.2, 0.09, 24.5);
    pad.receiveShadow = true;
    const hRing = new THREE.Mesh(
      new THREE.RingGeometry(2.1, 2.5, 28),
      makeMaterial(droneRestored ? 0x36845b : 0xe9b949)
    );
    hRing.rotation.x = -Math.PI / 2;
    hRing.position.set(-10.2, 0.18, 24.5);
    scene.add(pad, hRing);

    if (droneRestored) {
      const drone = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 1.2), makeMaterial(0xa8cbe8));
      drone.position.set(-10.2, 0.5, 24.5);
      drone.castShadow = true;
      scene.add(drone);
    }

    // 5. Distinct Asymmetric University Buildings + Colliders + Objective Beacons
    const colliders = [];
    const clickTargets = [];

    CAMPUS_LOCATIONS.forEach((loc) => {
      const restored = completedMissions.includes(loc.missionId);
      const [w, h, d] = loc.size;
      const built = createUniversityBuilding({
        name: loc.shortName,
        subtitle: loc.missionTitle,
        width: w,
        height: h,
        depth: d,
        accentHex: loc.accent,
        style: loc.style,
        restored,
      });
      built.group.position.set(loc.pos[0], 0, loc.pos[1]);
      built.group.rotation.y = loc.rotY;
      built.group.userData = { loc };
      scene.add(built.group);
      clickTargets.push(built.group);

      // Door interaction ring
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.25, 1.65, 28),
        makeMaterial(restored ? 0x36845b : 0xe9b949, {
          emissive: restored ? 0x36845b : 0xe9b949,
          emissiveIntensity: 0.35,
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(loc.doorPos[0], 0.14, loc.doorPos[1]);
      ring.userData = { loc };
      scene.add(ring);
      clickTargets.push(ring);

      // Axis-aligned approximate building collider
      const boundW = Math.abs(Math.cos(loc.rotY)) * w + Math.abs(Math.sin(loc.rotY)) * d;
      const boundD = Math.abs(Math.sin(loc.rotY)) * w + Math.abs(Math.cos(loc.rotY)) * d;
      colliders.push({
        minX: loc.pos[0] - boundW * 0.54,
        maxX: loc.pos[0] + boundW * 0.54,
        minZ: loc.pos[1] - boundD * 0.54,
        maxZ: loc.pos[1] + boundD * 0.54,
      });
    });

    // Innovation Festival Stage
    const stageBuilt = createUniversityBuilding({
      name: 'FESTIVAL STAGE',
      subtitle: festivalUnlocked ? 'READY TO LAUNCH' : 'RESTORE ALL 7 MISSIONS',
      width: FESTIVAL_STAGE_LOCATION.size[0],
      height: FESTIVAL_STAGE_LOCATION.size[1],
      depth: FESTIVAL_STAGE_LOCATION.size[2],
      accentHex: festivalUnlocked || festivalActive ? '#36845B' : '#9AA6A0',
      style: 'stage',
      restored: festivalUnlocked || festivalActive,
    });
    stageBuilt.group.position.set(FESTIVAL_STAGE_LOCATION.pos[0], 0, FESTIVAL_STAGE_LOCATION.pos[1]);
    stageBuilt.group.userData = { loc: FESTIVAL_STAGE_LOCATION };
    scene.add(stageBuilt.group);
    clickTargets.push(stageBuilt.group);

    colliders.push({ minX: -7.8, maxX: 3.8, minZ: -31, maxZ: -23 });

    // Progressive Festival Decorations as missions are completed
    const restoredCount = completedMissions.length;
    const bannerColors = [0xb9b5e8, 0xb9d8b4, 0xe8b77c, 0xa8cbe8, 0xd99a83, 0x527d69, 0xe9b949];
    const flags = [];
    for (let i = 0; i < Math.min(restoredCount * 2, 14); i++) {
      const px = -12 + (i % 7) * 4;
      const pz = i < 7 ? -18 : 16;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.0, 8), makeMaterial(0x566560));
      pole.position.set(px, 2.0, pz);
      const flag = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 1.3), makeMaterial(bannerColors[i % 7]));
      flag.position.set(px, 3.5, pz + 0.65);
      scene.add(pole, flag);
      flags.push(flag);
    }

    // Active Objective Beacon Diamond (Golden #E9B949)
    const objectiveBeacon = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.55, 0),
      makeMaterial(0xe9b949, { emissive: 0xe9b949, emissiveIntensity: 0.75, roughness: 0.2 })
    );
    scene.add(objectiveBeacon);

    // Highlighted Walkable Guidance Chevrons
    const guidanceGroup = new THREE.Group();
    const chevronMat = makeMaterial(0xe9b949, { emissive: 0xe9b949, emissiveIntensity: 0.55 });
    for (let g = 0; g < 10; g++) {
      const marker = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), chevronMat);
      guidanceGroup.add(marker);
    }
    scene.add(guidanceGroup);

    // Celebration Confetti Particles
    const confettiGroup = new THREE.Group();
    if (festivalActive) {
      for (let p = 0; p < 70; p++) {
        const mote = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.18, 0),
          makeMaterial(bannerColors[p % 7], { emissive: bannerColors[p % 7], emissiveIntensity: 0.45 })
        );
        mote.position.set((Math.random() - 0.5) * 42, 1 + Math.random() * 15, (Math.random() - 0.5) * 42);
        confettiGroup.add(mote);
      }
      scene.add(confettiGroup);
    }

    // 6. Trees, Streetlights, Benches, Soaring Birds & Strolling NPCs
    const trees = createInstancedTrees(scene, [
      [-10, -14, 1.1], [10, -14, 1.0], [-12, 18, 1.05], [12, 18, 1.1],
      [-28, -4, 1.15], [29, 2, 1.1], [-27, 23, 1.0], [27, 24, 1.05],
      [-11, -30, 1.0], [11, -30, 1.0], [-20, -32, 1.15], [24, -22, 1.05],
    ]);

    const powerRestored = completedMissions.includes('power-crisis') || festivalActive;
    createInstancedStreetlights(
      scene,
      [
        [-3.5, 29], [3.5, 29], [-3.5, 18], [3.5, 18],
        [-9.5, 2], [9.5, 2], [-3.5, -14], [3.5, -14],
      ],
      powerRestored
    );

    createInstancedBenches(scene, [
      [-6.5, 2, Math.PI / 2],
      [6.5, 2, -Math.PI / 2],
      [0, 9.8, Math.PI],
      [0, -5.8, 0],
    ]);

    // Soaring Birds high overhead
    const birds = [];
    const birdMat = makeMaterial(0x24342f);
    for (let b = 0; b < 5; b++) {
      const bird = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.5, 4), birdMat);
      bird.rotation.x = Math.PI / 2;
      scene.add(bird);
      birds.push({ mesh: bird, radius: 14 + b * 3, speed: 0.25 + b * 0.04, phase: b * 1.4, height: 15 + b * 1.2 });
    }

    // Strolling NPC Students
    const npcs = NPC_LOOPS.map((cfg) => {
      const char3d = createStudentCharacter3D(cfg.avatar);
      char3d.group.position.set(cfg.points[0][0], 0, cfg.points[0][1]);
      if (!menuMode) scene.add(char3d.group);
      return { ...cfg, char3d, wpIdx: 1, walkPhase: Math.random() * 6 };
    });

    // 7. Player 3D College Student (1.85m tall)
    const student = createStudentCharacter3D(avatarId);
    student.group.position.set(playerPosRef.current.x, 0, playerPosRef.current.z);
    student.group.rotation.y = playerPosRef.current.yaw;
    if (!menuMode) scene.add(student.group);

    // Input Handling: Camera Drag, Wheel Zoom, WASD Camera-Relative, E Interact, Raycast Click
    const keys = {};
    let dragging = false;
    let dragMoved = false;
    let lastPointer = { x: 0, y: 0 };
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
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(e.key.toLowerCase())) {
        targetWalkRef.current = null;
      }
      if (e.key.toLowerCase() === 'e') {
        const hit = allLocs.find(
          (l) => Math.hypot(student.group.position.x - l.doorPos[0], student.group.position.z - l.doorPos[1]) < 4.8
        );
        if (hit && interactCbRef.current) interactCbRef.current(hit);
      }
    };

    const onKeyUp = (e) => {
      keys[e.key.toLowerCase()] = false;
    };

    const onPointerDown = (e) => {
      if (menuMode || festivalActive) return;
      dragging = true;
      dragMoved = false;
      lastPointer = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e) => {
      if (menuMode || festivalActive) return;
      if (dragging) {
        const dx = e.clientX - lastPointer.x;
        const dy = e.clientY - lastPointer.y;
        if (Math.hypot(dx, dy) > 4) dragMoved = true;
        lastPointer = { x: e.clientX, y: e.clientY };
        camStateRef.current.yaw -= dx * 0.0065;
        camStateRef.current.pitch = Math.max(0.16, Math.min(0.95, camStateRef.current.pitch + dy * 0.005));
        return;
      }
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickTargets, true);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
    };

    const onPointerUp = (e) => {
      if (menuMode || festivalActive) return;
      const wasClick = dragging && !dragMoved;
      dragging = false;
      if (!wasClick) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickTargets, true);
      if (hits.length > 0) {
        const loc = findLocFromObject(hits[0].object);
        if (loc) {
          const dist = Math.hypot(student.group.position.x - loc.doorPos[0], student.group.position.z - loc.doorPos[1]);
          if (dist < 4.2) interactCbRef.current?.(loc);
          else targetWalkRef.current = { x: loc.doorPos[0], z: loc.doorPos[1], loc };
        }
      }
    };

    const onWheel = (e) => {
      if (menuMode || festivalActive) return;
      camStateRef.current.dist = Math.max(3.6, Math.min(12.5, camStateRef.current.dist + e.deltaY * 0.006));
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: true });

    let rafId;
    let lastTs = performance.now();
    let walkPhase = 0;
    let idlePhase = 0;
    let orbitAngle = 0;
    let lastUiSync = 0;

    const animate = (now) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      // Fountain Spray & Water Shimmer
      fountain.jets.children.forEach((drop) => {
        const t = ((now * 0.0011 + drop.userData.phase) % 1);
        const r = 0.25 + t * 1.45;
        const y = 2.3 + Math.sin(t * Math.PI) * 1.45 - t * 1.65;
        drop.position.set(Math.cos(drop.userData.angle) * r, Math.max(0.4, y), Math.sin(drop.userData.angle) * r);
      });

      // Gentle Flag Flutter & Tree Breeze
      flags.forEach((f, idx) => {
        f.rotation.y = Math.sin(now * 0.004 + idx) * 0.22;
      });
      if (trees) {
        trees.crowns2.rotation.y = Math.sin(now * 0.0008) * 0.012;
      }

      // Birds Circling Overhead
      birds.forEach((b) => {
        const a = now * 0.001 * b.speed + b.phase;
        b.mesh.position.set(Math.cos(a) * b.radius, b.height + Math.sin(a * 2) * 0.6, Math.sin(a) * b.radius);
        b.mesh.rotation.y = -a;
      });

      if (menuMode || festivalActive) {
        orbitAngle += dt * (festivalActive ? 0.22 : 0.1);
        const rad = festivalActive ? 32 : 42;
        camera.position.set(Math.sin(orbitAngle) * rad, festivalActive ? 16 : 19, Math.cos(orbitAngle) * rad);
        camera.lookAt(0, 2.2, festivalActive ? -6 : 0);
      } else {
        // Animate Strolling NPCs
        npcs.forEach((npc) => {
          const wp = npc.points[npc.wpIdx];
          const dx = wp[0] - npc.char3d.group.position.x;
          const dz = wp[1] - npc.char3d.group.position.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 0.4) {
            npc.wpIdx = (npc.wpIdx + 1) % npc.points.length;
          } else {
            npc.char3d.group.position.x += (dx / dist) * npc.speed * dt;
            npc.char3d.group.position.z += (dz / dist) * npc.speed * dt;
            npc.char3d.group.rotation.y = Math.atan2(dx, dz);
            npc.walkPhase += dt * 7.5;
            npc.char3d.leftLeg.rotation.x = Math.sin(npc.walkPhase) * 0.45;
            npc.char3d.rightLeg.rotation.x = -Math.sin(npc.walkPhase) * 0.45;
            npc.char3d.leftArm.rotation.x = -Math.sin(npc.walkPhase) * 0.35;
            npc.char3d.rightArm.rotation.x = Math.sin(npc.walkPhase) * 0.35;
          }
        });

        // Player Movement (Camera-Relative WASD / Arrows or Auto-Walk)
        let fwd = 0;
        let strafe = 0;
        if (keys['w'] || keys['arrowup']) fwd += 1;
        if (keys['s'] || keys['arrowdown']) fwd -= 1;
        if (keys['a'] || keys['arrowleft']) strafe -= 1;
        if (keys['d'] || keys['arrowright']) strafe += 1;

        let mx = 0;
        let mz = 0;
        const camYaw = camStateRef.current.yaw;

        if (fwd !== 0 || strafe !== 0) {
          mx = -Math.sin(camYaw) * fwd + Math.cos(camYaw) * strafe;
          mz = -Math.cos(camYaw) * fwd - Math.sin(camYaw) * strafe;
        } else if (targetWalkRef.current) {
          const dx = targetWalkRef.current.x - student.group.position.x;
          const dz = targetWalkRef.current.z - student.group.position.z;
          const d = Math.hypot(dx, dz);
          if (d < 0.75) {
            const loc = targetWalkRef.current.loc;
            targetWalkRef.current = null;
            interactCbRef.current?.(loc);
          } else {
            mx = dx / d;
            mz = dz / d;
          }
        }

        const moving = mx !== 0 || mz !== 0;
        const sprinting = Boolean(keys['shift']);

        if (moving) {
          const mag = Math.hypot(mx, mz);
          const nx = mx / mag;
          const nz = mz / mag;
          const speed = sprinting ? 9.8 : 6.4;

          const candX = Math.max(-36, Math.min(36, student.group.position.x + nx * speed * dt));
          const candZ = Math.max(-34, Math.min(35, student.group.position.z + nz * speed * dt));

          const blocked = (x, z) =>
            colliders.some((c) => x > c.minX && x < c.maxX && z > c.minZ && z < c.maxZ) ||
            Math.hypot(x - 0, z - 2) < 4.7; // Fountain rim

          if (!blocked(candX, student.group.position.z)) student.group.position.x = candX;
          if (!blocked(student.group.position.x, candZ)) student.group.position.z = candZ;

          const targetRot = Math.atan2(nx, nz);
          let diff = targetRot - student.group.rotation.y;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          student.group.rotation.y += diff * Math.min(1, dt * 12);

          walkPhase += dt * (sprinting ? 14 : 9.5);
          const swing = sprinting ? 0.75 : 0.52;
          student.leftLeg.rotation.x = Math.sin(walkPhase) * swing;
          student.rightLeg.rotation.x = -Math.sin(walkPhase) * swing;
          student.leftArm.rotation.x = -Math.sin(walkPhase) * (swing * 0.85);
          student.rightArm.rotation.x = Math.sin(walkPhase) * (swing * 0.85);
        } else {
          idlePhase += dt * 2.4;
          student.leftLeg.rotation.x *= 0.82;
          student.rightLeg.rotation.x *= 0.82;
          student.leftArm.rotation.x *= 0.82;
          student.rightArm.rotation.x *= 0.82;
          student.head.rotation.y = Math.sin(idlePhase * 0.7) * 0.08;
        }

        playerPosRef.current = {
          x: student.group.position.x,
          z: student.group.position.z,
          yaw: student.group.rotation.y,
        };

        // Third-Person Follow Camera vs Optional Overview Camera
        if (overviewRef.current) {
          const tx = 0;
          const ty = 34;
          const tz = 38;
          camera.position.lerp(new THREE.Vector3(tx, ty, tz), Math.min(1, dt * 4.5));
          camera.lookAt(0, 1, -2);
        } else {
          const { yaw, pitch, dist } = camStateRef.current;
          const horiz = Math.cos(pitch) * dist;
          let cx = student.group.position.x + Math.sin(yaw) * horiz;
          let cz = student.group.position.z + Math.cos(yaw) * horiz;
          const cy = Math.max(1.2, 1.7 + Math.sin(pitch) * dist);

          // Simple camera collision push-out if inside a building
          for (const c of colliders) {
            if (cx > c.minX && cx < c.maxX && cz > c.minZ && cz < c.maxZ) {
              cx = student.group.position.x + Math.sin(yaw) * 2.5;
              cz = student.group.position.z + Math.cos(yaw) * 2.5;
            }
          }

          camera.position.lerp(new THREE.Vector3(cx, cy, cz), Math.min(1, dt * 10));
          // Look slightly above chest so student stays cleanly in lower-middle screen
          camera.lookAt(student.group.position.x, 1.95, student.group.position.z);
        }

        // Active Objective Beacon & Highlighted Route Chevrons
        const activeTarget = activeObjRef.current;
        if (activeTarget) {
          objectiveBeacon.visible = true;
          objectiveBeacon.position.set(
            activeTarget.doorPos[0],
            5.8 + Math.sin(now * 0.004) * 0.45,
            activeTarget.doorPos[1]
          );
          objectiveBeacon.rotation.y += dt * 2.2;

          guidanceGroup.visible = guidanceRef.current;
          if (guidanceRef.current) {
            const px = student.group.position.x;
            const pz = student.group.position.z;
            const tx = activeTarget.doorPos[0];
            const tz = activeTarget.doorPos[1];
            const flowOffset = (now * 0.0005) % 0.1;
            guidanceGroup.children.forEach((m, idx) => {
              const t = Math.min(0.95, (idx + 1) / 11 + flowOffset);
              m.position.set(px + (tx - px) * t, 0.28, pz + (tz - pz) * t);
            });
          }
        } else {
          objectiveBeacon.visible = false;
          guidanceGroup.visible = false;
        }

        // Throttled UI sync (Minimap telemetry + Floating 3D entrance labels + Nearby prompt)
        if (now - lastUiSync > 90) {
          lastUiSync = now;
          const near = allLocs.find(
            (l) => Math.hypot(student.group.position.x - l.doorPos[0], student.group.position.z - l.doorPos[1]) < 4.8
          );
          setNearbyLoc((prev) => (prev?.id === near?.id ? prev : near || null));

          telemetryCbRef.current?.({
            x: student.group.position.x,
            z: student.group.position.z,
            yaw: student.group.rotation.y,
          });

          // Project building entrance labels cleanly onto screen
          const cw = container.clientWidth;
          const ch = container.clientHeight;
          const projected = [];
          allLocs.forEach((loc) => {
            const distToPlayer = Math.hypot(
              student.group.position.x - loc.doorPos[0],
              student.group.position.z - loc.doorPos[1]
            );
            const isActive = activeTarget?.id === loc.id;
            if (distToPlayer < 26 || isActive || overviewRef.current) {
              const v = new THREE.Vector3(loc.doorPos[0], 5.3, loc.doorPos[1]);
              v.project(camera);
              if (v.z < 1) {
                const sx = (v.x * 0.5 + 0.5) * cw;
                const sy = (-v.y * 0.5 + 0.5) * ch;
                if (sx > 40 && sx < cw - 40 && sy > 55 && sy < ch - 70) {
                  projected.push({
                    id: loc.id,
                    name: loc.shortName,
                    isActive,
                    restored: loc.missionId ? completedMissions.includes(loc.missionId) : false,
                    sx,
                    sy,
                  });
                }
              }
            }
          });
          setFloatingLabels(projected);
        }
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('wheel', onWheel);
      dispose();
    };
  }, [avatarId, completedMissions, festivalUnlocked, festivalActive, menuMode, graphicsQuality]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />

      {/* Crisp Floating 3D Entrance Nameplates */}
      {!menuMode && !festivalActive &&
        floatingLabels.map((lbl) => (
          <div
            key={lbl.id}
            style={{
              position: 'absolute',
              left: lbl.sx,
              top: lbl.sy,
              transform: 'translate(-50%, -100%)',
              zIndex: 12,
              pointerEvents: 'none',
              backgroundColor: lbl.isActive ? '#E9B949' : 'rgba(255, 255, 255, 0.92)',
              color: '#24342F',
              border: `1.5px solid ${lbl.isActive ? '#24342F' : lbl.restored ? '#36845B' : 'rgba(36,52,47,0.2)'}`,
              borderRadius: 6,
              padding: '3px 9px',
              fontSize: '0.73rem',
              fontWeight: 800,
              letterSpacing: '0.02em',
              whiteSpace: 'nowrap',
              boxShadow: '0 4px 12px rgba(36, 52, 47, 0.14)',
            }}
          >
            {lbl.name} {lbl.restored ? '· Restored' : ''}
          </div>
        ))}

      {/* Center Contextual Interaction Prompt (Only when near entrance) */}
      {!menuMode && !festivalActive && nearbyLoc && (
        <div
          style={{
            position: 'fixed',
            bottom: 34,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 24,
            backgroundColor: '#FFFFFF',
            border: '2px solid #527D69',
            borderRadius: 10,
            padding: '10px 18px',
            boxShadow: '0 10px 28px rgba(36, 52, 47, 0.18)',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <span style={{ fontWeight: 800, fontSize: '0.94rem', color: '#24342F' }}>
            Press <strong>E</strong> to enter {nearbyLoc.name}
          </span>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onInteractLocation?.(nearbyLoc)}>
            Enter
          </button>
        </div>
      )}
    </div>
  );
}
