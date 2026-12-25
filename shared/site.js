// 每一頁共用的頁首、深淺色、走法小點和朗讀。
import { openStore } from './store.js';
import { pieceSVG } from './pieces.js';

export const store = openStore();
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const root = document.documentElement;

export function header(host, { base = '', title = '將棋探險隊', links = [] } = {}) {
  host.className = 'top';
  host.innerHTML = `<a class="home" href="${base || './'}">${pieceSVG('pawn')}<span>${title}</span></a>
    <nav aria-label="主要功能">${links.map(l => `<a href="${l.href}" data-tab="${l.tab || ''}">${l.name}</a>`).join('')}</nav>
    <div class="tools"><button type="button" data-tool="dots" aria-pressed="true">走法小點</button><button type="button" data-tool="theme"></button></div>`;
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
