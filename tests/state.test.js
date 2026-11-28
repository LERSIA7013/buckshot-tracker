// 由IRATA开发
import test from 'node:test';
import assert from 'node:assert/strict';
import { cloneGame, createGame, fireShell, getProbability, invertShell, revealShell } from '../src/state.js';

test('creates one unknown slot per shell and keeps remaining counts', () => {
  const game = createGame(2, 1);

  assert.equal(game.total, 3);
  assert.equal(game.currentIndex, 0);
  assert.equal(game.remainingLive, 2);
  assert.equal(game.remainingBlank, 1);
  assert.deepEqual(game.slots, ['unknown', 'unknown', 'unknown']);
  assert.equal(game.currentInverted, false);
});

test('accepts a load with ten shells', () => {
  const game = createGame(6, 4);

  assert.equal(game.total, 10);
  assert.equal(game.slots.length, 10);
});

test('rejects a load with no shells or more than ten shells', () => {
  assert.throws(() => createGame(0, 0), /between 1 and 10/);
  assert.throws(() => createGame(6, 5), /between 1 and 10/);
});

test('records a live shell, consumes it, and advances to the next slot', () => {
  const game = createGame(2, 1);
  const next = fireShell(game, 'live');

  assert.equal(next.currentIndex, 1);
  assert.equal(next.remainingLive, 1);
  assert.equal(next.remainingBlank, 1);
  assert.deepEqual(next.slots, ['live', 'unknown', 'unknown']);
  assert.equal(game.currentIndex, 0);
  assert.equal(game.remainingLive, 2);
});

test('records a blank shell without changing the live-shell count', () => {
  const game = createGame(2, 1);
  const next = fireShell(game, 'blank');

  assert.equal(next.currentIndex, 1);
  assert.equal(next.remainingLive, 2);
  assert.equal(next.remainingBlank, 0);
  assert.deepEqual(next.slots, ['blank', 'unknown', 'unknown']);
});

test('rejects firing a type that contradicts the current revealed shell', () => {
  const game = createGame(2, 1);
  game.slots[0] = 'live';

  assert.throws(() => fireShell(game, 'blank'), /revealed as live/);
  assert.equal(game.currentIndex, 0);
  assert.equal(game.remainingLive, 2);
});

test('phone reveal marks a future slot without consuming or advancing', () => {
  const game = createGame(2, 1);
  const next = revealShell(game, 3, 'blank');

  assert.equal(next.currentIndex, 0);
  assert.equal(next.remainingLive, 2);
  assert.equal(next.remainingBlank, 1);
  assert.deepEqual(next.slots, ['unknown', 'unknown', 'blank']);
  assert.deepEqual(game.slots, ['unknown', 'unknown', 'unknown']);
});

test('phone reveal rejects positions outside the remaining shell sequence', () => {
  const game = createGame(2, 1);

  assert.throws(() => revealShell(game, 0, 'live'), /position/);
  assert.throws(() => revealShell(game, 4, 'live'), /position/);
});

test('phone reveal rejects an unknown shell type', () => {
  const game = createGame(2, 1);

  assert.throws(() => revealShell(game, 1, 'green'), /type/);
  assert.deepEqual(game.slots, ['unknown', 'unknown', 'unknown']);
});

test('phone reveal cannot overwrite a known shell with a different type', () => {
  const game = revealShell(createGame(2, 1), 3, 'live');

  assert.throws(() => revealShell(game, 3, 'blank'), /already/);
  assert.equal(game.slots[2], 'live');
});

test('inverter flips a known live current shell to blank and swaps counts', () => {
  const game = revealShell(createGame(2, 1), 1, 'live');
  const next = invertShell(game);

  assert.equal(next.currentIndex, 0);
  assert.equal(next.remainingLive, 1);
  assert.equal(next.remainingBlank, 2);
  assert.deepEqual(next.slots, ['blank', 'unknown', 'unknown']);
  assert.equal(next.currentInverted, false);
  assert.equal(game.slots[0], 'live');
});

test('inverter flips a known blank current shell to live and swaps counts', () => {
  const game = revealShell(createGame(2, 1), 1, 'blank');
  const next = invertShell(game);

  assert.equal(next.currentIndex, 0);
  assert.equal(next.remainingLive, 3);
  assert.equal(next.remainingBlank, 0);
  assert.deepEqual(next.slots, ['live', 'unknown', 'unknown']);
  assert.equal(next.currentInverted, false);
});

test('inverter marks an unknown mixed current shell as inverted without changing counts', () => {
  const game = createGame(2, 1);
  const next = invertShell(game);

  assert.equal(next.currentIndex, 0);
  assert.equal(next.remainingLive, 2);
  assert.equal(next.remainingBlank, 1);
  assert.deepEqual(next.slots, ['unknown', 'unknown', 'unknown']);
  assert.equal(next.currentInverted, true);
  assert.equal(game.currentInverted, false);
});

test('inverter resolves an unknown all-live load to a blank current shell', () => {
  const next = invertShell(createGame(3, 0));

  assert.equal(next.remainingLive, 2);
  assert.equal(next.remainingBlank, 1);
  assert.deepEqual(next.slots, ['blank', 'unknown', 'unknown']);
  assert.equal(next.currentInverted, false);
});

test('inverter resolves an unknown all-blank load to a live current shell', () => {
  const next = invertShell(createGame(0, 3));

  assert.equal(next.remainingLive, 1);
  assert.equal(next.remainingBlank, 2);
  assert.deepEqual(next.slots, ['live', 'unknown', 'unknown']);
  assert.equal(next.currentInverted, false);
});

test('using the inverter twice restores an unknown mixed current shell', () => {
  const once = invertShell(createGame(2, 1));
  const twice = invertShell(once);

  assert.equal(twice.remainingLive, 2);
  assert.equal(twice.remainingBlank, 1);
  assert.deepEqual(twice.slots, ['unknown', 'unknown', 'unknown']);
  assert.equal(twice.currentInverted, false);
});

test('firing a live shell after unknown inversion consumes the original blank count', () => {
  const game = invertShell(createGame(2, 1));
  const next = fireShell(game, 'live');

  assert.equal(next.currentIndex, 1);
  assert.equal(next.remainingLive, 2);
  assert.equal(next.remainingBlank, 0);
  assert.deepEqual(next.slots, ['live', 'unknown', 'unknown']);
  assert.equal(next.currentInverted, false);
});

test('firing a blank shell after unknown inversion consumes the original live count', () => {
  const game = invertShell(createGame(2, 1));
  const next = fireShell(game, 'blank');

  assert.equal(next.currentIndex, 1);
  assert.equal(next.remainingLive, 1);
  assert.equal(next.remainingBlank, 1);
  assert.deepEqual(next.slots, ['blank', 'unknown', 'unknown']);
  assert.equal(next.currentInverted, false);
});

test('phone reveal resolves the current shell after unknown inversion', () => {
  const game = invertShell(createGame(2, 1));
  const next = revealShell(game, 1, 'live');

  assert.equal(next.remainingLive, 3);
  assert.equal(next.remainingBlank, 0);
  assert.deepEqual(next.slots, ['live', 'unknown', 'unknown']);
  assert.equal(next.currentInverted, false);
});

test('probability swaps the live and blank ratios after unknown inversion', () => {
  const probability = getProbability(invertShell(createGame(2, 1)));

  assert.ok(Math.abs(probability.live - 1 / 3) < 0.000001);
  assert.ok(Math.abs(probability.blank - 2 / 3) < 0.000001);
});

test('probability after unknown inversion accounts for revealed future shells', () => {
  const game = revealShell(invertShell(createGame(2, 1)), 3, 'live');
  const probability = getProbability(game);

  assert.ok(Math.abs(probability.live - 0.5) < 0.000001);
  assert.ok(Math.abs(probability.blank - 0.5) < 0.000001);
});

test('probability starts from the live-to-total shell ratio', () => {
  const probability = getProbability(createGame(2, 1));

  assert.ok(Math.abs(probability.live - 2 / 3) < 0.000001);
  assert.ok(Math.abs(probability.blank - 1 / 3) < 0.000001);
});

test('probability is certain when the current shell has been revealed', () => {
  const game = revealShell(createGame(2, 1), 1, 'live');
  const probability = getProbability(game);

  assert.equal(probability.live, 1);
  assert.equal(probability.blank, 0);
});

test('a revealed future shell changes the next-shell probability', () => {
  const game = revealShell(createGame(2, 1), 3, 'live');
  const probability = getProbability(game);

  assert.equal(probability.live, 0.5);
  assert.equal(probability.blank, 0.5);
});

test('probability is unavailable after every shell has been recorded', () => {
  const game = fireShell(fireShell(createGame(1, 1), 'live'), 'blank');

  assert.equal(getProbability(game), null);
});

test('cloned game state does not share its slot array', () => {
  const game = createGame(2, 1);
  const clone = cloneGame(game);
  clone.slots[0] = 'live';

  assert.equal(game.slots[0], 'unknown');
  assert.equal(clone.slots[0], 'live');
});
