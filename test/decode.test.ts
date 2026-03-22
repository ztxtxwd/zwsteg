import { describe, expect, test } from 'vitest';
import { decode } from '../src/decode';
import { DecodeError } from '../src/errors';
import { HEAD, TAIL, ZWJ, ZWNJ, ZWSP, buildFrame } from '../src/protocol';

describe('decode', () => {
  test('returns a single empty plain segment for empty input', () => {
    expect(decode('')).toEqual({
      text: '',
      segments: [{ text: '', isSecret: false }],
    });
  });

  test('returns plain text as a single non-secret segment', () => {
    expect(decode('明文')).toEqual({
      text: '明文',
      segments: [{ text: '明文', isSecret: false }],
    });
  });

  test('decodes multiple frames in place with plain and secret segments', () => {
    const encoded = `A${buildFrame('密')}B${buildFrame('🔒')}`;

    expect(decode(encoded)).toEqual({
      text: 'A密B🔒',
      segments: [
        { text: 'A', isSecret: false },
        { text: '密', isSecret: true },
        { text: 'B', isSecret: false },
        { text: '🔒', isSecret: true },
      ],
    });
  });

  test('ignores stray zero-width characters outside recognized frames', () => {
    expect(decode(`A${ZWSP}${ZWNJ}${ZWJ}B`)).toEqual({
      text: 'AB',
      segments: [{ text: 'AB', isSecret: false }],
    });
  });

  test('returns a single empty plain segment when only stray zero-width characters remain', () => {
    expect(decode(`${ZWSP}${ZWNJ}${ZWJ}`)).toEqual({
      text: '',
      segments: [{ text: '', isSecret: false }],
    });
  });

  test('throws when encoded input is not a string', () => {
    expect(() => decode(123 as any)).toThrow(new DecodeError('Encoded value must be a string'));
  });

  test('throws when frame is missing tail delimiter', () => {
    expect(() => decode(`${HEAD}${ZWJ}${ZWNJ}`)).toThrow(
      new DecodeError('Corrupted frame: missing tail delimiter'),
    );
  });

  test('throws when frame payload bit count is not divisible by 16', () => {
    expect(() => decode(`${HEAD}${ZWJ}${TAIL}`)).toThrow(
      new DecodeError('Corrupted frame: bit count not multiple of 16'),
    );
  });
});
