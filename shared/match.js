// 完整的 9×9 棋盤，兩個人輪流下。學生站拿來對局，教師站拿來展示。
import { phrase } from './phrase.js';
import { createBoard } from './board.js';
import { clearTell } from './site.js';
import { Record, toKIF, STARTS, BLACK, WHITE, load, snapshot, legalMoves, whyNot, outcome, other } from './rules.js';

const SIDE = { [BLACK]: '下方', [WHITE]: '上方' };
export const endText = end => ({
  mate: `將死，${SIDE[end.winner]}贏了`, stuck: `沒有棋可以走，${SIDE[end.winner]}贏了`, repetition: '同樣的局面出現 4 次，重下一盤',
  perpetual: `一直將軍造成重複，${SIDE[end.winner]}贏了`, resign: `${SIDE[other(end.winner)]}說「我輸了」，${SIDE[end.winner]}贏了`,
}[end.type]);

export function mountMatch(root, { onFinish = null } = {}) {
  root.innerHTML = `<div class="work"><div class="board-host"></div><aside class="panel match-side">
    <div class="tell"><p class="turn" aria-live="polite"></p><p class="say" aria-live="polite"></p></div>
    <div class="task"><div class="row-btns"><button type="button" data-do="undo">退一步</button><button type="button" data-do="resign">我輸了</button><button type="button" data-do="new" class="strong">重新開始</button></div>
    <label>開局 <select>${STARTS.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}</select></label>
    <p class="hint">讓子時，上方少幾枚棋，由上方先走。</p>
    <h3>走過的棋</h3><ol class="moves"></ol></div>
    <div class="after"></div></aside></div>`;
  const q = s => root.querySelector(s);
  let record;
  let end = null;
  const board = createBoard(q('.board-host'), {
    sideNames: SIDE, label: '將棋盤，兩個人輪流下',
    canPick: (s, piece) => !end && piece.side === record.position.color,
    targets: s => legalMoves(record.position, { from: s }),
    onMove(m, { viaDrag }) {
      record.append(record.position.createMoveByUSI(m.usi));
      end = outcome(record);
      say('');
      draw(m, !viaDrag);
      if (end) finish();
      clearTell(root);
    },
    onIllegal(from, to) {
      if (end) return;
      say(from === to ? `這是${SIDE[other(record.position.color)]}的棋，現在輪到${SIDE[record.position.color]}。` : whyNot(record.position, from, to));
      clearTell(root);
    },
  });
  const say = text => { q('.say').innerHTML = phrase(text); };
  function start() {
    record = new Record(load(STARTS.find(s => s.id === q('select').value).sfen));
    end = null;
    q('.after').innerHTML = '';
    say('');
    draw();
  }
  function draw(last = null, animate = false) {
    const snap = snapshot(record.position);
    board.render({ ...snap, last }, { animate: animate && last });
    q('.turn').textContent = end ? endText(end) : `輪到${SIDE[snap.turn]}${snap.checked ? '，正在被將軍！' : ''}`;
    q('.turn').classList.toggle('alert', !end && snap.checked);
    const list = record.movesBefore.slice(1);
    q('.moves').innerHTML = list.map(n => `<li>${n.displayText}</li>`).join('');
    q('.moves').scrollTop = 1e6;
    q('[data-do="undo"]').disabled = Boolean(end) || !list.length;
    q('[data-do="resign"]').disabled = Boolean(end);
  }
  function finish() {
    onFinish?.({ end, text: endText(end), title: `兩人對下（${STARTS.find(s => s.id === q('select').value).name}）`, moves: record.movesBefore.length - 1, kif: toKIF(record, end), host: q('.after') });
  }
  root.addEventListener('click', e => {
    const act = e.target.closest('[data-do]')?.dataset.do;
    if (act === 'undo') { record.goBack(); record.removeNextMove(); say('退回一步了。正式比賽不能反悔，練習可以。'); draw(); }
    if (act === 'resign') { end = { type: 'resign', winner: other(record.position.color) }; draw(); finish(); }
    if (act === 'new' && (end || record.movesBefore.length < 2 || confirm('這盤還沒下完，要重新開始嗎？'))) start();
  });
  q('select').addEventListener('change', () => { if (end || record.movesBefore.length < 2 || confirm('這盤還沒下完，要換開局嗎？')) start(); });
  start();
  return { destroy() { board.destroy(); root.innerHTML = ''; } };
}
