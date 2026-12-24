import assert from 'node:assert/strict';
import test from 'node:test';
import { DIFFICULTIES } from '../src/config.js';
import { Game, paceAt } from '../src/game.js';

const [easy, , , , hell] = DIFFICULTIES;

function gameWith(...types) {
  const game = new Game(easy, () => 0);
  game.untilSpawn = Infinity;
  game.targets = types.map((type) => ({ type, age: 0, life: 1 }));
  return game;
}

test('得点はスワイプ1点、長押し3点、円5点', () => {
  const game = gameWith('up', 'center', 'corners');
  game.attack('up');
  assert.equal(game.score, 1);
  game.attack('hold');
  assert.equal(game.score, 4);
  game.attack('circle');
  assert.equal(game.score, 9);
  assert.equal(game.targets.length, 0);
});

test('倒した直後は、少し間を空けて次が出る', () => {
  const game = gameWith('up');
  game.untilSpawn = 0;
  game.attack('up');
  game.update(0.1);
  assert.equal(game.targets.length, 0);
  game.update(0.11);
  assert.equal(game.targets.length, 1);
});

test('方向違いは何も倒さず、ミスにもならない', () => {
  const game = gameWith('up');
  assert.equal(game.attack('down'), null);
  assert.deepEqual([game.score, game.misses, game.targets.length], [0, 0, 1]);
});

test('時間切れでミスになり、4隅は4匹で1ミス', () => {
  const game = gameWith('corners');
  assert.equal(game.update(1.1).length, 1);
  assert.equal(game.misses, 1);
  assert.equal(game.over, false);
});

test('3ミスで終了し、以後は得点できない', () => {
  const game = gameWith('up', 'down', 'left', 'right');
  game.update(1.1);
  assert.equal(game.misses, 3);
  assert.equal(game.over, true);
  assert.equal(game.attack('right'), null);
});

test('操作の途中なら対象は消えず、やめると消える', () => {
  const game = gameWith('center');
  assert.equal(game.update(1.1, ['hold']).length, 0);
  assert.equal(game.update(0.1).length, 1);
});

test('時間とともに速くなり、同時に出る数が増える', () => {
  for (let t = 0; t < 300; t += 10) {
    assert.ok(paceAt(t + 10).life < paceAt(t).life);
    assert.ok(paceAt(t + 10).interval < paceAt(t).interval);
  }
  assert.deepEqual([0, 60, 180].map((t) => paceAt(t).maxTargets), [1, 2, 3]);
});

test('同じ場所には重ならず、真ん中と4隅は同時に出ない', () => {
  const game = new Game(hell);
  let most = 0;
  for (let i = 0; i < 20000; i += 1) {
    game.update(0.016);
    game.misses = 0;
    const types = game.targets.map(({ type }) => type);
    most = Math.max(most, types.length);
    assert.equal(new Set(types).size, types.length);
    assert.ok(!(types.includes('center') && types.includes('corners')));
  }
  assert.equal(most, 3);
});
