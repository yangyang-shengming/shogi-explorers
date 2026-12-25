// 首頁和備課頁。兩頁都跟著「第幾堂、幾分鐘、幾個學生」重排。
import { LESSONS } from '../content/lessons.js';
import { buildDeck } from '../content/deck.js';
import { TOOLS } from '../content/welcome.js';
import { keep, phrase } from '../shared/phrase.js';
import { mountClassForm, nowClass } from './class-form.js';
import { face } from './guide.js';

const PHASES = [['open', '開場'], ['learn', '學走法'], ['play', '下棋和收尾'], ['rest', '休息']];
const lessonOf = deck => LESSONS.find(l => l.id === deck.lesson);
const needHTML = deck => `<h2>上課前準備</h2><ul>${deck.need.map(n => `<li>${keep(n)}</li>`).join('')}</ul>`;

function flowBar(deck) {
  const total = id => deck.sections.filter(s => s.phase === id).reduce((n, s) => n + s.minutes, 0);
  return `<p class="flow-sum">${PHASES.filter(([id]) => total(id)).map(([id, name]) => `<span class="phase-${id}">${name} ${total(id)} 分</span>`).join('')}<span>簡報 ${deck.slides.length} 頁</span><span>${deck.groups.text}</span></p>
    <ol class="flow-list">${deck.sections.map(s => `<li class="phase-${s.phase}" style="flex-grow:${s.minutes}"><b>${s.short}</b><span>${s.minutes} 分</span></li>`).join('')}</ol>`;
}

export function mountHome(main, { onHelp }) {
  const site = new URL('../play/', location.href.split('#')[0]).href;
  let link = site;
  main.innerHTML = `<section class="panel today today-class"><div class="today-head">${face()}<div><p class="when">今天這堂課</p><h1></h1><p class="goal"></p></div><div class="row-btns"><a class="button strong big" href="#live">開始上課</a><a class="button big" href="#plan">看教案</a></div></div>
      <div class="form-host"></div><div class="flow-bar"></div><div class="need"></div></section>
    <div class="home-cols"><section><h2>8 堂課</h2><ol class="course">${LESSONS.map(l => `<li class="${l.ready ? 'ready' : ''}"><b>${l.id}</b>${l.ready ? `<button type="button" data-lesson="${l.id}">${l.title}</button>` : `<span>${l.title}</span>`}<i>${l.ready ? '' : '準備中'}</i></li>`).join('')}</ol><p><a href="#map">看每一堂的重點</a></p></section>
      <section><h2>可以用的工具</h2><ul class="tools-list">${TOOLS.map(t => `<li><a href="${t.href}">${t.name}</a><p>${t.about}</p></li>`).join('')}<li><button type="button" class="plain" data-do="help">怎麼用</button><p>每個功能都可以帶你做一次。</p></li></ul></section></div>
    <div class="home-cols"><section class="for-students"><h2>給孩子回家練習</h2><p>把這個網址傳給家長：</p><p class="link"></p><div class="row-btns"><button type="button" data-do="copy">複製網址</button><span class="copied" aria-live="polite"></span></div></section>
      <section class="settings"><h2>畫面設定</h2><div class="row-btns"><button type="button" data-do="dots"></button><button type="button" data-do="theme"></button></div><p class="hint">投影前先看一次，教室後面看不看得清楚。</p></section></div>`;
  const q = s => main.querySelector(s);
  const draw = () => {
    const deck = buildDeck(nowClass());
    const lesson = lessonOf(deck);
    link = lesson.id === 1 ? site : `${site}#practice/${lesson.id}-1`; // 打開就是這一堂的練習
    q('h1').innerHTML = `第 ${lesson.id} 堂　${phrase(lesson.title)}`;
    q('.goal').innerHTML = keep(lesson.goal);
    q('.flow-bar').innerHTML = flowBar(deck);
    q('.need').innerHTML = needHTML(deck);
    q('.link').textContent = link;
    q('.copied').textContent = '';
    main.querySelectorAll('[data-lesson]').forEach(b => { const on = Number(b.dataset.lesson) === lesson.id; b.setAttribute('aria-pressed', String(on)); b.nextElementSibling.textContent = on ? '今天上這堂' : '可以上課'; });
  };
  const tool = name => document.querySelector(`.top [data-tool="${name}"]`);
  const names = () => { q('[data-do="dots"]').textContent = tool('dots').getAttribute('aria-pressed') === 'true' ? '關掉走法小點' : '打開走法小點'; q('[data-do="theme"]').textContent = tool('theme').textContent; };
  const click = async e => {
    const act = e.target.closest('[data-do]')?.dataset.do;
    const pick = e.target.closest('[data-lesson]')?.dataset.lesson;
    if (pick) { form.save({ lesson: Number(pick) }); scrollTo({ top: 0, behavior: 'smooth' }); }
    if (act === 'help') onHelp();
    if (act === 'dots' || act === 'theme') { tool(act).click(); names(); }
    if (act === 'copy') { try { await navigator.clipboard.writeText(link); q('.copied').textContent = '複製好了。'; } catch { q('.copied').textContent = '這個瀏覽器不能自動複製，請長按網址。'; } }
  };
  main.addEventListener('click', click);
  const form = mountClassForm(q('.form-host'), draw);
  draw();
  names();
  return { destroy() { main.removeEventListener('click', click); } };
}

const slideHTML = (s, one) => `<div class="slide">${one ? '' : `<h4>${s.title}</h4>`}<p class="screen">${keep(s.screen)}</p>${s.visual.list ? `<ol class="talk">${s.visual.list.map(t => `<li>${keep(t)}</li>`).join('')}</ol>` : ''}<ul class="talk">${s.talk.map(t => `<li>${keep(t)}</li>`).join('')}</ul>${s.hands ? `<p class="hands"><b>換孩子動手：</b>${keep(s.hands)}</p>` : ''}${s.watch ? `<p class="watch"><b>注意：</b>${keep(s.watch)}</p>` : ''}</div>`;

export function mountPlan(main) {
  main.innerHTML = `<section class="today"><p class="when"></p><h1></h1><p class="lead"></p><div class="form-host noprint"></div>
      <div class="row-btns noprint"><a class="button strong big" href="#live">開始上課</a><button type="button" class="big" data-do="print">列印教案</button></div></section>
    <section class="need"></section><h2>流程和照唸稿</h2><ol class="plan"></ol>
    <h2>現場常見狀況</h2><dl class="trouble"></dl>
    <h2 class="noprint">這堂課參考了</h2><ul class="sources noprint"></ul>`;
  const q = s => main.querySelector(s);
  const draw = () => {
    const deck = buildDeck(nowClass());
    const lesson = lessonOf(deck);
    q('h1').innerHTML = phrase(lesson.title);
    q('.today .lead').innerHTML = keep(lesson.goal);
    q('.trouble').innerHTML = deck.trouble.map(([a, b]) => `<div class="panel"><dt>${keep(a)}</dt><dd>${keep(b)}</dd></div>`).join('');
    q('.sources').innerHTML = deck.sources.map(([name, href]) => `<li><a href="${href}">${keep(name)}</a></li>`).join('');
    q('.today .when').textContent = `第 ${lesson.id} 堂，${deck.minutes} 分鐘，${deck.students} 個學生（${deck.groups.text}）`;
    q('.need').innerHTML = needHTML(deck);
    q('.plan').innerHTML = deck.sections.map(s => `<li class="panel"><p class="when">${s.from}–${s.to} 分</p><div><h3>${s.title}</h3>${s.slides.map(x => slideHTML(x, s.slides.length === 1)).join('')}</div></li>`).join('');
  };
  const click = e => { if (e.target.closest('[data-do="print"]')) print(); };
  main.addEventListener('click', click);
  mountClassForm(q('.form-host'), draw);
  draw();
  return { destroy() { main.removeEventListener('click', click); } };
}
