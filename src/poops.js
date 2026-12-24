// うんちのデザイン。中心を原点、半径を 1 とした座標で描く。
//   behind: 体の後ろ / wear: 体の上で顔の下 / cover: 顔の上
//   tip: 先端の「くるっ」を描くか

const LAYERS = [
  [-0.33, 0.37, 0.26, '#9c6234'],
  [0.05, 0.6, 0.3, '#8b5428'],
  [0.45, 0.82, 0.33, '#7a4520'],
];

function ellipse(ctx, x, y, rx, ry, color, from = 0, to = Math.PI * 2) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, from, to);
  ctx.fill();
}

function shape(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fill();
}

function stroke(ctx, color, width, points) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.stroke();
}

// 体の段（0 が一番上）からはみ出さないように描く
function insideLayers(ctx, indexes, draw) {
  ctx.save();
  ctx.beginPath();
  for (const i of indexes) {
    const [y, rx, ry] = LAYERS[i];
    ctx.moveTo(rx, y);
    ctx.ellipse(0, y, rx, ry, 0, 0, Math.PI * 2);
  }
  ctx.clip();
  draw();
  ctx.restore();
}

const soldier = {
  tip: false,
  wear(ctx) {
    // 頬の迷彩ペイントと、あごひも
    for (const side of [-1, 1]) {
      stroke(ctx, '#3c5a2c', 0.07, [[side * 0.46, 0.2], [side * 0.62, 0.26]]);
      stroke(ctx, '#3c5a2c', 0.07, [[side * 0.44, 0.33], [side * 0.62, 0.4]]);
      stroke(ctx, '#2c3520', 0.05, [[side * 0.5, -0.24], [side * 0.5, 0.1]]);
    }
  },
  cover(ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(0, -0.24, 0.6, 0.62, 0, Math.PI, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#5f7a3a';
    ctx.fillRect(-1, -1, 2, 1);
    ellipse(ctx, -0.34, -0.42, 0.2, 0.11, '#3c5a2c');
    ellipse(ctx, 0.06, -0.7, 0.22, 0.1, '#3c5a2c');
    ellipse(ctx, 0.4, -0.44, 0.17, 0.12, '#3c5a2c');
    ellipse(ctx, 0.02, -0.4, 0.14, 0.07, '#9a9a5c');
    ctx.restore();
    stroke(ctx, '#2c3520', 0.11, [[-0.66, -0.24], [0.66, -0.24]]);
  },
};

const fighter = {
  tip: true,
  behind(ctx) {
    // なびくハチマキの端
    shape(ctx, '#b3161f', [[0.3, -0.3], [0.92, -0.62], [0.86, -0.4], [0.4, -0.16]]);
    shape(ctx, '#d3222a', [[0.3, -0.26], [1, -0.28], [0.88, -0.08], [0.36, -0.1]]);
  },
  wear(ctx) {
    // 道着と黒帯
    insideLayers(ctx, [2], () => {
      // 真っ白だとうんちの後ろの白い円に溶けるので、少し青みをつける
      shape(ctx, '#bfd3e2', [[-0.9, 0.2], [-0.42, 0.26], [0, 0.68], [0.42, 0.26], [0.9, 0.2], [0.9, 1], [-0.9, 1]]);
      ctx.fillStyle = '#1d1d24';
      ctx.fillRect(-0.9, 0.58, 1.8, 0.12);
    });
    stroke(ctx, '#1d1d24', 0.1, [[-0.14, 0.84], [0, 0.64], [0.14, 0.84]]);
    insideLayers(ctx, [0, 1], () => {
      ctx.fillStyle = '#d3222a';
      ctx.fillRect(-0.7, -0.34, 1.4, 0.16);
    });
  },
  cover(ctx) {
    for (const side of [-1, 1]) {
      stroke(ctx, '#231208', 0.09, [[side * 0.42, -0.2], [side * 0.12, -0.1]]);
      // バンテージを巻いた拳
      ellipse(ctx, side * 0.8, 0.18, 0.2, 0.19, '#9c6234');
      stroke(ctx, '#fffef9', 0.09, [[side * 0.66, 0.24], [side * 0.92, 0.27]]);
      stroke(ctx, '#fffef9', 0.07, [[side * 0.66, 0.12], [side * 0.93, 0.14]]);
    }
  },
};

const wrestler = {
  tip: true,
  wear(ctx) {
    // 覆面
    insideLayers(ctx, [0, 1], () => {
      ctx.fillStyle = '#1b4fc4';
      ctx.fillRect(-1, -1, 2, 2);
      shape(ctx, '#ffd23f', [[-0.13, -0.7], [0.13, -0.7], [0, -0.14]]);
    });
    for (const side of [-1, 1]) {
      shape(ctx, '#ffd23f', [
        [side * 0.03, 0.1], [side * 0.14, -0.2], [side * 0.6, -0.3],
        [side * 0.5, 0.12], [side * 0.27, 0.29],
      ]);
    }
    ellipse(ctx, 0, 0.43, 0.38, 0.17, '#1b4fc4');
    // チャンピオンベルト
    insideLayers(ctx, [2], () => {
      ctx.fillStyle = '#1d1d24';
      ctx.fillRect(-0.9, 0.6, 1.8, 0.14);
    });
    ellipse(ctx, 0, 0.7, 0.23, 0.15, '#e0a21b');
    ellipse(ctx, 0, 0.7, 0.13, 0.08, '#fff1b0');
  },
};

export const POOPS = [
  { id: 'normal', label: 'ノーマル', tip: true },
  { id: 'soldier', label: '兵士', ...soldier },
  { id: 'fighter', label: '格闘家', ...fighter },
  { id: 'wrestler', label: 'プロレスラー', ...wrestler },
];

function drawFace(ctx, mood) {
  for (const side of [-1, 1]) {
    const x = side * 0.25;
    if (mood === 'dizzy') {
      stroke(ctx, '#fff', 0.08, [[x - 0.11, -0.08], [x + 0.11, 0.14]]);
      stroke(ctx, '#fff', 0.08, [[x + 0.11, -0.08], [x - 0.11, 0.14]]);
    } else {
      ellipse(ctx, x, 0.02, 0.16, 0.19, '#fff');
      ellipse(ctx, x, 0.05, 0.08, 0.08, '#231208');
    }
  }
  if (mood === 'dizzy') ellipse(ctx, 0, 0.45, 0.1, 0.12, '#fff');
  else {
    const size = mood === 'laugh' ? 0.3 : 0.18;
    ellipse(ctx, 0, 0.36, size, size, '#fff', 0, Math.PI);
  }
}

// mood: calm（通常） / laugh（逃げる寸前） / dizzy（やられた）
export function drawPoop(ctx, design, x, y, r, mood = 'calm', rotation = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(r, r);
  design.behind?.(ctx);
  if (design.tip) {
    ctx.fillStyle = LAYERS[0][3];
    ctx.beginPath();
    ctx.moveTo(-0.3, -0.38);
    ctx.quadraticCurveTo(-0.12, -0.62, 0.02, -0.92);
    ctx.quadraticCurveTo(0.42, -0.72, 0.32, -0.36);
    ctx.fill();
  }
  for (const [cy, rx, ry, color] of LAYERS) ellipse(ctx, 0, cy, rx, ry, color);
  design.wear?.(ctx);
  drawFace(ctx, mood);
  design.cover?.(ctx);
  ctx.restore();
}
