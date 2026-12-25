import { header } from './shared/site.js';
import { tidy } from './shared/phrase.js';
import { brush } from './shared/pieces.js';
import { GLYPHS } from './shared/glyphs.js';

header(document.querySelector('#top'), { links: [{ href: 'teacher/', name: '教師站' }, { href: 'play/', name: '學生站' }] });
// 兩扇門就是兩枚棋子，字照真的棋子直寫
const slab = text => `<svg class="slab" viewBox="-50 -54 100 110" aria-hidden="true"><path class="koma-edge" d="M0-48 31-37 43 54H-43L-31-37Z"/><path class="koma-top" d="M0-50 31-39 43 49H-43L-31-39Z"/>${[...text].map((c, i) => `<path class="koma-word" d="${GLYPHS[c]}" transform="translate(0 ${i ? 25 : -14}) scale(.38)"/>`).join('')}</svg>`;
document.querySelector('main').innerHTML = `<div class="intro"><h1>${brush('將棋探險隊')}</h1><p class="lead">從認識一枚步兵開始，學會下一盤日本將棋。第 1 堂和第 2 堂已經可以上課，後面的還在準備。</p></div>
  <div class="doors"><a class="door" href="teacher/">${slab('老師')}<b>進教師站</b><span>看教案、投影上課、用棋盤示範</span></a>
  <a class="door" href="play/">${slab('學生')}<b>進學生站</b><span>做練習、玩小遊戲、留下自己的紀錄</span></a></div>`;
tidy(document.querySelector('main'));
