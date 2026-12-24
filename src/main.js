import { DIFFICULTIES, MAX_MISSES } from './config.js';
import { Game } from './game.js';
import { GestureTracker } from './gesture.js';
import { bestOf, submit } from './records.js';
import { Renderer } from './renderer.js';

const $ = (id) => document.getElementById(id);
const SCREENS = ['title', 'paused', 'result'];
const RESULT_DELAY = 700; // 最後の操作の勢いで結果画面のボタンを押さないための間

const canvas = $('stage');
const renderer = new Renderer(canvas);
const pointers = new Map(); // 両手の親指で同時に操作できるよう、指ごとに追跡する

let game = null;
let paused = false;
let lastFrame = 0;

const now = () => performance.now() / 1000;

function show(screen) {
  for (const id of SCREENS) $(id).hidden = id !== screen;
}

function showTitle() {
  game = null;
  paused = false;
  renderer.clear();
  $('hud').hidden = true;
  $('levels').replaceChildren(
    ...DIFFICULTIES.map((difficulty) => {
      const button = document.createElement('button');
      const name = document.createElement('span');
      const best = document.createElement('span');
      name.textContent = difficulty.label;
      best.textContent = bestOf(difficulty.id) ? `ベスト ${bestOf(difficulty.id)}点` : '記録なし';
      button.type = 'button';
      button.className = 'sheet level';
      button.append(name, best);
      button.addEventListener('click', () => start(difficulty));
      return button;
    }),
  );
  show('title');
}

function start(difficulty) {
  game = new Game(difficulty);
  paused = false;
  pointers.clear();
  renderer.clear();
  $('hud').hidden = false;
  renderer.resize();
  updateHud();
  show(null);
}

function updateHud() {
  $('score').textContent = game.score;
  const left = MAX_MISSES - game.misses;
  $('lives').setAttribute('aria-label', `残り${left}回`);
  $('lives').replaceChildren(
    ...Array.from({ length: MAX_MISSES }, (_, i) => {
      const roll = document.createElement('i');
      if (i >= left) roll.className = 'used';
      return roll;
    }),
  );
}

function pause() {
  if (!game || game.over || paused) return;
  paused = true;
  pointers.clear();
  show('paused');
}

function resume() {
  paused = false;
  show(null);
}

function finish() {
  const finished = game;
  const { difficulty, score, defeated, elapsed } = finished;
  const previous = bestOf(difficulty.id);
  const isRecord = submit(difficulty.id, score);
  pointers.clear();

  const swiped = defeated.up + defeated.down + defeated.left + defeated.right;
  $('result-level').textContent = difficulty.label;
  $('result-score').textContent = score;
  $('result-best').textContent = isRecord ? '自己ベスト更新！' : `自己ベスト ${previous}点`;
  $('result-best').classList.toggle('record', isRecord);
  $('result-detail').textContent =
    `${Math.floor(elapsed)}秒  スワイプ${swiped}  長押し${defeated.center}  円${defeated.corners}`;
  setTimeout(() => {
    if (game === finished) show('result');
  }, RESULT_DELAY);
}

// 操作を実行し、倒せたかどうかを返す。
function perform(action) {
  const target = game.attack(action);
  // 押しているだけで何も起きないのは自然なので、長押しの空振りには衝撃波を出さない
  if (target || action !== 'hold') renderer.shockwave(action);
  if (!target) return false;
  renderer.defeat(target);
  updateHud();
  return true;
}

const playing = () => game && !game.over && !paused;

canvas.addEventListener('pointerdown', (event) => {
  if (!playing()) return;
  canvas.setPointerCapture(event.pointerId);
  pointers.set(event.pointerId, new GestureTracker(event.clientX, event.clientY, now()));
});

canvas.addEventListener('pointermove', (event) => {
  const tracker = pointers.get(event.pointerId);
  if (!tracker) return;
  const action = tracker.move(event.clientX, event.clientY);
  if (action) perform(action);
});

canvas.addEventListener('pointerup', (event) => {
  const tracker = pointers.get(event.pointerId);
  if (!tracker) return;
  pointers.delete(event.pointerId);
  const action = tracker.end(event.clientX, event.clientY);
  if (action) perform(action);
});

canvas.addEventListener('pointercancel', (event) => pointers.delete(event.pointerId));

// iOS のダブルタップ拡大や、長押し時の虫眼鏡を防ぐ
canvas.addEventListener('touchstart', (event) => event.preventDefault(), { passive: false });
document.addEventListener('contextmenu', (event) => event.preventDefault());
document.addEventListener('gesturestart', (event) => event.preventDefault());

document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});
$('pause').addEventListener('click', pause);
$('resume').addEventListener('click', resume);
$('quit').addEventListener('click', showTitle);
$('retry').addEventListener('click', () => start(game.difficulty));
$('back').addEventListener('click', showTitle);

function frame(timestamp) {
  // 処理落ちしたときに一気に時間が進んでミスになるのを防ぐ
  const dt = Math.min((timestamp - lastFrame) / 1000, 0.05);
  lastFrame = timestamp;
  let holdProgress = 0;

  if (playing()) {
    const time = now();
    const pending = [];
    for (const tracker of pointers.values()) {
      if (tracker.tick(time) && perform('hold')) tracker.consume();
      holdProgress = Math.max(holdProgress, tracker.holdProgress(time));
      const action = tracker.pending(time);
      if (action) pending.push(action);
    }
    const escaped = game.update(dt, pending);
    if (escaped.length > 0) {
      escaped.forEach((target) => renderer.escape(target));
      navigator.vibrate?.(80);
      updateHud();
    }
    if (game.over) finish();
  }

  renderer.draw(paused ? 0 : dt, game, holdProgress);
  requestAnimationFrame(frame);
}

showTitle();
requestAnimationFrame(frame);
