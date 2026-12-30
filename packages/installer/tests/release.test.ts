import { expect, test } from 'bun:test';
import { nextVersion } from '../scripts/release';

test('calculates the next version and rejects anything not newer', () => {
  expect(nextVersion('1.2.3', 'patch')).toBe('1.2.4');
  expect(nextVersion('1.2.3', 'minor')).toBe('1.3.0');
  expect(nextVersion('1.2.3', 'major')).toBe('2.0.0');
  expect(nextVersion('1.2.3', '1.10.0')).toBe('1.10.0');
  for (const version of ['1.2.3', '1.2.2'])
    expect(() => nextVersion('1.2.3', version)).toThrow('not newer');
  for (const version of ['next', '1.3', '01.3.0', 'v1.3.0'])
    expect(() => nextVersion('1.2.3', version)).toThrow('Usage');
});
