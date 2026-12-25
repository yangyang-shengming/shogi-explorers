import { header, store } from '../shared/site.js';
import { tidy } from '../shared/phrase.js';
import { mountMatch } from '../shared/match.js';
import { mountHello } from './hello.js';
import { mountMap } from './map.js';
import { mountHome, mountPlan } from './pages.js';
import { mountLive } from './live.js';
import { startTour, stopTour } from './tour.js';
import { openHelp, closeHelp } from './help.js';

const go = tab => { location.hash = `#${tab}`; };
const help = () => openHelp({ onHello: () => go('hello') });
header(document.querySelector('#top'), { home: '#home', onHelp: help, links: [{ href: '#map', name: '學習地圖', tab: 'map' }, { href: '#plan', name: '備課', tab: 'plan' }, { href: '#board', name: '展示棋盤', tab: 'board' }, { href: '../play/', name: '學生站' }] });
const main = document.querySelector('main');
let page = null;

const PAGES = {
  home: () => mountHome(main, { onHelp: help }),
  plan: () => mountPlan(main),
  map: () => mountMap(main),
  live: () => mountLive(document.querySelector('#stage'), { onExit: () => go('home'), onHelp: help }),
  board() {
    main.innerHTML = '<h1>展示棋盤</h1><p class="lead">完整的將棋盤，兩邊都能動，走錯會說明原因。這裡下的棋不會存檔。</p><div class="host"></div>';
    return mountMatch(main.querySelector('.host'));
  },
  // 封面：第一次來會先看到，看過或跳過就不再自動出現
  hello() {
    stopTour();
    const leave = then => () => { store.setting('guide', 'seen'); go('home'); then?.(); };
    document.body.classList.add('entering');
    const cover = mountHello(document.querySelector('#hello'), { onDone: leave(startTour), onSkip: leave() });
    return { destroy() { cover.destroy(); document.body.classList.remove('entering'); } };
  },
};
function route() {
  const name = location.hash.slice(1);
  const tab = Object.hasOwn(PAGES, name) ? name : 'home';
  closeHelp();
  page?.destroy();
  main.innerHTML = '';
  document.querySelectorAll('.top [data-tab]').forEach(a => (a.dataset.tab === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  page = PAGES[tab]();
  tidy(main);
  scrollTo(0, 0);
}
addEventListener('hashchange', route);
if (!location.hash) history.replaceState(null, '', store.setting('guide') ? '#home' : '#hello');
route();
