import { describe, expect, test } from 'vitest';
import { encode } from '../src/encode';
import { EncodeError } from '../src/errors';
import { buildFrame } from '../src/protocol';

describe('encode', () => {
  test('inserts fragment at unicode character position', () => {
    expect(encode('A😀B', [{ pos: 2, text: '密' }])).toBe(`A😀${buildFrame('密')}B`);
  });

  test('preserves input order for fragments at the same position', () => {
    expect(
      encode('ab', [
        { pos: 1, text: 'X' },
        { pos: 1, text: 'Y' },
      ]),
    ).toBe(`a${buildFrame('X')}${buildFrame('Y')}b`);
  });

  test('clamps positions past the end to the end', () => {
    expect(encode('ab', [{ pos: 99, text: '尾部' }])).toBe(`ab${buildFrame('尾部')}`);
  });

  test('rejects empty fragment list', () => {
    expect(() => encode('cover', [])).toThrow(new EncodeError('At least one fragment is required'));
  });

  test('rejects negative fragment position', () => {
    expect(() => encode('cover', [{ pos: -1, text: 'x' }])).toThrow(
      'Fragment pos must be a non-negative integer',
    );
  });

  test('rejects empty fragment text', () => {
    expect(() => encode('cover', [{ pos: 0, text: '' }])).toThrow(
      'Fragment text must be a non-empty string',
    );
  });

  test('rejects malformed fragment objects with EncodeError', () => {
    expect(() => encode('cover', [null as any])).toThrow(
      new EncodeError('Fragment must be an object'),
    );
  });
});
