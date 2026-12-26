// 每一頁共用的頁首、深淺色、走法小點和朗讀。
import { openStore } from './store.js';
import { face } from './sheep.js';

export const store = openStore();
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const root = document.documentElement;

const HOUSE = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-6h4v6"/></svg>';
// home：有給就顯示家的圖示和「首頁」；onHelp：有給就多一個「怎麼用」
export function header(host, { home = null, links = [], onHelp = null } = {}) {
  host.className = 'top';
  host.innerHTML = `${home ? `<a class="home" href="${home}" data-tab="home">${HOUSE}<span>首頁</span></a>` : `<a class="home" href="./">${face()}<span>將棋探險隊</span></a>`}
    <nav aria-label="主要功能">${links.map(l => `<a href="${l.href}" data-tab="${l.tab || ''}">${l.name}</a>`).join('')}</nav>
    <div class="tools"><button type="button" data-tool="dots" aria-pressed="true">走法小點</button><button type="button" data-tool="theme"></button>${onHelp ? '<button type="button" class="ask-help" data-tool="help">怎麼用</button>' : ''}</div>`;
  host.querySelector('[data-tool="help"]')?.addEventListener('click', onHelp);
  const dots = host.querySelector('[data-tool="dots"]');
  const theme = host.querySelector('[data-tool="theme"]');
  const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
  const show = () => {
    dots.setAttribute('aria-pressed', String(root.dataset.dots !== 'off'));
    theme.textContent = isDark() ? '改成淺色' : '改成深色';
  };
  dots.onclick = () => { root.dataset.dots = root.dataset.dots === 'off' ? 'on' : 'off'; store.setting('dots', root.dataset.dots); show(); };
  theme.onclick = () => { root.dataset.theme = isDark() ? 'light' : 'dark'; store.setting('theme', root.dataset.theme); show(); };
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', show);
  show();
}

export const canSpeak = 'speechSynthesis' in globalThis;
export function speak(text) {
  if (!canSpeak) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replaceAll('と金', '兔金'));
  u.lang = 'zh-TW';
  u.rate = .92;
  speechSynthesis.speak(u);
}

export const day = iso => new Intl.DateTimeFormat('zh-TW', { month: 'numeric', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(iso));

// 提示貼在畫面底部。蓋到棋盤，或自己還露不出來時，往下捲一點，讓棋盤和提示都看得到
export function clearTell(root) {
  const el = root.querySelector('.tell');
  if (getComputedStyle(el).position !== 'sticky') return;
  const tell = el.getBoundingClientRect();
  const board = root.querySelector('.board-host').getBoundingClientRect();
  const beside = tell.left >= board.right;
  const top = Math.min(beside ? tell.bottom - innerHeight : board.bottom + 8 - tell.top, board.top - 8);
  if (top > 1) scrollBy(0, top); // 不做動畫：手機在捲動時會吃掉孩子的下一次點按
}
