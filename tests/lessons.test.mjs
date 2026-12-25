import test from 'node:test';
import assert from 'node:assert/strict';
import { LESSONS, PUZZLES, LIVE } from '../content/lessons.js';
import { pickAnswer, shortest } from '../content/check-puzzle.js';
import { load, snapshot, fileOf, rankOf } from '../shared/rules.js';

test('每題都有解，最少步數和寫的一樣', () => {
  for (const p of PUZZLES.filter(x => x.kind === 'reach' || x.kind === 'take')) assert.equal(shortest(p), p.best, `${p.id} ${p.title}`);
});

test('點格子的題目，答案和題目說的一致', () => {
  const byId = Object.fromEntries(PUZZLES.map(p => [p.id, p]));
  assert.deepEqual(pickAnswer(byId['1-1']), ['3f', '5h', '6f', '7g']);
  assert.deepEqual(pickAnswer(byId['1-6']), ['5e', '6f']);
  assert.match(byId['1-6'].say, /2 格/);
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

test('開放的課都有上課步驟，用到的題目都存在', () => {
  const ids = new Set(PUZZLES.map(p => p.id));
  for (const lesson of LESSONS.filter(l => l.ready)) {
    const live = LIVE[lesson.id];
    assert.equal(live.steps.reduce((n, s) => n + s.minutes, 0), 40, '一堂 40 分鐘');
    for (const s of live.steps) {
      assert.ok(s.screen && s.watch && s.talk.length, s.title);
      assert.ok(s.board || ids.has(s.puzzle), s.title);
    }
  }
});
