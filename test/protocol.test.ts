import { describe, expect, test } from 'vitest';
import {
  HEAD,
  TAIL,
  ZWJ,
  buildFrame,
  bitsToText,
  isHeadAt,
  isTailAt,
  isZeroWidth,
} from '../src/protocol';
import { toChars } from '../src/unicode';

describe('protocol primitives', () => {
  test('buildFrame creates framed payload that decodes back to source text', () => {
    const frame = buildFrame('😀');
    const chars = toChars(frame);
    const headChars = toChars(HEAD);
    const tailChars = toChars(TAIL);

    expect(chars.slice(0, 3)).toEqual(headChars);
    expect(chars.slice(-3)).toEqual(tailChars);

    const payload = chars.slice(3, -3);
    const bits = payload.map((char) => (char === ZWJ ? '1' : '0')).join('');
    expect(bitsToText(bits)).toBe('😀');
  });

  test('head/tail detectors and zero-width classifier work', () => {
    const frameChars = toChars(buildFrame('A'));

    expect(isHeadAt(frameChars, 0)).toBe(true);
    expect(isHeadAt(frameChars, 1)).toBe(false);

    const tailStart = frameChars.length - 3;
    expect(isTailAt(frameChars, tailStart)).toBe(true);
    expect(isTailAt(frameChars, tailStart - 1)).toBe(false);

    expect(isZeroWidth(frameChars[0])).toBe(true);
    expect(isZeroWidth(frameChars[3])).toBe(true);
    expect(isZeroWidth('A')).toBe(false);
  });
});
