import { BACKGROUNDS } from './backgrounds.js';
import { POOPS } from './poops.js';
import { read, write } from './storage.js';

const KEY = 'unchi-swipe:settings';
export const OPTIONS = { background: BACKGROUNDS, poop: POOPS };

const saved = read(KEY);

// 選択中のデザイン。未設定や、なくなったデザインなら先頭のものになる。
export function selected(kind) {
  return OPTIONS[kind].find(({ id }) => id === saved[kind]) ?? OPTIONS[kind][0];
}

export function select(kind, id) {
  saved[kind] = id;
  write(KEY, saved);
}
