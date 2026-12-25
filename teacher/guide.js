// 帶路的老師：一隻羊。畫像和對話框，封面、導覽、第零章共用。
import { HOST } from '../content/welcome.js';
import { GLYPHS } from '../shared/glyphs.js';
import { canSpeak, esc, speak } from '../shared/site.js';

// 羊毛：先畫一圈深色當外框，再疊白色
const wool = list => `<g fill="#bfae86">${list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 3}"/>`).join('')}</g><g fill="#fffaf0">${list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
const HAIR = [[162, 100, 52], [118, 74, 20], [138, 52, 21], [162, 44, 22], [186, 52, 21], [206, 74, 20], [214, 100, 19], [110, 100, 19], [206, 128, 19], [118, 128, 19], [190, 150, 18], [134, 150, 18]];
const head = `<g class="face">${wool(HAIR)}
  <g stroke="#c9976f" stroke-width="2.5"><ellipse cx="98" cy="112" rx="25" ry="12.5" transform="rotate(-24 98 112)" fill="#f3d2b1"/><ellipse cx="226" cy="112" rx="25" ry="12.5" transform="rotate(24 226 112)" fill="#f3d2b1"/></g>
  <ellipse cx="97" cy="113" rx="15" ry="6" transform="rotate(-24 97 113)" fill="#ee9f86" opacity=".6"/><ellipse cx="227" cy="113" rx="15" ry="6" transform="rotate(24 227 113)" fill="#ee9f86" opacity=".6"/>
  <path d="M121 100c0-26 16-39 41-39s41 13 41 39c0 38-15 64-41 64s-41-26-41-64Z" fill="#f8dfc4"/>
  <g fill="#fffaf0"><circle cx="140" cy="66" r="15"/><circle cx="162" cy="62" r="18"/><circle cx="184" cy="66" r="15"/></g>
  <path d="M133 107q9-11 18 0M173 107q9-11 18 0" fill="none" stroke="#33283a" stroke-width="5" stroke-linecap="round"/><circle cx="134" cy="123" r="8.5" fill="#ee9f86" opacity=".6"/><circle cx="190" cy="123" r="8.5" fill="#ee9f86" opacity=".6"/>
  <path d="M154 124q8-4 16 0 0 7-8 10-8-3-8-10Z" fill="#8c4f42"/><path d="M162 134v5q-7 9-15 3M162 139q7 9 15 3" fill="none" stroke="#8c4f42" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></g>`;

export const face = () => `<svg class="host-face" viewBox="66 8 192 192" aria-hidden="true">${head}</svg>`;
export const portrait = () => `<svg class="host-body" viewBox="0 0 330 360" role="img" aria-label="${HOST}笑著揮手">
  <g class="wave"><path d="M232 262c26-20 42-54 47-96l28 5c-5 54-24 98-56 124Z" fill="#1d3569"/><path d="M277 150c-5-22 2-37 17-37s23 14 19 38Z" fill="#5b4036"/><path d="M295 115v17" stroke="#f8dfc4" stroke-width="3" stroke-linecap="round"/>${wool([[281, 160, 10], [295, 157, 11], [308, 163, 10]])}</g>
  <path d="M62 360c0-96 22-160 100-166 78 6 100 70 100 166Z" fill="#27468a"/>${wool([[162, 192, 18], [146, 208, 15], [178, 208, 15], [162, 214, 17], [162, 236, 14]])}<path d="M134 190 176 290l-10 12L118 198ZM190 190l-22 50 8 20 30-62Z" fill="#c3cbad"/>
  <g transform="translate(0 27)">${head}</g>
  <path d="M68 360c-4-46 6-84 22-104l34 20c-7 14-10 26-8 36l2 48Z" fill="#1d3569"/><g transform="translate(146 300) rotate(-8) scale(.66)"><path class="koma-edge" d="M0-48 31-37 43 53H-43L-31-37Z"/><path class="koma-top" d="M0-50 31-39 43 49H-43L-31-39Z"/><path class="koma-word" d="${GLYPHS['歩']}" transform="translate(0 5) scale(.62)"/></g>
  <path d="M116 318c16-8 32-5 35 7s-8 20-35 19Z" fill="#5b4036"/><path d="M149 326h-14" stroke="#f8dfc4" stroke-width="3" stroke-linecap="round"/>${wool([[113, 317, 9], [110, 330, 10], [114, 343, 9]])}</svg>`;

// 一句話盡量不從中間斷開
const sentences = say => say.match(/[^。！？]+[。！？]?/g).map(s => `<span>${esc(s)}</span>`).join('');
// 對話框內容。go 是按鈕文字，沒有就不放按鈕。
export const bubble = (say, { go = '' } = {}) => `<p class="host-name">${HOST}</p><p class="host-say" aria-live="polite">${sentences(say)}</p>
  <div class="row-btns">${go ? `<button type="button" class="strong big" data-guide="go">${esc(go)}</button>` : ''}${canSpeak ? '<button type="button" class="plain" data-guide="speak">唸給我聽</button>' : ''}</div>`;
export const readOut = host => speak(host.querySelector('.host-say').textContent);
export const hush = () => { if (canSpeak) speechSynthesis.cancel(); };
