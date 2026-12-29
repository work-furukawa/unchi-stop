// ゲームバランスの調整値。すべて仮の値なので、遊びながらここを変える。
// カーブは [経過秒, 値] の並びで、間は直線でつなぐ。

export const DIFFICULTIES = [
  { id: 'easy', label: 'easy', offsetSec: 0 },
  { id: 'normal', label: 'normal', offsetSec: 30 },
  { id: 'hard', label: 'hard', offsetSec: 60 },
  { id: 'super', label: 'super', offsetSec: 90 },
  { id: 'hell', label: 'hell', offsetSec: 120 },
];

export const CONFIG = {
  animalCount: 6,
  maxMisses: 3,

  // 震えていないお尻を刺したとき、次に刺せるようになるまでの時間
  whiffPenaltyMs: 500,

  // 震え始めてからうんちが出るまでの猶予
  graceMs: [[0, 2000], [30, 1550], [60, 1200], [90, 920], [120, 700], [180, 540], [240, 430]],

  // 次の動物が震え始めるまでの間隔(実際は ±30% ばらつく)
  intervalMs: [[0, 1500], [30, 1150], [60, 900], [90, 720], [120, 580], [180, 470], [240, 400]],

  // 同時に震える最大数
  maxShaking: [[0, 1], [20, 2], [60, 3], [120, 4], [200, 5]],

  firstShakeDelayMs: 900,
  pokedMs: 650, // 刺されてから元に戻るまで
  poopedMs: 1400, // うんちをしてから元に戻るまで
};
