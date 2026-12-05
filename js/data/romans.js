// The Roman Legion's ten articles, in order (see js/core/romans.js).
import { ROMANS_A } from './romans-a.js';
import { ROMANS_B } from './romans-b.js';

export const ARTICLES = [...ROMANS_A, ...ROMANS_B].sort((a, b) => a.n - b.n);
