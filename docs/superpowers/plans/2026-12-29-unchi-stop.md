# うんちストップ 実装計画

**Spec:** ../specs/2026-12-29-unchi-stop-design.md
**構成:** 依存ライブラリなしの ES Modules。ゲームロジックは DOM から切り離し `node --test` で検証する。

| ファイル | 役割 |
|---|---|
| `js/config.js` | 難易度・猶予・ペナルティなどの調整値 |
| `js/engine.js` | `Game` の `update(dtMs) -> events[]`, `poke(i) -> 'hit'/'whiff'/'stunned'/'ignored'` |
| `js/storage.js` | 設定と自己ベストの保存(壊れた値・保存不可でも動く) |
| `js/art.js` | 動物・背景・道具・うんちの SVG |
| `js/audio.js` | BGM と効果音(Web Audio) |
| `js/main.js` | 画面遷移、入力、描画 |

- [x] 1. engine / config / storage をテスト先行で実装
- [x] 2. SVG、音、画面を実装
- [x] 3. ブラウザでスマホ縦・横、PC の表示と一連の流れを確認

**気をつける点:** タブを離れたら自動で一時停止 / 間に合わず直後に刺しても空振り扱いにしない /
連打中に結果画面のボタンを誤タップさせない / 複数の指での同時タップ / localStorage が使えない環境
