import * as THREE from 'three';
import { AVATAR_OPTIONS } from '../state/storage';

export function makeMaterial(color, { roughness = 0.72, metalness = 0.06, emissive = 0x000000, emissiveIntensity = 0 } = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    emissive,
    emissiveIntensity,
  });
}

export function makeGlassMaterial(tint = 0xdbeeff, opacity = 0.72) {
  return new THREE.MeshPhysicalMaterial({
    color: tint,
    roughness: 0.12,
    metalness: 0.05,
    transmission: 0.35,
    transparent: true,
    opacity,
    reflectivity: 0.7,
  });
}

/**
 * Multi-part procedural modern university building with plinth, mullions, glass bays,
 * portico steps, roof parapet, and Living Campus restoration beacon.
 */
export function createUniversityBuilding({
  width = 7.5,
  height = 5.2,
  depth = 6.2,
  accentHex = '#B9D8B4',
  style = 'modern', // 'modern' | 'dome' | 'auditorium' | 'tower' | 'stage'
  restored = false,
}) {
  const group = new THREE.Group();

  const concreteMat = makeMaterial(0xffffff, { roughness: 0.78 });
  const trimMat = makeMaterial(0xe4e1d6, { roughness: 0.7 });
  const metalMat = makeMaterial(0x6c7c76, { roughness: 0.38, metalness: 0.55 });
  const accentMat = makeMaterial(accentHex, {
    roughness: 0.55,
    emissive: restored ? accentHex : 0x000000,
    emissiveIntensity: restored ? 0.25 : 0,
  });
  const glassMat = makeGlassMaterial(restored ? 0xe5f6ff : 0xbfc9cc, restored ? 0.78 : 0.65);

  // 1. Stepped architectural stone plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 1.1, 0.55, depth + 1.1), trimMat);
  plinth.position.y = 0.275;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  // 2. Main concrete body
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), concreteMat);
  body.position.y = 0.55 + height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // 3. Glass window bays + vertical concrete mullions (front & back)
  const bayCount = Math.max(2, Math.floor(width / 2));
  const bayWidth = (width - 1.1) / bayCount - 0.18;
  const winHeight = height * 0.62;

  for (let i = 0; i < bayCount; i++) {
    const wx = -width / 2 + 0.65 + bayWidth / 2 + i * (bayWidth + 0.18);
    const frontWin = new THREE.Mesh(new THREE.BoxGeometry(bayWidth, winHeight, 0.14), glassMat);
    frontWin.position.set(wx, 0.55 + height * 0.54, depth / 2 + 0.02);
    group.add(frontWin);

    const backWin = frontWin.clone();
    backWin.position.z = -depth / 2 - 0.02;
    group.add(backWin);
  }

  // 4. Horizontal accent frieze band & cantilevered roof slab
  const frieze = new THREE.Mesh(new THREE.BoxGeometry(width + 0.25, 0.42, depth + 0.25), accentMat);
  frieze.position.y = 0.55 + height - 0.15;
  frieze.castShadow = true;
  group.add(frieze);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(width + 0.65, 0.34, depth + 0.65), trimMat);
  roof.position.y = 0.55 + height + 0.22;
  roof.castShadow = true;
  roof.receiveShadow = true;
  group.add(roof);

  // 5. Entrance canopy + metal pillars
  const portico = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 1.4), accentMat);
  portico.position.set(0, 2.35, depth / 2 + 0.65);
  portico.castShadow = true;
  group.add(portico);

  [-1.05, 1.05].forEach((px) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.85, 10), metalMat);
    col.position.set(px, 1.42, depth / 2 + 1.15);
    col.castShadow = true;
    group.add(col);
  });

  // 6. Architectural roof feature per building style
  const roofTopY = 0.55 + height + 0.39;
  if (style === 'dome') {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(Math.min(width, depth) * 0.36, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
      glassMat
    );
    dome.position.y = roofTopY;
    group.add(dome);
  } else if (style === 'tower') {
    const spireBase = new THREE.Mesh(new THREE.BoxGeometry(width * 0.46, 1.6, depth * 0.46), accentMat);
    spireBase.position.y = roofTopY + 0.8;
    spireBase.castShadow = true;
    group.add(spireBase);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 2.2, 8), metalMat);
    mast.position.y = roofTopY + 2.6;
    group.add(mast);
  } else if (style === 'auditorium') {
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(width * 0.38, width * 0.44, 1.1, 16), accentMat);
    crown.position.y = roofTopY + 0.55;
    crown.castShadow = true;
    group.add(crown);
  } else if (style === 'stage') {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(width * 0.36, 0.24, 10, 24, Math.PI), accentMat);
    arch.position.set(0, roofTopY, 0);
    group.add(arch);
  } else {
    // Solar louver fins
    for (let s = -1; s <= 1; s++) {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(width * 0.65, 0.1, 0.8), metalMat);
      panel.position.set(0, roofTopY + 0.25, s * 1.25);
      panel.rotation.x = 0.28;
      group.add(panel);
    }
  }

  // 7. Restoration Beacon Orb on Roof
  const beaconMat = makeMaterial(restored ? 0x527d69 : 0xc6c3b8, {
    emissive: restored ? 0x76b896 : 0x000000,
    emissiveIntensity: restored ? 0.9 : 0,
    roughness: 0.3,
  });
  const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), beaconMat);
  beacon.position.set(0, roofTopY + (style === 'tower' ? 3.9 : 2.1), 0);
  group.add(beacon);

  return { group, beacon, accentMat, glassMat, beaconMat };
}

/**
 * Articulated 3D Student Character with Backpack, Hoodie, Head & Avatar Styling.
 */
export function createStudentCharacter3D(avatarId = 'aria') {
  const av = AVATAR_OPTIONS.find((a) => a.id === avatarId) || AVATAR_OPTIONS[0];
  const group = new THREE.Group();

  const skinMat = makeMaterial(av.skin, { roughness: 0.62 });
  const coatMat = makeMaterial(av.coat, { roughness: 0.68 });
  const accentMat = makeMaterial(av.accent, { roughness: 0.55 });
  const hairMat = makeMaterial(av.hair, { roughness: 0.75 });
  const darkMat = makeMaterial(0x24342f, { roughness: 0.72 });
  const shoeMat = makeMaterial(0xffffff, { roughness: 0.5 });

  // Legs (pivoted at hip y = 0.72)
  const makeLeg = (xOff) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOff, 0.72, 0);
    const legMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.64, 10), darkMat);
    legMesh.position.y = -0.32;
    legMesh.castShadow = true;
    pivot.add(legMesh);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.34), shoeMat);
    shoe.position.set(0, -0.65, 0.05);
    shoe.castShadow = true;
    pivot.add(shoe);
    return pivot;
  };

  const leftLeg = makeLeg(-0.16);
  const rightLeg = makeLeg(0.16);
  group.add(leftLeg, rightLeg);

  // Torso Hoodie
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.31, 0.76, 12), coatMat);
  torso.position.y = 1.1;
  torso.castShadow = true;
  group.add(torso);

  // Scarf / Collar Trim
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.055, 8, 16), accentMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.48;
  group.add(collar);

  // 3D Student Backpack
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.24), accentMat);
  pack.position.set(0, 1.14, -0.32);
  pack.castShadow = true;
  group.add(pack);
  const packPocket = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.06), makeMaterial(0xe8b77c));
  packPocket.position.set(0, 1.02, -0.45);
  group.add(packPocket);

  // Arms (pivoted at shoulder y = 1.4)
  const makeArm = (xOff) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOff, 1.4, 0);
    const armMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.56, 10), coatMat);
    armMesh.position.y = -0.26;
    armMesh.castShadow = true;
    pivot.add(armMesh);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), skinMat);
    hand.position.y = -0.56;
    pivot.add(hand);
    return pivot;
  };
  const leftArm = makeArm(-0.36);
  const rightArm = makeArm(0.36);
  group.add(leftArm, rightArm);

  // Head Group
  const head = new THREE.Group();
  head.position.y = 1.76;
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), skinMat);
  cranium.castShadow = true;
  head.add(cranium);

  // Eyes
  const eyeGeo = new THREE.SphereGeometry(0.032, 8, 8);
  const leftEye = new THREE.Mesh(eyeGeo, darkMat);
  leftEye.position.set(-0.09, 0.02, 0.25);
  const rightEye = leftEye.clone();
  rightEye.position.x = 0.09;
  head.add(leftEye, rightEye);

  // Hair cap
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.295, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    av.id === 'zoya' ? makeMaterial(0xd99a83) : hairMat
  );
  hair.rotation.x = -0.18;
  head.add(hair);

  group.add(head);

  return { group, leftLeg, rightLeg, leftArm, rightArm, head };
}

/**
 * Instanced multi-tier pastel trees for fast 60fps rendering.
 */
export function createInstancedTrees(scene, positions = []) {
  if (positions.length === 0) return;
  const count = positions.length;

  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.3, 1.9, 8);
  const trunkMat = makeMaterial(0x8d6c53, { roughness: 0.88 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
  trunks.castShadow = true;
  trunks.receiveShadow = true;

  const crownGeo = new THREE.DodecahedronGeometry(1.35, 1);
  const crownMat = makeMaterial(0x9fc89b, { roughness: 0.78 });
  const crowns = new THREE.InstancedMesh(crownGeo, crownMat, count);
  crowns.castShadow = true;
  crowns.receiveShadow = true;

  const topGeo = new THREE.DodecahedronGeometry(0.95, 1);
  const topMat = makeMaterial(0xb9d8b4, { roughness: 0.76 });
  const tops = new THREE.InstancedMesh(topGeo, topMat, count);
  tops.castShadow = true;

  const dummy = new THREE.Object3D();
  positions.forEach(([x, z, scale = 1], i) => {
    dummy.position.set(x, 0.95 * scale, z);
    dummy.scale.set(scale, scale, scale);
    dummy.rotation.y = i * 1.1;
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 2.35 * scale, z);
    dummy.updateMatrix();
    crowns.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x + 0.25 * scale, 3.35 * scale, z - 0.15 * scale);
    dummy.updateMatrix();
    tops.setMatrixAt(i, dummy.matrix);
  });

  scene.add(trunks, crowns, tops);
}

/**
 * Instanced Campus Streetlights (glow warmly once Power Crisis is restored).
 */
export function createInstancedStreetlights(scene, positions = [], powered = false) {
  if (positions.length === 0) return;
  const count = positions.length;

  const poleGeo = new THREE.CylinderGeometry(0.07, 0.1, 3.6, 8);
  const poleMat = makeMaterial(0x5d6e68, { metalness: 0.5, roughness: 0.4 });
  const poles = new THREE.InstancedMesh(poleGeo, poleMat, count);
  poles.castShadow = true;

  const bulbGeo = new THREE.SphereGeometry(0.24, 10, 10);
  const bulbMat = makeMaterial(powered ? 0xffe4a8 : 0xdad7cd, {
    emissive: powered ? 0xe8b77c : 0x000000,
    emissiveIntensity: powered ? 1.1 : 0,
    roughness: 0.25,
  });
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, count);

  const dummy = new THREE.Object3D();
  positions.forEach(([x, z], i) => {
    dummy.position.set(x, 1.8, z);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    poles.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 3.7, z);
    dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);
  });

  scene.add(poles, bulbs);
}

/**
 * Instanced Wood & Metal Campus Benches.
 */
export function createInstancedBenches(scene, positions = []) {
  if (positions.length === 0) return;
  const count = positions.length;
  const seatGeo = new THREE.BoxGeometry(1.7, 0.12, 0.58);
  const seatMat = makeMaterial(0xb98b60, { roughness: 0.72 });
  const seats = new THREE.InstancedMesh(seatGeo, seatMat, count);
  seats.castShadow = true;
  seats.receiveShadow = true;

  const legGeo = new THREE.BoxGeometry(1.4, 0.42, 0.45);
  const legMat = makeMaterial(0x52635d, { metalness: 0.45, roughness: 0.45 });
  const legs = new THREE.InstancedMesh(legGeo, legMat, count);
  legs.castShadow = true;

  const dummy = new THREE.Object3D();
  positions.forEach(([x, z, rotY = 0], i) => {
    dummy.rotation.set(0, rotY, 0);
    dummy.position.set(x, 0.48, z);
    dummy.updateMatrix();
    seats.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 0.21, z);
    dummy.updateMatrix();
    legs.setMatrixAt(i, dummy.matrix);
  });

  scene.add(seats, legs);
}
