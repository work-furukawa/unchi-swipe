import { OUTER_SIZE, TARGETS } from './config.js';

const INK = '#123b46';
const WATER = '#1668d6';
const ALERT = '#d3222a';
const HINTS = { center: '長押し', corners: 'ぐるっと円を描く' };
const VECTORS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const FONT = '900 1px "Hiragino Sans", "Noto Sans JP", "Noto Sans CJK JP", sans-serif';

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.effects = [];
    this.resize();
    addEventListener('resize', () => this.resize());
  }

  resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    this.width = innerWidth;
    this.height = innerHeight;
    this.canvas.width = this.width * ratio;
    this.canvas.height = this.height * ratio;
    this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    const top = document.getElementById('hud').offsetHeight || 64;
    const fieldHeight = this.height - top;
    this.radius = Math.min(this.width * 0.125, fieldHeight * 0.13, 64);
    const edge = this.radius * 1.35;
    // 横に広い画面でも視線の移動が大きくなりすぎないようにする
    const halfWidth = Math.min(this.width / 2, fieldHeight * 0.8) - edge;
    this.center = [this.width / 2, top + fieldHeight / 2];
    this.reach = [halfWidth, fieldHeight / 2 - edge];
  }

  radiusOf(type) {
    return type === 'center' ? this.radius : this.radius * OUTER_SIZE;
  }

  positions(type) {
    const at = (kx, ky) => [this.center[0] + this.reach[0] * kx, this.center[1] + this.reach[1] * ky];
    if (type === 'corners') return [at(-1, -1), at(1, -1), at(-1, 1), at(1, 1)];
    return [at(...(VECTORS[type] ?? [0, 0]))];
  }

  clear() {
    this.effects = [];
  }

  addEffect(duration, draw) {
    this.effects.push({ age: 0, duration, draw });
  }

  // 操作に応じた衝撃波。空振りでも出す。
  shockwave(action) {
    const { ctx, radius } = this;
    const [cx, cy] = this.center;
    if (action in VECTORS) {
      const [vx, vy] = VECTORS[action];
      const distance = Math.abs(vx * this.reach[0] + vy * this.reach[1]) + radius;
      this.addEffect(0.24, (k) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(Math.atan2(vy, vx));
        ctx.strokeStyle = WATER;
        ctx.lineCap = 'round';
        [0, 0.16, 0.32].forEach((lag, i) => {
          const travelled = k - lag;
          if (travelled <= 0) return;
          const size = radius * (0.6 + travelled);
          ctx.globalAlpha = (1 - k * k) * (1 - i * 0.28);
          ctx.lineWidth = radius * (0.34 - i * 0.09);
          ctx.beginPath();
          ctx.arc(travelled * distance - size * 0.5, 0, size, -1, 1);
          ctx.stroke();
        });
        ctx.restore();
      });
      return;
    }
    const reach = action === 'circle' ? Math.hypot(...this.reach) + radius : radius * 2.6;
    this.addEffect(action === 'circle' ? 0.42 : 0.28, (k) => {
      ctx.globalAlpha = 1 - k * k;
      ctx.strokeStyle = WATER;
      ctx.lineWidth = radius * 0.5 * (1 - k * 0.6);
      for (const scale of [1, 0.72]) {
        ctx.beginPath();
        ctx.arc(cx, cy, reach * k * scale, 0, Math.PI * 2);
        ctx.stroke();
      }
    });
  }

  defeat(target) {
    const { ctx } = this;
    const radius = this.radiusOf(target.type);
    const [cx, cy] = this.center;
    const spots = this.positions(target.type);
    for (const [x, y] of spots) {
      const away = target.type === 'center' ? -Math.PI / 2 : Math.atan2(y - cy, x - cx);
      const bits = Array.from({ length: 7 }, () => [
        away + (Math.random() - 0.5) * 2.6,
        radius * (1 + Math.random() * 1.8),
        radius * (0.08 + Math.random() * 0.13),
      ]);
      this.addEffect(0.45, (k) => {
        ctx.globalAlpha = 1 - k;
        ctx.fillStyle = '#7a4520';
        for (const [angle, distance, size] of bits) {
          ctx.beginPath();
          ctx.arc(x + Math.cos(angle) * distance * k, y + Math.sin(angle) * distance * k, size, 0, Math.PI * 2);
          ctx.fill();
        }
        const fly = radius * 3 * k;
        this.poop(x + Math.cos(away) * fly, y + Math.sin(away) * fly, radius * (1 - k * 0.5), 'dizzy', k * 5);
      });
    }
    // 4匹まとめて5点なので、点数は真ん中に1回だけ出す
    const [x, y] = target.type === 'corners' ? this.center : spots[0];
    this.addEffect(0.7, (k) => {
      ctx.globalAlpha = Math.min(1, 2 - k * 2);
      this.text(`+${TARGETS[target.type].points}`, x, y - this.radius * 0.7 * k, this.radius * 0.9, INK);
    });
  }

  escape(target) {
    const { ctx } = this;
    const radius = this.radiusOf(target.type);
    for (const [x, y] of this.positions(target.type)) {
      this.addEffect(0.6, (k) => {
        ctx.globalAlpha = 1 - k;
        this.poop(x, y, radius * (1 + k * 0.25), 'laugh');
        ctx.strokeStyle = ALERT;
        ctx.lineWidth = radius * 0.2;
        ctx.lineCap = 'round';
        const s = radius * 0.9;
        ctx.beginPath();
        ctx.moveTo(x - s, y - s);
        ctx.lineTo(x + s, y + s);
        ctx.moveTo(x + s, y - s);
        ctx.lineTo(x - s, y + s);
        ctx.stroke();
      });
    }
    this.addEffect(0.3, (k) => {
      ctx.globalAlpha = 0.35 * (1 - k);
      ctx.fillStyle = ALERT;
      ctx.fillRect(0, 0, this.width, this.height);
    });
  }

  draw(dt, game, holdProgress) {
    const { ctx } = this;
    ctx.clearRect(0, 0, this.width, this.height);
    for (const target of game?.targets ?? []) this.target(target, game, holdProgress);

    for (const effect of this.effects) {
      effect.age += dt;
      if (effect.age >= effect.duration) continue;
      ctx.save();
      effect.draw(effect.age / effect.duration);
      ctx.restore();
    }
    this.effects = this.effects.filter((effect) => effect.age < effect.duration);
  }

  target(target, game, holdProgress) {
    const { ctx } = this;
    const radius = this.radiusOf(target.type);
    const remaining = Math.max(0, 1 - target.age / target.life);
    const urgent = remaining < 0.35;
    const appear = Math.min(1, target.age / 0.12);
    const shake = urgent && !reducedMotion.matches ? Math.sin(target.age * 60) * radius * 0.06 : 0;

    for (const [x, y] of this.positions(target.type)) {
      ctx.fillStyle = 'rgba(255, 254, 249, 0.75)';
      ctx.beginPath();
      ctx.arc(x, y, radius * 1.2 * appear, 0, Math.PI * 2);
      ctx.fill();
      // 外周の輪が減りきると逃げられる
      ctx.strokeStyle = urgent ? ALERT : INK;
      ctx.lineWidth = Math.max(4, radius * 0.13);
      ctx.beginPath();
      ctx.arc(x, y, radius * 1.2, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * remaining);
      ctx.stroke();
      this.poop(x + shake, y, radius * appear, urgent ? 'laugh' : 'calm');
    }

    const [cx, cy] = this.center;
    if (target.type === 'center' && holdProgress > 0) {
      ctx.strokeStyle = WATER;
      ctx.lineWidth = radius * 0.3;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.65, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * holdProgress);
      ctx.stroke();
    }
    // 特殊な操作は、その回で一度成功するまで画面上で教える
    if (HINTS[target.type] && game.defeated[target.type] === 0) {
      const y = target.type === 'center' ? cy + radius * 2.3 : cy;
      this.text(HINTS[target.type], cx, y, Math.min(this.radius * 0.6, 28), INK);
    }
  }

  text(string, x, y, size, color) {
    const { ctx } = this;
    ctx.font = FONT.replace('1px', `${size}px`);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = size * 0.3;
    ctx.strokeStyle = '#fffef9';
    ctx.strokeText(string, x, y);
    ctx.fillStyle = color;
    ctx.fillText(string, x, y);
  }

  poop(x, y, r, mood, rotation = 0) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(r, r);

    // 下から3段と、くるっと曲がった先端
    const layers = [
      [0.45, 0.82, 0.33, '#7a4520'],
      [0.05, 0.6, 0.3, '#8b5428'],
      [-0.33, 0.37, 0.26, '#9c6234'],
    ];
    ctx.fillStyle = '#9c6234';
    ctx.beginPath();
    ctx.moveTo(-0.3, -0.38);
    ctx.quadraticCurveTo(-0.12, -0.62, 0.02, -0.92);
    ctx.quadraticCurveTo(0.42, -0.72, 0.32, -0.36);
    ctx.fill();
    for (const [cy, rx, ry, color] of layers.reverse()) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(0, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.lineCap = 'round';
    ctx.lineWidth = 0.08;
    for (const side of [-1, 1]) {
      const ex = side * 0.25;
      if (mood === 'dizzy') {
        ctx.strokeStyle = '#fff';
        ctx.beginPath();
        ctx.moveTo(ex - 0.11, -0.08);
        ctx.lineTo(ex + 0.11, 0.14);
        ctx.moveTo(ex + 0.11, -0.08);
        ctx.lineTo(ex - 0.11, 0.14);
        ctx.stroke();
        continue;
      }
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.ellipse(ex, 0.02, 0.16, 0.19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#231208';
      ctx.beginPath();
      ctx.arc(ex, 0.05, 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    if (mood === 'dizzy') ctx.ellipse(0, 0.45, 0.1, 0.12, 0, 0, Math.PI * 2);
    else ctx.arc(0, 0.36, mood === 'laugh' ? 0.3 : 0.18, 0, Math.PI);
    ctx.fill();
    ctx.restore();
  }
}
