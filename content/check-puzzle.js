// 題目的正確答案一律用規則程式算，不另外抄一份。
import { load, snapshot, legalMoves, playSolo, sq, fileOf, rankOf } from '../shared/rules.js';

export function pickAnswer(puzzle) {
  const pos = load(puzzle.sfen);
  const { pieces } = snapshot(pos);
  if (puzzle.answer === 'own') return pieces.filter(p => p.side === pos.color).map(p => p.sq).sort();
  if (puzzle.answer === 'steps') return puzzleMoves(puzzle, pos).map(m => m.to).sort();
  // danger：玉將旁邊沒有自己的棋，但規則不准走的格子
  const king = pieces.find(p => p.type === 'king' && p.side === pos.color).sq;
  const ok = new Set(legalMoves(pos, { from: king }).map(m => m.to));
  const around = [];
  for (let f = -1; f <= 1; f++) for (let r = -1; r <= 1; r++) {
    const file = fileOf(king) + f;
    const rank = rankOf(king) + r;
    if ((f || r) && file >= 1 && file <= 9 && rank >= 1 && rank <= 9) around.push(sq(file, rank));
  }
  return around.filter(s => !ok.has(s) && !pieces.some(p => p.sq === s && p.side === pos.color)).sort();
}

export const puzzleMoves = (puzzle, pos, from = null) => legalMoves(pos, { view: puzzle.view, drops: false, promotions: false, from });

export function solved(puzzle, pos) {
  const { pieces } = snapshot(pos);
  const mine = s => pieces.some(p => p.sq === s && p.side === pos.color);
  if (puzzle.kind === 'reach') return puzzle.goals.every(mine);
  const start = snapshot(load(puzzle.sfen)).pieces.filter(p => puzzle.goals.includes(p.sq));
  return start.every(g => !pieces.some(p => p.sq === g.sq && p.side === g.side));
}

// 找最少步數，測試用
export function shortest(puzzle, limit = 8) {
  let wave = [puzzle.sfen];
  const seen = new Set(wave);
  for (let step = 1; step <= limit; step++) {
    const next = [];
    for (const sfen of wave) for (const m of puzzleMoves(puzzle, load(sfen))) {
      const pos = load(sfen);
      playSolo(pos, m.usi);
      if (solved(puzzle, pos)) return step;
      if (!seen.has(pos.sfen)) { seen.add(pos.sfen); next.push(pos.sfen); }
    }
    wave = next;
  }
  return Infinity;
}
