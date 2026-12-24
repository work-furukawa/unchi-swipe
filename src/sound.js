import { selected } from './settings.js';

// 効果音。音声ファイルは使わず、その場で合成する。
//   tone: 高さが from から to（Hz）へ滑らかに変わる音 / noise: 「シュッ」という雑音（値はこもり具合）
//   at: 鳴り始め / length: 長さ（秒）
export const SOUNDS = {
  swipe: [
    { noise: 1800, at: 0, length: 0.09, volume: 0.25 },
    { tone: 'triangle', from: 520, to: 170, at: 0, length: 0.13, volume: 0.5 },
  ],
  hold: [
    { noise: 700, at: 0, length: 0.2, volume: 0.35 },
    { tone: 'sine', from: 240, to: 60, at: 0, length: 0.28, volume: 0.6 },
    { tone: 'triangle', from: 660, to: 880, at: 0.05, length: 0.14, volume: 0.25 },
  ],
  circle: [
    { noise: 1200, at: 0, length: 0.35, volume: 0.25 },
    { tone: 'triangle', from: 523, to: 523, at: 0, length: 0.12, volume: 0.35 },
    { tone: 'triangle', from: 659, to: 659, at: 0.06, length: 0.12, volume: 0.35 },
    { tone: 'triangle', from: 784, to: 784, at: 0.12, length: 0.12, volume: 0.35 },
    { tone: 'triangle', from: 1047, to: 1047, at: 0.18, length: 0.25, volume: 0.35 },
  ],
  miss: [
    { tone: 'sawtooth', from: 190, to: 70, at: 0, length: 0.3, volume: 0.3 },
    { tone: 'square', from: 95, to: 55, at: 0.02, length: 0.26, volume: 0.15 },
  ],
  gameover: [
    { tone: 'triangle', from: 392, to: 380, at: 0, length: 0.2, volume: 0.4 },
    { tone: 'triangle', from: 330, to: 320, at: 0.2, length: 0.2, volume: 0.4 },
    { tone: 'triangle', from: 262, to: 196, at: 0.4, length: 0.5, volume: 0.4 },
  ],
  record: [
    { tone: 'square', from: 523, to: 523, at: 0, length: 0.12, volume: 0.18 },
    { tone: 'square', from: 523, to: 523, at: 0.13, length: 0.12, volume: 0.18 },
    { tone: 'square', from: 523, to: 523, at: 0.26, length: 0.12, volume: 0.18 },
    { tone: 'square', from: 784, to: 784, at: 0.39, length: 0.5, volume: 0.18 },
    { tone: 'triangle', from: 659, to: 659, at: 0.39, length: 0.5, volume: 0.3 },
  ],
};

let context = null;
let noiseBuffer = null;

const isOn = () => selected('sound').id === 'on';

// スマホのブラウザは、指で操作した瞬間にしか音を使い始められない。操作のたびに呼ぶ。
export async function unlock() {
  if (!isOn() || typeof AudioContext === 'undefined') return;
  if (!context) {
    // 他のアプリで聴いている音楽を止めず、iPhone の消音モードにも従う
    if (navigator.audioSession) navigator.audioSession.type = 'ambient';
    context = new AudioContext();
  }
  try {
    if (context.state !== 'running') await context.resume();
  } catch {
    // 鳴らせないだけなので、遊び続けられるようにする。次の操作でまた試す。
  }
}

export function play(name) {
  // 停止中に予約すると、再開したときにまとめて鳴ってしまう
  if (!isOn() || context?.state !== 'running') return;
  // 同じ音の繰り返しが単調にならないよう、高さをわずかに変える
  schedule(context, name, 0.95 + Math.random() * 0.1);
}

export function schedule(ctx, name, pitch = 1) {
  for (const part of SOUNDS[name]) {
    const start = ctx.currentTime + part.at;
    const end = start + part.length;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(part.volume, start + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, end);
    gain.connect(ctx.destination);

    const source = part.tone ? tone(ctx, part, pitch, gain, start, end) : noise(ctx, part, gain);
    source.start(start);
    source.stop(end);
  }
}

function tone(ctx, part, pitch, output, start, end) {
  const source = ctx.createOscillator();
  source.type = part.tone;
  source.frequency.setValueAtTime(part.from * pitch, start);
  source.frequency.exponentialRampToValueAtTime(part.to * pitch, end);
  source.connect(output);
  return source;
}

function noise(ctx, part, output) {
  if (noiseBuffer?.sampleRate !== ctx.sampleRate) {
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
    const samples = noiseBuffer.getChannelData(0);
    for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;
  }
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = part.noise;
  source.connect(filter).connect(output);
  return source;
}
