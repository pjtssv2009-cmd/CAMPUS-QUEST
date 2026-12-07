import * as THREE from 'three';
import { AVATAR_OPTIONS } from '../state/storage';
import {
  createSignboardTexture,
  getBrickPBR,
  getConcretePBR,
  getStonePavingPBR,
  getWoodPBR,
} from './textures';

export function makeMaterial(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.72,
    metalness: opts.metalness ?? 0.06,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    map: opts.map ?? null,
    bumpMap: opts.bumpMap ?? null,
    bumpScale: opts.bumpScale ?? 0.04,
  });
}

export function makeGlassMaterial(tint = 0xcfe8fa, opacity = 0.74) {
  return new THREE.MeshPhysicalMaterial({
    color: tint,
    roughness: 0.08,
    metalness: 0.08,
    transmission: 0.25,
    transparent: true,
    opacity,
    reflectivity: 0.9,
    clearcoat: 0.85,
    clearcoatRoughness: 0.1,
  });
}

/**
 * Architectural University Building with PBR concrete/brick, recessed glass curtain walls,
 * window mullions, entrance stairs, railings, pillars, signboard, and exterior sconces.
 */
export function createUniversityBuilding({
  name = 'BUILDING',
  subtitle = 'CAMPUS HALL',
  width = 9.0,
  height = 6.4,
  depth = 7.4,
  accentHex = '#527D69',
  style = 'modern', // 'glass-lab' | 'brick-eng' | 'library' | 'auditorium' | 'sports' | 'substation' | 'stage'
  restored = false,
}) {
  const group = new THREE.Group();

  const stonePBR = getStonePavingPBR(3, 2);
  const concPBR = getConcretePBR('#F6F4ED', 2, 2);
  const brickPBR = getBrickPBR('#C8846D', 3, 2);
  const woodPBR = getWoodPBR(2, 1);

  const stoneMat = makeMaterial(0xffffff, stonePBR);
  const mainWallMat =
    style === 'brick-eng'
      ? makeMaterial(0xffffff, brickPBR)
      : style === 'substation'
      ? makeMaterial(0xdcdad2, concPBR)
      : makeMaterial(0xffffff, concPBR);
  const metalMat = makeMaterial(0x566560, { roughness: 0.34, metalness: 0.65 });
  const woodMat = makeMaterial(0xffffff, woodPBR);
  const accentMat = makeMaterial(accentHex, {
    roughness: 0.5,
    emissive: restored ? accentHex : 0x000000,
    emissiveIntensity: restored ? 0.18 : 0,
  });
  const glassMat = makeGlassMaterial(restored ? 0xd9f2ff : 0x9bb5c4, restored ? 0.78 : 0.68);
  const sconceMat = makeMaterial(restored ? 0xffe4a8 : 0xbdb9ae, {
    emissive: restored ? 0xe9b949 : 0x000000,
    emissiveIntensity: restored ? 0.95 : 0,
  });

  // 1. Stepped Granite Terrace & Entrance Stairs (+Z front)
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 1.6, 0.7, depth + 1.8), stoneMat);
  plinth.position.y = 0.35;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  group.add(plinth);

  for (let st = 0; st < 3; st++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.22, 0.55), stoneMat);
    step.position.set(0, 0.11 + st * 0.22, depth / 2 + 1.35 - st * 0.42);
    step.castShadow = true;
    step.receiveShadow = true;
    group.add(step);
  }

  // Handrails beside stairs
  [-1.85, 1.85].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.5), metalMat);
    rail.position.set(rx, 0.95, depth / 2 + 0.9);
    rail.rotation.x = -0.35;
    group.add(rail);
  });

  // 2. Main Architectural Core
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), mainWallMat);
  body.position.y = 0.7 + height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // 3. Multi-floor Window Curtain Bays & Concrete/Metal Mullions
  const floors = height >= 6.0 ? 2 : 1;
  const cols = Math.max(3, Math.floor(width / 2.2));
  const bayW = (width - 1.4) / cols - 0.22;
  const floorH = (height - 1.3) / floors;

  for (let f = 0; f < floors; f++) {
    const wy = 1.4 + f * floorH + floorH * 0.42;
    for (let c = 0; c < cols; c++) {
      const wx = -width / 2 + 0.85 + bayW / 2 + c * (bayW + 0.22);
      // Skip center ground-floor door bay
      if (f === 0 && Math.abs(wx) < 1.3) continue;

      const frame = new THREE.Mesh(new THREE.BoxGeometry(bayW + 0.12, floorH * 0.68, 0.18), metalMat);
      frame.position.set(wx, wy, depth / 2 + 0.04);
      const pane = new THREE.Mesh(new THREE.BoxGeometry(bayW - 0.08, floorH * 0.58, 0.22), glassMat);
      pane.position.set(wx, wy, depth / 2 + 0.05);
      group.add(frame, pane);

      // Rear windows
      const backPane = pane.clone();
      backPane.position.z = -depth / 2 - 0.05;
      group.add(backPane);
    }
  }

  // 4. Double Glass Entrance Doors + Portico Canopy + Pillars
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.75, 0.24), metalMat);
  doorFrame.position.set(0, 0.7 + 1.38, depth / 2 + 0.06);
  const doorGlass = new THREE.Mesh(new THREE.BoxGeometry(2.25, 2.5, 0.28), glassMat);
  doorGlass.position.set(0, 0.7 + 1.32, depth / 2 + 0.07);
  group.add(doorFrame, doorGlass);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.28, 2.1), accentMat);
  canopy.position.set(0, 3.6, depth / 2 + 0.95);
  canopy.castShadow = true;
  group.add(canopy);

  [-1.85, 1.85].forEach((px) => {
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.22, 2.9, 14),
      style === 'library' ? stoneMat : metalMat
    );
    pillar.position.set(px, 2.15, depth / 2 + 1.75);
    pillar.castShadow = true;
    group.add(pillar);

    // Exterior warm sconce lamps
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), sconceMat);
    lamp.position.set(px * 0.72, 2.85, depth / 2 + 0.22);
    group.add(lamp);
  });

  // 5. Crisp 3D Architectural Signboard above Canopy
  const signTex = createSignboardTexture(name.toUpperCase(), subtitle.toUpperCase(), accentHex);
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 1.05, 0.14),
    makeMaterial(0xffffff, { map: signTex, roughness: 0.45 })
  );
  signBoard.position.set(0, 4.35, depth / 2 + 0.95);
  signBoard.castShadow = true;
  group.add(signBoard);

  // 6. Roof Cornice & Distinct Architectural Silhouette per Style
  const roofY = 0.7 + height;
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(width + 0.7, 0.42, depth + 0.7), stoneMat);
  cornice.position.y = roofY + 0.21;
  cornice.castShadow = true;
  group.add(cornice);

  if (style === 'glass-lab') {
    const atrium = new THREE.Mesh(new THREE.CylinderGeometry(width * 0.34, width * 0.38, 1.6, 20), glassMat);
    atrium.position.y = roofY + 1.15;
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(width * 0.34, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2),
      glassMat
    );
    dome.position.y = roofY + 1.95;
    // External structural steel ribs
    for (let r = 0; r < 4; r++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.1, width * 0.76), metalMat);
      rib.position.y = roofY + 1.3;
      rib.rotation.y = (r * Math.PI) / 4;
      group.add(rib);
    }
    group.add(atrium, dome);
  } else if (style === 'brick-eng') {
    // Rooftop solar array + HVAC tower
    for (let s = -1; s <= 1; s++) {
      const solar = new THREE.Mesh(new THREE.BoxGeometry(width * 0.72, 0.1, 1.1), makeMaterial(0x2e648f, { metalness: 0.55, roughness: 0.25 }));
      solar.position.set(0, roofY + 0.75, s * 1.6);
      solar.rotation.x = 0.32;
      group.add(solar);
    }
  } else if (style === 'library') {
    // Classical stepped pediment & skylight
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.1, width * 0.48, 1.8, 4), stoneMat);
    ped.rotation.y = Math.PI / 4;
    ped.position.y = roofY + 1.25;
    ped.castShadow = true;
    group.add(ped);
  } else if (style === 'auditorium') {
    // Curved timber & steel acoustic shell crown
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(width * 0.42, width * 0.46, 1.5, 24), woodMat);
    drum.position.y = roofY + 1.1;
    drum.castShadow = true;
    group.add(drum);
  } else if (style === 'substation') {
    // Transformer coils & cooling fins
    [-2.0, 0, 2.0].forEach((tx) => {
      const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.6, 12), makeMaterial(0xe8b77c, { metalness: 0.45 }));
      coil.position.set(tx, roofY + 1.1, 0);
      group.add(coil);
    });
  } else if (style === 'stage') {
    // Grand amphitheater truss arch
    const arch = new THREE.Mesh(new THREE.TorusGeometry(width * 0.42, 0.28, 10, 28, Math.PI), metalMat);
    arch.position.set(0, roofY + 0.4, 0);
    group.add(arch);
  }

  return { group };
}

/**
 * Multi-tier Architectural Courtyard Fountain with Animated Water & Spray Particles.
 */
export function createArchitecturalFountain() {
  const group = new THREE.Group();
  const stoneMat = makeMaterial(0xffffff, getStonePavingPBR(2, 2));
  const waterMat = makeGlassMaterial(0x88c5eb, 0.82);

  // Outer octagonal basin rim
  const basinBase = new THREE.Mesh(new THREE.CylinderGeometry(4.3, 4.6, 0.65, 24), stoneMat);
  basinBase.position.y = 0.325;
  basinBase.castShadow = true;
  basinBase.receiveShadow = true;

  const waterPool = new THREE.Mesh(new THREE.CylinderGeometry(3.85, 3.85, 0.45, 24), waterMat);
  waterPool.position.y = 0.36;

  // Center pedestal + 2 upper tiers
  const col1 = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 1.7, 16), stoneMat);
  col1.position.y = 1.15;
  col1.castShadow = true;

  const bowl1 = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 0.9, 0.45, 20), stoneMat);
  bowl1.position.y = 2.05;
  bowl1.castShadow = true;

  const col2 = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.48, 1.1, 14), stoneMat);
  col2.position.y = 2.75;

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), makeMaterial(0x527d69, { roughness: 0.35 }));
  finial.position.y = 3.5;

  // Animated water jet droplets
  const jets = new THREE.Group();
  const dropMat = makeGlassMaterial(0xdbf2ff, 0.85);
  for (let i = 0; i < 16; i++) {
    const drop = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), dropMat);
    const angle = (i / 16) * Math.PI * 2;
    drop.userData = { angle, phase: (i % 4) * 0.25 };
    jets.add(drop);
  }

  group.add(basinBase, waterPool, col1, bowl1, col2, finial, jets);
  return { group, waterPool, jets };
}

/**
 * Detailed 1.85m Human-Proportioned 3D College Student with Backpack, Clothing & Hair.
 */
export function createStudentCharacter3D(avatarId = 'aria') {
  const av = AVATAR_OPTIONS.find((a) => a.id === avatarId) || AVATAR_OPTIONS[0];
  const group = new THREE.Group();

  const skinMat = makeMaterial(av.skin, { roughness: 0.58 });
  const jacketMat = makeMaterial(av.coat, { roughness: 0.65 });
  const accentMat = makeMaterial(av.accent, { roughness: 0.52 });
  const jeansMat = makeMaterial(0x364a56, { roughness: 0.82 });
  const hairMat = makeMaterial(av.hair, { roughness: 0.7 });
  const shoeMat = makeMaterial(0xffffff, { roughness: 0.45 });
  const darkMat = makeMaterial(0x1f2b27, { roughness: 0.6 });

  const makeLeg = (xOff) => {
    const hip = new THREE.Group();
    hip.position.set(xOff, 0.92, 0);

    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.095, 0.44, 12), jeansMat);
    thigh.position.y = -0.22;
    thigh.castShadow = true;

    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.075, 0.42, 12), jeansMat);
    shin.position.y = -0.62;
    shin.castShadow = true;

    const sneaker = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.12, 0.3), shoeMat);
    sneaker.position.set(0, -0.86, 0.05);
    sneaker.castShadow = true;

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.31), accentMat);
    sole.position.set(0, -0.9, 0.05);

    hip.add(thigh, shin, sneaker, sole);
    return hip;
  };

  const leftLeg = makeLeg(-0.14);
  const rightLeg = makeLeg(0.14);
  group.add(leftLeg, rightLeg);

  // Pelvis & Layered Torso Jacket
  const hips = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.22, 0.2, 14), jeansMat);
  hips.position.y = 0.98;
  group.add(hips);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.56, 16), jacketMat);
  torso.position.y = 1.32;
  torso.castShadow = true;
  group.add(torso);

  // Shirt Collar & Zipper Trim
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.1, 14), makeMaterial(0xffffff));
  collar.position.y = 1.59;
  const zip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.48, 0.04), accentMat);
  zip.position.set(0, 1.32, 0.22);
  group.add(collar, zip);

  // Detailed 3D Student Backpack + Shoulder Straps + Water Bottle
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.46, 0.2), accentMat);
  pack.position.set(0, 1.34, -0.26);
  pack.castShadow = true;
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.06), makeMaterial(0xe8b77c));
  pocket.position.set(0, 1.23, -0.37);
  const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.18, 10), makeMaterial(0xa8cbe8));
  bottle.position.set(0.2, 1.24, -0.25);
  group.add(pack, pocket, bottle);

  [-0.13, 0.13].forEach((sx) => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.42, 0.05), darkMat);
    strap.position.set(sx, 1.36, 0.17);
    group.add(strap);
  });

  // Articulated Arms
  const makeArm = (xOff) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(xOff, 1.54, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.066, 0.52, 12), jacketMat);
    sleeve.position.y = -0.26;
    sleeve.castShadow = true;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), skinMat);
    hand.position.y = -0.54;
    shoulder.add(sleeve, hand);
    return shoulder;
  };
  const leftArm = makeArm(-0.3);
  const rightArm = makeArm(0.3);
  group.add(leftArm, rightArm);

  // Neck + Sculpted Head + Expressive Eyes + Hair
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.12, 12), skinMat);
  neck.position.y = 1.64;
  group.add(neck);

  const head = new THREE.Group();
  head.position.y = 1.81;
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 16), skinMat);
  cranium.scale.set(0.95, 1.05, 0.98);
  cranium.castShadow = true;
  head.add(cranium);

  // Nose + Eyes
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.06, 8), skinMat);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, -0.01, 0.2);
  head.add(nose);

  [-0.07, 0.07].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), darkMat);
    eye.position.set(ex, 0.03, 0.175);
    head.add(eye);
  });

  // Hair & Persona Accessory
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.215, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.rotation.x = -0.22;
  head.add(hairCap);

  if (av.id === 'aria') {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 8, 20, Math.PI), accentMat);
    head.add(band);
  } else if (av.id === 'rohan') {
    [-0.07, 0.07].forEach((gx) => {
      const lens = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.008, 6, 14), darkMat);
      lens.position.set(gx, 0.03, 0.195);
      head.add(lens);
    });
  } else if (av.id === 'mira') {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), hairMat);
    bun.position.set(0, 0.12, -0.18);
    head.add(bun);
  }

  group.add(head);
  return { group, leftLeg, rightLeg, leftArm, rightArm, head };
}

/**
 * Instanced Realistic Multi-Cluster Trees (Rich Botanical Greens).
 */
export function createInstancedTrees(scene, positions = []) {
  if (positions.length === 0) return null;
  const count = positions.length;

  const trunkGeo = new THREE.CylinderGeometry(0.2, 0.34, 2.5, 10);
  const trunkMat = makeMaterial(0x7d5d45, { roughness: 0.9 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
  trunks.castShadow = true;
  trunks.receiveShadow = true;

  const leafGeo = new THREE.IcosahedronGeometry(1.55, 1);
  const leafMat1 = makeMaterial(0x639b61, { roughness: 0.78 });
  const leafMat2 = makeMaterial(0x82b879, { roughness: 0.75 });
  const crowns1 = new THREE.InstancedMesh(leafGeo, leafMat1, count);
  const crowns2 = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.15, 1), leafMat2, count);
  crowns1.castShadow = true;
  crowns1.receiveShadow = true;
  crowns2.castShadow = true;

  const dummy = new THREE.Object3D();
  positions.forEach(([x, z, s = 1], i) => {
    dummy.position.set(x, 1.25 * s, z);
    dummy.scale.set(s, s, s);
    dummy.rotation.y = i * 1.3;
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 3.15 * s, z);
    dummy.scale.set(s * 1.05, s * 0.95, s * 1.05);
    dummy.updateMatrix();
    crowns1.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x + 0.45 * s, 4.1 * s, z - 0.3 * s);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    crowns2.setMatrixAt(i, dummy.matrix);
  });

  scene.add(trunks, crowns1, crowns2);
  return { crowns1, crowns2 };
}

export function createInstancedStreetlights(scene, positions = [], powered = false) {
  if (positions.length === 0) return;
  const count = positions.length;
  const poleMat = makeMaterial(0x4d5d58, { metalness: 0.65, roughness: 0.35 });
  const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.11, 4.2, 10), poleMat, count);
  poles.castShadow = true;

  const bulbMat = makeMaterial(powered ? 0xffe4a8 : 0xd6d2c8, {
    emissive: powered ? 0xe9b949 : 0x000000,
    emissiveIntensity: powered ? 1.15 : 0,
    roughness: 0.2,
  });
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.24, 12, 10), bulbMat, count);

  const dummy = new THREE.Object3D();
  positions.forEach(([x, z], i) => {
    dummy.position.set(x, 2.1, z);
    dummy.updateMatrix();
    poles.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x, 4.25, z);
    dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);
  });
  scene.add(poles, bulbs);
}

export function createInstancedBenches(scene, positions = []) {
  if (positions.length === 0) return;
  const count = positions.length;
  const woodMat = makeMaterial(0xffffff, getWoodPBR(2, 1));
  const metalMat = makeMaterial(0x4d5d58, { metalness: 0.55, roughness: 0.4 });

  const seats = new THREE.InstancedMesh(new THREE.BoxGeometry(1.9, 0.12, 0.62), woodMat, count);
  const backs = new THREE.InstancedMesh(new THREE.BoxGeometry(1.9, 0.42, 0.1), woodMat, count);
  const legs = new THREE.InstancedMesh(new THREE.BoxGeometry(1.65, 0.44, 0.5), metalMat, count);
  seats.castShadow = true;
  backs.castShadow = true;
  legs.castShadow = true;

  const dummy = new THREE.Object3D();
  positions.forEach(([x, z, rotY = 0], i) => {
    dummy.rotation.set(0, rotY, 0);
    dummy.position.set(x, 0.48, z);
    dummy.updateMatrix();
    seats.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x - Math.sin(rotY) * 0.25, 0.76, z - Math.cos(rotY) * 0.25);
    dummy.updateMatrix();
    backs.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 0.22, z);
    dummy.updateMatrix();
    legs.setMatrixAt(i, dummy.matrix);
  });
  scene.add(seats, backs, legs);
}

/**
 * Landscaped Shrubs & Colorful Flower Beds around Courtyard.
 */
export function createLandscapedFlowerBeds(scene, beds = []) {
  const hedgeMat = makeMaterial(0x558a54, { roughness: 0.82 });
  const petalColors = [0xe9b949, 0xd99a83, 0xb9b5e8, 0xffffff];
  beds.forEach(([x, z, w = 3.2, d = 1.6], idx) => {
    const border = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, 0.28, d + 0.3), makeMaterial(0xe4e1d6));
    border.position.set(x, 0.14, z);
    border.receiveShadow = true;
    const hedge = new THREE.Mesh(new THREE.BoxGeometry(w, 0.42, d), hedgeMat);
    hedge.position.set(x, 0.34, z);
    hedge.castShadow = true;
    scene.add(border, hedge);

    const flowerMat = makeMaterial(petalColors[idx % petalColors.length]);
    for (let f = -1; f <= 1; f++) {
      const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), flowerMat);
      bloom.position.set(x + f * (w * 0.28), 0.6, z);
      scene.add(bloom);
    }
  });
}
