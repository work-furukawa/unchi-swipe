import { CONCURRENCY, FIRST_SPAWN_DELAY, MAX_MISSES, RESPAWN_GAP, SPEED, TARGETS } from './config.js';

const SPECIALS = ['center', 'corners'];

function ease({ initial, limit }, curveTime) {
  return limit + (initial - limit) * Math.exp(-curveTime / SPEED.decay);
}

// カーブ上の時刻における速さ。
export function paceAt(curveTime) {
  return {
    life: ease(SPEED.life, curveTime),
    interval: ease(SPEED.interval, curveTime),
    maxTargets: CONCURRENCY.findLast((step) => curveTime >= step.from).max,
  };
}

// 描画や入力を知らない、ルールだけのゲーム本体。
export class Game {
  constructor(difficulty, rng = Math.random) {
    this.difficulty = difficulty;
    this.rng = rng;
    this.elapsed = 0;
    this.score = 0;
    this.misses = 0;
    this.targets = [];
    this.defeated = Object.fromEntries(Object.keys(TARGETS).map((type) => [type, 0]));
    this.untilSpawn = FIRST_SPAWN_DELAY;
  }

  get over() {
    return this.misses >= MAX_MISSES;
  }

  // 時間を進め、逃したうんちを返す。pendingActions の対象は操作が終わるまで消えない。
  update(dt, pendingActions = []) {
    if (this.over) return [];
    this.elapsed += dt;

    const escaped = [];
    for (const target of this.targets) {
      target.age += dt;
      if (target.age < target.life) continue;
      if (pendingActions.includes(TARGETS[target.type].action)) continue;
      if (this.over) break;
      this.misses += 1;
      escaped.push(target);
    }
    this.targets = this.targets.filter((target) => !escaped.includes(target));
    if (this.over) return escaped;

    this.untilSpawn -= dt;
    const pace = paceAt(this.difficulty.startAt + this.elapsed);
    if (this.untilSpawn <= 0 && this.targets.length < pace.maxTargets) {
      this.spawn(pace.life);
      this.untilSpawn = pace.interval;
    }
    return escaped;
  }

  // 操作に対応するうんちを倒して返す。いなければ null（空振りはミスにしない）。
  attack(action) {
    if (this.over) return null;
    const target = this.targets.find(({ type }) => TARGETS[type].action === action);
    if (!target) return null;
    this.targets = this.targets.filter((other) => other !== target);
    this.score += TARGETS[target.type].points;
    this.defeated[target.type] += 1;
    this.untilSpawn = Math.max(this.untilSpawn, RESPAWN_GAP);
    return target;
  }

  spawn(life) {
    const present = this.targets.map(({ type }) => type);
    const hasSpecial = present.some((type) => SPECIALS.includes(type));
    // 真ん中と4隅は時間のかかる操作なので、同時には出さない。
    const types = Object.keys(TARGETS).filter(
      (type) => !present.includes(type) && !(hasSpecial && SPECIALS.includes(type)),
    );
    const total = types.reduce((sum, type) => sum + TARGETS[type].weight, 0);
    let roll = this.rng() * total;
    const type = types.find((candidate) => (roll -= TARGETS[candidate].weight) < 0) ?? types.at(-1);
    this.targets.push({ type, age: 0, life: life * TARGETS[type].lifeScale });
  }
}
