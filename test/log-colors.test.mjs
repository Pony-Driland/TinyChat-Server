import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  COLOR_FLAGS,
  NO_COLOR_FLAGS,
  isLogColorsEnabled,
  stripLogColorFlags,
} from '../src/api/logColors.js';

test('log colors', async (t) => {
  await t.test('is enabled by default', () => {
    assert.equal(isLogColorsEnabled([], {}), true);
  });

  await t.test('is disabled by --no-color', () => {
    assert.equal(isLogColorsEnabled(['--no-color'], {}), false);
  });

  await t.test('can be forced back on with --color', () => {
    assert.equal(isLogColorsEnabled(['--no-color', '--color'], {}), true);
    assert.equal(isLogColorsEnabled(['--color', '--no-color'], {}), false);
  });

  await t.test('is disabled by the NO_COLOR environment variable', () => {
    assert.equal(isLogColorsEnabled([], { NO_COLOR: '1' }), false);
  });

  await t.test('--color wins over NO_COLOR', () => {
    assert.equal(isLogColorsEnabled(['--color'], { NO_COLOR: '1' }), true);
  });

  await t.test('ignores unrelated arguments', () => {
    assert.equal(isLogColorsEnabled(['--set', 'server.port=8080'], {}), true);
  });

  await t.test('rejects a non-array argv', () => {
    assert.throws(() => isLogColorsEnabled('--no-color'), TypeError);
    assert.throws(() => stripLogColorFlags('--no-color'), TypeError);
  });

  await t.test('exposes the accepted flags', () => {
    assert.ok(COLOR_FLAGS.includes('--color'));
    assert.ok(NO_COLOR_FLAGS.includes('--no-color'));
  });

  await t.test('strips every color flag from argv', () => {
    assert.deepEqual(stripLogColorFlags(['--no-color', '--set', 'a.b=1', '--color']), [
      '--set',
      'a.b=1',
    ]);
  });
});
