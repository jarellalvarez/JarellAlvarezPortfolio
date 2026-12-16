import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trial, FEELS } from '../src/scripts/film-physics.mjs';

test('foam keeps the wine glass standing wherever the ball lands', () => {
  for (const gx of [2, 6, 9, 11]) assert.equal(trial(FEELS.B, gx, 6).down, false, `B at ${gx}`);
});
test('springs tip the glass even from across the bed', () => {
  for (const gx of [2, 6, 9]) assert.equal(trial(FEELS.C, gx, 6).down, true, `C at ${gx}`);
});
test('hybrid only tips the glass when the ball lands close', () => {
  assert.equal(trial(FEELS.A, 3, 6).down, false);
  assert.equal(trial(FEELS.A, 11, 6).down, true);
});
test('a higher drop shakes the glass more', () => {
  assert.ok(trial(FEELS.A, 3, 6, 3, 300).shake > trial(FEELS.A, 3, 6).shake);
});
