import assert from 'node:assert/strict';
import test from 'node:test';

const KEY = 'unchi-swipe:settings';
let loads = 0;

// 保存済みの内容を指定して、ページを開き直した状態をつくる。
async function open(saved) {
  const store = new Map(saved === undefined ? [] : [[KEY, saved]]);
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: (key) => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) },
  });
  loads += 1;
  return { ...(await import(`../src/settings.js?${loads}`)), store };
}

test('最初は今までのデザインになる', async () => {
  const { selected } = await open();
  assert.equal(selected('background').id, 'toilet');
  assert.equal(selected('poop').id, 'normal');
  assert.equal(selected('sound').id, 'on');
});

test('選んだデザインは開き直しても残る', async () => {
  const first = await open();
  first.select('background', 'space');
  first.select('poop', 'wrestler');
  const second = await open(first.store.get(KEY));
  assert.equal(second.selected('background').id, 'space');
  assert.equal(second.selected('poop').id, 'wrestler');
});

test('壊れたデータや存在しないデザインなら初期設定に戻る', async () => {
  for (const saved of ['{', 'null', '{"background":"moon","poop":1}']) {
    const { selected } = await open(saved);
    assert.equal(selected('background').id, 'toilet');
    assert.equal(selected('poop').id, 'normal');
  }
});
