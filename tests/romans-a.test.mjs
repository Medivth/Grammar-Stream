// The Roman Legion, articles 1–5 (js/data/romans-a.js): each article is the right length, its
// glossary words are bold in the text, every question is well formed and answerable, and every
// `evidence` sentence is copied exactly from the article.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROMANS_A } from '../js/data/romans-a.js';
import { check, correctResponse } from '../js/core/checkers.js';

const IDS = ['romulus', 'republic', 'carthage', 'army', 'caesar'];
const ART = {
  romulus: ['wolf-twins', 'seven-hills'], republic: ['senate', 'eagle-standard'], army: ['legionary', 'testudo'],
  carthage: ['med-map', 'alps-elephants'], caesar: ['caesar', 'ships-cliffs'],
};
const plainText = (a) => a.paragraphs.join(' ').replace(/\*\*/g, '');
const words = (t) => t.split(/\s+/).filter(Boolean).length;

test('Romans A: the five articles, in order, with their fixed ids and timeline dates', () => {
  assert.deepEqual(ROMANS_A.map((a) => a.id), IDS);
  assert.deepEqual(ROMANS_A.map((a) => a.n), [1, 2, 3, 4, 5]);
  assert.deepEqual(ROMANS_A.map((a) => a.year), [-753, -509, -218, -107, -55]);
  for (let i = 1; i < ROMANS_A.length; i++) assert.ok(ROMANS_A[i].year > ROMANS_A[i - 1].year, 'the timeline dates rise with n');
  for (const a of ROMANS_A) {
    for (const k of ['title', 'date', 'event', 'teaser', 'fact']) assert.ok(typeof a[k] === 'string' && a[k].length > 3, `${a.id}.${k}`);
    assert.match(a.date, /^\d+ BC$/, a.id);
    assert.equal(a.date, `${-a.year} BC`, a.id);
    assert.match(a.fact, /^Did you know\? /, a.id);
  }
});

for (const a of ROMANS_A) {
  test(`Romans A, ${a.id}: length, glossary, art`, () => {
    const n = words(plainText(a));
    assert.ok(n >= 450 && n <= 550, `${a.id}: ${n} words`);
    assert.ok(a.paragraphs.length >= 6 && a.paragraphs.length <= 10, `${a.id}: ${a.paragraphs.length} paragraphs`);
    for (const p of a.paragraphs) assert.equal((p.match(/\*\*/g) || []).length % 2, 0, `unbalanced ** in ${a.id}`);
    assert.ok(!/_/.test(a.paragraphs.join('')), 'no underscores (they would turn into italics)');
    assert.ok(a.glossary.length >= 4 && a.glossary.length <= 8, `${a.id}: ${a.glossary.length} glossary words`);
    const bold = a.paragraphs.join(' ').match(/\*\*(.+?)\*\*/g).map((b) => b.slice(2, -2).toLowerCase());
    for (const g of a.glossary) {
      assert.ok(bold.includes(g.word.toLowerCase()), `${a.id}: glossary word "${g.word}" is not bold in the text`);
      assert.ok(g.meaning.length > 5);
    }
    assert.deepEqual(bold.slice().sort(), a.glossary.map((g) => g.word.toLowerCase()).sort(), `${a.id}: every bold word is in the glossary`);
    assert.equal(a.art.length, 2);
    for (const p of a.art) {
      assert.ok(ART[a.id].includes(p.id), `${a.id}: art id ${p.id}`);
      assert.ok(Number.isInteger(p.after) && p.after >= 0 && p.after < a.paragraphs.length, `${a.id}: art ${p.id} after ${p.after}`);
      assert.ok(p.caption.length > 10);
    }
    assert.notEqual(a.art[0].id, a.art[1].id);
  });

  test(`Romans A, ${a.id}: questions`, () => {
    const qs = a.questions, text = plainText(a);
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
      assert.ok(/[.!?’]$/.test(q.evidence), `${q.id}: evidence is a whole sentence`);
      if (q.kind === 'choice') {
        assert.equal(q.options.filter((o) => o.correct).length, 1, `${q.id}: exactly one correct option`);
        const n = q.options.length;
        assert.ok(q.level === 1 ? n === 3 || n === 2 : n >= 2 && n <= 4, `${q.id}: ${n} options`);
        assert.equal(new Set(q.options.map((o) => o.text)).size, n, `${q.id}: options differ`);
      } else if (q.kind === 'typed') {
        assert.ok(q.answer && Array.isArray(q.accept), q.id);
        for (const r of [q.answer, ...q.accept]) assert.ok(check(q, r).correct, `${q.id}: "${r}" is accepted`);
      } else if (q.kind === 'order') {
        assert.equal(q.level, 2, q.id);
        assert.ok(q.items.length >= 3 && q.items.length <= 4, q.id);
        assert.equal(new Set(q.items).size, q.items.length, q.id);
      } else assert.fail(`${q.id}: unknown kind ${q.kind}`);
      assert.ok(check({ ...q, display: q.items?.map((_, i) => i) }, correctResponse(q)).correct, `${q.id}: answerable`);
    }
  });
}

test('Romans A: question ids are unique', () => {
  const ids = ROMANS_A.flatMap((a) => a.questions.map((q) => q.id));
  assert.equal(new Set(ids).size, ids.length);
});

test('Romans A: the right answer is not usually the longest option', () => {
  let n = 0, longest = 0, chance = 0;
  for (const q of ROMANS_A.flatMap((a) => a.questions).filter((q) => q.kind === 'choice')) {
    const len = q.options.map((o) => o.text.length), c = len[q.options.findIndex((o) => o.correct)];
    const maxWrong = Math.max(...len.filter((_, i) => !q.options[i].correct));
    n++; chance += 1 / len.length;
    if (c > maxWrong) longest++;
    assert.ok(!(c > maxWrong * 1.3 && c - maxWrong >= 8), `${q.id}: the right answer stands out by its length`);
  }
  assert.ok(longest / n <= chance / n + 0.12, `right answer longest in ${longest} of ${n}`);
});
