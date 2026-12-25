// 羊羊老師和故事裡的羊。同一個羊頭，換表情、換衣服。
import { GLYPHS } from './glyphs.js';

// 羊毛：先畫一圈深色當外框，再疊白色
export const wool = list => `<g fill="#bfae86">${list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + 3}"/>`).join('')}</g><g fill="#fffaf0">${list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
const HAIR = [[162, 100, 52], [118, 74, 20], [138, 52, 21], [162, 44, 22], [186, 52, 21], [206, 74, 20], [214, 100, 19], [110, 100, 19], [206, 128, 19], [118, 128, 19], [190, 150, 18], [134, 150, 18]];

const INK = '#33283a';
const line = (d, color = INK, width = 5) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const open = r => `<g fill="${INK}"><circle cx="142" cy="105" r="${r}"/><circle cx="182" cy="105" r="${r}"/></g><g fill="#fff"><circle cx="144" cy="103" r="${r / 3}"/><circle cx="184" cy="103" r="${r / 3}"/></g>`;
const shut = line('M133 107q9-11 18 0M173 107q9-11 18 0');
const mouth = d => line(d, '#8c4f42', 3.6);
const smile = mouth('M162 134v5q-7 9-15 3M162 139q7 9 15 3');
export const MOODS = {
  happy: shut + smile,
  ask: open(5.5) + smile,
  cheer: `${shut}<path d="M149 138q13 5 26 0-2 17-13 17t-13-17Z" fill="#a83a2c" stroke="#8c4f42" stroke-width="3" stroke-linejoin="round"/>`,
  worry: open(5) + line('M129 94l14-6M195 94l-14-6', INK, 4) + mouth('M153 147q9-9 18 0'),
  brave: open(5) + line('M128 87l16 6M196 87l-16 6', INK, 4.4) + mouth('M152 143h20'),
  // 老步：白眉毛、小圓眼鏡和鬍子
  old: `${shut}<path d="M126 91q14-11 24 1M198 91q-14-11-24 1" fill="none" stroke="#bfae86" stroke-width="10" stroke-linecap="round"/><path d="M126 91q14-11 24 1M198 91q-14-11-24 1" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round"/><g fill="none" stroke="#6b5a3a" stroke-width="2.6"><circle cx="142" cy="105" r="14"/><circle cx="182" cy="105" r="14"/><path d="M156 103q6-4 12 0"/></g><path d="M162 137q-18-6-32 3 0 24 12 36 8 8 20 14 12-6 20-14 12-12 12-36-14-9-32-3Z" fill="#eceae4" stroke="#a99f8a" stroke-width="2.6" stroke-linejoin="round"/>${mouth('M153 145q9 7 18 0')}`,
  wow: `${open(6.5)}<ellipse cx="162" cy="146" rx="6" ry="7" fill="#a83a2c"/>`,
};

export const head = (mood = 'happy') => `<g class="face">${wool(HAIR)}
  <g stroke="#c9976f" stroke-width="2.5"><ellipse cx="98" cy="112" rx="25" ry="12.5" transform="rotate(-24 98 112)" fill="#f3d2b1"/><ellipse cx="226" cy="112" rx="25" ry="12.5" transform="rotate(24 226 112)" fill="#f3d2b1"/></g>
  <ellipse cx="97" cy="113" rx="15" ry="6" transform="rotate(-24 97 113)" fill="#ee9f86" opacity=".6"/><ellipse cx="227" cy="113" rx="15" ry="6" transform="rotate(24 227 113)" fill="#ee9f86" opacity=".6"/>
  <path d="M121 100c0-26 16-39 41-39s41 13 41 39c0 38-15 64-41 64s-41-26-41-64Z" fill="#f8dfc4"/>
  <g fill="#fffaf0"><circle cx="140" cy="66" r="15"/><circle cx="162" cy="62" r="18"/><circle cx="184" cy="66" r="15"/></g>
  <circle cx="134" cy="123" r="8.5" fill="#ee9f86" opacity=".6"/><circle cx="190" cy="123" r="8.5" fill="#ee9f86" opacity=".6"/>
  <path d="M154 124q8-4 16 0 0 7-8 10-8-3-8-10Z" fill="#8c4f42"/>${MOODS[mood]}</g>`;

export const face = (mood = 'happy') => `<svg class="host-face" viewBox="66 8 192 192" aria-hidden="true">${head(mood)}</svg>`;

// 故事裡的羊：抱著自己的棋子，看棋子就知道牠是誰。衣服顏色也不一樣。
// far：對面那一隊，棋子的尖頭朝下
const ROBE = { 玉: ['#6d4a86', '#523566'], 金: ['#d79a1e', '#a87410'], 銀: ['#93a3b3', '#6f7f90'], 歩: ['#c4683c', '#994a26'] };
export const lamb = (x, y, size, mood, { word = '歩', lean = 0, far = false } = {}) => {
  const [robe, sleeve] = ROBE[word];
  return `<g transform="translate(${x} ${y}) rotate(${lean}) scale(${size})"><ellipse cy="60" rx="44" ry="7" fill="#0002"/>
  <path d="M-22 48h16v10a4 4 0 0 1-4 4h-10a4 4 0 0 1-4-4ZM6 48h16l2 10a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4Z" fill="#5b4036"/>
  <path d="M-19-10Q-42 4-42 52H42Q42 4 19-10Z" fill="${robe}"/><path d="M-26-4Q-46 8-44 38l16 2ZM26-4Q46 8 44 38l-16 2Z" fill="${sleeve}"/>
  <g transform="translate(-74.5 -81.4) scale(.46)">${head(mood)}</g>
  <g transform="translate(0 26) scale(.66)${far ? ' rotate(180)' : ''}"><path class="koma-edge" d="M0-48 31-37 43 53H-43L-31-37Z"/><path class="koma-top" d="M0-50 31-39 43 49H-43L-31-39Z"/><path class="koma-word" d="${GLYPHS[word]}" transform="translate(0 5) scale(.64)"/></g>
  <g fill="#5b4036"><ellipse cx="-25" cy="38" rx="7" ry="5.5"/><ellipse cx="25" cy="38" rx="7" ry="5.5"/></g><g transform="scale(.5)">${wool([[-64, 66, 8], [-66, 77, 9], [-63, 88, 8], [64, 66, 8], [66, 77, 9], [63, 88, 8]])}</g></g>`;
};
