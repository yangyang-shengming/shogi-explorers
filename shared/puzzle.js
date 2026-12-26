// 一題練習的棋盤操作。學生站和上課模式共用。
import { createBoard } from './board.js';
import { load, snapshot, playSolo, whyNot, NAMES } from './rules.js';
import { pickAnswer, pickText, puzzleMoves, shortest, solved, stepText } from '../content/check-puzzle.js';

export function mountPuzzle(root, puzzle, { onMessage = () => {}, onSolved = () => {}, onStep = () => {} } = {}) {
  let pos = load(puzzle.sfen);
  let steps = 0;
  let left = puzzle.best; // 最少還要幾步
  let done = false;
  let marks = {};
  const picking = puzzle.kind === 'pick';
  const answer = picking ? pickAnswer(puzzle) : [];
  const goals = () => Object.fromEntries((puzzle.kind === 'reach' ? puzzle.goals : []).map(s => [s, 'goal']));
  const board = createBoard(root, {
    view: puzzle.view, hands: false, label: puzzle.title,
    canPick: (s, piece) => !picking && puzzle.kind !== 'quiz' && !done && piece.side === pos.color,
    targets: s => puzzleMoves(puzzle, pos, s),
    onTap: picking ? tap : null,
    onMove(m, { viaDrag }) {
      playSolo(pos, m.usi);
      steps += 1;
      done = solved(puzzle, pos);
      draw(m, !viaDrag);
      onStep(steps);
      if (done) onSolved(steps > puzzle.best ? `${puzzle.yes}你走了 ${steps} 步，最少 ${puzzle.best} 步就能到。` : puzzle.yes);
      else {
        const before = left;
        left = shortest(puzzle, pos.sfen);
        onMessage(stepText(m, before, left), 'info');
      }
    },
    onIllegal(from, to) {
      if (done || puzzle.kind === 'quiz') return;
      if (from === to) onMessage('這枚的尖頭朝著你，是對方的棋。點自己的棋才能走。', 'no');
      else onMessage(whyNot(pos, from, to), 'no');
    },
  });

  function tap(square) {
    if (done || marks[square] === 'yes') return true;
    const piece = snapshot(pos).pieces.find(p => p.sq === square);
    if (puzzle.answer === 'own' && !piece) { onMessage('這格沒有棋子。', 'info'); return true; }
    if (puzzle.answer !== 'own' && piece?.side === pos.color) { onMessage(`這是${NAMES[piece.type]}現在站的地方。`, 'info'); return true; }
    const right = answer.includes(square);
    marks = Object.fromEntries(Object.entries(marks).filter(([, v]) => v === 'yes'));
    marks[square] = right ? 'yes' : 'no';
    const more = answer.filter(s => marks[s] !== 'yes').length;
    done = !more;
    draw();
    if (done) onSolved(puzzle.yes);
    else onMessage(right ? `對了！還有 ${more} 個。` : pickText(puzzle, pos, square), right ? 'yes' : 'no');
    return true;
  }

  function draw(last = null, animate = false) {
    board.render({ ...snapshot(pos), marks: { ...goals(), ...marks }, last }, { animate: animate && last });
  }
  draw();
  return {
    reset() { pos = load(puzzle.sfen); steps = 0; left = puzzle.best; done = false; marks = {}; draw(); onStep(0); },
    destroy: board.destroy,
  };
}
