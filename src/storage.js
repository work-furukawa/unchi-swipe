// 端末内への保存。保存できない環境や壊れたデータでも遊べるように、失敗は無視する。

export function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? {};
  } catch {
    return {};
  }
}

export function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // プライベートブラウズなど。ページを閉じるまでの間だけ残る。
  }
}
