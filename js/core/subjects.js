// Courses and their subjects. The app runs one course at a time (the current child's);
// SUBJECTS, SUBJECT_BY_ID and PLACEMENT_ORDER are filled in place by setCourse(), so modules
// that imported them see the active course. Subject order is the rotation order for new learning.

// racing, space, superheroes, dinosaurs and knights for Years 2 and 3 (the trophy, the hero suit and the big rides are earned)
const YOUNG_STARTER = ['earmuffs', 'racesuit', 'flag', 'gokart', 'spacesuit', 'saturn', 'alien', 'heroshield', 'dinohood', 'fossilhammer', 'babydino', 'armour', 'sword', 'crestshield'];

// Years 2 and 3: the Roman Legion, ten history articles that earn warriors for a battle with Carthage
// (js/core/romans.js); beating Carthage wins a legionary's kit and the Roman fort scene
const ROMANS = { prize: ['galea', 'lorica', 'scutum', 'gladius'], prizeText: 'a Roman legionary’s helmet, armour, shield and sword', scene: 'romanfort' };

// Years 2 and 3: a special history module chosen from the home page any time (its topics carry bonus: 'nightingale')
const NIGHTINGALE = {
  id: 'nightingale', subject: 'history', title: 'Florence Nightingale',
  blurb: 'The nurse who carried a lamp through the hospital at night, and changed hospitals for ever.',
  prize: ['firstaid', 'oillamp', 'goldarmour'], prizeText: 'Florence’s lantern, a first-aid kit and the golden champion armour',
};

// Year 8: the areas from her school maths report, as a front-page module (its topics carry bonus: 'focus').
// rag: the report's colour for each part, shown on the card; the parts are taught red first.
const SCHOOL_FOCUS = {
  id: 'focus', subject: 'maths', title: 'Maths from your report',
  label: 'School focus', short: 'Focus', the: 'your school focus',
  blurb: 'The ten areas from your maths report, red ones first: practise them until they are secure.',
  prize: ['goldlaurel'], prizeText: 'the golden laurel wreath, the prize of the Olympic champions',
  rag: {
    'maths.focus-pythag': 'red', 'maths.focus-reverse': 'red',
    'maths.focus-linear': 'amber', 'maths.focus-gradient': 'amber', 'maths.focus-estimate': 'amber', 'maths.focus-symmetry': 'amber', 'maths.focus-equations': 'amber', 'maths.focus-calculator': 'amber',
    'maths.focus-triangles': 'green', 'maths.focus-fractions': 'green',
  },
};

/** How a course's bonus module is named on screen ("Bonus topic", or Year 8's "School focus"). */
export function bonusWords(def) {
  return { label: def?.label || 'Bonus topic', short: def?.short || 'Bonus', the: def?.the || 'the bonus topic' };
}

export const COURSES = {
  y6: {
    id: 'y6', title: 'Year 6 to grammar school', short: 'Year 6 → 7',
    index: 'content/index.json',
    subjects: [
      { id: 'english', name: 'English', region: 'Library Cliffs', colour: '#d63d74', retention: 0.9 },
      { id: 'maths', name: 'Maths', region: 'Number Peaks', colour: '#2f74e8', retention: 0.85 },
      { id: 'history', name: 'History', region: 'Timeline River', colour: '#d97a12', retention: 0.9 },
      { id: 'geography', name: 'Geography', region: 'Explorer Coast', colour: '#0f9a6e', retention: 0.9 },
      { id: 'science', name: 'Science', region: 'Lab Lagoon', colour: '#9a48d6', retention: 0.9 },
      { id: 'latin', name: 'Latin', region: 'Forum Isle', colour: '#a16207', retention: 0.9 },
    ],
    placement: ['maths', 'english', 'geography', 'history', 'science'],
    placementCap: 24,
    minutes: 25,
    sprint: 'y6', sprintSeconds: 90,
    paper: 'ks2',
    tools: ['paper', 'typing', 'speed'],
    extra: ['latin'], // practise any time, outside the daily session
    // a special module chosen from the home page any time: its topics carry bonus: 'electricity'
    bonus: {
      id: 'electricity', subject: 'science', title: 'Electricity',
      blurb: 'Circuits, switches, conductors and circuit diagrams, with lots of worked examples. Ready for when you do it at school.',
      prize: ['lamp', 'labcoat'], prizeText: 'a desk lamp you can switch on and off, and a lab coat',
    },
    writing: true,
    readAloud: false,
    starter: ['none', 'yuzu', 'flower', 'bow', 'glasses', 'scarf', 'bird', 'chef', 'partyhat', 'earmuffs',
      // art, science, books, music, friends and wheels; then a Roman set (the helmet, armour, laurel, chariot and pony are earned)
      'beret', 'palette', 'paintbrush', 'flowercrown', 'sunhat', 'headband', 'camera', 'telescope', 'microscope', 'book', 'violin', 'cat', 'fox', 'rollerskates', 'bicycle',
      'toga', 'stola', 'scroll', 'scutum', 'gladius', 'olivebranch'],
    companions: ['capybara', 'lion', 'heroine'], // the capybara stays the default; she can choose a heroine instead
  },
  ks1: {
    id: 'ks1', title: 'Year 2 greater depth', short: 'Year 2+',
    index: 'content/index-ks1.json',
    subjects: [
      { id: 'maths', name: 'Maths', region: 'Speedway Peaks', colour: '#2f74e8', retention: 0.85 },
      { id: 'reading', name: 'Reading', region: 'Story Galaxy', colour: '#d63d74', retention: 0.9 },
      { id: 'spelling', name: 'Spelling', region: 'Hero Academy', colour: '#0f9a6e', retention: 0.9 },
      { id: 'science', name: 'Science', region: 'Planet Lab', colour: '#9a48d6', retention: 0.9 },
      { id: 'history', name: 'History', region: 'Castle Command', colour: '#d97a12', retention: 0.9 },
    ],
    placement: ['maths', 'reading', 'spelling'],
    placementCap: 14,
    minutes: 12,
    sprint: 'ks1', sprintSeconds: 60,
    paper: 'ks1',
    tools: ['paper', 'handwriting', 'typing', 'speed'],
    speedRange: [50, 30, 200], // start, slowest, fastest words a minute
    writing: true, // weekly pieces built on his reading (tools/content-src/ks1/writing.mjs)
    readAloud: true,
    young: true, sprintUp: 12, next: 'y3',
    bonus: NIGHTINGALE,
    romans: ROMANS,
    starter: ['none', 'racehelmet', 'skateboard', 'cape', 'mask', 'glasses', 'yuzu', 'bird', 'astronaut', 'scooter', 'partyhat', ...YOUNG_STARTER],
    companions: ['capybara', 'lion', 'hero'], // the lion stays the default; he can choose a boy hero instead
  },
  // Year 3 includes all of Year 2 (same subjects and item ids), so moving up keeps every card.
  // Year 2's stretch topics are core here (they carry coreIn: ['y3']); Year 4 tasters are the stretch.
  y3: {
    id: 'y3', title: 'Year 3 greater depth', short: 'Year 3+',
    index: 'content/index-y3.json',
    subjects: [
      { id: 'maths', name: 'Maths', region: 'Speedway Peaks', colour: '#2f74e8', retention: 0.85 },
      { id: 'reading', name: 'Reading', region: 'Story Galaxy', colour: '#d63d74', retention: 0.9 },
      { id: 'spelling', name: 'Spelling', region: 'Hero Academy', colour: '#0f9a6e', retention: 0.9 },
      { id: 'science', name: 'Science', region: 'Planet Lab', colour: '#9a48d6', retention: 0.9 },
      { id: 'history', name: 'History', region: 'Castle Command', colour: '#d97a12', retention: 0.9 },
    ],
    placement: ['maths', 'reading', 'spelling'],
    placementCap: 16,
    minutes: 15,
    sprint: 'y3', sprintSeconds: 60,
    paper: 'y3',
    tools: ['paper', 'handwriting', 'typing', 'speed'],
    speedRange: [70, 40, 260],
    writing: true,
    readAloud: true,
    young: true, sprintUp: 14, prev: 'ks1',
    bonus: NIGHTINGALE,
    romans: ROMANS,
    starter: ['none', 'racehelmet', 'skateboard', 'cape', 'mask', 'glasses', 'yuzu', 'bird', 'astronaut', 'scooter', 'partyhat', ...YOUNG_STARTER],
    companions: ['capybara', 'lion', 'hero'], // the lion stays the default; he can choose a boy hero instead
  },
  // Year 8 at a selective school, aiming above the top fifth: KS3 at depth with GCSE tasters,
  // Ancient Greek towards GCSE, and Greek myth as the theme (original characters, not Riordan's).
  y8: {
    id: 'y8', title: 'Year 8 grammar stretch', short: 'Year 8+',
    index: 'content/index-y8.json',
    subjects: [
      { id: 'english', name: 'English', region: 'Library of the Muses', colour: '#d63d74', retention: 0.9 },
      { id: 'maths', name: 'Maths', region: 'Pythagoras Peaks', colour: '#2f74e8', retention: 0.85 },
      { id: 'science', name: 'Science', region: 'Forge of Hephaestus', colour: '#9a48d6', retention: 0.9 },
      { id: 'history', name: 'History', region: 'Hall of Clio', colour: '#d97a12', retention: 0.9 },
      { id: 'geography', name: 'Geography', region: 'Atlas Range', colour: '#0f9a6e', retention: 0.9 },
      // Massalia (Marseille) was founded by Greek settlers around 600 BC: France's oldest city, and a Greek one
      { id: 'french', name: 'French', region: 'Harbour of Massalia', colour: '#0e7490', retention: 0.9 },
      { id: 'greek', name: 'Ancient Greek', region: 'Oracle of Delphi', colour: '#a16207', retention: 0.9 },
    ],
    placement: ['maths', 'english', 'science', 'history', 'geography', 'french'],
    placementCap: 24,
    minutes: 30,
    sprint: 'y8', sprintSeconds: 90,
    paper: null,
    tools: ['typing', 'speed'],
    extra: ['greek', 'french'], // practise any time, outside the daily session
    writing: true,
    readAloud: false,
    starter: ['none', 'glasses', 'scarf', 'bird', 'yuzu', 'flower', 'bow', 'laurel', 'corinthian', 'shield', 'owl', 'earmuffs',
      // Greek and Roman things to start with; the armour, the centurion's helmet, the cloak and the chariot are earned
      'olive', 'chiton', 'himation', 'toga', 'stola', 'aspis', 'scutum', 'dory', 'xiphos', 'gladius', 'lyre', 'scroll', 'olivebranch', 'torch'],
    companions: ['capybara', 'lion', 'heroine'], // she can keep her lion, or choose a young heroine
    bonus: SCHOOL_FOCUS,
  },
};

export const SUBJECTS = [];
export const SUBJECT_BY_ID = {};
export const PLACEMENT_ORDER = [];
export const COURSE = {};

export function setCourse(id) {
  const c = COURSES[id] || COURSES.y6;
  SUBJECTS.splice(0, SUBJECTS.length, ...c.subjects);
  for (const k of Object.keys(SUBJECT_BY_ID)) delete SUBJECT_BY_ID[k];
  for (const s of c.subjects) SUBJECT_BY_ID[s.id] = s;
  PLACEMENT_ORDER.splice(0, PLACEMENT_ORDER.length, ...c.placement);
  for (const k of Object.keys(COURSE)) delete COURSE[k];
  Object.assign(COURSE, c);
  return c;
}

setCourse('y6');

export const subjectOf = (id) => id.split('.')[0];

/** Stretch (beyond the course) in the active course: a topic can be stretch in one course and core in a later one. */
export const isStretch = (t) => t?.tier === 'stretch' && !(t.coreIn || []).includes(COURSE.id);
