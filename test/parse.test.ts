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

  test('counts fragment position by unicode code point', () => {
    expect(parseMarked('😀{{X}}Z')).toEqual({
      cover: '😀Z',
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

  test('throws when close mark is empty', () => {
    expect(() => parseMarked('A<<X>>B', { open: '<<', close: '' })).toThrow(
      'Close mark must be a non-empty string',
    );
  });

  test('throws when marked input is not a string', () => {
    expect(() => parseMarked(123 as any)).toThrow(new ParseError('Marked text must be a string'));
  });

  test('throws parse error when options is null', () => {
    expect(() => parseMarked('A{{x}}B', null as any)).toThrow(
      new ParseError('Mark options must be an object'),
    );
  });

  test('throws when open mark is not a string', () => {
    expect(() => parseMarked('A<<X>>B', { open: 1 as any, close: '>>' })).toThrow(
      new ParseError('Open mark must be a non-empty string'),
    );
  });

  test('throws when close mark is not a string', () => {
    expect(() => parseMarked('A<<X>>B', { open: '<<', close: 1 as any })).toThrow(
      new ParseError('Close mark must be a non-empty string'),
    );
  });
});

describe('encodeMarked', () => {
  test('encodes marked text via parse result', () => {
    expect(encodeMarked('A{{密}}B')).toBe(encode('AB', [{ pos: 1, text: '密' }]));
  });
});
