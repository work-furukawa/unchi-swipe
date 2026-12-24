const KEY = 'unchi-swipe:best';

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {}; // 保存できない環境や壊れたデータでも遊べるようにする
  }
}

const records = load();

export function bestOf(id) {
  return records[id] ?? 0;
}

// 自己ベストを更新したら true。
export function submit(id, score) {
  if (score <= bestOf(id)) return false;
  records[id] = score;
  try {
    localStorage.setItem(KEY, JSON.stringify(records));
  } catch {
    // プライベートブラウズなど。ページを閉じるまでの間だけ記録が残る。
  }
  return true;
}
