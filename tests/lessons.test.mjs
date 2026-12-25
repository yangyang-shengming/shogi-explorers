import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, PUZZLES } from '../content/lessons.js';
import { pickAnswer, puzzleMoves, shortest, solved } from '../content/check-puzzle.js';
import { load, snapshot, legalMoves, play, playSolo, fileOf, rankOf } from '../shared/rules.js';
import { FINISH, TOUR, CHAPTER } from '../content/welcome.js';

test('每題都有解，最少步數和寫的一樣', () => {
  for (const p of PUZZLES.filter(x => x.kind === 'reach' || x.kind === 'take')) assert.equal(shortest(p), p.best, `${p.id} ${p.title}`);
});

test('點格子的題目，答案和題目說的一致', () => {
  const byId = Object.fromEntries(PUZZLES.map(p => [p.id, p]));
  assert.deepEqual(pickAnswer(byId['1-1']), ['3f', '5h', '6f', '7g']);
  assert.deepEqual(pickAnswer(byId['1-6']), ['5e', '6f']);
  assert.match(byId['1-6'].say, /2 格/);
  // 題目說有幾格，就要真的有幾格
  for (const [id, n] of [['2-1', 6], ['2-3', 5], ['2-8', 3]]) { assert.equal(pickAnswer(byId[id]).length, n, id); assert.match(byId[id].say, new RegExp(`${n} 格`)); }
  const [gold, silver] = ['2-1', '2-3'].map(id => pickAnswer(byId[id]));
  assert.equal(new Set([...gold, ...silver]).size, 8, '金將和銀將合起來，八個方向都走得到');
});

test('教案說有幾條最短的路，就真的有幾條', () => {
  const routes = (p, sfen = p.sfen, left = p.best) => puzzleMoves(p, load(sfen)).reduce((n, m) => { const pos = load(sfen); playSolo(pos, m.usi); return n + (left === 1 ? Number(solved(p, pos)) : routes(p, pos.sfen, left - 1)); }, 0);
  const byId = Object.fromEntries(PUZZLES.map(p => [p.id, p]));
  assert.equal(routes(byId['2-2']), 2);
  assert.equal(routes(byId['2-4']), 6);
  // 派錯人就不能 2 步吃完：每一枚都只有一種派法
  assert.deepEqual(['7f', '3g'].map(g => puzzleMoves(byId['2-6'], load(byId['2-6'].sfen)).filter(m => m.to === g).map(m => m.type)), [['gold'], ['silver']]);
});

test('棋子都在看得到的範圍裡，題號不重複', () => {
  assert.equal(new Set(PUZZLES.map(p => p.id)).size, PUZZLES.length);
  for (const p of PUZZLES.filter(x => x.sfen)) for (const piece of snapshot(load(p.sfen)).pieces) {
    assert.ok(p.view.cols.includes(fileOf(piece.sq)) && p.view.rows.includes(rankOf(piece.sq)), `${p.id} ${piece.sq}`);
  }
});

test('選擇題的答案存在，選項不重複', () => {
  for (const p of PUZZLES.filter(x => x.kind === 'quiz')) for (const q of p.asks) {
    assert.ok(q.options[q.answer], p.id);
    assert.equal(new Set(q.options).size, q.options.length, p.id);
    assert.ok(q.why, p.id);
  }
});

test('學習地圖的最後一步只有一個答案', () => {
  const mates = legalMoves(load(FINISH.sfen)).filter(m => { const pos = load(FINISH.sfen); play(pos, m.usi); return pos.checked && !legalMoves(pos).length; });
  assert.deepEqual(mates.map(m => m.usi), [FINISH.answer]);
});

test('每堂課都有三個重點，入口的文字都寫了', () => {
  for (const l of LESSONS) assert.ok(l.piece && l.points.length === 3, l.title);
  for (const x of [...TOUR, ...CHAPTER]) assert.ok(x.say);
});
