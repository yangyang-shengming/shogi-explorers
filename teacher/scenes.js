// 簡報左邊的畫面：故事場景、班規、口號。第 1 堂的角色是長出眼睛和腳的棋子，第 2 堂是抱著棋子的羊。
import { GLYPHS } from '../shared/glyphs.js';
import { WAYS, pieceSVG } from '../shared/pieces.js';
import { NAMES } from '../shared/rules.js';
import { phrase } from '../shared/phrase.js';
import { lamb } from '../shared/sheep.js';

const INK = '#33283a';
const EYES = {
  happy: `<path d="M-17-13q5-7 10 0M7-13q5-7 10 0" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round"/><path d="M-6-3q6 7 12 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  worry: `<circle cx="-12" cy="-12" r="3.6" fill="${INK}"/><circle cx="12" cy="-12" r="3.6" fill="${INK}"/><path d="M-19-21l9-4M19-21l-9-4" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M-5 1q5-6 10 0" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  brave: `<circle cx="-12" cy="-12" r="3.8" fill="${INK}"/><circle cx="12" cy="-12" r="3.8" fill="${INK}"/><path d="M-19-23l10 4M19-23l-10 4" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M-6-2h12" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  wow: `<circle cx="-12" cy="-13" r="4.4" fill="${INK}"/><circle cx="12" cy="-13" r="4.4" fill="${INK}"/><ellipse cy="0" rx="4" ry="5" fill="#a83a2c"/>`,
  old: `<path d="M-17-13q5-7 10 0M7-13q5-7 10 0" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/><path d="M-21-22q8-6 13 0M21-22q-8-6-13 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M-15-4q15-7 30 0 0 15-7 20-4 6-8 9-4-3-8-9-7-5-7-20Z" fill="#fff" stroke="#c9bfae" stroke-width="1.5"/>`,
};
const BODY = '<path class="koma-edge" d="M0-48 31-37 43 53H-43L-31-37Z"/><path class="koma-top" d="M0-50 31-39 43 49H-43L-31-39Z"/>';
// 會說話的棋子
const hero = (x, y, size, mood, { word = '歩', lean = 0 } = {}) => `<g transform="translate(${x} ${y}) rotate(${lean}) scale(${size})"><ellipse cy="60" rx="46" ry="8" fill="#0002"/><path d="M-19 48v11h-10M19 48v11h10" fill="none" stroke="#8a5b26" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>${BODY}
  <circle cx="-23" cy="-3" r="5" fill="#ee9f86" opacity=".6"/><circle cx="23" cy="-3" r="5" fill="#ee9f86" opacity=".6"/>${EYES[mood]}<path class="koma-word" d="${GLYPHS[word]}" transform="translate(0 ${mood === 'old' ? 33 : 27}) scale(${mood === 'old' ? '.27' : '.36'})"/></g>`;
// 從上面看的棋子，尖頭看得出方向
const flat = (x, y, down = false, size = .8) => `<g transform="translate(${x} ${y}) scale(${size}) ${down ? 'rotate(180)' : ''}">${BODY}<path class="koma-word" d="${GLYPHS['歩']}" transform="translate(0 5) scale(.62)"/></g>`;
const castle = (x, color, flip = 1) => `<g transform="translate(${x} 372) scale(${flip} 1)"><path d="M-92 60-74 0H74L92 60Z" fill="#8b8f8a"/><path d="M-60 0v-46H60V0Z" fill="#fbfcf4"/><path d="M-84-40-58-74H58L84-40Z" fill="${color}"/><path d="M-38-74v-34h76v34Z" fill="#fbfcf4"/><path d="M-60-102-34-138H34L60-102Z" fill="${color}"/><path d="M-14 0v-26q14-14 28 0V0Z" fill="#4a3314"/><path d="M0-138v-44" stroke="#4a3314" stroke-width="5"/><path d="M2-182 44-170 2-158Z" fill="${color}"/></g>`;
const SKY = { dawn: ['#fbd9b0', '#fdf0d5'], day: ['#bfe0ee', '#eef8f4'], dusk: ['#f3b28a', '#fbe2c0'], night: ['#1d2a5a', '#46548f'] };
const field = (time, body, light = '') => `<svg class="scene" viewBox="0 0 800 600" aria-hidden="true"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${SKY[time][0]}"/><stop offset="1" stop-color="${SKY[time][1]}"/></linearGradient></defs>
  <rect width="800" height="600" rx="22" fill="url(#sky)"/>${light}<path d="M0 420Q200 392 400 416T800 408V578a22 22 0 0 1-22 22H22a22 22 0 0 1-22-22Z" fill="${time === 'night' ? '#3d5a4a' : '#a9c77f'}"/>${castle(110, '#27468a')}${castle(690, '#b52e20', -1)}<path d="M0 470Q260 446 520 466T800 460V578a22 22 0 0 1-22 22H22a22 22 0 0 1-22-22Z" fill="${time === 'night' ? '#34503f' : '#96b86c'}"/>${body}</svg>`;
const say = (x, y, text, size = 52) => `<g transform="translate(${x} ${y})"><path d="M-46-40h92a20 20 0 0 1 20 20v32a20 20 0 0 1-20 20h-30l-16 20-16-20h-30a20 20 0 0 1-20-20v-32a20 20 0 0 1 20-20Z" fill="#fff" stroke="#c3cbad" stroke-width="3"/><text y="14" text-anchor="middle" font-size="${size}" font-weight="800" fill="#27468a">${text}</text></g>`;

const MOON = '<circle cx="610" cy="120" r="50" fill="#fff3c4"/><circle cx="588" cy="106" r="46" fill="#27346a"/><g fill="#fff3c4"><circle cx="120" cy="90" r="4"/><circle cx="260" cy="60" r="3"/><circle cx="380" cy="130" r="4"/><circle cx="480" cy="66" r="3"/><circle cx="720" cy="200" r="4"/><circle cx="200" cy="170" r="3"/></g>';
// 從棋盤上方看，中間三排
const grid = body => `<svg class="scene" viewBox="0 0 800 600" aria-hidden="true"><rect width="800" height="600" rx="22" fill="#e8bd72"/><path d="M160 0v600M320 0v600M480 0v600M640 0v600M0 200h800M0 400h800" stroke="#4a3314" stroke-width="3"/>${body}</svg>`;

const SCENES = {
  // 第 2 堂：每隻羊抱著自己的棋子
  alone: () => field('night', `${lamb(350, 425, 2.05, 'worry', { word: '玉' })}${lamb(580, 484, 1.2, 'brave')}${say(350, 196, '？', 56)}`, MOON),
  gold: () => field('day', `${lamb(345, 415, 2.25, 'brave', { word: '金' })}${lamb(585, 486, 1.15, 'wow')}`),
  silver: () => field('day', `<path d="M175 520 230 468 285 520" fill="none" stroke="#27468a" stroke-width="11" stroke-linecap="round" stroke-dasharray="2 22"/>${lamb(405, 425, 2.05, 'happy', { word: '銀', lean: 8 })}${lamb(620, 486, 1.15, 'happy')}`),
  goldgap: () => grid(`${lamb(400, 312, 1.35, 'worry', { word: '金' })}${flat(560, 500, true, 1.25)}${say(400, 128, '？', 56)}`),
  silvergap: () => grid(`${lamb(400, 312, 1.35, 'wow', { word: '銀' })}${flat(240, 300, true, 1.25)}${flat(560, 300, true, 1.25)}${flat(400, 506, true, 1.15)}`),
  argue: () => field('dusk', `${lamb(255, 440, 1.95, 'brave', { word: '金', lean: 5 })}${lamb(545, 440, 1.95, 'brave', { word: '銀', lean: -5 })}${say(400, 215, '！', 60)}`),
  team: () => field('night', `${lamb(400, 410, 1.9, 'happy', { word: '玉' })}${lamb(195, 458, 1.6, 'brave', { word: '銀' })}${lamb(605, 458, 1.6, 'brave', { word: '金' })}`, MOON),
  dawn: () => field('dawn', hero(400, 442, 1.75, 'worry') + hero(238, 468, .95, 'happy') + hero(150, 486, .95, 'happy'), '<circle cx="400" cy="300" r="84" fill="#f7a45c"/><circle cx="400" cy="300" r="112" fill="#f7a45c" opacity=".25"/>'),
  same: () => grid(`${[80, 240, 400, 560, 720].map(x => flat(x, 104, true, 1.25)).join('')}${[80, 240, 560, 720].map(x => flat(x, 496, false, 1.25)).join('')}${hero(400, 470, 1.55, 'worry')}${say(400, 290, '？', 60)}`),
  elder: () => field('day', `${hero(300, 430, 2, 'old')}${hero(560, 470, 1.35, 'wow')}<path d="M256 318 300 330l44-12" fill="none"/><path d="M226 356 300 326l74 30" fill="none" stroke="#ffd45e" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M300 302v-34M252 314l-20-28M348 314l20-28" stroke="#ffd45e" stroke-width="9" stroke-linecap="round"/>`),
  king: () => field('day', hero(330, 400, 2.35, 'worry', { word: '玉' }) + hero(560, 478, 1.3, 'brave')),
  step: () => field('day', `<g fill="#6f8f4c">${[190, 250, 310].map((x, i) => `<ellipse cx="${x}" cy="${548 - (i % 2) * 16}" rx="13" ry="7"/>`).join('')}</g><path d="M500 500h118m-34-30 36 30-36 30" fill="none" stroke="#27468a" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>${hero(400, 438, 1.95, 'brave', { lean: 6 })}`),
  meet: () => field('dusk', hero(285, 446, 1.75, 'brave', { lean: 5 }) + hero(515, 446, 1.75, 'brave', { lean: -5 }) + say(400, 250, '！', 60)),
  secret: () => field('night', `${hero(275, 440, 1.75, 'old')}${hero(505, 456, 1.5, 'wow')}`, MOON),
};
export const scene = id => SCENES[id]();

// 走法圖：一枚棋一張，圈圈走得到，叉叉一步走不到
const NEAR = ['nw', 'n', 'ne', 'w', null, 'e', 'sw', 's', 'se'];
export const waysBoard = types => `<div class="ways">${types.map(type => { const ok = WAYS[type].step; return `<figure><figcaption>${NAMES[type]}</figcaption><div class="ways-grid" role="img" aria-label="${NAMES[type]}有 ${ok.length} 格走得到">${NEAR.map(d => (d === null ? `<i>${pieceSVG(type)}</i>` : ok.includes(d) ? '<i class="ok"></i>' : '<i class="no"></i>')).join('')}</div></figure>`; }).join('')}</div>`;

export const rulesList = list => `<ol class="big-list">${list.map(t => `<li>${phrase(t)}</li>`).join('')}</ol>`;
const brushWord = text => `<svg viewBox="0 0 ${text.length * 96} 100" role="img" aria-label="${text}">${[...text].map((c, i) => `<path d="${GLYPHS[c]}" transform="translate(${48 + i * 96} 50)"/>`).join('')}</svg>`;
export const callBoard = ([a, b]) => `<div class="call"><div><p>老師喊</p>${brushWord(a)}</div><div><p>大家喊</p>${brushWord(b)}</div></div>`;
