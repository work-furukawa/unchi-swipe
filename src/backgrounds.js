// 背景のデザイン。paint は幅 w・高さ h いっぱいに描く。設定画面の見本にも同じものを使う。
// ink: 背景に直接のせる文字の色 / wave: 衝撃波の色 / bar: ブラウザの枠の色

const INK = '#123b46';
const PAPER = '#fffef9';

function sky(ctx, w, h, ...colors) {
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
}

function dot(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// 描き直しても同じ配置になる、0〜1の散らばった値
const scatter = (i, salt) => Math.abs(Math.sin(i * 127.1 + salt * 311.7) * 43758.5453) % 1;

// 左端から右端まで続く起伏を、下端まで塗る
function ridge(ctx, w, h, base, height, waves, phase, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let i = 0; i <= 40; i += 1) {
    ctx.lineTo((w * i) / 40, h * (base - height * Math.sin((i / 40) * Math.PI * waves + phase)));
  }
  ctx.lineTo(w, h);
  ctx.fill();
}

function paintToilet(ctx, w, h) {
  ctx.fillStyle = '#7cc4cc';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#a5dade';
  const size = Math.min(48, w / 5);
  const line = size / 16;
  for (let x = 0; x < w; x += size) ctx.fillRect(x, 0, line, h);
  for (let y = 0; y < h; y += size) ctx.fillRect(0, y, w, line);
}

function paintSpace(ctx, w, h) {
  const u = Math.min(w, h);
  sky(ctx, w, h, '#0b1030', '#241c56', '#4a2a6e');
  for (let i = 0; i < 90; i += 1) {
    const size = u * (0.0015 + 0.004 * scatter(i, 3) ** 3);
    dot(ctx, w * scatter(i, 1), h * scatter(i, 2), Math.max(0.5, size), i % 7 ? '#dfe6ff' : '#ffe08a');
  }

  dot(ctx, w * 0.24, h * 0.47, u * 0.1, '#c9cde0');
  dot(ctx, w * 0.21, h * 0.47 - u * 0.03, u * 0.024, '#a9aec8');
  dot(ctx, w * 0.27, h * 0.47 + u * 0.03, u * 0.032, '#a9aec8');

  ctx.save();
  ctx.translate(w * 0.76, h * 0.72);
  ctx.rotate(-0.35);
  ctx.strokeStyle = '#f3c77a';
  ctx.lineWidth = u * 0.026;
  const ring = (from, to) => {
    ctx.beginPath();
    ctx.ellipse(0, 0, u * 0.25, u * 0.065, 0, from, to);
    ctx.stroke();
  };
  ring(Math.PI, Math.PI * 2);
  dot(ctx, 0, 0, u * 0.14, '#d9704f');
  ring(0, Math.PI);
  ctx.restore();
}

function cloud(ctx, x, y, s) {
  for (const [dx, dy, r] of [[-0.6, 0.1, 0.34], [-0.15, -0.14, 0.46], [0.4, 0, 0.4], [0.8, 0.16, 0.26]]) {
    dot(ctx, x + dx * s, y + dy * s, r * s, PAPER);
  }
  ctx.fillRect(x - 0.6 * s, y + 0.1 * s, 1.4 * s, 0.32 * s);
}

function paintSky(ctx, w, h) {
  const u = Math.min(w, h);
  sky(ctx, w, h, '#6cc0f2', '#a9dcf8', '#dff3fc');
  dot(ctx, w * 0.8, h * 0.27, u * 0.16, '#ffe9a3');
  dot(ctx, w * 0.8, h * 0.27, u * 0.11, '#ffd23f');
  cloud(ctx, w * 0.24, h * 0.24, u * 0.15);
  cloud(ctx, w * 0.78, h * 0.42, u * 0.18);
  cloud(ctx, w * 0.2, h * 0.66, u * 0.2);
  cloud(ctx, w * 0.72, h * 0.82, u * 0.14);
}

function fish(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, Math.abs(s), Math.abs(s) * 0.55, 0, 0, Math.PI * 2);
  ctx.moveTo(x - s * 0.7, y);
  ctx.lineTo(x - s * 1.6, y - Math.abs(s) * 0.55);
  ctx.lineTo(x - s * 1.6, y + Math.abs(s) * 0.55);
  ctx.fill();
  dot(ctx, x + s * 0.5, y - Math.abs(s) * 0.1, Math.abs(s) * 0.12, INK);
}

function paintSea(ctx, w, h) {
  const u = Math.min(w, h);
  sky(ctx, w, h, '#167cab', '#0f5c94', '#0b3f78');
  ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
  for (const [top, width, shift] of [[0.1, 0.12, -0.15], [0.4, 0.16, 0], [0.75, 0.1, 0.15]]) {
    ctx.beginPath();
    ctx.moveTo(w * top, 0);
    ctx.lineTo(w * (top + width), 0);
    ctx.lineTo(w * (top + width * 2 + shift), h);
    ctx.lineTo(w * (top - width + shift), h);
    ctx.fill();
  }
  ridge(ctx, w, h, 0.9, 0.02, 2, 0.6, '#d9c08a');

  ctx.strokeStyle = '#2f9e6e';
  ctx.lineCap = 'round';
  ctx.lineWidth = u * 0.028;
  for (const [x, height] of [[0.1, 0.2], [0.17, 0.13], [0.86, 0.16], [0.93, 0.23]]) {
    ctx.beginPath();
    ctx.moveTo(w * x, h * 0.93);
    for (let i = 1; i <= 12; i += 1) {
      ctx.lineTo(w * x + Math.sin(i * 0.9) * u * 0.018, h * (0.93 - (height * i) / 12));
    }
    ctx.stroke();
  }

  fish(ctx, w * 0.24, h * 0.46, u * 0.055, '#ffb03b');
  fish(ctx, w * 0.78, h * 0.55, -u * 0.045, '#ff7f6b');
  fish(ctx, w * 0.3, h * 0.68, u * 0.04, '#ffe08a');
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = Math.max(0.6, u * 0.005);
  for (let i = 0; i < 12; i += 1) {
    ctx.beginPath();
    ctx.arc(w * scatter(i, 5), h * 0.85 * scatter(i, 6), u * (0.008 + 0.014 * scatter(i, 7)), 0, Math.PI * 2);
    ctx.stroke();
  }
}

function tree(ctx, x, y, s) {
  ctx.fillStyle = '#6b4a2b';
  ctx.fillRect(x - s * 0.1, y - s * 0.4, s * 0.2, s * 0.4);
  ctx.fillStyle = '#2f7d4a';
  for (const [bottom, half] of [[0.3, 0.5], [0.7, 0.4], [1.1, 0.28]]) {
    ctx.beginPath();
    ctx.moveTo(x - s * half, y - s * bottom);
    ctx.lineTo(x + s * half, y - s * bottom);
    ctx.lineTo(x, y - s * (bottom + 0.65));
    ctx.fill();
  }
}

function paintLand(ctx, w, h) {
  const u = Math.min(w, h);
  sky(ctx, w, h, '#a9dcf0', '#eaf6e4');
  for (const [x, top, half] of [[0.25, 0.3, 0.34], [0.72, 0.24, 0.42]]) {
    const slope = (k) => [w * (x + half * k), h * (top + (0.6 - top) * Math.abs(k))];
    ctx.fillStyle = '#8aa6b5';
    ctx.beginPath();
    ctx.moveTo(...slope(-1));
    ctx.lineTo(...slope(0));
    ctx.lineTo(...slope(1));
    ctx.fill();
    ctx.fillStyle = PAPER;
    ctx.beginPath();
    ctx.moveTo(...slope(-0.25));
    ctx.lineTo(...slope(0));
    ctx.lineTo(...slope(0.25));
    ctx.fill();
  }
  ridge(ctx, w, h, 0.53, 0.03, 2.4, 0.4, '#a8d48a');
  ridge(ctx, w, h, 0.68, 0.03, 1.8, 2.4, '#8cc56e');
  ridge(ctx, w, h, 0.86, 0.025, 2.2, 1, '#72b257');
  tree(ctx, w * 0.16, h * 0.62, u * 0.12);
  tree(ctx, w * 0.3, h * 0.66, u * 0.09);
  tree(ctx, w * 0.84, h * 0.76, u * 0.15);
}

export const BACKGROUNDS = [
  { id: 'toilet', label: 'トイレ', ink: INK, wave: '#1668d6', bar: '#7cc4cc', paint: paintToilet },
  { id: 'space', label: '宇宙', ink: PAPER, wave: '#ffd23f', bar: '#0b1030', paint: paintSpace },
  { id: 'sky', label: '空', ink: INK, wave: '#1257c0', bar: '#6cc0f2', paint: paintSky },
  { id: 'sea', label: '海', ink: PAPER, wave: '#9ff0ff', bar: '#167cab', paint: paintSea },
  { id: 'land', label: '陸', ink: INK, wave: '#1257c0', bar: '#a9dcf0', paint: paintLand },
];
