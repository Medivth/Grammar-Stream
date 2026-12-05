// The Roman Legion's pictures (js/ui/romanart.js): every article picture draws, the fort fills
// barrack by barrack, the battle shows his warriors against Carthage in each phase, and the fort
// scene is a reward scene.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { romanArt, ART_IDS, fortSVG, battleSVG, warriorIcon } from '../js/ui/romanart.js';
import { SCENES, SCENE_BY_ID, REWARD_SCENES, sceneSVG } from '../js/ui/scenes.js';

// the art ids the articles may use (the shared brief's art contract)
const IDS = ['wolf-twins', 'seven-hills', 'senate', 'eagle-standard', 'legionary', 'testudo', 'med-map', 'alps-elephants', 'caesar', 'ships-cliffs',
  'claudius-elephant', 'road-building', 'boudica-chariot', 'britain-map', 'hadrians-wall', 'writing-tablet', 'baths', 'mosaic', 'aqueduct', 'months'];

/** Tags balance, attributes are quoted, and no number came out as NaN or undefined. */
function svgErrors(svg) {
  const errs = [];
  if (/NaN|undefined|Infinity|\[object/.test(svg)) errs.push('NaN or undefined in the markup');
  if (!svg.startsWith('<svg') || !svg.endsWith('</svg>')) errs.push('not one <svg> element');
  if (!/role="img"/.test(svg) || !/aria-label="[^"]{6,}"/.test(svg)) errs.push('no role or label');
  const stack = [];
  for (const [tag, close, name, attrs, self] of svg.matchAll(/<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g)) {
    if (/=\s*[^"\s]/.test(attrs.replace(/="[^"]*"/g, ''))) errs.push(`unquoted attribute in ${tag}`);
    if (close) { if (stack.pop() !== name) errs.push(`unbalanced </${name}>`); } else if (!self) stack.push(name);
  }
  if (stack.length) errs.push(`unclosed ${stack.join(', ')}`);
  return errs;
}
const count = (s, needle) => s.split(needle).length - 1;
// a mark each figure draws once: a Roman's javelin tip, a Carthaginian's spear tip, an elephant's tusk
const ROMAN = 'M-4.5 -31 l-1.6 6 h3.2z', CARTHAGINIAN = 'M-4.5 -36 l-1.8 6 h3.6z', ELEPHANT = 'M29 -24 q6 2.5 8 -1.5';

test('every article picture draws as a 320 × 200 SVG, the same each time', () => {
  assert.deepEqual([...ART_IDS].sort(), [...IDS].sort());
  for (const id of IDS) {
    const svg = romanArt(id);
    assert.deepEqual(svgErrors(svg), [], id);
    assert.match(svg, /viewBox="0 0 320 200"/, id);
    assert.equal(svg, romanArt(id), `${id} draws the same every time`);
    assert.ok(svg.length < 60000, `${id} is ${svg.length} characters`);
  }
  assert.equal(romanArt('nowhere'), '');
  // words only on the labelled diagrams
  const worded = IDS.filter((id) => /<text/.test(romanArt(id)));
  assert.deepEqual(worded.sort(), ['britain-map', 'eagle-standard', 'legionary', 'med-map', 'months', 'road-building'].sort());
  for (const w of ['helmet', 'armour', 'shield', 'sword', 'javelin', 'sandals']) assert.match(romanArt('legionary'), new RegExp(`>${w}<`));
  for (const w of ['Rome', 'Carthage', 'Spain', 'the Alps', 'Mediterranean Sea']) assert.match(romanArt('med-map'), new RegExp(`>${w}<`));
  for (const w of ['Colchester', 'London', 'St Albans']) assert.match(romanArt('britain-map'), new RegExp(`>${w}<`));
  for (const w of ['July', 'August']) assert.match(romanArt('months'), new RegExp(`>${w}<`));
});

test('the articles use only pictures that exist', async () => {
  const a = await import('../js/data/romans-a.js').catch(() => ({}));
  const b = await import('../js/data/romans-b.js').catch(() => ({}));
  for (const art of [...(a.ROMANS_A || []), ...(b.ROMANS_B || [])]) for (const x of art.art || []) assert.ok(ART_IDS.includes(x.id), `${art.id}: ${x.id}`);
});

test('the fort fills one barrack block (ten warriors) at a time', () => {
  for (let filled = 0; filled <= 10; filled++) {
    const svg = fortSVG({ filled });
    assert.deepEqual(svgErrors(svg), [], `filled ${filled}`);
    assert.equal(count(svg, ROMAN), filled * 10, `filled ${filled}: ${filled * 10} warriors`);
    assert.match(svg, new RegExp(`${filled * 10} warriors`));
    for (const w of ['Headquarters', 'Commander’s house', 'Granaries', 'Barracks', 'Main gate']) assert.ok(svg.includes(`>${w}<`), w);
  }
  assert.equal(count(fortSVG({ filled: 14 }), ROMAN), 100, 'never more than ten blocks');
  assert.equal(count(fortSVG({ filled: -2 }), ROMAN), 0);
  assert.equal(count(fortSVG({}), ROMAN), 0);
  assert.ok(!/<text/.test(fortSVG({ filled: 3, labels: false })), 'a thumbnail has no labels');
});

test('the battle: one Roman for every 5 warriors against 100 Carthaginians and three elephants', () => {
  for (const phase of ['ready', 'held', 'won']) for (const romans of [0, 5, 10, 33, 50, 90, 100, 130]) {
    const svg = battleSVG({ romans, phase });
    assert.deepEqual(svgErrors(svg), [], `${phase} ${romans}`);
    // his figures, plus the eagle-bearer
    assert.equal(count(svg, ROMAN), Math.min(20, Math.ceil(romans / 5)) + 1, `${phase} ${romans}`);
    assert.equal(count(svg, CARTHAGINIAN), 20, 'Carthage: 100 soldiers at the same scale');
    assert.equal(count(svg, ELEPHANT), 3, 'and three elephants');
    assert.ok(!/<text/.test(svg));
  }
  assert.match(battleSVG({ romans: 100, phase: 'won' }), /Rome wins/);
  assert.match(battleSVG({ romans: 60, phase: 'held' }), /stand firm/);
  assert.match(battleSVG({ romans: 40 }), /40 Roman warriors/);
  assert.notEqual(battleSVG({ romans: 60, phase: 'held' }), battleSVG({ romans: 60, phase: 'ready' }));
});

test('the warrior icon and the Roman fort scene', () => {
  assert.deepEqual(svgErrors(warriorIcon()), []);
  assert.ok(SCENE_BY_ID.romanfort, 'the fort is a scene');
  assert.ok(REWARD_SCENES.includes('romanfort'), 'won, not unlocked by badges');
  assert.equal(SCENES.filter((s) => s.id === 'romanfort').length, 1);
  const svg = sceneSVG('romanfort', { species: 'lion', name: 'Leo', wear: { head: 'galea', body: 'lorica', hand: 'scutum', hold: 'gladius' } });
  assert.match(svg, /aria-label="Leo in the roman fort"/);
  assert.ok(!/<text/.test(sceneSVG('romanfort')));
});
