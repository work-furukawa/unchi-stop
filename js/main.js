import { CONFIG, DIFFICULTIES } from './config.js';
import { Game } from './engine.js';
import { OPTIONS, createStore } from './storage.js';
import { ANIMALS, BACKGROUNDS, POOP, TOOLS, WORDS } from './art.js';
import { createAudio } from './audio.js';

const $ = (selector) => document.querySelector(selector);
const store = createStore();
const audio = createAudio(store.get('muted'));

const COLORS = { easy: '#a8e06c', normal: '#ffd23f', hard: '#ffb04a', super: '#ff8f7a', hell: '#d79bf0' };
const GROUPS = { animal: ['動物', ANIMALS], background: ['背景', BACKGROUNDS], tool: ['刺すもの', TOOLS] };
// 輪の中の位置(中心からの%)。p は縦長、l は横長の画面用
const SPOTS = [
  { p: [0, -35], l: [-17, -27] }, { p: [31, -17], l: [17, -27] }, { p: [31, 17], l: [34, 2] },
  { p: [0, 35], l: [17, 31] }, { p: [-31, 17], l: [-17, 31] }, { p: [-31, -17], l: [-34, 2] },
];

// phase: menu / countdown / playing / paused / ending / result
let phase = 'menu';
let level = DIFFICULTIES[0];
let game;
let lastFrame = 0;
let countTimer;
let endTimer;

const seconds = (ms) => `${(Math.floor(ms / 100) / 10).toFixed(1)}秒`;

/* ---------- 画面の組み立て ---------- */

$('#misses').innerHTML = `<i>${POOP}</i>`.repeat(CONFIG.maxMisses);
$('#field').innerHTML = SPOTS.map(({ p, l }, i) => `
  <div class="spot" style="--px:${p[0]};--py:${p[1]};--lx:${l[0]};--ly:${l[1]}">
    <div class="animal"></div>
    <div class="dropping">${POOP}</div>
    <div class="stab"></div>
    <button class="butt" data-index="${i}" aria-label="${i + 1}匹目のお尻"></button>
  </div>`).join('');
const spots = [...document.querySelectorAll('.spot')];

$('#options').innerHTML = Object.entries(GROUPS).map(([key, [name, art]]) => `
  <fieldset class="group-${key}"><legend>${name}</legend><div class="choices">
    ${OPTIONS[key].map(([id, label]) => `<label>
      <input type="radio" name="${key}" value="${id}" ${store.get(key) === id ? 'checked' : ''}>
      <span class="thumb">${art[id]}</span>${label}</label>`).join('')}
  </div></fieldset>`).join('');

function applySettings() {
  const animal = ANIMALS[store.get('animal')];
  $('#background').innerHTML = BACKGROUNDS[store.get('background')];
  $('#hero').innerHTML = animal;
  for (const spot of spots) {
    spot.querySelector('.animal').innerHTML = animal;
    spot.querySelector('.stab').innerHTML = TOOLS[store.get('tool')];
  }
}

function renderMute() {
  for (const b of document.querySelectorAll('[data-mute]')) b.textContent = store.get('muted') ? '音：なし' : '音：あり';
}

function renderDifficulties() {
  $('#difficulties').innerHTML = DIFFICULTIES.map(({ id, label }) => `
    <button class="btn" data-level="${id}" style="--c:${COLORS[id]}">${label}
      <small>${store.best(id) ? `ベスト ${seconds(store.best(id))}` : 'きろくなし'}</small></button>`).join('');
}

function show(screen) {
  document.body.dataset.screen = screen;
  if (screen === 'title') renderDifficulties();
}

function renderHud() {
  $('#time').textContent = seconds(game.elapsed);
}

function renderMisses() {
  [...$('#misses').children].forEach((el, i) => el.classList.toggle('on', i < game.misses));
  $('#misses').setAttribute('aria-label', `ミス ${game.misses} / ${CONFIG.maxMisses}`);
}

function setState(index, state) {
  spots[index].classList.remove('is-shaking', 'is-poked', 'is-pooped');
  if (state) spots[index].classList.add(`is-${state}`);
}

function addWord(index, kind) {
  spots[index].querySelector('.word')?.remove();
  const el = document.createElement('div');
  el.className = 'word';
  el.innerHTML = WORDS[kind];
  el.addEventListener('animationend', () => el.remove());
  spots[index].append(el);
}

/* ---------- ゲームの流れ ---------- */

function startGame() {
  clearTimeout(endTimer);
  game = new Game({ offsetSec: level.offsetSec });
  $('#hud-level').textContent = level.label;
  $('#result').hidden = true;
  $('#paused').hidden = true;
  $('#field').classList.remove('is-stunned');
  spots.forEach((spot, i) => {
    setState(i);
    spot.querySelector('.word')?.remove();
  });
  renderHud();
  renderMisses();
  show('game');
  countdown();
}

function countdown() {
  phase = 'countdown';
  const steps = ['3', '2', '1', 'Start!'];
  const next = () => {
    const text = steps.shift();
    const el = document.createElement('span');
    el.textContent = text;
    $('#count').replaceChildren(el);
    if (steps.length) {
      audio.count();
      countTimer = setTimeout(next, 900);
      return;
    }
    audio.start();
    audio.startMusic(game.elapsed === 0);
    phase = 'playing';
    lastFrame = performance.now();
    requestAnimationFrame(frame);
    countTimer = setTimeout(() => $('#count').replaceChildren(), 900);
  };
  next();
}

function frame(now) {
  if (phase !== 'playing') return;
  const dt = Math.min(Math.max(now - lastFrame, 0), 100);
  lastFrame = now;
  for (const event of game.update(dt)) {
    if (event.type === 'shake') setState(event.index, 'shaking');
    if (event.type === 'idle') setState(event.index);
    if (event.type === 'poop') {
      setState(event.index, 'pooped');
      addWord(event.index, 'poop');
      audio.miss();
      renderMisses();
    }
    if (event.type === 'gameover') endGame();
  }
  $('#field').classList.toggle('is-stunned', game.stunMs > 0);
  renderHud();
  requestAnimationFrame(frame);
}

function pause() {
  if (phase !== 'playing' && phase !== 'countdown') return;
  phase = 'paused';
  clearTimeout(countTimer);
  $('#count').replaceChildren();
  audio.stopMusic();
  $('#paused').hidden = false;
  $('#resume').focus({ preventScroll: true });
}

function endGame() {
  phase = 'ending';
  audio.stopMusic();
  audio.gameOver();
  // 連打中の指が結果画面のボタンに当たらないよう、少し待ってから出す
  endTimer = setTimeout(showResult, 1500);
}

function showResult() {
  phase = 'result';
  const isBest = store.submitTime(level.id, game.elapsed);
  $('#result').classList.toggle('new-best', isBest);
  $('#result-heading').textContent = isBest ? '自己ベスト更新！' : 'ゲームオーバー';
  $('#result-level').textContent = level.label;
  $('#result-time').textContent = seconds(game.elapsed);
  $('#result-detail').textContent = `${game.stops}回止めた${isBest ? '' : `・ベスト ${seconds(store.best(level.id))}`}`;
  $('#result').hidden = false;
  $('#retry').focus({ preventScroll: true });
}

function poke(index) {
  if (phase !== 'playing') return;
  const result = game.poke(index);
  if (result === 'hit') {
    setState(index, 'poked');
    addWord(index, 'hit');
    audio.hit();
  } else if (result === 'whiff') {
    addWord(index, 'whiff');
    audio.whiff();
  }
}

/* ---------- 入力 ---------- */

$('#field').addEventListener('pointerdown', (e) => {
  const butt = e.target.closest('.butt');
  if (butt && e.button === 0) poke(Number(butt.dataset.index));
});
// キーボード操作(マウスやタッチは pointerdown で処理済み)
$('#field').addEventListener('click', (e) => {
  const butt = e.target.closest('.butt');
  if (butt && e.detail === 0) poke(Number(butt.dataset.index));
});
$('#game').addEventListener('contextmenu', (e) => e.preventDefault());

$('#difficulties').addEventListener('click', (e) => {
  const button = e.target.closest('[data-level]');
  if (!button) return;
  level = DIFFICULTIES.find((d) => d.id === button.dataset.level);
  startGame();
});
$('#open-settings').addEventListener('click', () => show('settings'));
$('#close-settings').addEventListener('click', () => show('title'));
$('#options').addEventListener('change', (e) => {
  store.set(e.target.name, e.target.value);
  applySettings();
});
$('#pause').addEventListener('click', pause);
$('#resume').addEventListener('click', () => {
  $('#paused').hidden = true;
  countdown();
});
$('#retry').addEventListener('click', startGame);
for (const b of document.querySelectorAll('[data-title]')) {
  b.addEventListener('click', () => {
    phase = 'menu';
    show('title');
  });
}
for (const b of document.querySelectorAll('[data-mute]')) {
  b.addEventListener('click', () => {
    store.set('muted', !store.get('muted'));
    audio.setMuted(store.get('muted'));
    renderMute();
  });
}
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') pause(); });
// click より先に音を使えるようにする
for (const type of ['pointerdown', 'pointerup', 'keydown']) {
  document.addEventListener(type, audio.unlock, { capture: true });
}

applySettings();
renderMute();
show('title');
