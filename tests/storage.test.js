import test from 'node:test';
import assert from 'node:assert/strict';
import { createStore } from '../js/storage.js';

const memory = (init = {}) => ({
  d: { ...init },
  getItem(k) { return this.d[k] ?? null; },
  setItem(k, v) { this.d[k] = v; },
});

test('best only improves, per difficulty, and persists', () => {
  const m = memory();
  const s = createStore(m);
  assert.equal(s.submitTime('easy', 5000), true);
  assert.equal(s.submitTime('easy', 4000), false);
  assert.equal(s.submitTime('easy', 5000), false);
  const again = createStore(m);
  assert.equal(again.best('easy'), 5000);
  assert.equal(again.best('hell'), 0);
});

test('settings persist', () => {
  const m = memory();
  createStore(m).set('animal', 'dog');
  assert.equal(createStore(m).get('animal'), 'dog');
});

test('corrupt or unknown data falls back to defaults', () => {
  for (const v of ['{oops', 'null', '[]', '{"settings":{"animal":"dragon"},"best":{"easy":"x"}}']) {
    const s = createStore(memory({ 'unchi-stop': v }));
    assert.equal(s.get('animal'), 'cat');
    assert.equal(s.best('easy'), 0);
  }
});

test('works when storage throws', () => {
  const boom = { getItem() { throw new Error(); }, setItem() { throw new Error(); } };
  const s = createStore(boom);
  assert.equal(s.submitTime('easy', 100), true);
  assert.equal(s.best('easy'), 100);
});
