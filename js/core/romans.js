// The Roman Legion (Years 2 and 3): ten history articles about Rome, each read and then checked
// with adaptive questions. Every article passed adds 10 warriors to his fort (fixed, never random);
// he can march them against Carthage any time, and wins once he has all 100. A lost battle costs
// nothing. Articles live in js/data/romans-*.js; the screens are js/screens/romans.js.
//
// Adaptive questioning: each article has questions at three levels (1 find it in the text,
// 2 work it out, 3 think deeper). A round starts at level 1, goes up a level after a right answer
// and down after a wrong one (when the article's sentence with the answer is shown). Six right
// answers within ten questions passes the article; if that can no longer happen, the round ends
// early and he reads the article again and tries a fresh round.

export const WARRIORS_PER_ARTICLE = 10;
export const WIN_AT = 100;
export const PASS_RIGHT = 6;
export const MAX_QUESTIONS = 10;

/** The module's saved state (older saves gain it on first use). */
export function legion(state) {
  const r = (state.romans ||= {});
  r.done ||= {}; // articleId -> day first passed
  r.seen ||= {}; // articleId -> question ids asked before, so a new round prefers fresh ones
  r.rounds ||= {}; // articleId -> rounds tried
  r.battles ||= []; // { day, romans, won }
  if (r.won === undefined) r.won = null; // day of the first victory
  return r;
}

export const isDone = (state, id) => state.romans?.done?.[id] != null;
export const articlesDone = (state) => Object.keys(state.romans?.done || {}).length;
export const warriors = (state) => Math.min(WIN_AT, articlesDone(state) * WARRIORS_PER_ARTICLE);
export const hasWon = (state) => state.romans?.won != null;

/** The first article not yet passed, in order (or null when all are done). */
export const nextArticle = (state, articles) => articles.find((a) => !isDone(state, a.id)) || null;

/** A fresh round of questions for an article. */
export function newRound(state, article) {
  const L = legion(state);
  L.rounds[article.id] = (L.rounds[article.id] || 0) + 1;
  return { articleId: article.id, level: 1, asked: [], right: 0, wrong: 0, results: [], status: 'going' };
}

/**
 * The next question: one not yet asked this round at the round's level, preferring ones not asked
 * in earlier rounds; if the level has run out, the nearest level that has one.
 */
export function nextQuestion(state, article, round, rng = Math.random) {
  const seen = new Set(state.romans?.seen?.[article.id] || []);
  const open = article.questions.filter((q) => !round.asked.includes(q.id));
  if (!open.length) return null;
  const byDistance = [0, 1, -1, 2, -2];
  for (const d of byDistance) {
    const level = round.level + d;
    const here = open.filter((q) => q.level === level);
    if (!here.length) continue;
    const fresh = here.filter((q) => !seen.has(q.id));
    const pool = fresh.length ? fresh : here;
    return pool[Math.floor(rng() * pool.length)];
  }
  return open[0];
}

/** Record an answer; returns the round's status: 'going', 'passed' or 'retry'. */
export function answer(state, article, round, q, correct) {
  const L = legion(state);
  round.asked.push(q.id);
  round.results.push({ id: q.id, level: q.level, correct: !!correct });
  (L.seen[article.id] ||= []).includes(q.id) || L.seen[article.id].push(q.id);
  if (correct) { round.right++; round.level = Math.min(3, round.level + 1); }
  else { round.wrong++; round.level = Math.max(1, round.level - 1); }
  const left = MAX_QUESTIONS - round.asked.length;
  if (round.right >= PASS_RIGHT) round.status = 'passed';
  else if (round.right + left < PASS_RIGHT || !article.questions.some((x) => !round.asked.includes(x.id))) round.status = 'retry';
  return round.status;
}

/** An article passed: 10 more warriors the first time (passing it again is practice). */
export function passArticle(state, article, today) {
  const L = legion(state);
  if (L.done[article.id] != null) return 0;
  L.done[article.id] = today;
  return WARRIORS_PER_ARTICLE;
}

/** March on Carthage: won only with the full 100. A lost battle costs nothing. */
export function fight(state, today) {
  const L = legion(state);
  const romans = warriors(state);
  const won = romans >= WIN_AT;
  L.battles.push({ day: today, romans, won });
  if (L.battles.length > 50) L.battles.splice(0, L.battles.length - 50);
  const first = won && L.won == null;
  if (won && L.won == null) L.won = today;
  return { won, first, romans, need: Math.max(0, WIN_AT - romans), articlesLeft: Math.ceil(Math.max(0, WIN_AT - romans) / WARRIORS_PER_ARTICLE) };
}

/** The prize for beating Carthage (accessories), once won. */
export const legionPrize = (state, course) => (hasWon(state) && course.romans ? course.romans.prize : []);

/** Words in an article's text (for the reading log and the tests). */
export const articleWords = (a) => a.paragraphs.join(' ').replace(/\*\*/g, '').split(/\s+/).filter(Boolean).length;
