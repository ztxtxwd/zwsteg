import { describe, expect, test } from 'vitest';
import { DecodeError, EncodeError, ParseError, ZwstegError } from '../src/errors';

describe('errors', () => {
  test('concrete errors extend ZwstegError', () => {
    expect(new ParseError('parse')).toBeInstanceOf(ZwstegError);
    expect(new EncodeError('encode')).toBeInstanceOf(ZwstegError);
    expect(new DecodeError('decode')).toBeInstanceOf(ZwstegError);
  });

  test('error names match class names', () => {
    expect(new ParseError('parse').name).toBe('ParseError');
    expect(new EncodeError('encode').name).toBe('EncodeError');
    expect(new DecodeError('decode').name).toBe('DecodeError');
  });
});
