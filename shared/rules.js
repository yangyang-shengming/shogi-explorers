// 規則層：所有頁面都從這裡問「能不能走」，不要在頁面裡另外寫規則。
import {
  Position, Record, Color, PieceType, Square, SpecialMoveType, InitialPositionSFEN, exportKIF,
} from '../vendor/tsshogi/index.mjs';

export { Position, Record };
export const BLACK = Color.BLACK; // 先手，畫面下方
export const WHITE = Color.WHITE; // 後手，畫面上方
export const other = side => (side === BLACK ? WHITE : BLACK);

export const NAMES = {
  king: '玉將', rook: '飛車', bishop: '角行', gold: '金將', silver: '銀將', knight: '桂馬', lance: '香車', pawn: '步兵',
  dragon: '龍王', horse: '龍馬', promSilver: '成銀', promKnight: '成桂', promLance: '成香', promPawn: 'と金',
};
const HAND_LETTER = { rook: 'R', bishop: 'B', gold: 'G', silver: 'S', knight: 'N', lance: 'L', pawn: 'P' };
export const HAND_ORDER = Object.keys(HAND_LETTER);
const LETTER_TYPE = Object.fromEntries(Object.entries(HAND_LETTER).map(([t, l]) => [l, t]));

export const STARTS = [
  { id: 'even', name: '不讓子', sfen: InitialPositionSFEN.STANDARD },
  { id: 'h10', name: '十枚落', sfen: InitialPositionSFEN.HANDICAP_10PIECES },
  { id: 'h8', name: '八枚落', sfen: InitialPositionSFEN.HANDICAP_8PIECES },
  { id: 'h6', name: '六枚落', sfen: InitialPositionSFEN.HANDICAP_6PIECES },
  { id: 'h4', name: '四枚落', sfen: InitialPositionSFEN.HANDICAP_4PIECES },
  { id: 'h2', name: '二枚落', sfen: InitialPositionSFEN.HANDICAP_2PIECES },
  { id: 'rook', name: '飛車落', sfen: InitialPositionSFEN.HANDICAP_ROOK },
  { id: 'bishop', name: '角落', sfen: InitialPositionSFEN.HANDICAP_BISHOP },
];

const RANKS = '一二三四五六七八九';
export const rankOf = usi => usi.charCodeAt(1) - 96;
export const fileOf = usi => Number(usi[0]);
export const sq = (file, rank) => `${file}${String.fromCharCode(96 + rank)}`;
export const squareName = usi => `${fileOf(usi)}${RANKS[rankOf(usi) - 1]}`;
export const rankName = rank => RANKS[rank - 1];
export const isDrop = usi => usi[1] === '*';

export function load(sfen) {
  const pos = new Position();
  if (!pos.resetBySFEN(sfen)) throw new Error(`盤面寫錯了：${sfen}`);
  return pos;
}

export function snapshot(pos) {
  const pieces = [];
  for (const square of Square.all) {
    const piece = pos.board.at(square);
    if (piece) pieces.push({ sq: square.usi, type: piece.type, side: piece.color });
  }
  const hand = h => Object.fromEntries(HAND_ORDER.map(t => [t, h.count(t)]));
  return { pieces, hands: { [BLACK]: hand(pos.blackHand), [WHITE]: hand(pos.whiteHand) }, turn: pos.color, checked: pos.checked };
}

// view：只看盤上的一塊。drops、promotions：還沒教到時可以先關掉。
export function legalMoves(pos, { view = null, drops = true, promotions = true, from = null } = {}) {
  const inView = s => !view || (view.cols.includes(s.file) && view.rows.includes(s.rank));
  const targets = Square.all.filter(inView);
  const moves = [];
  const add = move => {
    if (!move) return;
    const capture = move.capturedPieceType;
    const base = { from: typeof move.from === 'string' ? `${HAND_LETTER[move.from]}*` : move.from.usi, to: move.to.usi, type: move.pieceType, capture };
    if (pos.isValidMove(move)) moves.push({ ...base, usi: move.usi, promote: false });
    if (promotions && typeof move.from !== 'string') {
      const up = move.withPromote();
      if (pos.isValidMove(up)) moves.push({ ...base, usi: up.usi, promote: true });
    }
  };
  for (const square of targets) {
    if (from && square.usi !== from) continue;
    const piece = pos.board.at(square);
    if (piece?.color === pos.color) for (const to of targets) add(pos.createMove(square, to));
  }
  if (drops) {
    for (const type of HAND_ORDER) {
      if (from && from !== `${HAND_LETTER[type]}*`) continue;
      if (pos.hand(pos.color).count(type)) for (const to of targets) add(pos.createMove(type, to));
    }
  }
  return moves;
}

export const handSource = type => `${HAND_LETTER[type]}*`;
export const handType = source => LETTER_TYPE[source[0]];

export function play(pos, usi) {
  const move = pos.createMoveByUSI(usi);
  if (!move || !pos.doMove(move)) throw new Error(`不能這樣走：${usi}`);
  return move;
}

// 練習題只動自己的棋：走完把輪次還給同一方。
export function playSolo(pos, usi) {
  const side = pos.color;
  const move = play(pos, usi);
  pos.setColor(side);
  return move;
}

// 走法不對：照這枚棋自己的走法，說哪裡不行。
function wrongWay(piece, from, target, taking) {
  const ahead = (from.rank - target.rank) * (piece.color === BLACK ? 1 : -1); // 往前幾格，負的是後退
  const side = Math.abs(from.file - target.file);
  const name = NAMES[piece.type];
  const straight = !ahead || !side;
  const far = Math.max(Math.abs(ahead), side) > 1 && `太遠了，${name}一次只能走一格。`;
  const blocked = `中間有棋擋住，${name}跳不過去。`;
  switch (piece.type) {
    case 'pawn':
      if (!side) return ahead < 0 ? '步兵不會後退，只能往前走一格。' : far;
      return taking && !far ? '步兵只吃得到正前方那一格。' : '步兵只能往正前方走一格。';
    case 'silver': return far || (ahead ? '銀將不能直直後退。' : '銀將不能走旁邊。');
    case 'gold': return far || '金將不能走斜後面。';
    case 'lance': return side || ahead < 0 ? '香車只能一直往前走。' : blocked;
    case 'knight': return '桂馬要往前兩格，再往左或往右一格。';
    case 'rook': return straight ? blocked : '飛車只能走直的和橫的。';
    case 'bishop': return Math.abs(ahead) === side ? blocked : '角行只能走斜的。';
    case 'dragon': return straight ? blocked : '龍王走直的和橫的，斜斜的只能走一格。';
    case 'horse': return Math.abs(ahead) === side ? blocked : '龍馬走斜的，直的和橫的只能走一格。';
    default: return far || `${name}的走法和金將一樣，不能走斜後面。`;
  }
}

// 走不過去的時候，講得出是哪一條規則。
export function whyNot(pos, source, to) {
  const target = Square.newByUSI(to);
  const there = pos.board.at(target);
  if (source[1] === '*') {
    const type = handType(source);
    const name = NAMES[type];
    if (there) return '打入只能放在空格。';
    const depth = pos.color === BLACK ? target.rank : 10 - target.rank;
    if ((type === 'pawn' || type === 'lance') && depth === 1) return `${name}放在這裡就再也不能動了。`;
    if (type === 'knight' && depth <= 2) return '桂馬放在這裡就再也不能動了。';
    if (type === 'pawn') {
      const twin = snapshot(pos).pieces.some(p => p.type === 'pawn' && p.side === pos.color && fileOf(p.sq) === target.file);
      if (twin) return '這一直排已經有自己的步兵，再放一枚就是「二步」，會犯規。';
      const move = pos.createMove(type, target);
      if (move && pos.isPawnDropMate(move)) return '把手上的步兵打下去直接將死對方，叫「打步詰」，會犯規。';
    }
    return pos.checked ? '玉將正在被將軍，要先救玉將。' : '這裡不能放。';
  }
  const from = Square.newByUSI(source);
  const piece = pos.board.at(from);
  if (!piece) return '這格沒有棋子。';
  if (there?.color === piece.color) return '那格已經有自己的棋。';
  // 把自己的玉先拿掉再試一次：這樣就能走，代表原因是玉將有危險。
  const trial = pos.clone();
  const king = trial.board.findKing(piece.color);
  if (piece.type === PieceType.KING) {
    const near = Math.max(Math.abs(from.file - target.file), Math.abs(from.rank - target.rank)) === 1;
    return near ? '玉將走到那裡會被吃掉。' : '玉將一次只能走一格。';
  }
  if (king) trial.board.remove(king);
  const move = trial.createMove(from, target);
  if (move && (trial.isValidMove(move) || trial.isValidMove(move.withPromote()))) {
    return pos.checked ? '玉將正在被將軍，要先救玉將。' : '這枚棋一走開，玉將就會被吃掉。';
  }
  return wrongWay(piece, from, target, Boolean(there));
}

// 匯出 KIF 棋譜，最後一行寫上怎麼結束。原本的 record 不會變。
export function toKIF(record, end = null) {
  const mark = end && {
    mate: SpecialMoveType.MATE, stuck: SpecialMoveType.RESIGN, resign: SpecialMoveType.RESIGN, repetition: SpecialMoveType.REPETITION_DRAW,
    perpetual: end.winner === record.position.color ? SpecialMoveType.FOUL_WIN : SpecialMoveType.FOUL_LOSE,
  }[end.type];
  if (!mark) return exportKIF(record);
  record.append(mark);
  const kif = exportKIF(record);
  record.goBack();
  record.removeNextMove();
  return kif;
}

// 一盤棋現在有沒有結果。沒有就回傳 null。
export function outcome(record) {
  const pos = record.position;
  if (record.perpetualCheck) return { type: 'perpetual', winner: other(record.perpetualCheck) };
  if (record.repetition) return { type: 'repetition', winner: null };
  if (legalMoves(pos).length) return null;
  return { type: pos.checked ? 'mate' : 'stuck', winner: other(pos.color) };
}
