import { describe, expect, test } from 'vitest';
import { encode } from '../src/encode';
import { ParseError } from '../src/errors';
import { encodeMarked, parseMarked } from '../src/parse';

describe('parseMarked', () => {
  test('parses marked text into cover and fragments', () => {
    expect(parseMarked('前{{密文}}后')).toEqual({
      cover: '前后',
      fragments: [{ pos: 1, text: '密文' }],
    });
  });

  test('supports custom delimiters', () => {
    expect(parseMarked('A[[X]]B', { open: '[[', close: ']]' })).toEqual({
      cover: 'AB',
      fragments: [{ pos: 1, text: 'X' }],
    });
  });

  test('throws on empty secret between marks', () => {
    expect(() => parseMarked('A{{}}B')).toThrow(new ParseError('Empty secret between marks'));
  });

  test('throws on unclosed opening mark', () => {
    expect(() => parseMarked('A{{X')).toThrow('Unclosed opening mark "{{" at index 1');
  });

  test('throws on nested opening marks', () => {
    expect(() => parseMarked('A{{B{{C}}D}}E')).toThrow('Nested opening mark not allowed');
  });

  test('throws when open mark is empty', () => {
    expect(() => parseMarked('A<<X>>B', { open: '', close: '>>' })).toThrow(
      'Open mark must be a non-empty string',
    );
  });
});

describe('encodeMarked', () => {
  test('encodes marked text via parse result', () => {
    expect(encodeMarked('A{{密}}B')).toBe(encode('AB', [{ pos: 1, text: '密' }]));
  });
});
