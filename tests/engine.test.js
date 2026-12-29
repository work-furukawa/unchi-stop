import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, curve } from '../js/engine.js';
import { CONFIG, DIFFICULTIES } from '../js/config.js';

const make = (offsetSec = 0) => new Game({ offsetSec, rng: () => 0.5 });
const untilShake = (g) => {
  for (let i = 0; i < 1000; i++) {
    const e = g.update(10).find((e) => e.type === 'shake');
    if (e) return e.index;
  }
  assert.fail('no shake');
};

test('curve interpolates and clamps', () => {
  const p = [[0, 100], [10, 200]];
  assert.equal(curve(p, -5), 100);
  assert.equal(curve(p, 5), 150);
  assert.equal(curve(p, 99), 200);
});

test('each difficulty equals the previous one 30 seconds later', () => {
  assert.deepEqual(DIFFICULTIES.map((d) => d.offsetSec), [0, 30, 60, 90, 120]);
  const easy = make(0);
  easy.elapsed = 30000;
  assert.equal(easy.graceMs, make(30).graceMs);
});

test('grace time shrinks with every difficulty', () => {
  const g = DIFFICULTIES.map((d) => make(d.offsetSec).graceMs);
  for (let i = 1; i < g.length; i++) assert.ok(g[i] < g[i - 1]);
  assert.equal(g[0], 2000);
  assert.equal(g[4], 700);
});

test('poking a shaking animal stops the poop', () => {
  const g = make();
  const i = untilShake(g);
  assert.equal(g.poke(i), 'hit');
  assert.equal(g.stops, 1);
  assert.equal(g.animals[i].state, 'poked');
  assert.equal(g.poke(i), 'ignored');
  assert.equal(g.misses, 0);
});

test('a missed animal poops, and a late poke is not punished', () => {
  const g = make();
  const i = untilShake(g);
  const events = g.update(g.graceMs + 50);
  assert.ok(events.some((e) => e.type === 'poop' && e.index === i));
  assert.equal(g.misses, 1);
  assert.equal(g.poke(i), 'ignored');
  assert.equal(g.stunMs, 0);
});

test('whiff blocks poking for the penalty time without counting as a miss', () => {
  const g = make();
  assert.equal(g.poke(0), 'whiff');
  assert.equal(g.poke(1), 'stunned');
  assert.equal(g.misses, 0);
  g.update(CONFIG.whiffPenaltyMs);
  assert.equal(g.poke(1), 'whiff');
});

test('three misses end the game and freeze the clock', () => {
  const g = make();
  let over = 0;
  for (let i = 0; i < 6000 && !g.over; i++) {
    over += g.update(10).filter((e) => e.type === 'gameover').length;
  }
  assert.equal(over, 1);
  assert.equal(g.misses, 3);
  const t = g.elapsed;
  assert.deepEqual(g.update(1000), []);
  assert.equal(g.elapsed, t);
  assert.equal(g.poke(0), 'ignored');
});
