import { GESTURE } from './config.js';

const DEG = 180 / Math.PI;

// 指1本分の軌跡から、スワイプ・長押し・円を見分ける。
// 円は「進行方向が合計で何度曲がったか」で判定するので、いびつでも、どちら回りでもよい。
export class GestureTracker {
  constructor(x, y, time) {
    this.start = { x, y };
    this.last = { x, y };
    this.startTime = time;
    this.box = { minX: x, maxX: x, minY: y, maxY: y };
    this.heading = null;
    this.turn = 0;
    this.moved = false;
    this.holdFired = false;
    this.done = false;
  }

  // 以降、この指の動きを無視する。
  consume() {
    this.done = true;
  }

  move(x, y) {
    if (this.done) return null;
    if (Math.hypot(x - this.start.x, y - this.start.y) > GESTURE.holdSlop) this.moved = true;

    const dx = x - this.last.x;
    const dy = y - this.last.y;
    if (Math.hypot(dx, dy) < GESTURE.sampleDistance) return null;

    const heading = Math.atan2(dy, dx) * DEG;
    if (this.heading !== null) {
      this.turn += ((heading - this.heading + 540) % 360) - 180;
    }
    this.heading = heading;
    this.last = { x, y };
    this.box.minX = Math.min(this.box.minX, x);
    this.box.maxX = Math.max(this.box.maxX, x);
    this.box.minY = Math.min(this.box.minY, y);
    this.box.maxY = Math.max(this.box.maxY, y);

    return this.finishCircle(GESTURE.circleTurn);
  }

  tick(time) {
    if (this.done || this.moved || this.holdFired) return null;
    if (time - this.startTime < GESTURE.holdTime) return null;
    this.holdFired = true;
    return 'hold';
  }

  end(x, y) {
    const live = this.move(x, y);
    if (live || this.done) return live;

    const circle = this.finishCircle(GESTURE.circleTurnOnRelease);
    if (circle) return circle;
    this.done = true;

    const dx = x - this.start.x;
    const dy = y - this.start.y;
    if (Math.hypot(dx, dy) < GESTURE.swipeDistance) return null;
    if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? 'right' : 'left';
    return dy > 0 ? 'down' : 'up';
  }

  // 0〜1。長押しの途中でなければ 0。
  holdProgress(time) {
    if (this.done || this.moved || this.holdFired) return 0;
    return Math.min(1, (time - this.startTime) / GESTURE.holdTime);
  }

  // 進行中の操作。操作し終える直前に対象が消えるのを防ぐために使う。
  pending(time) {
    if (this.holdProgress(time) > 0) return 'hold';
    const drawing = !this.done && Math.abs(this.turn) > 120;
    if (drawing && time - this.startTime < GESTURE.circleMaxTime) return 'circle';
    return null;
  }

  finishCircle(requiredTurn) {
    const width = this.box.maxX - this.box.minX;
    const height = this.box.maxY - this.box.minY;
    if (Math.abs(this.turn) < requiredTurn) return null;
    if (Math.min(width, height) < GESTURE.circleMinSize) return null;
    this.done = true;
    return 'circle';
  }
}
