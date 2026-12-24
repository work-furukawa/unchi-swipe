// ゲームバランスの調整はこのファイルだけで完結する。時間の単位はすべて秒。

// 難易度は「同じ加速カーブのどこから始めるか」の違い。
export const DIFFICULTIES = [
  { id: 'easy', label: 'EASY', startAt: 0 },
  { id: 'normal', label: 'NORMAL', startAt: 30 },
  { id: 'hard', label: 'HARD', startAt: 60 },
  { id: 'super', label: 'SUPER', startAt: 120 },
  { id: 'hell', label: 'HELL', startAt: 180 },
];

export const MAX_MISSES = 3;
export const FIRST_SPAWN_DELAY = 0.8;
export const RESPAWN_GAP = 0.2; // 倒した直後、次が出るまでの最短の間

// initial から始まり、時間とともに limit へ近づく。decay が小さいほど早く加速する。
export const SPEED = {
  decay: 110,
  life: { initial: 2.6, limit: 0.7 }, // うんちが消えるまで
  interval: { initial: 1.6, limit: 0.38 }, // 次のうんちが出るまで
};

// 同時に出る組数の上限（from はカーブ上の時刻）。
export const CONCURRENCY = [
  { from: 0, max: 1 },
  { from: 40, max: 2 },
  { from: 110, max: 3 },
];

// weight: 出やすさ / lifeScale: 操作に時間がかかる分の猶予
export const TARGETS = {
  up: { action: 'up', points: 1, weight: 18, lifeScale: 1 },
  down: { action: 'down', points: 1, weight: 18, lifeScale: 1 },
  left: { action: 'left', points: 1, weight: 18, lifeScale: 1 },
  right: { action: 'right', points: 1, weight: 18, lifeScale: 1 },
  center: { action: 'hold', points: 3, weight: 16, lifeScale: 1.3 },
  corners: { action: 'circle', points: 5, weight: 12, lifeScale: 1.6 },
};

// 上下左右と4隅のうんちの大きさ（中央を 1 とした比率）。
export const OUTER_SIZE = 0.5;

// 操作の判定。距離は px、角度は度。
export const GESTURE = {
  holdTime: 0.4,
  holdSlop: 12, // 長押し中に許す指のブレ
  swipeDistance: 28,
  sampleDistance: 10, // 軌跡を間引く間隔
  circleTurn: 300, // なぞっている途中で円と確定する回転量
  circleTurnOnRelease: 240, // 指を離したときに円とみなす回転量
  circleMinSize: 40,
  circleMaxTime: 1.5, // 円を描いている間、4隅が消えるのを待つ上限
};
