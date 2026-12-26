import { header, store, esc, speak, canSpeak, day, clearTell } from '../shared/site.js';
import { pieceSVG } from '../shared/pieces.js';
import { face } from '../shared/sheep.js';
import { HOST } from '../content/welcome.js';
import { PUZZLES, LESSONS } from '../content/lessons.js';
import { mountPuzzle } from '../shared/puzzle.js';
import { mountMatch } from '../shared/match.js';
import { mountDuel } from './duel-board.js';
import { LEVELS, GAMES, howEnded } from './duel.js';
import { BLACK, WHITE } from '../shared/rules.js';
import { phrase, tidy } from '../shared/phrase.js';

header(document.querySelector('#top'), { home: '../', links: [
  { href: '#practice', name: '練習', tab: 'practice' }, { href: '#duel', name: '小遊戲', tab: 'duel' },
  { href: '#match', name: '兩人對下', tab: 'match' }, { href: '#log', name: '我的紀錄', tab: 'log' }] });
const main = document.querySelector('main');
let live = null; // 目前頁面上的棋盤，換頁時要收掉

const KIND = { practice: '練習', duel: '小遊戲', match: '對局', diary: '日記' };
const READY = LESSONS.filter(l => l.ready);
const solvedAll = l => PUZZLES.filter(p => p.lesson === l).every(p => store.progress()[p.id]);
// 同一頁裡換一堂、換一種遊戲
const tabs = (label, items) => `<nav class="tabs" aria-label="${label}">${items.map(i => `<a href="${i.href}" ${i.on ? 'aria-current="true"' : ''}>${i.name}${i.done ? '<b>完成</b>' : ''}</a>`).join('')}</nav>`;
// 羊羊老師的表情跟著孩子的答案變。答錯時是一起想，不是難過
const MOOD = { info: 'ask', yes: 'cheer', no: 'wow' };
const FAIL = '這台裝置存不下紀錄，先用「存成檔案」備份。';

// ── 練習 ──
function practice(id) {
  const puzzle = PUZZLES.find(p => p.id === id) || PUZZLES.find(p => !store.progress()[p.id]) || PUZZLES[0];
  const list = PUZZLES.filter(p => p.lesson === puzzle.lesson);
  const lesson = LESSONS.find(l => l.id === puzzle.lesson);
  const game = Object.values(GAMES).find(g => g.lesson === lesson.id);
  const index = list.indexOf(puzzle);
  main.innerHTML = `${tabs('選一堂', READY.map(l => ({ href: `#practice/${(PUZZLES.find(p => p.lesson === l.id && !store.progress()[p.id]) || PUZZLES.find(p => p.lesson === l.id)).id}`, name: `第 ${l.id} 堂`, on: l === lesson, done: solvedAll(l.id) })))}<h1>${lesson.title}</h1>
    <ol class="chips">${list.map((p, i) => `<li><a href="#practice/${p.id}" ${p === puzzle ? 'aria-current="step"' : ''} class="${store.progress()[p.id] ? 'done' : ''}" aria-label="第 ${i + 1} 題 ${p.title}${store.progress()[p.id] ? '，完成了' : ''}">${i + 1}</a></li>`).join('')}</ol>
    <div class="work"><div class="board-host"></div><section class="panel"><div class="task">
      <h2>${puzzle.title}</h2><div class="asker"><span class="asker-face">${face('ask')}</span><div><p class="host-name">${HOST}</p><p class="ask-text">${phrase(puzzle.say)}</p></div></div>
      ${canSpeak ? '<button type="button" class="plain" data-do="speak">唸給我聽</button>' : ''}
      <div class="quiz"></div></div>
      <div class="tell"><p class="feedback" aria-live="polite"></p><div class="row-btns"><button type="button" data-do="again">重來一次</button><a class="button strong next" hidden></a></div></div></section></div>`;
  const q = s => main.querySelector(s);
  const tell = (text, tone = 'info') => { const f = q('.feedback'); f.innerHTML = phrase(text); f.dataset.tone = tone; q('.asker-face').innerHTML = face(MOOD[tone]); clearTell(main); };
  const win = text => {
    const fresh = !store.progress()[puzzle.id];
    const saved = store.done(puzzle.id);
    q('.chips [aria-current]').classList.add('done');
    const all = list.every(p => store.progress()[p.id]);
    tell(`${text}${fresh && all ? '這一堂全部完成了，好厲害！' : ''}${saved ? '' : `（${FAIL}）`}`, 'yes');
    if (fresh && all) store.add({ kind: 'practice', title: `第 ${lesson.id} 堂練習`, result: `${list.length} 題全部完成` });
    const tab = q('.tabs [aria-current]');
    if (all && !tab.querySelector('b')) tab.insertAdjacentHTML('beforeend', '<b>完成</b>');
    const next = q('.next');
    const after = list[index + 1];
    next.hidden = false;
    next.textContent = after ? '下一題' : `去玩${game.name}`;
    next.href = after ? `#practice/${after.id}` : `#duel/${game.id}`;
    next.focus({ preventScroll: true });
    clearTell(main); // 多了一顆按鈕，提示會變高
  };
  if (puzzle.sfen) live = mountPuzzle(q('.board-host'), puzzle, { onMessage: tell, onSolved: win });
  else q('.board-host').innerHTML = `<div class="bow">${pieceSVG('king')}${pieceSVG('king')}</div>`;
  let ask = 0;
  const quiz = () => {
    if (puzzle.kind !== 'quiz') return;
    const item = puzzle.asks[ask];
    q('.quiz').innerHTML = `<p><b>${phrase(item.ask)}</b></p>${item.options.map((o, i) => `<button type="button" class="option" data-i="${i}">${o}</button>`).join('')}`;
  };
  quiz();
  q('.panel').addEventListener('click', e => {
    const act = e.target.closest('[data-do]')?.dataset.do;
    if (act === 'speak') speak(puzzle.kind === 'quiz' ? `${puzzle.say}${puzzle.asks[ask].ask}${puzzle.asks[ask].options.join('。')}` : puzzle.say);
    if (act === 'again') { live?.reset?.(); ask = 0; quiz(); tell(''); q('.next').hidden = true; }
    if (act === 'ask') { ask += 1; quiz(); tell(''); q('.option').focus(); }
    const option = e.target.closest('.option');
    if (!option) return;
    const item = puzzle.asks[ask];
    if (Number(option.dataset.i) !== item.answer) { option.disabled = true; option.classList.add('wrong'); tell(item.no[option.dataset.i], 'no'); return; }
    main.querySelectorAll('.option').forEach(b => { b.disabled = true; });
    option.classList.add('right');
    if (ask + 1 < puzzle.asks.length) {
      tell(item.why, 'yes');
      q('.quiz').insertAdjacentHTML('beforeend', '<button type="button" class="strong" data-do="ask">下一個問題</button>');
      q('[data-do="ask"]').focus();
    } else win(item.why);
  });
}

// ── 小遊戲 ──
function duel(id) {
  const game = Object.hasOwn(GAMES, id) ? GAMES[id] : GAMES.pawn;
  main.innerHTML = `${tabs('選遊戲', Object.values(GAMES).map(g => ({ href: `#duel/${g.id}`, name: g.name, on: g === game })))}<h1>${game.name}</h1><p class="lead">${game.about}不能翻面，吃到的棋先放在駒台上。</p>
    <div class="work"><div class="board-host"></div><section class="panel"><div class="task">
      <fieldset class="foes"><legend>跟誰玩</legend>${LEVELS.map((l, i) => `<label><input type="radio" name="foe" value="${l.id}" ${i ? '' : 'checked'}><b>${l.name}</b><span>${l.about}</span></label>`).join('')}<label><input type="radio" name="foe" value="two"><b>兩個人玩</b><span>輪流用同一台裝置。</span></label></fieldset>
      <button type="button" class="strong" data-do="toss">擲步兵，開始</button>
      <div class="toss" aria-live="polite"></div></div>
      <div class="tell"><p class="turn" aria-live="polite"></p><p class="say" aria-live="polite"></p></div><div class="after"></div></section></div>`;
  const q = s => main.querySelector(s);
  const begin = (first, foe) => {
    live?.destroy();
    q('.after').innerHTML = '';
    q('.say').textContent = '';
    live = mountDuel(q('.board-host'), {
      game, opponent: foe, first,
      onMessage: say,
      onStatus: s => { q('.say').textContent = ''; q('.turn').innerHTML = s.end ? '' : phrase(`${s.thinking ? `${s.names[s.turn]}在想…` : `輪到${s.names[s.turn]}${s.danger ? '，玉將有危險！' : ''}`}（${s.names[BLACK]} ${s.score[BLACK]} 枚，${s.names[WHITE]} ${s.score[WHITE]} 枚）`); q('.turn').classList.toggle('alert', s.danger); clearTell(main); },
      onFinish(s) {
        const score = `${s.score[BLACK]} 比 ${s.score[WHITE]}`;
        const text = s.end.winner === null ? `平手，${score}` : foe ? `${s.end.winner === BLACK ? '贏了' : '輸了'}，${score}` : `${s.names[s.end.winner]}贏了，${score}`;
        q('.turn').innerHTML = phrase(`${howEnded(s)}${text}。${foe && s.end.winner === WHITE ? '說一聲「我輸了」，再來一盤吧。' : '別忘了說「謝謝指教」。'}`);
        noteBox(q('.after'), store.add({ kind: 'duel', title: `${game.name}：${foe ? `對${foe.name}` : '兩個人玩'}`, result: text }));
      },
    });
  };
  const chosen = () => LEVELS.find(l => l.id === q('[name=foe]:checked').value) || null;
  const say = t => { q('.say').innerHTML = phrase(t); clearTell(main); };
  live = mountDuel(q('.board-host'), { game, onMessage: say, onStatus: () => { q('.say').textContent = ''; } });
  q('.turn').innerHTML = phrase('選好對手，再擲步兵決定誰先走。先在盤上試走也可以。');
  q('[data-do="toss"]').addEventListener('click', () => {
    const faces = Array.from({ length: 5 }, () => Math.random() < .5);
    const up = faces.filter(Boolean).length;
    const foe = chosen();
    const mine = up >= 3;
    q('.toss').innerHTML = `<div>${faces.map(f => pieceSVG(f ? 'pawn' : 'promPawn', { label: true })).join('')}</div><p>「步」${up} 枚，「と」${5 - up} 枚，${mine ? (foe ? '我先走' : '下方先走') : `${foe ? foe.name : '上方'}先走`}。</p>`;
    begin(mine ? BLACK : WHITE, foe);
  });
}

function noteBox(host, record) {
  if (!record) { host.innerHTML = `<p class="feedback" data-tone="no">${FAIL}</p>`; return; }
  host.innerHTML = '<label class="note">寫一句心得<textarea rows="2" maxlength="500" placeholder="例如：玉將站在後面，步兵就不怕被吃"></textarea></label><p class="hint">已經存進「我的紀錄」。</p>';
  host.querySelector('textarea').addEventListener('change', e => store.note(record.id, e.target.value));
}

// ── 兩人對下 ──
function match() {
  main.innerHTML = '<h1>兩人對下</h1><p class="lead">把裝置放在兩個人中間，輪流走。吃到的棋會放到駒台，輪到自己時可以拿出來用。</p><div class="host"></div>';
  live = mountMatch(main.querySelector('.host'), { onFinish: r => noteBox(r.host, store.add({ kind: 'match', title: r.title, result: `${r.text}，共 ${r.moves} 步`, kif: r.kif })) });
}

// ── 我的紀錄 ──
function log(message = '') {
  const list = store.records();
  const done = READY.map(l => { const all = PUZZLES.filter(p => p.lesson === l.id); return `第 ${l.id} 堂完成 ${all.filter(p => store.progress()[p.id]).length} / ${all.length} 題`; }).join('，');
  main.innerHTML = `<h1>我的紀錄</h1>
    <p class="lead">${done}，下過 ${list.filter(r => r.kind === 'duel' || r.kind === 'match').length} 盤。紀錄只存在這台裝置，換裝置前先存成檔案。</p>
    <div class="log-tools"><form class="panel diary"><label class="note">今天的將棋日記<textarea name="note" rows="3" maxlength="500" required placeholder="今天學到什麼？哪一步最得意？"></textarea></label><button class="strong">寫好了</button></form>
      <div class="panel"><h2>帶走紀錄</h2><div class="row-btns"><button type="button" data-do="copy">複製給爸媽看</button><button type="button" data-do="save">存成檔案</button><label class="button">讀取檔案<input type="file" accept="application/json,.json" hidden></label></div><p class="feedback" aria-live="polite">${esc(message)}</p></div></div>
    ${list.length ? `<ul class="log">${list.map(r => `<li class="panel" data-id="${esc(r.id)}"><p class="when">${day(r.at)}　${KIND[r.kind]}</p><h2>${esc(r.title || '將棋日記')}</h2>${r.result ? `<p>${esc(r.result)}</p>` : ''}<label class="note">心得<textarea rows="2" maxlength="500">${esc(r.note)}</textarea></label><div class="row-btns">${r.kif ? '<button type="button" class="plain" data-do="kif">複製棋譜</button>' : ''}<button type="button" class="plain" data-do="remove">刪除</button></div></li>`).join('')}</ul>` : '<p class="empty-log">還沒有紀錄。做完練習、下完一盤，或寫一則日記，都會出現在這裡。</p>'}`;
}
const tellLog = t => { const f = main.querySelector('.log-tools .feedback'); if (f) f.textContent = t; };
const copy = async (text, ok) => { try { await navigator.clipboard.writeText(text); tellLog(ok); } catch { tellLog('這個瀏覽器不能複製，請改用「存成檔案」。'); } };
main.addEventListener('submit', e => {
  if (!e.target.matches('.diary')) return;
  e.preventDefault();
  const note = e.target.note.value.trim();
  if (note) log(store.add({ kind: 'diary', title: '將棋日記', note }) ? '寫好了，放在最上面。' : FAIL);
});
main.addEventListener('change', async e => {
  const item = e.target.closest('.log li');
  if (item && e.target.matches('textarea')) tellLog(store.note(item.dataset.id, e.target.value) ? '心得存好了。' : FAIL);
  if (e.target.matches('.log-tools input[type=file]') && e.target.files[0]) {
    try { const n = store.importAll(JSON.parse(await e.target.files[0].text())); log(n ? `讀進 ${n} 筆紀錄。` : '檔案裡的紀錄這裡都有了。'); } catch (err) { tellLog(err instanceof SyntaxError ? '這個檔案打不開，請選「存成檔案」產生的檔。' : err.message); }
  }
});
main.addEventListener('click', e => {
  const act = e.target.closest('[data-do]')?.dataset.do;
  const item = e.target.closest('.log li');
  if (act === 'remove' && item && confirm('要刪掉這筆紀錄嗎？刪掉就找不回來了。')) { store.remove(item.dataset.id); log('刪掉了。'); }
  if (act === 'kif' && item) copy(store.records().find(r => r.id === item.dataset.id).kif, '棋譜複製好了，可以貼到其他將棋程式。');
  if (act === 'copy') copy(['我的將棋紀錄', ...store.records().slice(0, 10).map(r => `${day(r.at)} ${r.title || '將棋日記'}${r.result ? `：${r.result}` : ''}${r.note ? `\n  ${r.note}` : ''}`)].join('\n'), '最近 10 筆複製好了，可以貼到訊息裡。');
  if (act === 'save') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(store.exportAll(), null, 1)], { type: 'application/json' }));
    a.download = `將棋紀錄-${new Date().toLocaleDateString('sv')}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    tellLog('存好了，檔案在下載資料夾。');
  }
});

function route() {
  const [tab, id] = (location.hash.slice(1) || 'practice').split('/');
  const pages = { practice, duel, match, log: () => log() };
  live?.destroy?.();
  live = null;
  if (canSpeak) speechSynthesis.cancel();
  const page = pages[tab] ? tab : 'practice';
  document.querySelectorAll('.top nav a').forEach(a => (a.dataset.tab === page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  pages[page](id);
  tidy(main);
}
addEventListener('hashchange', route);
route();
