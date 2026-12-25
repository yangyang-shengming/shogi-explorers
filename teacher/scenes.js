// 簡報左邊的畫面：故事場景、班規、口號。故事裡的角色都是羊，每一隻抱著自己的棋子。
import { GLYPHS } from '../shared/glyphs.js';
import { WAYS, pieceSVG } from '../shared/pieces.js';
import { NAMES } from '../shared/rules.js';
import { phrase } from '../shared/phrase.js';
import { lamb } from '../shared/sheep.js';

const BODY = '<path class="koma-edge" d="M0-48 31-37 43 53H-43L-31-37Z"/><path class="koma-top" d="M0-50 31-39 43 49H-43L-31-39Z"/>';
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
  // 第 1 堂
  dawn: () => field('dawn', `${lamb(150, 490, .95, 'happy')}${lamb(243, 476, .95, 'happy')}${lamb(405, 446, 1.75, 'worry')}`, '<circle cx="405" cy="270" r="96" fill="#f7a45c"/><circle cx="405" cy="270" r="126" fill="#f7a45c" opacity=".25"/>'),
  same: () => grid(`${[80, 240, 400, 560, 720].map(x => lamb(x, 107, 1.2, 'ask', { far: true })).join('')}${[80, 240, 560, 720].map(x => lamb(x, 507, 1.2, 'ask')).join('')}${lamb(400, 506, 1.36, 'worry')}${say(400, 290, '？', 60)}`),
  // 想一想的泡泡裡是一枚棋子，發亮的是尖頭
  elder: () => field('day', `${lamb(250, 436, 1.95, 'old')}${lamb(600, 486, 1.25, 'wow')}<g fill="#fff" stroke="#c3cbad" stroke-width="3"><circle cx="352" cy="312" r="9"/><circle cx="378" cy="286" r="14"/><circle cx="465" cy="190" r="112"/></g>${flat(465, 208, false, 1.25)}<path d="M418 154 465 136l47 18" fill="none" stroke="#f2ab1d" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M465 116v-20M424 126l-12-17M506 126l12-17" stroke="#f2ab1d" stroke-width="8" stroke-linecap="round"/>`),
  king: () => field('day', lamb(325, 410, 2.3, 'worry', { word: '玉' }) + lamb(575, 484, 1.3, 'brave')),
  step: () => field('day', `<g fill="#6f8f4c">${[170, 230, 290].map((x, i) => `<ellipse cx="${x}" cy="${552 - (i % 2) * 16}" rx="13" ry="7"/>`).join('')}</g><path d="M512 500h118m-34-30 36 30-36 30" fill="none" stroke="#27468a" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>${lamb(400, 444, 1.95, 'brave', { lean: 5 })}`),
  meet: () => field('dusk', lamb(290, 450, 1.75, 'brave', { lean: 5 }) + lamb(510, 450, 1.75, 'brave', { lean: -5 }) + say(400, 225, '！', 60)),
  secret: () => field('night', `${lamb(275, 446, 1.75, 'old')}${lamb(520, 466, 1.5, 'wow')}`, MOON),
  // 第 2 堂
  alone: () => field('night', `${lamb(350, 425, 2.05, 'worry', { word: '玉' })}${lamb(580, 484, 1.2, 'brave')}${say(350, 196, '？', 56)}`, MOON),
  gold: () => field('day', `${lamb(345, 415, 2.25, 'brave', { word: '金' })}${lamb(585, 486, 1.15, 'wow')}`),
  silver: () => field('day', `<path d="M175 520 230 468 285 520" fill="none" stroke="#27468a" stroke-width="11" stroke-linecap="round" stroke-dasharray="2 22"/>${lamb(405, 425, 2.05, 'happy', { word: '銀', lean: 8 })}${lamb(620, 486, 1.15, 'happy')}`),
  goldgap: () => grid(`${lamb(400, 312, 1.35, 'worry', { word: '金' })}${flat(560, 500, true, 1.25)}${say(400, 128, '？', 56)}`),
  silvergap: () => grid(`${lamb(400, 312, 1.35, 'wow', { word: '銀' })}${flat(240, 300, true, 1.25)}${flat(560, 300, true, 1.25)}${flat(400, 506, true, 1.15)}`),
  argue: () => field('dusk', `${lamb(255, 440, 1.95, 'brave', { word: '金', lean: 5 })}${lamb(545, 440, 1.95, 'brave', { word: '銀', lean: -5 })}${say(400, 215, '！', 60)}`),
  team: () => field('night', `${lamb(400, 410, 1.9, 'happy', { word: '玉' })}${lamb(195, 458, 1.6, 'brave', { word: '銀' })}${lamb(605, 458, 1.6, 'brave', { word: '金' })}`, MOON),
};
export const scene = id => SCENES[id]();

// 走法圖：一枚棋一張，圈圈走得到，叉叉一步走不到
const NEAR = ['nw', 'n', 'ne', 'w', null, 'e', 'sw', 's', 'se'];
export const waysBoard = types => `<div class="ways">${types.map(type => { const ok = WAYS[type].step; return `<figure><figcaption>${NAMES[type]}</figcaption><div class="ways-grid" role="img" aria-label="${NAMES[type]}有 ${ok.length} 格走得到">${NEAR.map(d => (d === null ? `<i>${pieceSVG(type)}</i>` : ok.includes(d) ? '<i class="ok"></i>' : '<i class="no"></i>')).join('')}</div></figure>`; }).join('')}</div>`;

export const rulesList = list => `<ol class="big-list">${list.map(t => `<li>${phrase(t)}</li>`).join('')}</ol>`;
const brushWord = text => `<svg viewBox="0 0 ${text.length * 96} 100" role="img" aria-label="${text}">${[...text].map((c, i) => `<path d="${GLYPHS[c]}" transform="translate(${48 + i * 96} 50)"/>`).join('')}</svg>`;
export const callBoard = ([a, b]) => `<div class="call"><div><p>老師喊</p>${brushWord(a)}</div><div><p>大家喊</p>${brushWord(b)}</div></div>`;
