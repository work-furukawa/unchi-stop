// BGM と効果音。音源ファイルは使わず Web Audio で合成する。
// BGM はオリジナルの8小節ループ。1文字が8分音符で「-」は休み。
const NOTES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const freq = (name) => {
  const octave = Number(name.at(-1));
  return 440 * 2 ** ((NOTES[name[0]] - 9) / 12 + octave - 4);
};
const parse = (s) => s.trim().split(/\s+/).map((n) => (n === '-' ? 0 : freq(n)));

const MELODY = parse(`
  G4 - E4 G4 C5 - G4 -   A4 - F4 A4 G4 - - -
  E4 - E4 F4 G4 - C5 -   B4 A4 G4 F4 D4 - - -
  G4 - E4 G4 C5 - E5 -   D5 - C5 A4 G4 - - -
  F4 A4 C5 A4 E4 G4 C5 G4  D4 F4 G4 B4 C5 - - -`);
const BASS = parse(`
  C3 - G3 - C3 - G3 -  F3 - C3 - C3 - G3 -
  C3 - G3 - E3 - G3 -  G3 - D3 - G3 - D3 -
  C3 - G3 - C3 - G3 -  F3 - A3 - C3 - G3 -
  F3 - C3 - C3 - G3 -  G3 - D3 - C3 - G3 -`);
const STEP = 60 / 138 / 2;

export function createAudio(muted) {
  let ctx, master, music, noise, timer;
  let step = 0;
  let nextTime = 0;

  /** iOS では操作の中で呼ばないと音が出ない */
  function unlock() {
    if (!ctx) {
      const AC = globalThis.AudioContext ?? globalThis.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.7;
      const limiter = ctx.createDynamicsCompressor();
      master.connect(limiter).connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }

  function envelope(at, length, volume, out) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(volume, at + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    g.connect(out);
    return g;
  }

  function tone({ from, to = from, at = ctx.currentTime, length, volume, type = 'sine', out = master }) {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(from, at);
    if (to !== from) o.frequency.exponentialRampToValueAtTime(to, at + length);
    o.connect(envelope(at, length, volume, out));
    o.start(at);
    o.stop(at + length + 0.02);
  }

  function hiss({ from, to = from, at = ctx.currentTime, length, volume, q = 1, out = master }) {
    const s = ctx.createBufferSource();
    s.buffer = noise;
    s.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = q;
    f.frequency.setValueAtTime(from, at);
    f.frequency.exponentialRampToValueAtTime(to, at + length);
    s.connect(f).connect(envelope(at, length, volume, out));
    s.start(at, Math.random() * 0.5);
    s.stop(at + length + 0.02);
  }

  function schedule() {
    // 音が出せない間に遅れた分は、まとめて鳴らさず飛ばす
    if (nextTime < ctx.currentTime) nextTime = ctx.currentTime + 0.05;
    while (nextTime < ctx.currentTime + 0.2) {
      const i = step % MELODY.length;
      if (MELODY[i]) tone({ from: MELODY[i], at: nextTime, length: STEP * 1.6, volume: 0.16, type: 'triangle', out: music });
      if (BASS[i]) tone({ from: BASS[i], at: nextTime, length: STEP * 1.2, volume: 0.09, type: 'square', out: music });
      if (i % 2) hiss({ from: 7000, at: nextTime, length: 0.04, volume: 0.06, out: music });
      nextTime += STEP;
      step++;
    }
  }

  function stopMusic() {
    clearInterval(timer);
    timer = undefined;
    if (music) {
      music.disconnect();
      music = undefined;
    }
  }

  const sound = (play) => () => { if (ctx) play(); };

  return {
    unlock,
    setMuted(value) {
      muted = value;
      if (ctx) master.gain.setTargetAtTime(value ? 0 : 0.7, ctx.currentTime, 0.01);
    },
    startMusic(restart) {
      if (!ctx) return;
      stopMusic();
      music = ctx.createGain();
      music.connect(master);
      if (restart) step = 0;
      nextTime = ctx.currentTime + 0.05;
      schedule();
      timer = setInterval(schedule, 60);
    },
    stopMusic,
    count: sound(() => tone({ from: 660, length: 0.18, volume: 0.35, type: 'square' })),
    start: sound(() => {
      tone({ from: 1047, length: 0.5, volume: 0.3, type: 'square' });
      tone({ from: 1319, length: 0.5, volume: 0.2, type: 'square' });
    }),
    hit: sound(() => {
      const t = ctx.currentTime;
      hiss({ from: 500, to: 2600, length: 0.1, volume: 0.9, q: 3 });
      tone({ from: 190, to: 620, length: 0.09, volume: 0.6 });
      hiss({ from: 2200, to: 600, at: t + 0.09, length: 0.13, volume: 0.6, q: 5 });
      tone({ from: 700, to: 240, at: t + 0.09, length: 0.12, volume: 0.35 });
    }),
    whiff: sound(() => hiss({ from: 2400, to: 500, length: 0.18, volume: 0.35, q: 1.5 })),
    miss: sound(() => {
      const t = ctx.currentTime;
      for (let i = 0; i < 6; i++) {
        tone({ from: 130 - i * 8, to: 65, at: t + i * 0.055, length: 0.07, volume: 0.45, type: 'sawtooth' });
      }
      hiss({ from: 350, to: 160, length: 0.38, volume: 0.6, q: 1.2 });
    }),
    gameOver: sound(() => {
      const t = ctx.currentTime + 0.4;
      [392, 370, 349, 262].forEach((f, i) =>
        tone({ from: f, at: t + i * 0.2, length: i === 3 ? 0.7 : 0.2, volume: 0.3, type: 'triangle' }));
    }),
  };
}
