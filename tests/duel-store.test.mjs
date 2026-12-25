import test from 'node:test';
import assert from 'node:assert/strict';
import { DUEL, GAMES, LEVELS, duelStart, duelMoves, duelResult, choose, taken } from '../play/duel.js';
import { load, play, snapshot, BLACK, WHITE } from '../shared/rules.js';
import { createStore } from '../shared/store.js';

const seeded = seed => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
function game(black, white, random, kind = GAMES.pawn) {
  const pos = duelStart(BLACK, kind);
  const seen = new Map();
  for (let ply = 0; ; ply++) {
    seen.set(pos.sfen, (seen.get(pos.sfen) || 0) + 1);
    const end = duelResult(pos, seen.get(pos.sfen), ply);
    if (end) return end.winner;
    const m = choose(pos, pos.color === BLACK ? black : white, random);
    assert.ok(duelMoves(pos).some(x => x.usi === m.usi));
    play(pos, m.usi);
  }
}

test('步兵對決：不能打入、不能翻面、不會走出 5×5', () => {
  const pos = duelStart();
  play(pos, '5f5e'); play(pos, '5d5e');
  assert.equal(taken(pos, WHITE), 1);
  for (const m of duelMoves(pos)) { assert.equal(m.promote, false); assert.ok(!m.usi.includes('*')); }
  for (const p of snapshot(pos).pieces) assert.ok(DUEL.view.cols.includes(Number(p.sq[0])));
});

test('步兵對決一定會結束，高手不會輸給新手', () => {
  const [easy, mid, hard] = LEVELS;
  const random = seeded(7);
  for (let i = 0; i < 6; i++) {
    assert.notEqual(game(easy, hard, random), BLACK);
    assert.notEqual(game(hard, easy, random), WHITE);
    game(mid, easy, random);
  }
});

test('金銀對決：兩邊擺法一樣，吃到哪一種都算 1 枚，一定會結束', () => {
  const pos = duelStart(BLACK, GAMES.guard);
  const { pieces } = snapshot(pos);
  const turn = sq => `${10 - Number(sq[0])}${String.fromCharCode(202 - sq.charCodeAt(1))}`;
  for (const p of pieces.filter(x => x.side === BLACK)) assert.ok(pieces.some(o => o.side === WHITE && o.type === p.type && o.sq === turn(p.sq)), p.sq);
  const count = load('9/9/4k4/9/4s4/4G4/4K4/9/9 b - 1');
  play(count, '5f5e');
  assert.equal(taken(count, BLACK), 1);
  const [easy, mid, hard] = LEVELS;
  const random = seeded(3);
  let wins = 0;
  for (let i = 0; i < 6; i++) { wins += (game(hard, easy, random, GAMES.guard) === BLACK) + (game(easy, hard, random, GAMES.guard) === WHITE); game(mid, mid, random, GAMES.guard); }
  assert.ok(wins >= 9, `高手贏 ${wins} / 12 盤`);
});

const fake = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), m }; };

test('紀錄：新增、寫心得、刪除、進度', () => {
  const store = createStore(fake());
  const r = store.add({ kind: 'duel', title: '步兵對決', result: '贏了' });
  assert.ok(store.note(r.id, '玉將站後面很有用'));
  assert.equal(store.records()[0].note, '玉將站後面很有用');
  store.done('1-1');
  const first = store.progress()['1-1'];
  store.done('1-1');
  assert.equal(store.progress()['1-1'], first, '完成日期不會被蓋掉');
  store.remove(r.id);
  assert.equal(store.records().length, 0);
});

test('紀錄：壞掉的資料略過，匯入不會重複也不會蓋掉', () => {
  const disk = fake();
  const store = createStore(disk);
  store.add({ kind: 'match', title: 'A', result: '' });
  const file = JSON.parse(JSON.stringify(store.exportAll()));
  const kept = store.records()[0];
  disk.setItem('shogi-explorers:v1:records', JSON.stringify([kept, null, { id: 'x', kind: 'hack', at: 'no' }, 3]));
  assert.equal(store.records().length, 1);
  assert.equal(store.importAll(file), 0);
  file.records.push({ id: 'new', kind: 'duel', at: '2026-12-25T00:00:00Z', title: 'B' }, { id: 'bad', kind: 'duel', at: '壞的' });
  assert.equal(store.importAll(file), 1);
  assert.equal(store.records().length, 2);
  assert.throws(() => store.importAll({ app: 'other' }), /紀錄檔/);
});

test('存滿時會回報，不會假裝存好', () => {
  const store = createStore({ getItem: () => null, setItem() { throw new Error('full'); } });
  assert.equal(store.add({ kind: 'duel', title: 'x' }), null);
});
