// The Roman Legion (#/romans): his fort and its warriors, the timeline of Rome, the ten articles
// (#/romans/<id>: read, then adaptive questions) and the battle with Carthage (#/romans/battle).
// The rules are in js/core/romans.js; the pictures in js/ui/romanart.js.

import { h, mount, rich, toast } from '../ui/dom.js';
import { icon } from '../ui/icons.js';
import { renderQuestion, sayButton } from '../ui/qtypes.js';
import { renderVisual } from '../ui/visuals.js';
import { capybaraEl, slotOf } from '../ui/capybara.js';
import { romanArt, fortSVG, battleSVG, warriorIcon } from '../ui/romanart.js';
import { check } from '../core/checkers.js';
import { COURSE } from '../core/subjects.js';
import { logReading } from '../core/writing.js';
import { ARTICLES } from '../data/romans.js';
import { legion, isDone, articlesDone, warriors, hasWon, nextArticle, newRound, nextQuestion, answer, passArticle, fight, WIN_AT, PASS_RIGHT, MAX_QUESTIONS, WARRIORS_PER_ARTICLE } from '../core/romans.js';
import * as sfx from '../platform/sfx.js';

const LEVEL_NAME = { 1: 'Find it', 2: 'Work it out', 3: 'Think deeper' };
/** replaceChildren that skips the empty parts (a plain replaceChildren would print "null"). */
const fill = (el, ...kids) => el.replaceChildren(...kids.flat().filter((k) => k != null && k !== false));
const shuffle = (list) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const counter = (n) => h('div', { class: 'legion-count' }, h('span', { class: 'legion-icon', html: warriorIcon() }), h('b', {}, String(n)), h('span', {}, ` of ${WIN_AT} warriors`));

export function romansScreen(app, arg) {
  legion(app.state);
  if (arg === 'battle') return battlePage(app);
  const a = arg && ARTICLES.find((x) => x.id === arg);
  if (a) return articlePage(app, a);
  return fortPage(app);
}

// ---------------------------------------------------------------- the fort and the timeline
function fortPage(app) {
  const { state } = app;
  const n = articlesDone(state), w = warriors(state), next = nextArticle(state, ARTICLES), won = hasWon(state);
  mount(app.root,
    h('div', { class: 'topbar' }, h('button', { class: 'btn-icon', 'aria-label': 'Back', onclick: () => app.go('#/home') }, icon('back')), h('h1', {}, 'The Roman Legion')),
    h('section', { class: 'legion-hero card' },
      h('div', { class: 'legion-fort', html: fortSVG({ filled: n }) }),
      counter(w),
      h('p', { class: 'muted center' }, won ? 'Carthage is beaten! Your legion is victorious. Read any article again whenever you like.'
        : w >= WIN_AT ? 'Your legion is ready: 100 warriors! March on Carthage.'
          : `Read an article and answer its questions to march 10 more warriors into your fort. You need ${WIN_AT} to beat Carthage.`),
      h('div', { class: 'legion-actions' },
        next ? h('button', { class: 'btn-primary', onclick: () => app.go(`#/romans/${next.id}`) }, icon('book'), ` Read: ${next.title}`) : null,
        h('button', { class: w >= WIN_AT && !won ? 'btn-primary' : 'btn-ghost', onclick: () => app.go('#/romans/battle') }, icon('flag'), ' March on Carthage'))),
    h('div', { class: 'section-title' }, h('h2', {}, 'The story of Rome'), h('span', { class: 'muted small' }, `${n} of ${ARTICLES.length} read`)),
    h('ol', { class: 'legion-timeline' }, ARTICLES.map((a) => {
      const done = isDone(state, a.id), isNext = next?.id === a.id;
      return h('li', { class: `lt-item${done ? ' done' : ''}${isNext ? ' next' : ''}` },
        h('button', { type: 'button', class: 'lt-btn', onclick: () => app.go(`#/romans/${a.id}`) },
          h('span', { class: 'lt-date' }, a.date || ''),
          h('span', { class: 'lt-dot', 'aria-hidden': 'true' }, done ? icon('check') : String(a.n)),
          h('span', { class: 'lt-txt' }, h('strong', {}, a.title), h('span', { class: 'muted small' }, done ? `✓ ${WARRIORS_PER_ARTICLE} warriors joined · ${a.event || ''}` : a.teaser || ''))));
    })));
}

// ---------------------------------------------------------------- an article: read, then questions
function articlePage(app, a) {
  const { state } = app;
  const today = app.today();
  const root = h('div', { class: 'legion-article' });
  const started = Date.now();
  mount(app.root,
    h('div', { class: 'topbar' }, h('button', { class: 'btn-icon', 'aria-label': 'Back to the fort', onclick: () => app.go('#/romans') }, icon('back')), h('h1', {}, 'The Roman Legion')),
    root);
  const read = () => { readView(app, a, root, () => quiz()); window.scrollTo(0, 0); };
  const quiz = () => quizView(app, a, root, newRound(state, a), { started, read, today });
  read();
}

/** The glossary words, tappable for their meaning; the rest of the paragraph as rich text. */
function paragraph(text, glossary) {
  const p = h('p', { class: 'article-p' });
  const parts = text.split(/(\*\*[^*]+\*\*)/);
  for (const part of parts) {
    const m = /^\*\*([^*]+)\*\*$/.exec(part);
    if (!m) { if (part) p.append(...rich('span', part).childNodes); continue; }
    const g = glossary.find((x) => x.word.toLowerCase() === m[1].toLowerCase());
    p.append(g ? h('button', { type: 'button', class: 'gloss', title: g.meaning, onclick: () => toast(`${g.word}: ${g.meaning}`) }, m[1]) : h('strong', {}, m[1]));
  }
  return p;
}

function readView(app, a, root, onDone) {
  const done = isDone(app.state, a.id);
  const art = (i) => (a.art || []).filter((x) => x.after === i).map((x) => h('figure', { class: 'article-art' }, h('div', { html: romanArt(x.id) }), x.caption ? h('figcaption', {}, x.caption) : null));
  fill(root, 
    h('div', { class: 'eyebrow' }, `Article ${a.n} of ${ARTICLES.length}${a.date ? ` · ${a.date}` : ''}`),
    h('h2', { class: 'article-title' }, a.title),
    a.teaser ? h('p', { class: 'article-teaser' }, a.teaser) : null,
    done ? h('p', { class: 'chip legion-done' }, `✓ Passed: your ${WARRIORS_PER_ARTICLE} warriors are in the fort. Read it again for practice.`) : null,
    h('p', { class: 'muted small' }, 'Tap a dotted word to see what it means.'),
    ...a.paragraphs.flatMap((t, i) => [h('div', { class: 'article-row' }, sayButton(t.replace(/\*\*/g, ''), 'Read this part to me'), paragraph(t, a.glossary || [])), ...art(i)]),
    a.fact ? h('aside', { class: 'article-fact' }, rich('p', a.fact)) : null,
    a.year != null ? h('div', { class: 'article-when' }, h('h3', {}, 'When did it happen?'),
      renderVisual({ kind: 'timeline', from: -800, to: 450, events: [[-753, 'Rome begins'], ...(a.year !== -753 ? [[a.year, a.date]] : []), [410, 'Romans leave Britain']].filter(([y], i, all) => all.findIndex(([z]) => z === y) === i).sort((x, y) => x[0] - y[0]), mark: a.date })) : null,
    h('button', { class: 'btn-primary btn-big legion-go', onclick: onDone }, icon('star'), ' I’ve read it: questions!'));
}

/** A question as the app's renderer wants it: options shuffled, order items scrambled. */
function prepare(q) {
  if (q.kind === 'choice') return { ...q, options: shuffle(q.options) };
  if (q.kind === 'order') {
    let display = shuffle(q.items.map((_, i) => i));
    if (display.every((v, i) => v === i)) display = display.reverse();
    return { ...q, display };
  }
  return { ...q };
}

async function quizView(app, a, root, round, ctx) {
  const { state } = app;
  const q = nextQuestion(state, a, round);
  if (!q) return retryView(app, a, root, round, ctx);
  const shown = prepare(q);
  const checkBtn = h('button', { class: 'btn-primary btn-big', disabled: true }, 'Check');
  const shields = h('div', { class: 'legion-shields', 'aria-label': `${round.right} of ${PASS_RIGHT} right` },
    Array.from({ length: PASS_RIGHT }, (_, i) => h('span', { class: `shield${i < round.right ? ' on' : ''}`, 'aria-hidden': 'true' })));
  const view = await renderQuestion(shown, { onChange: (ok) => (checkBtn.disabled = !ok), settings: { ...state.settings, readAloud: COURSE.readAloud } });
  const fb = h('div', {});
  fill(root, 
    h('div', { class: 'legion-qhead' }, shields, h('span', { class: `chip lvl lvl-${q.level}` }, LEVEL_NAME[q.level] || ''),
      h('span', { class: 'muted small' }, `Question ${round.asked.length + 1} of up to ${MAX_QUESTIONS}`)),
    h('p', { class: 'muted small' }, `${a.title}: get ${PASS_RIGHT} right to win ${WARRIORS_PER_ARTICLE} warriors.`),
    view.el, fb, checkBtn);
  view.focus?.();
  checkBtn.onclick = () => {
    const res = check(shown, view.getResponse());
    view.showResult(res);
    const status = answer(state, a, round, q, res.correct);
    app.save();
    if (res.correct) sfx.chime?.();
    fill(fb, h('div', { class: `feedback ${res.correct ? 'good' : 'bad'}` },
      h('h3', {}, res.correct ? (q.level < 3 && round.level > q.level ? 'Right! Next one is harder.' : 'Right!') : 'Not quite'),
      res.message ? h('p', {}, res.message) : null,
      !res.correct && q.kind === 'typed' ? h('p', {}, 'The answer: ', h('strong', {}, q.answer)) : null,
      q.explain ? rich('p', q.explain) : null,
      !res.correct && q.evidence ? h('blockquote', { class: 'evidence' }, h('span', { class: 'muted small' }, 'Look back in the article: '), q.evidence) : null));
    checkBtn.textContent = status === 'going' ? 'Next question' : status === 'passed' ? 'See your warriors!' : 'Next';
    checkBtn.disabled = false;
    checkBtn.onclick = () => {
      if (status === 'passed') return passedView(app, a, root, round, ctx);
      if (status === 'retry') return retryView(app, a, root, round, ctx);
      quizView(app, a, root, round, ctx);
      window.scrollTo(0, 0);
    };
  };
}

function passedView(app, a, root, round, ctx) {
  const { state } = app;
  const before = articlesDone(state);
  const gained = passArticle(state, a, ctx.today);
  // the reading counts in his reading log (time on the article and its questions, sensibly capped)
  const minutes = Math.max(2, Math.min(15, Math.round((Date.now() - ctx.started) / 60000)));
  if (gained) logReading(state, minutes, ctx.today, { title: `Roman Legion: ${a.title}` });
  app.save();
  sfx.fanfare?.();
  const w = warriors(state), next = nextArticle(state, ARTICLES);
  const fort = h('div', { class: 'legion-fort grow', html: fortSVG({ filled: gained ? before : articlesDone(state) }) });
  if (gained) setTimeout(() => { fort.innerHTML = fortSVG({ filled: articlesDone(state) }); fort.classList.add('arrived'); }, 700);
  fill(root, 
    h('div', { class: 'center' },
      h('div', { class: 'eyebrow' }, `${round.right} right out of ${round.asked.length}`),
      h('h2', {}, gained ? `+${WARRIORS_PER_ARTICLE} warriors!` : 'Well read!'),
      h('p', {}, gained ? `Ten more warriors march into your fort.${w >= WIN_AT ? ' Your legion is complete: 100 warriors!' : ` You need ${WIN_AT - w} more to beat Carthage.`}` : `You had already passed “${a.title}”, so your warriors were already in the fort. Great practice!`),
      fort, counter(w),
      h('div', { class: 'legion-actions' },
        w >= WIN_AT && !hasWon(state) ? h('button', { class: 'btn-primary btn-big', onclick: () => app.go('#/romans/battle') }, icon('flag'), ' March on Carthage!') : null,
        next ? h('button', { class: w >= WIN_AT ? 'btn-ghost' : 'btn-primary', onclick: () => app.go(`#/romans/${next.id}`) }, icon('book'), ` Next: ${next.title}`) : null,
        h('button', { class: 'btn-ghost', onclick: () => app.go('#/romans') }, 'Back to the fort'))));
  window.scrollTo(0, 0);
}

function retryView(app, a, root, round, ctx) {
  fill(root, h('div', { class: 'center' },
    h('h2', {}, 'Nearly there!'),
    h('p', {}, `You got ${round.right} right. Read “${a.title}” again, then try some new questions. Your ${WARRIORS_PER_ARTICLE} warriors are waiting, and nothing is lost.`),
    h('div', { class: 'legion-actions' },
      h('button', { class: 'btn-primary btn-big', onclick: () => ctx.read() }, icon('book'), ' Read it again'),
      h('button', { class: 'btn-ghost', onclick: () => app.go('#/romans') }, 'Back to the fort'))));
  window.scrollTo(0, 0);
}

// ---------------------------------------------------------------- the battle with Carthage
function battlePage(app) {
  const { state } = app;
  const w = warriors(state);
  const field = h('div', { class: 'legion-battle', html: battleSVG({ romans: w, phase: 'ready' }) });
  const out = h('div', { class: 'center' });
  const charge = h('button', { class: 'btn-primary btn-big' }, icon('flag'), ' Charge!');
  charge.onclick = () => {
    const r = fight(state, app.today());
    app.save();
    charge.remove();
    field.innerHTML = battleSVG({ romans: w, phase: r.won ? 'won' : 'held' });
    if (r.won) {
      sfx.fanfare?.();
      const prize = COURSE.romans?.prize || [];
      const c = state.profile?.companion || {};
      const wear = { ...(c.wear || {}) };
      for (const id of prize) wear[slotOf(id)] = id;
      fill(out, 
        h('h2', {}, 'Victory! Carthage is beaten!'),
        h('p', {}, `Your ${w} warriors stood shoulder to shoulder, shields locked, and the Carthaginians retreated. Rome has won!`),
        r.first && prize.length ? h('div', { class: 'legion-prize' },
          h('div', { class: 'capy', style: { maxWidth: '200px', margin: '0 auto' } }, capybaraEl({ ...c, wear, mood: 'happy' }, 'capy bob')),
          h('p', {}, `You won ${COURSE.romans.prizeText}, and the Roman fort to stand in!`),
          h('button', { class: 'btn-primary', onclick: () => { state.profile.companion = { ...c, wear, accessory: prize.at(-1) }; app.save(); app.go('#/progress/badges'); } }, `Put them on ${c.name || 'your companion'}`)) : null,
        h('p', { class: 'muted small' }, 'In real history, Rome and Carthage fought three long wars. Rome won the last one in 146 BC.'),
        h('button', { class: 'btn-ghost', onclick: () => app.go('#/romans') }, 'Back to the fort'));
    } else {
      fill(out, 
        h('h2', {}, 'The Carthaginians stand firm!'),
        h('p', {}, `Your ${w} brave warriors held their ground, but Carthage has 100 soldiers and war elephants. You need ${r.need} more warriors: read ${r.articlesLeft} more article${r.articlesLeft === 1 ? '' : 's'} and try again. No warriors were lost.`),
        h('div', { class: 'legion-actions' },
          nextArticle(state, ARTICLES) ? h('button', { class: 'btn-primary', onclick: () => app.go(`#/romans/${nextArticle(state, ARTICLES).id}`) }, icon('book'), ' Read the next article') : null,
          h('button', { class: 'btn-ghost', onclick: () => app.go('#/romans') }, 'Back to the fort')));
    }
  };
  out.append(h('p', {}, `Your legion: `, h('strong', {}, `${w} warriors`), `. Carthage: `, h('strong', {}, '100 soldiers and 3 war elephants'), '.'), charge);
  mount(app.root,
    h('div', { class: 'topbar' }, h('button', { class: 'btn-icon', 'aria-label': 'Back to the fort', onclick: () => app.go('#/romans') }, icon('back')), h('h1', {}, 'Rome against Carthage')),
    field, out);
}

// ---------------------------------------------------------------- the home page card
export function legionCard(app) {
  if (!COURSE.romans || !ARTICLES.length) return null;
  const { state } = app;
  const w = warriors(state), next = nextArticle(state, ARTICLES), won = hasWon(state);
  return h('section', { class: 'legion-card card', 'aria-label': 'The Roman Legion' },
    h('div', { class: 'legion-card-fort', 'aria-hidden': 'true', html: fortSVG({ filled: articlesDone(state), labels: false }) }),
    h('div', { class: 'legion-card-txt' },
      h('div', { class: 'eyebrow' }, 'Roman Legion'),
      h('h2', {}, won ? 'Carthage is beaten!' : `${w} of ${WIN_AT} warriors`),
      h('p', { class: 'muted small' }, won ? 'Your legion won. Read the articles again any time.' : w >= WIN_AT ? 'Your legion is ready. March on Carthage!' : `Next: ${next?.title}. Read it and answer the questions for 10 more warriors.`),
      h('button', { class: 'btn-primary', onclick: () => app.go(w >= WIN_AT && !won ? '#/romans/battle' : '#/romans') }, icon(w >= WIN_AT && !won ? 'flag' : 'book'), w >= WIN_AT && !won ? ' To battle!' : ' Open the fort')));
}
