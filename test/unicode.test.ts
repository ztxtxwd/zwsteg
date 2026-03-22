import { describe, expect, test } from 'vitest';
import { charCount, fromCodePoints, toChars, toCodePoints } from '../src/unicode';

describe('unicode helpers', () => {
  test('toChars splits by unicode code points', () => {
    expect(toChars('A中😀')).toEqual(['A', '中', '😀']);
  });

  test('charCount counts unicode code points', () => {
    expect(charCount('A中😀')).toBe(3);
  });

  test('toCodePoints returns code points', () => {
    expect(toCodePoints('A中😀')).toEqual([65, 20013, 128512]);
  });

  test('fromCodePoints reconstructs text', () => {
    expect(fromCodePoints([65, 20013, 128512])).toBe('A中😀');
  });
});
