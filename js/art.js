// 絵はすべてここで SVG として組み立てる。
// 動物は viewBox 0 0 200 200 で、お尻の中心は必ず (100, 130)。
// 道具は viewBox 0 0 100 170 で、先端は必ず (50, 4)。

const INK = '#4a2c17';
const line = `stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"`;
const svg = (box, body, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" aria-hidden="true" ${extra}>${body}</svg>`;

/** 輪郭線つきの太い線(しっぽなど) */
const tube = (d, width, color) => `
  <path d="${d}" fill="none" stroke="${INK}" stroke-width="${width + 10}" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;

function rear({ fur, light, ears, head = '', marks = '', tail, foot, tailBehind = false }) {
  const tailArt = `<g class="tail">${tail}</g>`;
  return svg('0 0 200 200', `
    <ellipse cx="100" cy="188" rx="76" ry="9" fill="#000" opacity=".16"/>
    ${ears}
    <ellipse cx="100" cy="56" rx="40" ry="35" fill="${fur}" ${line}/>
    ${head}
    <path d="M100 64C54 64 28 108 28 148C28 178 56 188 100 188C144 188 172 178 172 148C172 108 146 64 100 64Z" fill="${fur}" ${line}/>
    ${marks}
    ${tailBehind ? tailArt : ''}
    <ellipse cx="68" cy="139" rx="34" ry="36" fill="${light}"/>
    <ellipse cx="132" cy="139" rx="34" ry="36" fill="${light}"/>
    <path d="M100 102Q95 116 100 130Q105 150 100 172" fill="none" ${line}/>
    <g class="blush" fill="#ff7a8a"><ellipse cx="62" cy="146" rx="15" ry="10"/><ellipse cx="138" cy="146" rx="15" ry="10"/></g>
    ${foot}
    ${tailBehind ? '' : tailArt}
    <circle cx="100" cy="130" r="12" fill="#ff9aa8" ${line}/>
    <path d="M94 124L106 136M106 124L94 136" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <g class="sweat" fill="#5cc8ff" stroke="${INK}" stroke-width="3" stroke-linejoin="round">
      <path d="M22 72Q8 90 20 96Q34 94 22 72Z"/><path d="M178 72Q192 90 180 96Q166 94 178 72Z"/>
      <path d="M42 38Q30 53 40 58Q52 56 42 38Z"/><path d="M158 38Q170 53 160 58Q148 56 158 38Z"/>
    </g>`);
}

const paws = (color, pad) => [58, 142].map((x) => `
  <ellipse cx="${x}" cy="184" rx="22" ry="13" fill="${color}" ${line}/>
  <ellipse cx="${x}" cy="186" rx="8" ry="5" fill="${pad}"/>`).join('');

export const ANIMALS = {
  cat: rear({
    fur: '#f6a13c', light: '#ffc677',
    ears: `<path d="M64 46L62 8L92 26ZM136 46L138 8L108 26Z" fill="#f6a13c" ${line}/>`,
    head: '<path d="M100 26V42M86 28L88 41M114 28L112 41" stroke="#c96b1c" stroke-width="6" stroke-linecap="round"/>',
    marks: '<path d="M38 116L58 106M34 134L46 128M162 116L142 106M166 134L154 128" stroke="#c96b1c" stroke-width="7" stroke-linecap="round"/>',
    tail: `${tube('M100 94C98 66 126 68 126 42C126 20 146 16 152 30', 13, '#f6a13c')}
      <path d="M106 74L114 81M121 53L131 58" stroke="#c96b1c" stroke-width="6" stroke-linecap="round"/>`,
    foot: paws('#fff1d8', '#ff9aa8'),
  }),
  dog: rear({
    fur: '#c98a4b', light: '#fff0d9',
    ears: `<path d="M66 36C40 26 30 50 38 78C52 80 62 66 66 50ZM134 36C160 26 170 50 162 78C148 80 138 66 134 50Z" fill="#8a5427" ${line}/>`,
    marks: '<path d="M52 104Q66 80 84 82Q82 102 62 112Z" fill="#8a5427"/>',
    tail: tube('M100 96C98 72 112 58 126 66C140 76 126 92 116 82', 15, '#fff0d9'),
    foot: paws('#fff0d9', '#8a5427'),
  }),
  horse: rear({
    fur: '#a8623a', light: '#c47d50',
    ears: `<path d="M72 36L70 2L90 24ZM128 36L130 2L110 24Z" fill="#a8623a" ${line}/>`,
    head: `<path d="M84 18Q100 4 116 18L112 66Q100 78 88 66Z" fill="#3b241a" ${line}/>`,
    tail: `<path d="M94 92C92 74 112 68 126 78C156 88 170 124 160 168C152 162 150 158 148 150C146 158 142 162 136 164C140 134 130 108 106 102Z" fill="#3b241a" ${line}/>
      <path d="M118 88C140 98 150 118 150 140" fill="none" stroke="#6b4633" stroke-width="4" stroke-linecap="round"/>`,
    foot: [58, 142].map((x) => `<path d="M${x - 17} 170H${x + 17}L${x + 22} 194H${x - 22}Z" fill="#3b241a" ${line}/>`).join(''),
  }),
  elephant: rear({
    fur: '#93a7bd', light: '#b4c5d6',
    ears: `<path d="M68 34C30 4 0 30 8 66C14 96 48 98 70 74ZM132 34C170 4 200 30 192 66C186 96 152 98 130 74Z" fill="#93a7bd" ${line}/>
      <path d="M58 42C36 24 18 38 22 62C26 78 44 80 58 68ZM142 42C164 24 182 38 178 62C174 78 156 80 142 68Z" fill="#c9b3c4"/>`,
    marks: '<path d="M76 88Q100 80 124 88" fill="none" stroke="#6f849b" stroke-width="4" stroke-linecap="round"/>',
    tail: `${tube('M100 96C102 74 122 74 132 90', 6, '#93a7bd')}
      <path d="M128 86L148 92L142 112L132 104L124 108Z" fill="#4c5b6b" ${line}/>`,
    foot: [58, 142].map((x) => `
      <path d="M${x - 24} 168Q${x} 160 ${x + 24} 168V194H${x - 24}Z" fill="#93a7bd" ${line}/>
      <path d="M${x - 14} 190v-5M${x} 190v-5M${x + 14} 190v-5" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`).join(''),
  }),
};

export const TOOLS = {
  finger: svg('0 0 100 170', `
    <path d="M24 134H80V166H24Z" fill="#4aa8ff" ${line}/>
    <path d="M36 88V20Q36 5 50 5Q64 5 64 20V78Q90 74 90 98Q90 138 66 138H36Q12 138 12 108Q12 88 36 88Z" fill="#ffd2a8" ${line}/>
    <path d="M42 22Q42 11 50 11Q58 11 58 22Q50 27 42 22Z" fill="#fff" opacity=".8"/>
    <path d="M64 78V98M36 88V104M14 106Q26 98 36 106M20 122Q30 114 40 122" fill="none" ${line}/>`),
  stick: svg('0 0 100 170', `
    <path d="M56 78L82 54" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M56 78L82 54" fill="none" stroke="#a06a3c" stroke-width="6" stroke-linecap="round"/>
    <path d="M78 56C74 36 88 28 96 28C98 44 92 56 78 56Z" fill="#7cc242" ${line}/>
    <path d="M42 14Q50 -2 58 12L62 88L66 166H36L42 92Z" fill="#a06a3c" ${line}/>
    <path d="M50 28V58M52 82V112M48 128V150" fill="none" stroke="#6e4524" stroke-width="4" stroke-linecap="round"/>`),
  remote: svg('0 0 100 170', `
    <rect x="24" y="4" width="52" height="162" rx="14" fill="#3c4350" ${line}/>
    <circle cx="50" cy="40" r="9" fill="#ff5a5a"/>
    <g fill="#f4f6fa"><circle cx="38" cy="66" r="5"/><circle cx="50" cy="66" r="5"/><circle cx="62" cy="66" r="5"/>
    <circle cx="38" cy="82" r="5"/><circle cx="50" cy="82" r="5"/><circle cx="62" cy="82" r="5"/></g>
    <rect x="34" y="98" width="13" height="32" rx="6" fill="#ffd23f"/><rect x="53" y="98" width="13" height="32" rx="6" fill="#4aa8ff"/>
    <path d="M38 146H62" stroke="#8b93a3" stroke-width="5" stroke-linecap="round"/>`),
  toothbrush: svg('0 0 100 170', `
    <path d="M60 12H82V62H60Z" fill="#fff" ${line}/><path d="M62 24H80M62 37H80M62 50H80" stroke="#4aa8ff" stroke-width="5"/>
    <path d="M38 16Q38 4 50 4Q62 4 62 16V66Q58 82 62 100V152Q62 166 50 166Q38 166 38 152V100Q42 82 38 66Z" fill="#3fcfa8" ${line}/>
    <path d="M50 110V148" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>`),
};

export const POOP = svg('0 0 100 90', `
  <path d="M50 5Q66 12 62 26Q80 28 76 44Q96 48 92 66Q90 84 50 84Q10 84 8 66Q4 48 24 44Q20 28 40 26Q52 20 50 5Z" fill="#8a5427" ${line}/>
  <path d="M34 36Q48 42 64 36M22 56Q48 64 76 54" fill="none" stroke="#b97a45" stroke-width="5" stroke-linecap="round"/>
  <circle cx="38" cy="54" r="7" fill="#fff"/><circle cx="62" cy="54" r="7" fill="#fff"/><circle cx="39" cy="55" r="3.5" fill="${INK}"/><circle cx="61" cy="55" r="3.5" fill="${INK}"/>
  <path d="M41 68Q50 77 59 68" fill="none" ${line}/>`);

const rows = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const scene = (body, fit = 'xMidYMid slice') => svg('0 0 1000 1000', body, `preserveAspectRatio="${fit}"`);

// 画面の縦横比で端が切れるので、見せたいものは中央寄りに置く
export const BACKGROUNDS = {
  bed: scene(`
    <rect width="1000" height="1000" fill="#cfe6f5"/>
    <rect y="0" width="1000" height="250" fill="#b87a48"/>
    <path d="M0 60H1000M0 130H1000" stroke="#a0663a" stroke-width="10"/>
    <rect y="230" width="1000" height="770" fill="#f7fbff"/>
    <g fill="#fff" stroke="#b9d3e6" stroke-width="8"><rect x="190" y="205" width="290" height="150" rx="56"/><rect x="520" y="205" width="290" height="150" rx="56"/></g>
    <path d="M0 400H1000V1000H0Z" fill="#9fcdf0"/><path d="M0 400H1000V470H0Z" fill="#e6f4ff"/>
    ${rows(6, (r) => rows(10, (c) => `<circle cx="${c * 110 + (r % 2) * 55}" cy="${535 + r * 88}" r="15" fill="#fff" opacity=".6"/>`))}
    <path d="M250 480Q230 720 270 1000M740 480Q770 740 730 1000" fill="none" stroke="#83b8e0" stroke-width="8"/>`),

  carpet: scene(`
    <rect width="1000" height="1000" fill="#7d1f2d"/>
    <rect x="30" y="30" width="940" height="940" fill="#23406b"/>
    <rect x="58" y="58" width="884" height="884" fill="none" stroke="#e8b958" stroke-width="8"/>
    ${rows(13, (i) => [[94 + i * 67.7, 94], [94 + i * 67.7, 906], [94, 94 + i * 67.7], [906, 94 + i * 67.7]]
      .map(([x, y]) => `<path d="M${x} ${y - 24}L${x + 24} ${y}L${x} ${y + 24}L${x - 24} ${y}Z" fill="#d9583f" stroke="#e8b958" stroke-width="4"/>`).join(''))}
    <rect x="132" y="132" width="736" height="736" fill="#b23a3f" stroke="#e8b958" stroke-width="8"/>
    ${[[132, 132, 1, 1], [868, 132, -1, 1], [132, 868, 1, -1], [868, 868, -1, -1]].map(([x, y, a, b]) =>
      `<g transform="translate(${x} ${y}) scale(${a} ${b})"><path d="M0 0H210Q180 60 130 70Q120 120 70 130Q60 180 0 210Z" fill="#23406b" stroke="#e8b958" stroke-width="6"/><circle cx="58" cy="58" r="24" fill="#e8b958"/></g>`).join('')}
    ${rows(16, (i) => `<ellipse cx="500" cy="262" rx="27" ry="60" fill="${i % 2 ? '#23406b' : '#d9704f'}" stroke="#e8b958" stroke-width="5" transform="rotate(${i * 22.5} 500 500)"/>`)}
    <circle cx="500" cy="500" r="190" fill="#23406b" stroke="#e8b958" stroke-width="8"/>
    ${rows(8, (i) => `<ellipse cx="500" cy="400" rx="34" ry="72" fill="#d9704f" stroke="#e8b958" stroke-width="5" transform="rotate(${i * 45} 500 500)"/>`)}
    <circle cx="500" cy="500" r="46" fill="#e8b958"/>`, 'none'),

  sofa: scene(`
    <rect width="1000" height="1000" fill="#f6e3b8"/>
    ${rows(13, (i) => `<rect x="${i * 80}" width="40" height="300" fill="#f0d79e"/>`)}
    <rect y="850" width="1000" height="150" fill="#c08a5a"/>
    <rect x="-20" y="190" width="1040" height="420" rx="70" fill="#3e9c8f" stroke="#2a7167" stroke-width="10"/>
    <path d="M335 200V560M665 200V560" stroke="#2a7167" stroke-width="10"/>
    ${[170, 500, 830].map((x) => `<circle cx="${x}" cy="370" r="13" fill="#2a7167"/>`).join('')}
    <g fill="#56b8a9" stroke="#2a7167" stroke-width="10"><rect x="-40" y="540" width="370" height="260" rx="44"/><rect x="335" y="540" width="330" height="260" rx="44"/><rect x="670" y="540" width="370" height="260" rx="44"/></g>
    <rect x="-20" y="780" width="1040" height="100" rx="24" fill="#3e9c8f" stroke="#2a7167" stroke-width="10"/>
    <rect x="235" y="400" width="150" height="150" rx="26" fill="#ffd23f" stroke="#d99f18" stroke-width="8" transform="rotate(-14 310 475)"/>
    <rect x="620" y="400" width="150" height="150" rx="26" fill="#ff8f7a" stroke="#d3604b" stroke-width="8" transform="rotate(12 695 475)"/>`),

  kitchen: scene(`
    <rect width="1000" height="1000" fill="#fff6e6"/>
    ${rows(6, (r) => rows(11, (c) => `<rect x="${c * 100 - (r % 2) * 50 + 4}" y="${r * 60 + 4}" width="92" height="52" rx="6" fill="#dff1ea"/>`))}
    <path d="M230 70H770" stroke="#8b93a3" stroke-width="12" stroke-linecap="round"/>
    <g fill="none" stroke="#5d6675" stroke-width="12" stroke-linecap="round"><path d="M320 70V170M420 70V150M590 70V160"/></g>
    <circle cx="320" cy="200" r="42" fill="#5d6675"/><path d="M396 150H444L436 210H404Z" fill="#c08a5a"/><ellipse cx="590" cy="186" rx="24" ry="34" fill="#8b93a3"/>
    <rect y="330" width="1000" height="50" fill="#c9905d"/>
    <rect y="380" width="1000" height="270" fill="#ffc861"/>
    <g fill="#ffd98c" stroke="#dc9c33" stroke-width="8">${[20, 268, 516, 764].map((x) => `<rect x="${x}" y="402" width="216" height="226" rx="14"/>`).join('')}</g>
    ${[128, 376, 624, 872].map((x) => `<path d="M${x - 30} 436H${x + 30}" stroke="#a86a1b" stroke-width="12" stroke-linecap="round"/>`).join('')}
    <g stroke="#4a2c17" stroke-width="6"><rect x="640" y="262" width="130" height="70" rx="12" fill="#ff7d6b"/><path d="M620 285H640M770 285H790M690 250H720" stroke-width="12" stroke-linecap="round"/></g>
    <rect y="650" width="1000" height="350" fill="#f3e4cd"/>
    ${rows(4, (r) => rows(10, (c) => ((r + c) % 2 ? `<rect x="${c * 100}" y="${650 + r * 90}" width="100" height="90" fill="#dfb98d"/>` : '')))}`),
};

const burst = (n, cx, cy, rx, ry, inner) => rows(n * 2, (i) => {
  const a = (i / (n * 2)) * Math.PI * 2;
  const k = i % 2 ? inner : 1 - ((i / 2) % 3) * 0.06;
  return `${(cx + Math.cos(a) * rx * k).toFixed(1)},${(cy + Math.sin(a) * ry * k).toFixed(1)} `;
});

const letter = (text, size, fill, outer) => `
  <g font-size="${size}" text-anchor="middle" stroke-linejoin="round">
    <text x="150" y="104" stroke="${outer}" stroke-width="20" fill="${outer}">${text}</text>
    <text x="150" y="104" stroke="#fff" stroke-width="9" fill="#fff">${text}</text>
    <text x="150" y="104" fill="${fill}">${text}</text>
  </g>`;

/** 効果文字 */
export const WORDS = {
  hit: svg('0 0 300 180', `
    <polygon points="${burst(15, 150, 88, 146, 86, 0.76)}" fill="#ffe14a" ${line}/>
    <g fill="#8a5427" stroke="${INK}" stroke-width="3"><circle cx="38" cy="34" r="8"/><circle cx="266" cy="140" r="10"/><circle cx="252" cy="30" r="6"/><circle cx="48" cy="150" r="6"/></g>
    <g transform="rotate(-6 150 90)">${letter('ジュクシ', 50, '#e8385f', INK)}</g>`),
  whiff: svg('0 0 300 180', letter('スカッ', 50, '#5a8fc4', INK)),
  poop: svg('0 0 300 180', `<g transform="rotate(5 150 90)">${letter('ブリッ!', 54, '#8a5427', INK)}</g>`),
};
