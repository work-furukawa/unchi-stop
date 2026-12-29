import { DIFFICULTIES } from './config.js';

const KEY = 'unchi-stop';

export const OPTIONS = {
  animal: [['cat', '猫'], ['dog', '犬'], ['horse', '馬'], ['elephant', '象']],
  background: [['bed', 'ベッド'], ['carpet', 'ペルシャ絨毯'], ['sofa', 'ソファ'], ['kitchen', 'キッチン']],
  tool: [['finger', '人差し指'], ['stick', '棒'], ['remote', 'リモコン'], ['toothbrush', '歯ブラシ']],
};

function browserStorage() {
  try { return globalThis.localStorage; } catch { return undefined; }
}

export function createStore(storage = browserStorage()) {
  let saved = {};
  try { saved = JSON.parse(storage.getItem(KEY)) ?? {}; } catch { /* 保存データなしとして扱う */ }

  const settings = { muted: saved.settings?.muted === true };
  for (const [key, list] of Object.entries(OPTIONS)) {
    const value = saved.settings?.[key];
    settings[key] = list.some(([id]) => id === value) ? value : list[0][0];
  }
  const best = {};
  for (const { id } of DIFFICULTIES) {
    const value = saved.best?.[id];
    best[id] = Number.isFinite(value) && value > 0 ? value : 0;
  }

  const save = () => {
    try { storage.setItem(KEY, JSON.stringify({ settings, best })); } catch { /* 保存できなくても遊べる */ }
  };

  return {
    get: (key) => settings[key],
    set(key, value) { settings[key] = value; save(); },
    best: (id) => best[id],
    /** 自己ベストを更新したら true */
    submitTime(id, ms) {
      if (ms <= best[id]) return false;
      best[id] = ms;
      save();
      return true;
    },
  };
}
