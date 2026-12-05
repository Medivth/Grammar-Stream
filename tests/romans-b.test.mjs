// The Roman Legion, articles 6–10 (js/data/romans-b.js): each article is the right length, its
// glossary words are bold in the text (and only they), every question is well formed and
// answerable, and every `evidence` sentence is copied exactly from the article.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROMANS_B } from '../js/data/romans-b.js';
import { check, correctResponse } from '../js/core/checkers.js';

const IDS = ['invasion', 'boudica', 'wall', 'life', 'legacy'];
const ART = {
  invasion: ['claudius-elephant', 'road-building'], boudica: ['boudica-chariot', 'britain-map'],
  wall: ['hadrians-wall', 'writing-tablet'], life: ['baths', 'mosaic'], legacy: ['aqueduct', 'months'],
};
const plainText = (a) => a.paragraphs.join(' ').replace(/\*\*/g, '');
const words = (t) => t.split(/\s+/).filter(Boolean).length;
// the article's sentences: an evidence must be one (or more) whole sentences, not a fragment
const sentences = (t) => t.match(/[^.!?]+[.!?]+[’”]?/g).map((s) => s.trim());

test('Romans B: the five articles, in order, with their fixed ids and timeline dates', () => {
  assert.deepEqual(ROMANS_B.map((a) => a.id), IDS);
  assert.deepEqual(ROMANS_B.map((a) => a.n).sort((x, y) => x - y), [6, 7, 8, 9, 10]); // (life is 8 and wall 9, so the timeline's dates rise)
  assert.deepEqual(ROMANS_B.map((a) => a.year), [43, 60, 122, 70, 410]);
  for (const a of ROMANS_B) {
    for (const k of ['title', 'date', 'event', 'teaser', 'fact']) assert.ok(typeof a[k] === 'string' && a[k].length > 3, `${a.id}.${k}`);
    assert.match(a.date, new RegExp(`AD ${a.year}\\b`), `${a.id}: the date shows the year`);
    assert.match(a.fact, /^Did you know\? /, a.id);
  }
});

for (const a of ROMANS_B) {
  test(`Romans B, ${a.id}: length, glossary, art`, () => {
    const n = words(plainText(a));
    assert.ok(n >= 450 && n <= 550, `${a.id}: ${n} words`);
    assert.ok(a.paragraphs.length >= 6 && a.paragraphs.length <= 10, `${a.id}: ${a.paragraphs.length} paragraphs`);
    for (const p of a.paragraphs) assert.equal((p.match(/\*\*/g) || []).length % 2, 0, `unbalanced ** in ${a.id}`);
    assert.ok(!/[_`{}]/.test(a.paragraphs.join('')), 'no other markup');
    assert.ok(a.glossary.length >= 4 && a.glossary.length <= 8, `${a.id}: ${a.glossary.length} glossary words`);
    const bold = a.paragraphs.join(' ').match(/\*\*(.+?)\*\*/g).map((b) => b.slice(2, -2).toLowerCase());
    assert.equal(new Set(bold).size, bold.length, `${a.id}: each glossary word is bold once`);
    assert.deepEqual(bold.slice().sort(), a.glossary.map((g) => g.word.toLowerCase()).sort(), `${a.id}: the bold words are exactly the glossary words`);
    for (const g of a.glossary) assert.ok(g.meaning.length > 5, g.word);
    assert.equal(a.art.length, 2);
    for (const p of a.art) {
      assert.ok(ART[a.id].includes(p.id), `${a.id}: art id ${p.id}`);
      assert.ok(Number.isInteger(p.after) && p.after >= 0 && p.after < a.paragraphs.length - 1, `${a.id}: art ${p.id} after ${p.after}`);
      assert.ok(p.caption.length > 10);
    }
    assert.notEqual(a.art[0].id, a.art[1].id);
    assert.ok(!plainText(a).includes(a.fact.replace(/^Did you know\? /, '').slice(0, 30)), `${a.id}: the fact is not in the text`);
  });

  test(`Romans B, ${a.id}: questions`, () => {
    const qs = a.questions, text = plainText(a), sents = sentences(text);
    assert.ok(qs.length >= 14 && qs.length <= 16, `${a.id}: ${qs.length} questions`);
    const at = (l) => qs.filter((q) => q.level === l).length;
    assert.ok(at(1) >= 5 && at(2) >= 5 && at(3) >= 4, `${a.id}: levels ${at(1)}/${at(2)}/${at(3)}`);
    const typed = qs.filter((q) => q.kind === 'typed').length;
    assert.ok(typed >= 2 && typed <= 3, `${a.id}: ${typed} typed`);
    assert.equal(qs.filter((q) => q.kind === 'order').length, 1, `${a.id}: one order question`);
    for (const q of qs) {
      assert.ok(q.id.startsWith(`${a.id}.`), q.id);
      assert.ok([1, 2, 3].includes(q.level), q.id);
      assert.ok(q.prompt && q.explain, q.id);
      assert.ok(text.includes(q.evidence), `${q.id}: evidence not found verbatim: "${q.evidence}"`);
      assert.ok(sents.includes(q.evidence), `${q.id}: evidence is one whole sentence: "${q.evidence}"`);
      if (q.kind === 'choice') {
        assert.equal(q.options.filter((o) => o.correct).length, 1, `${q.id}: exactly one correct option`);
        const n = q.options.length;
        assert.ok(q.level === 1 ? n === 3 : n >= 3 && n <= 4, `${q.id}: ${n} options`);
        assert.equal(new Set(q.options.map((o) => o.text.toLowerCase())).size, n, `${q.id}: options differ`);
      } else if (q.kind === 'typed') {
        assert.ok(q.answer && Array.isArray(q.accept), q.id);
        assert.ok(q.answer.split(/\s+/).length <= 2, `${q.id}: a short answer`);
        for (const r of [q.answer, ...q.accept]) assert.ok(check(q, r).correct, `${q.id}: "${r}" is accepted`);
        assert.ok(!check(q, 'Rome').correct, `${q.id}: not anything goes`);
      } else if (q.kind === 'order') {
        assert.equal(q.level, 2, q.id);
        assert.ok(q.items.length >= 3 && q.items.length <= 4, q.id);
        assert.equal(new Set(q.items).size, q.items.length, q.id);
      } else assert.fail(`${q.id}: unknown kind ${q.kind}`);
      assert.ok(check({ ...q, display: q.items?.map((_, i) => i) }, correctResponse(q)).correct, `${q.id}: answerable`);
    }
  });
}

test('Romans B: question ids are unique', () => {
  const ids = ROMANS_B.flatMap((a) => a.questions.map((q) => q.id));
  assert.equal(new Set(ids).size, ids.length);
});

test('Romans B: the right answer is not usually the longest option, nor always in one place', () => {
  const qs = ROMANS_B.flatMap((a) => a.questions).filter((q) => q.kind === 'choice');
  let longest = 0, chance = 0;
  const place = [0, 0, 0, 0];
  for (const q of qs) {
    const len = q.options.map((o) => o.text.length), i = q.options.findIndex((o) => o.correct), c = len[i];
    const maxWrong = Math.max(...len.filter((_, j) => j !== i));
    chance += 1 / len.length;
    place[i]++;
    if (c > maxWrong) longest++;
    assert.ok(!(c > maxWrong * 1.3 && c - maxWrong >= 8), `${q.id}: the right answer stands out by its length`);
  }
  assert.ok(longest / qs.length <= chance / qs.length + 0.12, `right answer longest in ${longest} of ${qs.length}`);
  assert.ok(Math.max(...place) / qs.length < 0.6, `right answer placed ${place}`);
});
