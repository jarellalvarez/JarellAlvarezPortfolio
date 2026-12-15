import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseScript, align } from '../scripts/narration.mjs';

test('parseScript pins cues to the next word and numbers sentences', () => {
  const { words, cues } = parseScript('[[a]] Hi there. I said "hello."\n\n[[b]] Bye');
  assert.deepEqual(words.map(w => w.n), [0, 0, 1, 1, 1, 2]);
  assert.deepEqual(cues, [{ at: 0, do: 'a' }, { at: 5, do: 'b' }]);
});

test('align keeps heard timings and interpolates words whisper missed', () => {
  const { words } = parseScript('I ran twenty-three interviews today.');
  const heard = [{ w: 'I', s: 0, e: 0.2 }, { w: 'ran', s: 0.2, e: 0.5 }, { w: '23', s: 0.5, e: 1 }, { w: 'interviews', s: 1, e: 1.6 }, { w: 'today.', s: 1.6, e: 2 }];
  const t = align(words, heard);
  assert.deepEqual(t.map(w => [w.s, w.e]), [[0, 0.2], [0.2, 0.5], [0.5, 1], [1, 1.6], [1.6, 2]]);
});
