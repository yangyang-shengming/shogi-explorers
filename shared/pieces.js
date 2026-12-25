// 棋子圖：五角形加一個毛筆字，外圈的小點是走法。
import { GLYPHS } from './glyphs.js';
import { NAMES } from './rules.js';

const FACE = {
  king: '玉', rook: '飛', bishop: '角', gold: '金', silver: '銀', knight: '桂', lance: '香', pawn: '歩',
  dragon: '龍', horse: '馬', promSilver: '全', promKnight: '圭', promLance: '杏', promPawn: 'と',
};
const SIZE = { king: 1, rook: .97, dragon: .97, bishop: .97, horse: .97, gold: .93, silver: .93, promSilver: .93, knight: .89, promKnight: .89, lance: .87, promLance: .87, pawn: .84, promPawn: .84 };
const RED = new Set(['dragon', 'horse', 'promSilver', 'promKnight', 'promLance', 'promPawn']);

const SPOT = { n: [0, -38], ne: [20, -32], nw: [-20, -32], e: [30, -9], w: [-30, -9], s: [0, 41], se: [32, 39], sw: [-32, 39] };
const ANGLE = { n: 0, ne: 45, e: 90, se: 135, s: 180, sw: 225, w: 270, nw: 315 };
const GOLD = { step: ['n', 'ne', 'nw', 'e', 'w', 's'] };
export const WAYS = {
  king: { step: Object.keys(SPOT) },
  rook: { slide: ['n', 'e', 's', 'w'] },
  bishop: { slide: ['ne', 'se', 'sw', 'nw'] },
  dragon: { slide: ['n', 'e', 's', 'w'], step: ['ne', 'se', 'sw', 'nw'] },
  horse: { slide: ['ne', 'se', 'sw', 'nw'], step: ['n', 'e', 's', 'w'] },
  gold: GOLD, promSilver: GOLD, promKnight: GOLD, promLance: GOLD, promPawn: GOLD,
  silver: { step: ['n', 'ne', 'nw', 'se', 'sw'] },
  knight: { jump: true },
  lance: { slide: ['n'] },
  pawn: { step: ['n'] },
};

function dots(type) {
  const { step = [], slide = [], jump } = WAYS[type];
  const at = d => `translate(${SPOT[d]})`;
  return step.map(d => `<circle r="3.6" transform="${at(d)}"/>`).join('')
    + slide.map(d => `<path d="M0-5.6 5 3.4H-5Z" transform="${at(d)} rotate(${ANGLE[d]})"/>`).join('')
    + (jump ? '<path d="M-10-42l4.4 5-4.4 5-4.4-5ZM10-42l4.4 5-4.4 5-4.4-5Z"/>' : '');
}

export function pieceSVG(type, { flip = false, label = false } = {}) {
  const s = SIZE[type];
  return `<svg class="koma${RED.has(type) ? ' koma-red' : ''}" viewBox="-45 -52 90 107" ${label ? `role="img" aria-label="${NAMES[type]}"` : 'aria-hidden="true"'}>`
    + `<g transform="${flip ? 'rotate(180) ' : ''}scale(${s})">`
    + `<path class="koma-edge" d="M0-48 31-37 43 53H-43L-31-37Z"${flip ? ' transform="translate(0 -4)"' : ''}/>`
    + '<path class="koma-top" d="M0-50 31-39 43 49H-43L-31-39Z"/>'
    + `<path class="koma-word" d="${GLYPHS[FACE[type]]}" transform="translate(0 5) scale(.62)"/>`
    + `<g class="koma-dots">${dots(type)}</g></g></svg>`;
}

// 標題用的毛筆字。vertical：像真的棋子一樣直寫。
export function brush(text, { vertical = false } = {}) {
  const chars = [...text];
  const step = 96;
  const w = vertical ? 100 : step * chars.length;
  const h = vertical ? step * chars.length : 100;
  const body = chars.map((c, i) => `<path d="${GLYPHS[c]}" transform="translate(${vertical ? `50 ${step * (i + .5)}` : `${step * (i + .5)} 50`})"/>`).join('');
  return `<svg class="brush" viewBox="0 0 ${w} ${h}" role="img" aria-label="${text}">${body}</svg>`;
}
