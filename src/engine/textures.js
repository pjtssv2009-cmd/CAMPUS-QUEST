import * as THREE from 'three';

// Shared 512x512 procedural PBR texture cache (zero external network assets)
const texCache = new Map();

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function makeCanvasTexture(key, size, repeatX, repeatY, drawFn, isSRGB = true) {
  const cacheKey = `${key}_${repeatX}_${repeatY}`;
  if (texCache.has(cacheKey)) return texCache.get(cacheKey);

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isSRGB ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = 4;
  texCache.set(cacheKey, tex);
  return tex;
}

export function getGrassPBR(repeat = 18) {
  const map = makeCanvasTexture(`grass_col_${repeat}`, 512, repeat, repeat, (ctx, sz) => {
    const rand = seededRand(101);
    ctx.fillStyle = '#73A66B';
    ctx.fillRect(0, 0, sz, sz);
    for (let i = 0; i < 6500; i++) {
      const x = rand() * sz;
      const y = rand() * sz;
      const tone = rand();
      ctx.fillStyle = tone < 0.33 ? '#62945B' : tone < 0.7 ? '#83B57B' : '#96C78D';
      ctx.fillRect(x, y, 2 + rand() * 3, 4 + rand() * 6);
    }
  });

  const bumpMap = makeCanvasTexture(`grass_bump_${repeat}`, 256, repeat, repeat, (ctx, sz) => {
    const rand = seededRand(102);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, sz, sz);
    for (let i = 0; i < 3200; i++) {
      const v = Math.floor(90 + rand() * 95);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(rand() * sz, rand() * sz, 2, 4);
    }
  }, false);

  return { map, bumpMap, bumpScale: 0.08, roughness: 0.88 };
}

export function getStonePavingPBR(repeatX = 6, repeatY = 6) {
  const map = makeCanvasTexture(`stone_col_${repeatX}_${repeatY}`, 512, repeatX, repeatY, (ctx, sz) => {
    const rand = seededRand(202);
    ctx.fillStyle = '#DCD8CC';
    ctx.fillRect(0, 0, sz, sz);
    const cols = 4;
    const rows = 8;
    const cw = sz / cols;
    const ch = sz / rows;

    for (let r = 0; r < rows; r++) {
      const offset = r % 2 === 1 ? cw / 2 : 0;
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + offset;
        const y = r * ch;
        const shade = Math.floor(232 + (rand() - 0.5) * 18);
        ctx.fillStyle = `rgb(${shade}, ${shade - 4}, ${shade - 12})`;
        ctx.fillRect(x + 3, y + 3, cw - 6, ch - 6);
      }
    }
  });

  const bumpMap = makeCanvasTexture(`stone_bump_${repeatX}_${repeatY}`, 512, repeatX, repeatY, (ctx, sz) => {
    ctx.fillStyle = '#404040';
    ctx.fillRect(0, 0, sz, sz);
    const cols = 4;
    const rows = 8;
    const cw = sz / cols;
    const ch = sz / rows;
    ctx.fillStyle = '#CFCFCF';
    for (let r = 0; r < rows; r++) {
      const offset = r % 2 === 1 ? cw / 2 : 0;
      for (let c = -1; c <= cols; c++) {
        ctx.fillRect(c * cw + offset + 3, r * ch + 3, cw - 6, ch - 6);
      }
    }
  }, false);

  return { map, bumpMap, bumpScale: 0.05, roughness: 0.78 };
}

export function getBrickPBR(tintHex = '#C97B63', repeatX = 3, repeatY = 2) {
  const map = makeCanvasTexture(`brick_${tintHex}_${repeatX}_${repeatY}`, 512, repeatX, repeatY, (ctx, sz) => {
    const rand = seededRand(303);
    ctx.fillStyle = '#D9D4C7'; // Mortar
    ctx.fillRect(0, 0, sz, sz);
    const cols = 4;
    const rows = 8;
    const bw = sz / cols;
    const bh = sz / rows;
    const baseCol = new THREE.Color(tintHex);

    for (let r = 0; r < rows; r++) {
      const off = r % 2 === 1 ? bw / 2 : 0;
      for (let c = -1; c <= cols; c++) {
        const col = baseCol.clone().offsetHSL(0, (rand() - 0.5) * 0.05, (rand() - 0.5) * 0.08);
        ctx.fillStyle = `#${col.getHexString()}`;
        ctx.fillRect(c * bw + off + 3, r * bh + 3, bw - 6, bh - 6);
      }
    }
  });

  const bumpMap = makeCanvasTexture(`brick_bump_${repeatX}_${repeatY}`, 512, repeatX, repeatY, (ctx, sz) => {
    ctx.fillStyle = '#383838';
    ctx.fillRect(0, 0, sz, sz);
    const cols = 4;
    const rows = 8;
    const bw = sz / cols;
    const bh = sz / rows;
    ctx.fillStyle = '#DADADA';
    for (let r = 0; r < rows; r++) {
      const off = r % 2 === 1 ? bw / 2 : 0;
      for (let c = -1; c <= cols; c++) {
        ctx.fillRect(c * bw + off + 3, r * bh + 3, bw - 6, bh - 6);
      }
    }
  }, false);

  return { map, bumpMap, bumpScale: 0.06, roughness: 0.84 };
}

export function getConcretePBR(tintHex = '#F3F1EA', repeatX = 2, repeatY = 2) {
  const map = makeCanvasTexture(`conc_${tintHex}_${repeatX}_${repeatY}`, 512, repeatX, repeatY, (ctx, sz) => {
    const rand = seededRand(404);
    const base = new THREE.Color(tintHex);
    ctx.fillStyle = `#${base.getHexString()}`;
    ctx.fillRect(0, 0, sz, sz);
    for (let i = 0; i < 4500; i++) {
      const v = rand() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(36,52,47,0.06)';
      ctx.fillStyle = v;
      ctx.fillRect(rand() * sz, rand() * sz, 2 + rand() * 3, 2 + rand() * 3);
    }
    // Subtle architectural panel seams
    ctx.strokeStyle = 'rgba(36,52,47,0.08)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, sz - 2, sz / 2 - 1);
    ctx.strokeRect(1, sz / 2, sz - 2, sz / 2 - 1);
  });
  return { map, roughness: 0.78, metalness: 0.04 };
}

export function getAsphaltPBR(repeatX = 4, repeatY = 4) {
  const map = makeCanvasTexture(`asphalt_${repeatX}_${repeatY}`, 512, repeatX, repeatY, (ctx, sz) => {
    const rand = seededRand(505);
    ctx.fillStyle = '#56605D';
    ctx.fillRect(0, 0, sz, sz);
    for (let i = 0; i < 5500; i++) {
      const g = Math.floor(72 + rand() * 35);
      ctx.fillStyle = `rgb(${g}, ${g + 4}, ${g + 2})`;
      ctx.fillRect(rand() * sz, rand() * sz, 2, 2);
    }
  });
  return { map, roughness: 0.9, metalness: 0.05 };
}

export function getWoodPBR(repeatX = 2, repeatY = 1) {
  const map = makeCanvasTexture(`wood_${repeatX}_${repeatY}`, 512, repeatX, repeatY, (ctx, sz) => {
    const rand = seededRand(606);
    ctx.fillStyle = '#B8895C';
    ctx.fillRect(0, 0, sz, sz);
    for (let y = 0; y < sz; y += 6) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(130, 88, 50, 0.16)' : 'rgba(235, 200, 160, 0.14)';
      ctx.fillRect(0, y, sz, 3 + rand() * 3);
    }
  });
  return { map, roughness: 0.68, metalness: 0.05 };
}

export function createSignboardTexture(title, subtitle, accentHex = '#527D69') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 512, 128);

  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 18, 128);
  ctx.strokeStyle = '#24342F';
  ctx.lineWidth = 5;
  ctx.strokeRect(2, 2, 508, 124);

  ctx.fillStyle = '#24342F';
  ctx.font = '800 36px Manrope, Plus Jakarta Sans, sans-serif';
  ctx.fillText(title, 36, 60);

  ctx.fillStyle = '#5A6B65';
  ctx.font = '700 22px Manrope, Plus Jakarta Sans, sans-serif';
  ctx.fillText(subtitle, 36, 98);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
