// 帶路的老師：一隻羊。畫像和對話框，封面、導覽、第零章共用。
import { HOST } from '../content/welcome.js';
import { GLYPHS } from '../shared/glyphs.js';
import { canSpeak, esc, speak } from '../shared/site.js';
import { phrase } from '../shared/phrase.js';
import { face, head, wool } from '../shared/sheep.js';

export { face };

export const portrait = () => `<svg class="host-body" viewBox="0 0 330 360" role="img" aria-label="${HOST}笑著揮手">
  <g class="wave"><path d="M232 262c26-20 42-54 47-96l28 5c-5 54-24 98-56 124Z" fill="#1d3569"/><path d="M277 150c-5-22 2-37 17-37s23 14 19 38Z" fill="#5b4036"/><path d="M295 115v17" stroke="#f8dfc4" stroke-width="3" stroke-linecap="round"/>${wool([[281, 160, 10], [295, 157, 11], [308, 163, 10]])}</g>
  <path d="M62 360c0-96 22-160 100-166 78 6 100 70 100 166Z" fill="#27468a"/>${wool([[162, 192, 18], [146, 208, 15], [178, 208, 15], [162, 214, 17], [162, 236, 14]])}<path d="M134 190 176 290l-10 12L118 198ZM190 190l-22 50 8 20 30-62Z" fill="#c3cbad"/>
  <g transform="translate(0 27)">${head()}</g>
  <path d="M68 360c-4-46 6-84 22-104l34 20c-7 14-10 26-8 36l2 48Z" fill="#1d3569"/><g transform="translate(146 300) rotate(-8) scale(.66)"><path class="koma-edge" d="M0-48 31-37 43 53H-43L-31-37Z"/><path class="koma-top" d="M0-50 31-39 43 49H-43L-31-39Z"/><path class="koma-word" d="${GLYPHS['歩']}" transform="translate(0 5) scale(.62)"/></g>
  <path d="M116 318c16-8 32-5 35 7s-8 20-35 19Z" fill="#5b4036"/><path d="M149 326h-14" stroke="#f8dfc4" stroke-width="3" stroke-linecap="round"/>${wool([[113, 317, 9], [110, 330, 10], [114, 343, 9]])}</svg>`;

// 對話框內容。go 是按鈕文字，沒有就不放按鈕。
export const bubble = (say, { go = '' } = {}) => `<p class="host-name">${HOST}</p><p class="host-say" aria-live="polite">${phrase(say)}</p>
  <div class="row-btns">${go ? `<button type="button" class="strong big" data-guide="go">${esc(go)}</button>` : ''}${canSpeak ? '<button type="button" class="plain" data-guide="speak">唸給我聽</button>' : ''}</div>`;
export const readOut = host => speak(host.querySelector('.host-say').textContent);
export const hush = () => { if (canSpeak) speechSynthesis.cancel(); };
