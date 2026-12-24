import { BACKGROUNDS } from './backgrounds.js';
import { POOPS } from './poops.js';
import { read, write } from './storage.js';

const KEY = 'unchi-swipe:settings';
const SOUND = [
  { id: 'on', label: 'あり' },
  { id: 'off', label: 'なし' },
];
export const OPTIONS = { background: BACKGROUNDS, poop: POOPS, sound: SOUND };

const saved = read(KEY);

// 選択中のもの。未設定や、なくなった選択肢なら先頭のものになる。
export function selected(kind) {
  return OPTIONS[kind].find(({ id }) => id === saved[kind]) ?? OPTIONS[kind][0];
}

export function select(kind, id) {
  saved[kind] = id;
  write(KEY, saved);
}
