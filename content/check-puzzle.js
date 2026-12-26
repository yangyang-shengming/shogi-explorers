// 題目的正確答案一律用規則程式算，不另外抄一份。
import { load, snapshot, legalMoves, playSolo, whyNot, other, sq, fileOf, rankOf } from '../shared/rules.js';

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
  return !pieces.some(p => p.side !== pos.color && puzzle.goals.includes(p.sq)); // 對方的棋不會動，不在原地就是吃掉了
}

// 從這個盤面走完，最少還要幾步
export function shortest(puzzle, sfen = puzzle.sfen, limit = 8) {
  let wave = [sfen];
  const seen = new Set(wave);
  for (let step = 1; step <= limit; step++) {
    const next = [];
    for (const sfen of wave) {
      const pos = load(sfen);
      const side = pos.color;
      for (const m of puzzleMoves(puzzle, pos)) {
        const move = playSolo(pos, m.usi);
        if (solved(puzzle, pos)) return step;
        const after = pos.sfen;
        if (!seen.has(after)) { seen.add(after); next.push(after); }
        pos.setColor(other(side)); // 走完退回來，比每次重讀盤面快。退回時會自己換邊
        pos.undoMove(move);
      }
    }
    wave = next;
  }
  return Infinity;
}

// 走了一步還沒走完：有更近才說好，繞遠了就說還要幾步
export function stepText(move, before, left) {
  if (move.capture) return '吃到了，還有一枚。';
  if (left < before) return '很好，繼續走。';
  return Number.isFinite(left) ? `這步繞遠了，從這裡最少還要 ${left} 步。` : '這步繞遠了，按「重來一次」再試試看。';
}

// 點格子點錯了，為什麼不是這格
export function pickText(puzzle, pos, square) {
  if (puzzle.answer === 'own') return puzzle.no;
  const from = snapshot(pos).pieces.find(p => p.side === pos.color).sq;
  if (puzzle.answer === 'steps') return whyNot(pos, from, square);
  const far = Math.max(Math.abs(fileOf(from) - fileOf(square)), Math.abs(rankOf(from) - rankOf(square))) > 1;
  return far ? '這格離玉將太遠了，先看玉將旁邊的格子。' : puzzle.no;
}
