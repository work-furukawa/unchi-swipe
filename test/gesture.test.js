import assert from 'node:assert/strict';
import test from 'node:test';
import { GestureTracker } from '../src/gesture.js';

// 点列をなぞり、最初に確定した操作を返す。
function stroke(points) {
  const [first, ...rest] = points;
  const tracker = new GestureTracker(...first, 0);
  for (const point of rest) {
    const action = tracker.move(...point);
    if (action) return action;
  }
  return tracker.end(...points.at(-1));
}

function arc({ degrees, rx = 80, ry = rx, steps = 24, from = 0 }) {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const angle = ((from + (degrees * i) / steps) * Math.PI) / 180;
    return [200 + rx * Math.cos(angle), 300 + ry * Math.sin(angle)];
  });
}

test('4方向のスワイプを見分ける', () => {
  const swipe = (dx, dy) => stroke([0, 0.25, 0.5, 0.75, 1].map((k) => [200 + dx * k, 300 + dy * k]));
  assert.equal(swipe(100, 20), 'right');
  assert.equal(swipe(-100, 20), 'left');
  assert.equal(swipe(20, 100), 'down');
  assert.equal(swipe(20, -100), 'up');
});

test('少し曲がったスワイプは円にならない', () => {
  assert.equal(stroke(arc({ degrees: 70, from: -90, rx: 120 })), 'right');
});

test('円はどちら回りでも、どこから始めても、楕円でも認識する', () => {
  for (const from of [0, 90, 180, 270]) {
    assert.equal(stroke(arc({ degrees: 360, from })), 'circle');
    assert.equal(stroke(arc({ degrees: -360, from })), 'circle');
    assert.equal(stroke(arc({ degrees: 360, from, rx: 110, ry: 50 })), 'circle');
  }
});

test('素早く描いた点の少ない円や、閉じきらない円も認識する', () => {
  assert.equal(stroke(arc({ degrees: 360, steps: 9 })), 'circle');
  assert.equal(stroke(arc({ degrees: 290 })), 'circle');
});

test('半円と往復は円にならない', () => {
  assert.notEqual(stroke(arc({ degrees: 180 })), 'circle');
  const back = [[0, 0], [50, 0], [100, 0], [50, 0], [0, 0], [50, 0], [100, 0]];
  assert.notEqual(stroke(back), 'circle');
});

test('動かさずに押し続けると長押しになり、1回だけ発火する', () => {
  const tracker = new GestureTracker(200, 300, 0);
  tracker.move(204, 303);
  assert.equal(tracker.tick(0.39), null);
  assert.equal(tracker.pending(0.39), 'hold');
  assert.equal(tracker.tick(0.41), 'hold');
  assert.equal(tracker.tick(0.8), null);
});

test('空振りした長押しのあとでも、そのままスワイプできる', () => {
  const tracker = new GestureTracker(200, 300, 0);
  tracker.tick(0.5);
  assert.equal(tracker.end(200, 200), 'up');
});

test('短いタップは何も起こさない', () => {
  assert.equal(new GestureTracker(200, 300, 0).end(203, 300), null);
});
