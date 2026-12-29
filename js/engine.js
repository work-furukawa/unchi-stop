import { CONFIG } from './config.js';

/** [x, y] の点を直線でつないだ値を返す。範囲外は端の値。 */
export function curve(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i];
    if (x <= x1) {
      const [x0, y0] = points[i - 1];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return points[points.length - 1][1];
}

export class Game {
  constructor({ offsetSec = 0, rng = Math.random } = {}) {
    this.offsetSec = offsetSec;
    this.rng = rng;
    this.elapsed = 0;
    this.misses = 0;
    this.stops = 0;
    this.stunMs = 0;
    this.over = false;
    this.spawnMs = CONFIG.firstShakeDelayMs;
    this.lastIndex = -1;
    // state: idle / shaking / poked / pooped
    this.animals = Array.from({ length: CONFIG.animalCount }, () => ({ state: 'idle', timer: 0 }));
  }

  get level() { return this.offsetSec + this.elapsed / 1000; }
  get graceMs() { return curve(CONFIG.graceMs, this.level); }

  update(dt) {
    if (this.over) return [];
    const events = [];
    this.elapsed += dt;
    this.stunMs = Math.max(0, this.stunMs - dt);

    for (const [index, a] of this.animals.entries()) {
      if (a.state === 'idle') continue;
      a.timer -= dt;
      if (a.timer > 0) continue;
      if (a.state !== 'shaking') {
        a.state = 'idle';
        events.push({ type: 'idle', index });
        continue;
      }
      a.state = 'pooped';
      a.timer = CONFIG.poopedMs;
      this.misses++;
      events.push({ type: 'poop', index });
      if (this.misses >= CONFIG.maxMisses) {
        this.over = true;
        events.push({ type: 'gameover' });
        return events;
      }
    }

    this.spawnMs -= dt;
    if (this.spawnMs <= 0) this.#shakeNext(events);
    return events;
  }

  #shakeNext(events) {
    const shaking = this.animals.filter((a) => a.state === 'shaking').length;
    if (shaking >= Math.floor(curve(CONFIG.maxShaking, this.level))) return;
    const idle = this.animals.flatMap((a, i) => (a.state === 'idle' ? [i] : []));
    // 同じ動物が続かないようにする
    const fresh = idle.filter((i) => i !== this.lastIndex);
    const pool = fresh.length ? fresh : idle;
    if (!pool.length) return;
    const index = pool[Math.floor(this.rng() * pool.length)];
    this.animals[index] = { state: 'shaking', timer: this.graceMs };
    this.lastIndex = index;
    this.spawnMs = curve(CONFIG.intervalMs, this.level) * (0.7 + 0.6 * this.rng());
    events.push({ type: 'shake', index });
  }

  poke(index) {
    if (this.over) return 'ignored';
    if (this.stunMs > 0) return 'stunned';
    const a = this.animals[index];
    if (a.state === 'shaking') {
      a.state = 'poked';
      a.timer = CONFIG.pokedMs;
      this.stops++;
      return 'hit';
    }
    // 刺した直後の二度押しや、間に合わなかった直後のタップは罰しない
    if (a.state !== 'idle') return 'ignored';
    this.stunMs = CONFIG.whiffPenaltyMs;
    return 'whiff';
  }
}
