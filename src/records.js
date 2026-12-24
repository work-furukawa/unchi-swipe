import { read, write } from './storage.js';

const KEY = 'unchi-swipe:best';
const records = read(KEY);

export function bestOf(id) {
  return records[id] ?? 0;
}

// 自己ベストを更新したら true。
export function submit(id, score) {
  if (score <= bestOf(id)) return false;
  records[id] = score;
  write(KEY, records);
  return true;
}
