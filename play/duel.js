// 步兵對決：第 1 堂的小遊戲，只用步兵和玉將。先吃到 3 枚步兵的人贏。
import { load, legalMoves, play, other, BLACK, WHITE } from '../shared/rules.js';

export const DUEL = { sfen: '9/9/4k4/2ppppp2/9/2PPPPP2/4K4/9/9 b - 1', view: { cols: [7, 6, 5, 4, 3], rows: [3, 4, 5, 6, 7] }, goal: 3, limit: 80 };
export const duelStart = (first = BLACK) => { const pos = load(DUEL.sfen); pos.setColor(first); return pos; };
// 打入和翻面還沒教，先不用
export const duelMoves = (pos, from = null) => legalMoves(pos, { view: DUEL.view, drops: false, promotions: false, from });
export const taken = (pos, side) => pos.hand(side).count('pawn');

export function duelResult(pos, seen = 1, ply = 0) {
  for (const side of [BLACK, WHITE]) if (taken(pos, side) >= DUEL.goal) return { type: 'goal', winner: side };
  if (!duelMoves(pos).length) return { type: pos.checked ? 'mate' : 'stuck', winner: other(pos.color) };
  if (seen >= 4 || ply >= DUEL.limit) return { type: 'draw', winner: null };
  return null;
}

function search(pos, depth, alpha, beta) {
  const me = pos.color;
  const lead = taken(pos, me) - taken(pos, other(me));
  if (taken(pos, other(me)) >= DUEL.goal) return -100 - depth;
  if (!depth) return lead * 10;
  const moves = duelMoves(pos).sort((a, b) => Boolean(b.capture) - Boolean(a.capture));
  if (!moves.length) return -100 - depth;
  for (const m of moves) {
    const move = play(pos, m.usi);
    const score = -search(pos, depth - 1, -beta, -alpha);
    pos.undoMove(move);
    if (score > alpha) alpha = score;
    if (alpha >= beta) break;
  }
  return alpha;
}

export const LEVELS = [
  { id: 'easy', name: '小步', about: '看到就吃，不會想對方下一步。', depth: 1, slip: .3 },
  { id: 'mid', name: '快步', about: '會看對方的下一步，偶爾粗心。', depth: 2, slip: .1 },
  { id: 'hard', name: '老步', about: '會先想好幾步，不容易上當。', depth: 4, slip: 0 },
];

export function choose(pos, level, random = Math.random) {
  const moves = duelMoves(pos);
  if (random() < level.slip) return moves[Math.floor(random() * moves.length)];
  const trial = pos.clone();
  const scored = moves.map(m => {
    const move = play(trial, m.usi);
    const score = -search(trial, level.depth - 1, -1000, 1000);
    trial.undoMove(move);
    return { m, score };
  });
  const best = Math.max(...scored.map(s => s.score));
  const top = scored.filter(s => s.score === best);
  return top[Math.floor(random() * top.length)].m;
}
