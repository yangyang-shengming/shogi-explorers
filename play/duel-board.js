// 小遊戲的棋盤：可以對電腦，也可以兩個人輪流。
import { createBoard } from '../shared/board.js';
import { snapshot, play, whyNot, other, BLACK, WHITE } from '../shared/rules.js';
import { DUEL, GAMES, duelStart, duelMoves, duelResult, choose, taken } from './duel.js';

export function mountDuel(root, { game = GAMES.pawn, opponent = null, first = BLACK, onStatus = () => {}, onFinish = () => {}, onMessage = () => {} } = {}) {
  let pos = duelStart(first, game);
  const names = opponent ? { [BLACK]: '我', [WHITE]: opponent.name } : { [BLACK]: '下方', [WHITE]: '上方' };
  const seen = new Map();
  let ply = 0;
  let end = null;
  let timer = 0;
  let gone = false;
  const human = side => !opponent || side === BLACK;
  const board = createBoard(root, {
    view: DUEL.view, hands: true, sideNames: names, label: game.name,
    canPick: (s, piece) => !end && s[1] !== '*' && piece.side === pos.color && human(pos.color),
    targets: s => duelMoves(pos, s),
    onMove: (m, { viaDrag }) => step(m, !viaDrag),
    onIllegal(from, to) {
      if (end) return;
      if (from === to) onMessage(!human(pos.color) ? '等對方走完。' : opponent ? `這枚的尖頭朝著你，是${names[WHITE]}的棋。點自己的棋才能走。` : `這是${names[other(pos.color)]}的棋，現在輪到${names[pos.color]}。`);
      else onMessage(pos.checked ? '玉將快被吃掉了，要先救玉將。' : whyNot(pos, from, to));
    },
  });

  function status() { return { turn: pos.color, names, score: { [BLACK]: taken(pos, BLACK), [WHITE]: taken(pos, WHITE) }, end, thinking: !end && !human(pos.color), danger: !end && human(pos.color) && pos.checked }; }
  function draw(last = null, animate = false) { board.render({ ...snapshot(pos), last }, { animate: animate && last }); }
  function step(m, animate) {
    play(pos, m.usi);
    ply += 1;
    const n = (seen.get(pos.sfen) || 0) + 1;
    seen.set(pos.sfen, n);
    end = duelResult(pos, n, ply);
    draw(m, animate);
    onStatus(status());
    if (end) onFinish(status());
    else reply();
  }
  function reply() {
    if (end || human(pos.color)) return;
    timer = setTimeout(() => { if (!gone) step(choose(pos, opponent), true); }, 650);
  }
  seen.set(pos.sfen, 1);
  draw();
  onStatus(status());
  reply();
  return { destroy() { gone = true; clearTimeout(timer); board.destroy(); } };
}
