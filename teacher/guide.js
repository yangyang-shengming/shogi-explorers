// 帶路的老師：畫像和對話框。封面、導覽、第零章共用。
import { HOST } from '../content/welcome.js';
import { GLYPHS } from '../shared/glyphs.js';
import { canSpeak, esc, speak } from '../shared/site.js';

const head = `<g class="face"><path d="M104 106c-6-52 22-82 58-82s64 30 58 82l-10 26h-96Z" fill="#33283a"/><path d="M147 160h30v34h-30Z" fill="#e2b084"/>
  <circle cx="110" cy="118" r="10" fill="#efc59b"/><circle cx="214" cy="118" r="10" fill="#efc59b"/><path d="M112 104c0-34 20-50 50-50s50 16 50 50v14c0 34-24 54-50 54s-50-20-50-54Z" fill="#f6d2ab"/>
  <path d="M108 108c2-22 10-34 24-42 12 14 44 22 72 16 8 8 11 16 12 26 8-44-14-78-54-78s-62 34-54 78Z" fill="#33283a"/>
  <path d="M131 116q9-10 18 0M175 116q9-10 18 0" fill="none" stroke="#33283a" stroke-width="5" stroke-linecap="round"/><circle cx="128" cy="134" r="9" fill="#ee9f86" opacity=".55"/><circle cx="196" cy="134" r="9" fill="#ee9f86" opacity=".55"/>
  <path d="M145 136q17 19 34 0Z" fill="#a83a2c"/></g>`;

export const face = () => `<svg class="host-face" viewBox="78 14 168 168" aria-hidden="true">${head}</svg>`;
export const portrait = () => `<svg class="host-body" viewBox="0 0 330 360" role="img" aria-label="${HOST}笑著揮手">
  <g class="wave"><path d="M232 262c26-20 42-54 47-96l28 5c-5 54-24 98-56 124Z" fill="#1d3569"/><path d="M280 170c-8-14-10-30-4-34s9 6 11 12c-2-16-3-32 4-33s8 14 9 28c2-14 5-26 11-24s3 18 0 30c5-7 11-11 14-7s-7 26-17 34Z" fill="#f6d2ab"/></g>
  <path d="M62 360c0-96 22-160 100-166 78 6 100 70 100 166Z" fill="#27468a"/><path d="M134 192 162 250l28-58 14 6-36 162h-12L120 198Z" fill="#fbfcf4"/><path d="M134 190 176 290l-10 12L118 198ZM190 190l-22 50 8 20 30-62Z" fill="#c3cbad"/>
  ${head}
  <path d="M70 360c-4-46 4-84 20-104l34 20c-8 22-8 56-4 84Z" fill="#1d3569"/><g transform="translate(142 306) rotate(-8) scale(.62)"><path class="koma-edge" d="M0-48 31-37 43 53H-43L-31-37Z"/><path class="koma-top" d="M0-50 31-39 43 49H-43L-31-39Z"/><path class="koma-word" d="${GLYPHS['歩']}" transform="translate(0 5) scale(.62)"/></g>
  <path d="M98 330c10-14 26-20 40-14 8 4 4 12-4 12 10 0 12 10 4 12 6 2 5 10-3 11l-30 5Z" fill="#f6d2ab"/></svg>`;

// 一句話盡量不從中間斷開
const sentences = say => say.match(/[^。！？]+[。！？]?/g).map(s => `<span>${esc(s)}</span>`).join('');
// 對話框內容。go 是按鈕文字，沒有就不放按鈕。
export const bubble = (say, { go = '' } = {}) => `<p class="host-name">${HOST}</p><p class="host-say" aria-live="polite">${sentences(say)}</p>
  <div class="row-btns">${go ? `<button type="button" class="strong big" data-guide="go">${esc(go)}</button>` : ''}${canSpeak ? '<button type="button" class="plain" data-guide="speak">唸給我聽</button>' : ''}</div>`;
export const readOut = host => speak(host.querySelector('.host-say').textContent);
export const hush = () => { if (canSpeak) speechSynthesis.cancel(); };
