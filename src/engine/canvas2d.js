import { AVATAR_OPTIONS } from '../state/storage';
import { soundEngine } from '../audio/soundEngine';

const BEST_STORAGE_KEY = 'campus_quest_2d_records_v1';

export function getMissionBest(missionId) {
  try {
    const raw = window.localStorage.getItem(BEST_STORAGE_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return Number(parsed?.[missionId] || 0);
  } catch {
    return 0;
  }
}

export function saveMissionBest(missionId, score) {
  try {
    const raw = window.localStorage.getItem(BEST_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    const prev = Number(parsed?.[missionId] || 0);
    const nextBest = Math.max(prev, Math.round(score));
    parsed[missionId] = nextBest;
    window.localStorage.setItem(BEST_STORAGE_KEY, JSON.stringify(parsed));
    return { best: nextBest, isNewBest: Math.round(score) > prev };
  } catch {
    return { best: Math.round(score), isNewBest: false };
  }
}

export const gameSfx = {
  click: () => soundEngine.playClick(),
  rotate: () => {
    soundEngine.playTone(480, 0.06, 'triangle', 0.05, 0);
    soundEngine.playTone(620, 0.05, 'sine', 0.04, 0.03);
  },
  snap: () => {
    soundEngine.playTone(340, 0.07, 'triangle', 0.06, 0);
    soundEngine.playTone(510, 0.08, 'sine', 0.05, 0.04);
  },
  laserLock: () => {
    soundEngine.playTone(660, 0.12, 'sine', 0.06, 0);
    soundEngine.playTone(880, 0.16, 'triangle', 0.06, 0.07);
    soundEngine.playTone(1174, 0.22, 'sine', 0.05, 0.14);
  },
  pickup: () => soundEngine.playCoin(),
  jump: () => {
    soundEngine.playTone(310, 0.08, 'sine', 0.05, 0);
    soundEngine.playTone(470, 0.1, 'triangle', 0.04, 0.04);
  },
  checkpoint: () => soundEngine.playXp(),
  error: () => soundEngine.playIncorrect(),
  victory: () => soundEngine.playAchievement(),
  whoosh: () => soundEngine.playTone(260, 0.14, 'sine', 0.035, 0),
};

export function syncCanvasSize(canvas) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(320, Math.floor(rect.width));
  const h = Math.max(240, Math.floor(rect.height));
  if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width: w, height: h };
}

export function roundRectPath(ctx, x, y, w, h, r = 8) {
  const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function fillRoundedRect(ctx, x, y, w, h, r, fillStyle, strokeStyle = null, lineWidth = 1.5) {
  roundRectPath(ctx, x, y, w, h, r);
  if (fillStyle) {
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }
  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

export class ParticlePool {
  constructor() {
    this.items = [];
  }

  spawn({ x, y, vx = 0, vy = 0, size = 4, color = '#E9B949', life = 0.7, gravity = 180, shape = 'circle' }) {
    this.items.push({
      x,
      y,
      vx,
      vy,
      size,
      color,
      life,
      maxLife: life,
      gravity,
      shape,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 8,
    });
  }

  burst(x, y, color = '#E8B77C', count = 14, speed = 150) {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const spd = speed * (0.45 + Math.random() * 0.7);
      this.spawn({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 35,
        size: 3 + Math.random() * 4,
        color,
        life: 0.45 + Math.random() * 0.35,
        gravity: 210,
        shape: i % 3 === 0 ? 'diamond' : 'circle',
      });
    }
  }

  dust(x, y, count = 6) {
    for (let i = 0; i < count; i++) {
      this.spawn({
        x: x + (Math.random() - 0.5) * 18,
        y: y - Math.random() * 4,
        vx: (Math.random() - 0.5) * 55,
        vy: -15 - Math.random() * 35,
        size: 3.5 + Math.random() * 3.5,
        color: 'rgba(236, 234, 225, 0.85)',
        life: 0.38 + Math.random() * 0.2,
        gravity: -15,
      });
    }
  }

  confetti(width, height, count = 38) {
    const palette = ['#527D69', '#E8B77C', '#B9B5E8', '#A8CBE8', '#B9D8B4', '#D99A83'];
    for (let i = 0; i < count; i++) {
      this.spawn({
        x: Math.random() * width,
        y: height * (0.08 + Math.random() * 0.28),
        vx: (Math.random() - 0.5) * 220,
        vy: -120 - Math.random() * 140,
        size: 5 + Math.random() * 5,
        color: palette[i % palette.length],
        life: 1.4 + Math.random() * 0.9,
        gravity: 240,
        shape: 'rect',
      });
    }
  }

  update(dt) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const p = this.items[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.items.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vRot * dt;
    }
  }

  draw(ctx, camX = 0, camY = 0) {
    for (const p of this.items) {
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x - camX, p.y - camY);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.lineTo(p.size * 0.75, 0);
        ctx.lineTo(0, p.size);
        ctx.lineTo(-p.size * 0.75, 0);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'rect') {
        ctx.fillRect(-p.size * 0.65, -p.size * 0.38, p.size * 1.3, p.size * 0.76);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}

export function drawSoftCloud(ctx, x, y, scale = 1, alpha = 0.85) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(-54, 16);
  ctx.bezierCurveTo(-68, 16, -70, -6, -48, -10);
  ctx.bezierCurveTo(-42, -32, -10, -34, 2, -16);
  ctx.bezierCurveTo(18, -32, 50, -24, 52, -4);
  ctx.bezierCurveTo(72, -2, 70, 16, 52, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(168, 203, 232, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 54, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawBotanicalTree(ctx, x, y, scale = 1, tint = '#6E9E76', sway = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Soft ground shadow
  ctx.fillStyle = 'rgba(36, 52, 47, 0.12)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 32, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tapered organic trunk + branch fork
  ctx.fillStyle = '#6C5442';
  ctx.beginPath();
  ctx.moveTo(-7, 0);
  ctx.quadraticCurveTo(-5, -24, -4 + sway * 0.4, -48);
  ctx.lineTo(4 + sway * 0.4, -48);
  ctx.quadraticCurveTo(5, -24, 8, 0);
  ctx.closePath();
  ctx.fill();

  // Multi-lobe painterly canopy
  ctx.translate(sway, -62);
  const lobes = [
    { cx: -18, cy: 10, r: 22, c: '#4E7A58' },
    { cx: 19, cy: 12, r: 21, c: '#5B8964' },
    { cx: 0, cy: -10, r: 27, c: tint },
    { cx: -8, cy: -16, r: 16, c: '#B9D8B4' },
  ];
  for (const l of lobes) {
    ctx.fillStyle = l.c;
    ctx.beginPath();
    ctx.arc(l.cx, l.cy, l.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Illustrated expressive 2D student sprite matching profile avatarId
 */
export function drawIllustratedStudent(
  ctx,
  {
    x,
    y,
    scale = 1,
    facing = 1,
    avatarId = 'aria',
    state = 'idle', // 'idle' | 'run' | 'jump' | 'fall' | 'cheer' | 'think' | 'sad'
    time = 0,
    speedNorm = 0,
    scarfColor = null,
    groundShadow = true,
  }
) {
  const avatar = AVATAR_OPTIONS.find((a) => a.id === avatarId) || AVATAR_OPTIONS[0];
  const isRun = state === 'run' || speedNorm > 0.15;
  const stride = isRun ? Math.sin(time * 13) : 0;
  const bob = isRun ? Math.abs(Math.sin(time * 13)) * 3.5 : Math.sin(time * 3.2) * 1.4;
  const tilt =
    state === 'jump'
      ? -0.09
      : state === 'fall'
      ? 0.08
      : isRun
      ? 0.08 * speedNorm
      : state === 'think'
      ? -0.05
      : 0;
  const squashX = state === 'jump' ? 0.94 : state === 'fall' ? 0.96 : 1;
  const squashY = state === 'jump' ? 1.06 : state === 'fall' ? 1.03 : 1;

  ctx.save();
  ctx.translate(x, y);

  if (groundShadow) {
    const sScale = state === 'jump' || state === 'fall' ? 0.72 : 1;
    ctx.fillStyle = 'rgba(36, 52, 47, 0.16)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 16 * scale * sScale, 4.8 * scale * sScale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.scale(facing * scale * squashX, scale * squashY);
  ctx.translate(0, -bob);
  ctx.rotate(tilt);

  // Backpack / messenger bag behind torso
  fillRoundedRect(ctx, -15, -42, 10, 20, 4, '#4C645C', '#24342F', 1.4);

  // Back leg
  ctx.save();
  ctx.translate(-3, -22);
  ctx.rotate(state === 'jump' ? 0.45 : -stride * 0.55);
  fillRoundedRect(ctx, -4, 0, 8, 17, 4, '#324841', '#24342F', 1.2);
  fillRoundedRect(ctx, -4, 14, 11, 6, 3, '#FFFFFF', '#24342F', 1.2);
  ctx.restore();

  // Back arm
  ctx.save();
  ctx.translate(-3, -41);
  ctx.rotate(state === 'cheer' ? -2.4 : state === 'jump' ? -1.4 : stride * 0.5);
  fillRoundedRect(ctx, -3.5, 0, 7, 15, 3.5, avatar.coat, '#24342F', 1.2);
  ctx.fillStyle = avatar.skin;
  ctx.beginPath();
  ctx.arc(0, 16, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Front leg
  ctx.save();
  ctx.translate(4, -22);
  ctx.rotate(state === 'jump' ? -0.55 : stride * 0.55);
  fillRoundedRect(ctx, -4, 0, 8, 17, 4, '#24342F', '#182420', 1.2);
  fillRoundedRect(ctx, -4, 14, 11, 6, 3, '#FFFFFF', '#24342F', 1.2);
  ctx.restore();

  // Torso jacket with lapel/pocket detail
  fillRoundedRect(ctx, -11, -45, 22, 25, 7, avatar.coat, '#24342F', 1.5);
  ctx.fillStyle = avatar.accent;
  ctx.fillRect(-2, -45, 4, 24);
  fillRoundedRect(ctx, 3, -38, 6, 6, 1.5, '#FFFFFF', '#24342F', 1);

  // Fluttering scarf tail
  const scarfTone = scarfColor || avatar.accent;
  ctx.save();
  ctx.translate(-6, -44);
  ctx.rotate(isRun ? Math.sin(time * 16) * 0.25 + 0.35 : Math.sin(time * 4) * 0.08);
  ctx.fillStyle = scarfTone;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-11, 3, -15, 10);
  ctx.quadraticCurveTo(-8, 13, 2, 5);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Head
  ctx.save();
  ctx.translate(1, -56);
  ctx.fillStyle = avatar.skin;
  ctx.strokeStyle = '#24342F';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 12.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Warm cheek blush
  ctx.fillStyle = 'rgba(217, 154, 131, 0.45)';
  ctx.beginPath();
  ctx.ellipse(6.5, 2.5, 2.7, 1.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Expressive eyes
  const eyeY = -1;
  ctx.fillStyle = '#24342F';
  if (state === 'cheer') {
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(4.8, eyeY, 2.4, Math.PI, 0);
    ctx.stroke();
  } else if (state === 'sad') {
    ctx.beginPath();
    ctx.moveTo(2.6, eyeY - 1.5);
    ctx.lineTo(7, eyeY + 1);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.ellipse(4.8, eyeY, 1.7, 2.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(5.3, eyeY - 0.8, 0.7, 0, Math.PI * 2);
    ctx.fill();
  }

  // Smile / Focus mouth
  ctx.strokeStyle = '#24342F';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  if (state === 'sad') {
    ctx.arc(4.8, 5.5, 2.8, Math.PI * 1.15, Math.PI * 1.85);
  } else {
    ctx.arc(4.8, 3.2, 3, 0.15 * Math.PI, 0.85 * Math.PI);
  }
  ctx.stroke();

  // Distinct hair silhouette per avatarId
  ctx.fillStyle = avatar.hair;
  if (avatarId === 'mira') {
    // Top bun + bangs
    ctx.beginPath();
    ctx.arc(-6, -12, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-1, -4, 11.5, Math.PI * 0.9, Math.PI * 2.02);
    ctx.closePath();
    ctx.fill();
  } else if (avatarId === 'rohan') {
    // Layered crop + headband accent
    ctx.beginPath();
    ctx.arc(-1, -3, 12.2, Math.PI * 0.88, Math.PI * 2.05);
    ctx.lineTo(10, -7);
    ctx.quadraticCurveTo(0, -14, -12, -3);
    ctx.fill();
    ctx.fillStyle = avatar.accent;
    ctx.fillRect(-11.5, -5.5, 23, 2.6);
  } else {
    // Aria: smooth swept bob + clip
    ctx.beginPath();
    ctx.arc(-1.5, -2.5, 12.4, Math.PI * 0.72, Math.PI * 2.04);
    ctx.quadraticCurveTo(-8, 8, -13, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#E8B77C';
    ctx.fillRect(2, -9, 5, 2.4);
  }
  ctx.restore();

  // Front arm
  ctx.save();
  ctx.translate(4, -40);
  const armAng =
    state === 'cheer'
      ? -2.55
      : state === 'think'
      ? -1.1
      : state === 'jump'
      ? -1.25
      : -stride * 0.55;
  ctx.rotate(armAng);
  fillRoundedRect(ctx, -3.5, 0, 7, 15, 3.5, avatar.coat, '#24342F', 1.2);
  ctx.fillStyle = avatar.skin;
  ctx.beginPath();
  ctx.arc(0, 16, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}
