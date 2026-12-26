// 中文斷句：一個詞不拆成兩行，一小句放得下就不換行，最後一行不會只剩一兩個字。
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// 斷詞工具不認得的棋類用語，先整個留住
const TERMS = '羊羊老師|步兵對決|金銀對決|斜後面|正後面|斜前面|走得到|走不到|保鑣|駒台|口訣|將棋探險隊|探險隊|推棋山|夾將棋|西洋棋|學生站|教師站|請多指教|謝謝指教|手放膝蓋|正前方|第一次|有沒有|會不會|為什麼|怎麼樣|什麼|怎麼|玉將|王將|金將|銀將|飛車|角行|香車|桂馬|步兵|と金|將棋|將軍|將死|小步|老步|快步|打入|翻面|棋子|棋盤|走法|不能|不會|不要|不用|只會|先走|往前|往後|一樣|長得|斜斜|直直|繞遠|跳不過去|碰不到|下完|先看';
const COUNT = '\\d+ ?(?:分鐘|秒|格|步|枚|次|個人|個|組|盤|句|條|堂|塊|副|人|位)|這句話|[一兩三四五六七八九十幾每這那哪]+(?:分鐘|個人|格|步|枚|次|個|組|盤|句|條|堂|塊|副|排|座|根|件|頭|邊|種|種棋子)';
const FIXED = new RegExp(`(${COUNT}|${TERMS})`);
const segmenter = globalThis.Intl?.Segmenter ? new Intl.Segmenter('zh-TW', { granularity: 'word' }) : null;
const OPEN = /^[「『（(【]+$/;
const STICK = /^(?:[，。！？：；、」』）)】…,.!?:;%]+|的|了|嗎|呢|吧|著|過|們|啊|喔|嘍|得|到|裡|上|下| )$/;

export function words(text) {
  const raw = String(text ?? '').split(FIXED).flatMap((part, i) => (i % 2 ? [part] : segmenter ? [...segmenter.segment(part)].map(s => s.segment) : [...part])).filter(Boolean);
  const out = [];
  let open = '';
  for (const w of raw) {
    if (OPEN.test(w)) open += w;
    else if (STICK.test(w) && out.length && !open) out[out.length - 1] += w;
    else { out.push(open + w); open = ''; }
  }
  if (open) out.push(open);
  return out;
}

const span = w => `<span class="w">${esc(w)}</span>`;
// 給老師看的長文字：只保住詞
export const keep = text => words(text).map(span).join('');
// 整頁的中文一次處理：按鈕、輸入欄、圖和網址不動
export function tidy(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) if (/[\u4e00-\u9fff]{3}/.test(walker.currentNode.data) && !walker.currentNode.parentElement.closest('.w, button, .button, .tabs, svg, label, .link')) nodes.push(walker.currentNode);
  for (const node of nodes) { const t = document.createElement('template'); t.innerHTML = keep(node.data); node.replaceWith(t.content); }
}
// 投影和對話用的大字：連小句也盡量不拆
export function phrase(text) {
  const parts = [[]];
  for (const w of words(text)) { parts.at(-1).push(w); if (/[，。！？；][」』）]*$/.test(w)) parts.push([]); }
  return parts.filter(p => p.length).map(p => `<span class="ph">${p.map(span).join('')}</span>`).join('');
}
