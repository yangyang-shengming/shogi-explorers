import test from 'node:test';
import assert from 'node:assert/strict';
import { load, legalMoves, whyNot, outcome, snapshot, Position, Record, toKIF, STARTS, BLACK, WHITE } from '../shared/rules.js';

const can = (sfen, usi) => legalMoves(load(sfen)).some(m => m.usi === usi);
const run = (sfen, moves) => { const r = new Record(load(sfen)); for (const u of moves) assert.ok(r.append(r.position.createMoveByUSI(u)), u); return r; };

test('合法步總數和已知數字相同', () => {
  assert.equal(legalMoves(load(STARTS[0].sfen)).length, 30);
  assert.equal(legalMoves(load('l6nl/5+P1gk/2np1S3/p1p4Pp/3P2Sp1/1PPb2P1P/P5GS1/R8/LN4bKL w RGgsn5p 1')).length, 207);
});

test('打入：二步、打步詰、再也動不了的格子', () => {
  const nifu = '4k4/9/9/9/9/9/4P4/9/4K4 b P 1';
  assert.equal(can(nifu, 'P*5e'), false);
  assert.match(whyNot(load(nifu), 'P*', '5e'), /二步/);
  assert.equal(can(nifu, 'P*4e'), true);
  assert.equal(can(nifu, 'P*4a'), false);
  assert.equal(can('4k4/9/9/9/9/9/4+P4/9/4K4 b P 1', 'P*5e'), true, '同一排是と金就不算二步');
  const mate = '7nk/7p1/7G1/9/9/9/9/9/4K4 b P 1';
  assert.equal(can(mate, 'P*1b'), false);
  assert.match(whyNot(load(mate), 'P*', '1b'), /打步詰/);
  assert.equal(can('7nk/7p1/7GP/9/9/9/9/9/4K4 b - 1', '1c1b'), true, '往前走步兵將死可以');
  assert.equal(can('k8/9/9/9/9/9/9/9/4K4 b N 1', 'N*5b'), false);
  assert.equal(can('k8/9/9/9/9/9/9/9/4K4 b N 1', 'N*5c'), true);
});

test('翻面：一定要翻、可以不翻、不能翻', () => {
  assert.equal(can('k8/4P4/9/9/9/9/9/9/4K4 b - 1', '5b5a'), false);
  assert.equal(can('k8/4P4/9/9/9/9/9/9/4K4 b - 1', '5b5a+'), true);
  assert.equal(can('k8/9/9/4N4/9/9/9/9/4K4 b - 1', '5d4b'), false);
  for (const usi of ['5c4d', '5c4d+']) assert.equal(can('k8/9/4S4/9/9/9/9/9/4K4 b - 1', usi), true);
  assert.equal(can('k8/9/9/9/4S4/9/9/9/4K4 b - 1', '5e5d+'), false);
  assert.equal(can('k8/9/9/4G4/9/9/9/9/4K4 b - 1', '5d5c+'), false);
});

test('玉將有危險時講得出原因', () => {
  assert.match(whyNot(load('4k4/9/9/9/4r4/9/9/4G4/4K4 b - 1'), '5h', '4h'), /一走開/);
  assert.match(whyNot(load('4k4/9/9/9/4r4/9/9/9/4K1G2 b - 1'), '3i', '3h'), /先救玉將/);
  assert.match(whyNot(load('9/9/9/4p4/3p5/4K4/9/9/9 b - 1'), '5f', '5e'), /會被吃掉/);
});

test('一盤棋的結束：將死、無路可走、千日手、連續將軍', () => {
  assert.deepEqual(outcome(new Record(load('4k4/4G4/4P4/9/9/9/9/9/4K4 w - 1'))), { type: 'mate', winner: BLACK });
  assert.deepEqual(outcome(new Record(load('8k/6G2/8S/9/9/9/9/9/K8 w - 1'))), { type: 'stuck', winner: BLACK });
  const loop = ['2h3h', '8b7b', '3h2h', '7b8b'];
  assert.equal(outcome(run(STARTS[0].sfen, [...loop, ...loop])), null);
  assert.deepEqual(outcome(run(STARTS[0].sfen, [...loop, ...loop, ...loop])), { type: 'repetition', winner: null });
  const chase = ['6e5e', '5a6a', '5e6e', '6a5a'];
  assert.deepEqual(outcome(run('4k4/9/9/9/3R5/9/9/9/4K4 b - 1', [...chase, ...chase, ...chase])), { type: 'perpetual', winner: WHITE });
});

test('讓子開局由上手先走，棋子數正確', () => {
  const left = { even: 20, h10: 10, h8: 12, h6: 14, h4: 16, h2: 18, rook: 19, bishop: 19 };
  for (const s of STARTS) {
    assert.ok(Position.isValidSFEN(s.sfen), s.id);
    const snap = snapshot(load(s.sfen));
    assert.equal(snap.pieces.filter(p => p.side === WHITE).length, left[s.id], s.name);
    assert.equal(snap.pieces.filter(p => p.side === BLACK).length, 20, s.name);
    assert.equal(snap.turn, s.id === 'even' ? BLACK : WHITE, s.name);
  }
});

test('棋譜最後寫得出怎麼結束，匯出後原本的棋局不變', () => {
  const record = run(STARTS[0].sfen, ['7g7f', '3c3d']);
  assert.match(toKIF(record, { type: 'resign', winner: WHITE }), /３四歩[\s\S]*投了/);
  assert.equal(record.movesBefore.length, 3);
  assert.doesNotMatch(toKIF(record), /投了/);
  const mate = new Record(load('4k4/9/4P4/9/9/9/9/9/4K4 b G 1'));
  mate.append(mate.position.createMoveByUSI('G*5b'));
  assert.match(toKIF(mate, outcome(mate)), /詰み/);
});

test('走錯時照那枚棋的走法說原因，上方下方都說對', () => {
  const at = (letter, extra = {}) => {
    const g = Array.from({ length: 9 }, () => Array(9).fill('1'));
    for (const [square, p] of Object.entries({ '5e': letter, ...extra })) g[square.charCodeAt(1) - 97][9 - Number(square[0])] = p;
    return g.map(r => r.join('').replace(/1+/g, m => String(m.length))).join('/');
  };
  const flip = s => `${10 - Number(s[0])}${String.fromCharCode(202 - s.charCodeAt(1))}`;
  const swap = p => (p === p.toUpperCase() ? p.toLowerCase() : p.toUpperCase());
  for (const [letter, to, text, extra = {}] of [
    ['P', '5f', '步兵不會後退'], ['P', '5c', '太遠了'], ['P', '4d', '正前方走一格'], ['P', '4d', '只吃得到正前方', { '4d': 'p' }],
    ['G', '4f', '金將不能走斜後面'], ['G', '5c', '太遠了，金將'], ['S', '4e', '銀將不能走旁邊'], ['S', '5f', '銀將不能直直後退'], ['S', '3g', '太遠了，銀將'],
    ['R', '5b', '中間有棋擋住，飛車', { '5c': 'P' }], ['R', '4d', '飛車只能走直的和橫的'], ['B', '2b', '中間有棋擋住，角行', { '3c': 'p' }], ['B', '5d', '角行只能走斜的'],
    ['L', '5b', '中間有棋擋住，香車', { '5d': 'p' }], ['L', '5f', '香車只能一直往前'], ['L', '4e', '香車只能一直往前'], ['N', '5d', '桂馬要往前兩格'],
    ['+R', '3c', '斜斜的只能走一格'], ['+B', '5c', '直的和橫的只能走一格'], ['+P', '4f', 'と金的走法和金將一樣'], ['+S', '5c', '太遠了，成銀'],
  ]) {
    assert.ok(whyNot(load(`${at(letter, extra)} b - 1`), '5e', to).includes(text), `下方 ${letter} ${to}`);
    const other = Object.fromEntries(Object.entries(extra).map(([s, p]) => [flip(s), swap(p)]));
    assert.ok(whyNot(load(`${at(swap(letter), other)} w - 1`), '5e', flip(to)).includes(text), `上方 ${letter} ${flip(to)}`);
  }
});
