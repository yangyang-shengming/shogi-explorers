import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildDeck, cleanClass, groups, LIMITS } from '../content/deck.js';
import { STORY, GUARDS } from '../content/story.js';
import { LESSONS, PUZZLES } from '../content/lessons.js';
import { GAMES } from '../play/duel.js';
import { scene } from '../teacher/scenes.js';
import { GLYPHS } from '../shared/glyphs.js';
import { HELP, TOUR } from '../content/welcome.js';
import { words } from '../shared/phrase.js';

const range = ([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const ids = new Set(PUZZLES.map(p => p.id));
const ready = LESSONS.filter(l => l.ready).map(l => l.id);
const stories = { 1: STORY, 2: GUARDS };

test('任何時間和人數都排得出簡報，時間剛好加起來', () => {
  for (const lesson of ready) for (const minutes of range(LIMITS.minutes)) for (const students of range(LIMITS.students)) {
    const { sections, slides, need, trouble, sources, lesson: got } = buildDeck({ lesson, minutes, students });
    const name = `第 ${lesson} 堂 ${minutes} 分 ${students} 人`;
    assert.equal(got, lesson, `${name}：開放的課要有簡報`);
    assert.ok(need.length && trouble.length && sources.length, name);
    assert.equal(sections.reduce((n, s) => n + s.minutes, 0), minutes, name);
    assert.equal(sections.at(-1).to, minutes, name);
    assert.ok(sections.find(s => s.id === 'duel').minutes >= 8, `${name}：下棋時間太少`);
    for (const s of slides) {
      assert.ok(s.title && s.screen && s.talk.length && s.watch, `${name} ${s.title}`);
      assert.equal(Object.keys(s.visual).length, 1, s.title);
      if (s.visual.puzzle) assert.ok(ids.has(s.visual.puzzle), s.title);
      if (s.visual.duel) assert.equal(GAMES[s.visual.duel].lesson, lesson, s.title);
    }
  }
});

test('第一堂一定先自我介紹，再講班規，再說故事', () => {
  for (const minutes of range(LIMITS.minutes)) assert.deepEqual(buildDeck({ minutes, students: 12 }).sections.slice(0, 3).map(s => s.id), ['intro', 'rules', 'story']);
  for (const lesson of ready) assert.ok(buildDeck({ lesson, minutes: 40, students: 12 }).sections.slice(0, 3).some(s => s.id === 'story'), '每一堂都用故事開場');
});

test('時間越長，故事越完整，下棋也不會變少', () => {
  for (const lesson of ready) {
    const [a, b, c] = [40, 60, 90].map(minutes => buildDeck({ lesson, minutes, students: 12 }));
    const story = d => d.sections.find(s => s.id === 'story');
    const play = d => d.sections.find(s => s.id === 'duel').minutes;
    assert.ok(play(a) < play(b) && play(b) < play(c));
    assert.ok(story(a).slides.length < story(b).slides.length && story(b).slides.length < story(c).slides.length);
    assert.ok(story(a).minutes < story(b).minutes && story(b).minutes < story(c).minutes);
    assert.equal(story(c).slides.length, stories[lesson].length);
    assert.ok(c.slides.length > b.slides.length && b.slides.length > a.slides.length);
  }
});

test('人數不同，分組和活動也不同', () => {
  for (const n of range(LIMITS.students)) { const g = groups(n); assert.equal(n === 1 ? 1 : g.pairs * 2 + (g.trio ? 3 : 0), n); assert.equal(g.sets, g.pairs + (g.trio ? 1 : 0)); }
  const meet = students => buildDeck({ minutes: 60, students }).slides[1].screen;
  assert.equal(new Set([1, 6, 14, 30].map(meet)).size, 4);
  for (const lesson of ready) assert.doesNotMatch(JSON.stringify(buildDeck({ lesson, minutes: 90, students: 1 }).slides), /旁邊的人(說|討論)|兩人一組|全班站/);
});

test('開場就讓孩子動，除了休息和看題目，每一段都要動手', () => {
  for (const lesson of ready) for (const minutes of [40, 60, 90, 120]) for (const s of buildDeck({ lesson, minutes, students: 12 }).sections) assert.ok(['rest', 'danger'].includes(s.id) || s.slides.some(x => x.hands), s.title);
});

test('亂填的時間和人數會修回範圍內', () => {
  assert.deepEqual(cleanClass({ lesson: 99, minutes: 5, students: 999 }), { lesson: 1, minutes: 40, students: 40 });
  assert.deepEqual(cleanClass({ minutes: '', students: 'x', lesson: '2' }), { lesson: 2, minutes: 60, students: 12 });
  assert.deepEqual(cleanClass(undefined), { lesson: 1, minutes: 60, students: 12 });
});

test('斷句不會拆開詞，也不會漏字', () => {
  for (const d of ready.flatMap(lesson => [40, 90, 120].map(minutes => buildDeck({ lesson, minutes, students: 13 })))) for (const s of d.slides) for (const t of [s.title, s.screen, ...s.talk, s.hands ?? '', s.watch]) {
    const w = words(t);
    assert.equal(w.join(''), t);
    for (const x of w) assert.doesNotMatch(x, /^[，。！？：；、」）]/, t);
  }
  for (const [text, term] of [['兩邊的棋子顏色都一樣，要怎麼分？', '一樣，'], ['玉將八個方向都能走。', '玉將'], ['先吃到 3 枚步兵的人贏。', '3 枚'], ['認識棋子、步兵和玉將', '玉將'], ['金將，斜後面不行。', '斜後面'], ['一起玩金銀對決', '金銀對決']]) assert.ok(words(text).includes(term), words(text).join('|'));
});

test('「怎麼用」每個功能都有步驟和說明', () => {
  const items = HELP.flatMap(g => g.items);
  assert.equal(new Set(items.map(i => i.name)).size, items.length);
  for (const i of items) { assert.ok(i.about && i.steps.length, i.name); for (const s of i.steps) assert.ok(s.say && s.at && s.target, i.name); }
  assert.ok(TOUR.some(s => s.target?.startsWith('.help-panel')), '導覽要教人怎麼再打開');
});

test('故事的每一幕都有畫面，羊抱的棋子和故事說的一樣', () => {
  for (const s of [...STORY, ...GUARDS]) assert.doesNotMatch(scene(s.id), /undefined|NaN/, s.id);
  const holds = { dawn: '歩', same: '歩', elder: '歩', king: '玉歩', step: '歩', meet: '歩', secret: '歩', alone: '玉歩', gold: '金歩', silver: '銀歩', goldgap: '金', silvergap: '銀', argue: '金銀', team: '玉銀金' };
  for (const s of [...STORY, ...GUARDS]) for (const w of holds[s.id]) assert.ok(scene(s.id).includes(GLYPHS[w]), `${s.title}：${w}`);
});
