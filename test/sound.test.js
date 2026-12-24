import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';

// 鳴らした音の数だけを数える、偽物の音声機能
let started = 0;
let contexts = 0;
const node = () => ({
  gain: param(), frequency: param(), connect: (next) => next, start: () => { started += 1; }, stop() {},
});
const param = () => ({ setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} });

globalThis.AudioContext = class {
  constructor() { contexts += 1; }
  state = 'suspended';
  currentTime = 0;
  sampleRate = 8000;
  destination = {};
  createGain = node;
  createOscillator = node;
  createBufferSource = node;
  createBiquadFilter = node;
  createBuffer = (_, length, sampleRate) => ({ sampleRate, getChannelData: () => new Float32Array(length) });
  async resume() { this.state = 'running'; }
};

const { select } = await import('../src/settings.js');
const { play, SOUNDS, unlock } = await import('../src/sound.js');

beforeEach(() => { started = 0; });

test('効果音なしなら、音声機能を使い始めもしない', async () => {
  select('sound', 'off');
  await unlock();
  play('swipe');
  assert.deepEqual([contexts, started], [0, 0]);
});

test('画面を操作するまでは鳴らず、ためこみもしない', async () => {
  select('sound', 'on');
  play('swipe');
  assert.equal(started, 0);
  await unlock();
  assert.equal(started, 0);
});

test('操作したあとは、すべての音が鳴る', async () => {
  await unlock();
  for (const [name, parts] of Object.entries(SOUNDS)) {
    started = 0;
    play(name);
    assert.equal(started, parts.length, name);
  }
  assert.equal(contexts, 1);
});

test('途中で「なし」にすると鳴らなくなる', () => {
  select('sound', 'off');
  play('miss');
  assert.equal(started, 0);
});
