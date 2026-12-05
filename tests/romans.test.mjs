// The Roman Legion's rules: adaptive questions, 10 warriors per article, and a battle with Carthage
// that is won only with all 100 (fixed, never random; losing costs nothing).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { emptyState } from '../js/core/store.js';
import { setCourse, COURSES } from '../js/core/subjects.js';
import { legion, newRound, nextQuestion, answer, passArticle, fight, warriors, hasWon, nextArticle, WIN_AT, PASS_RIGHT, MAX_QUESTIONS } from '../js/core/romans.js';
import { unlockedAccessories, wardrobeAccessories } from '../js/core/progress.js';
import { buildDB } from '../js/core/content.js';

/** A made-up article with `per` questions at each level. */
const fake = (n, per = 5) => ({
  id: `a${n}`, n, title: `Article ${n}`, paragraphs: ['Text.'],
  questions: [1, 2, 3].flatMap((level) => Array.from({ length: per }, (_, i) => ({ id: `a${n}.l${level}q${i}`, level, kind: 'choice', prompt: '?', options: [{ text: 'yes', correct: true }, { text: 'no' }] }))),
});
const TEN = Array.from({ length: 10 }, (_, i) => fake(i + 1));
const first = () => 0; // a fixed "random" pick, so the tests are deterministic

test('questions adapt: start at level 1, up after a right answer, down after a wrong one', () => {
  const s = emptyState(1), a = fake(1), r = newRound(s, a);
  let q = nextQuestion(s, a, r, first);
  assert.equal(q.level, 1);
  answer(s, a, r, q, true);
  q = nextQuestion(s, a, r, first); assert.equal(q.level, 2);
  answer(s, a, r, q, true);
  q = nextQuestion(s, a, r, first); assert.equal(q.level, 3);
  answer(s, a, r, q, false);
  q = nextQuestion(s, a, r, first); assert.equal(q.level, 2, 'down a level after a wrong answer');
  answer(s, a, r, q, false);
  q = nextQuestion(s, a, r, first); assert.equal(q.level, 1);
  assert.equal(new Set(r.asked).size, r.asked.length, 'no question twice in a round');
});

test('six right within ten questions passes; a round that can no longer pass ends early', () => {
  const s = emptyState(1), a = fake(1);
  let r = newRound(s, a), status;
  for (let i = 0; i < PASS_RIGHT; i++) status = answer(s, a, r, nextQuestion(s, a, r, first), true);
  assert.equal(status, 'passed');
  assert.equal(r.asked.length, PASS_RIGHT);
  r = newRound(s, a);
  for (let i = 0; i < 5; i++) status = answer(s, a, r, nextQuestion(s, a, r, first), false);
  assert.equal(status, 'retry', `5 wrong: only ${MAX_QUESTIONS - 5} left, fewer than the ${PASS_RIGHT} needed`);
  r = newRound(s, a);
  for (const ok of [true, false, true, false, true, false, true, true, true]) status = answer(s, a, r, nextQuestion(s, a, r, first), ok);
  assert.equal(status, 'passed', 'mistakes along the way are fine');
});

test('a new round prefers questions he has not seen before', () => {
  const s = emptyState(1), a = fake(1, 4);
  const r1 = newRound(s, a);
  for (let i = 0; i < 3; i++) answer(s, a, r1, nextQuestion(s, a, r1, first), false);
  const r2 = newRound(s, a);
  const q = nextQuestion(s, a, r2, first);
  assert.ok(!r1.asked.includes(q.id), 'a fresh level-1 question');
  assert.equal(legion(s).rounds[a.id], 2);
});

test('10 warriors for each article passed, once; at most 100', () => {
  const s = emptyState(1);
  assert.equal(warriors(s), 0);
  assert.equal(passArticle(s, TEN[0], 5), 10);
  assert.equal(passArticle(s, TEN[0], 6), 0, 'passing it again is practice');
  assert.equal(warriors(s), 10);
  assert.equal(nextArticle(s, TEN).id, 'a2');
  for (const a of TEN) passArticle(s, a, 7);
  assert.equal(warriors(s), WIN_AT);
  assert.equal(nextArticle(s, TEN), null);
});

test('the battle is lost until he has 100 warriors, always, and losing costs nothing', () => {
  const s = emptyState(1);
  for (let k = 0; k < 9; k++) {
    passArticle(s, TEN[k], 10 + k);
    for (let tries = 0; tries < 5; tries++) {
      const r = fight(s, 20);
      assert.equal(r.won, false, `${warriors(s)} warriors never win`);
      assert.equal(r.need, WIN_AT - warriors(s));
    }
    assert.equal(warriors(s), (k + 1) * 10, 'no warriors lost');
  }
  assert.equal(fight(s, 21).articlesLeft, 1);
  assert.equal(hasWon(s), false);
  passArticle(s, TEN[9], 22);
  const r = fight(s, 23);
  assert.ok(r.won && r.first);
  assert.equal(fight(s, 24).first, false, 'the victory is celebrated once');
  assert.equal(legion(s).won, 23);
});

test('beating Carthage wins the legionary kit; before that it shows in the wardrobe, locked', () => {
  for (const c of ['ks1', 'y3']) {
    setCourse(c);
    const db = buildDB([]);
    const s = emptyState(1);
    const kit = COURSES[c].romans.prize;
    assert.deepEqual(kit, ['galea', 'lorica', 'scutum', 'gladius']);
    for (const id of kit) { assert.ok(wardrobeAccessories().has(id), `${c}: ${id} in the wardrobe`); assert.ok(!unlockedAccessories(s, db).has(id), `${c}: ${id} locked`); }
    for (const a of TEN) passArticle(s, a, 1);
    fight(s, 2);
    for (const id of kit) assert.ok(unlockedAccessories(s, db).has(id), `${c}: ${id} won`);
  }
  assert.equal(COURSES.y6.romans, undefined);
  assert.equal(COURSES.y8.romans, undefined);
});

test('the ten real articles: in order of date, numbered 1–10, each with enough questions at every level', async () => {
  const { ARTICLES } = await import('../js/data/romans.js');
  const { articleWords } = await import('../js/core/romans.js');
  assert.deepEqual(ARTICLES.map((a) => a.n), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  for (let i = 1; i < ARTICLES.length; i++) assert.ok(ARTICLES[i].year > ARTICLES[i - 1].year, `${ARTICLES[i].id} comes after ${ARTICLES[i - 1].id} on the timeline`);
  assert.equal(new Set(ARTICLES.map((a) => a.id)).size, 10);
  assert.equal(new Set(ARTICLES.flatMap((a) => a.questions.map((q) => q.id))).size, ARTICLES.reduce((n, a) => n + a.questions.length, 0), 'question ids unique across articles');
  for (const a of ARTICLES) {
    const w = articleWords(a);
    assert.ok(w >= 450 && w <= 550, `${a.id}: ${w} words`);
    // a round can climb to level 3 and still find fresh questions there after a slip
    for (const level of [1, 2, 3]) assert.ok(a.questions.filter((q) => q.level === level).length >= 4, `${a.id}: level ${level}`);
    // a perfect round passes: six right in a row climbs 1 → 2 → 3 → 3 → 3 → 3
    const s = emptyState(1), r = newRound(s, a);
    let status;
    for (let i = 0; i < PASS_RIGHT; i++) status = answer(s, a, r, nextQuestion(s, a, r), true);
    assert.equal(status, 'passed', a.id);
  }
});
