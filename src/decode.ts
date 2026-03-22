import { DecodeError } from './errors';
import { bitsToText, isHeadAt, isTailAt, isZeroWidth, ZWJ, ZWNJ } from './protocol';
import type { DecodeResult, Segment } from './types';
import { toChars } from './unicode';

function pushPlainSegment(segments: Segment[], text: string): void {
  if (text.length > 0) {
    segments.push({ text, isSecret: false });
  }
}

function pushSecretSegment(segments: Segment[], text: string): void {
  segments.push({ text, isSecret: true });
}

export function decode(encoded: string): DecodeResult {
  if (typeof encoded !== 'string') {
    throw new DecodeError('Encoded value must be a string');
  }

  const chars = toChars(encoded);
  const segments: Segment[] = [];
  let index = 0;
  let plainBuffer = '';

  while (index < chars.length) {
    if (isHeadAt(chars, index)) {
      pushPlainSegment(segments, plainBuffer);
      plainBuffer = '';
      index += 3;

      const bits: string[] = [];
      let foundTail = false;

      while (index < chars.length) {
        if (isTailAt(chars, index)) {
          index += 3;
          foundTail = true;
          break;
        }

        const char = chars[index];
        if (char === ZWJ) {
          bits.push('1');
          index += 1;
          continue;
        }
        if (char === ZWNJ) {
          bits.push('0');
          index += 1;
          continue;
        }

        throw new DecodeError('Corrupted frame: missing tail delimiter');
      }

      if (!foundTail) {
        throw new DecodeError('Corrupted frame: missing tail delimiter');
      }

      if (bits.length % 16 !== 0) {
        throw new DecodeError('Corrupted frame: bit count not multiple of 16');
      }

      pushSecretSegment(segments, bitsToText(bits.join('')));
      continue;
    }

    const char = chars[index];
    if (isZeroWidth(char)) {
      index += 1;
      continue;
    }

    plainBuffer += char;
    index += 1;
  }

  pushPlainSegment(segments, plainBuffer);

  if (segments.length === 0) {
    segments.push({ text: '', isSecret: false });
  }

  return {
    text: segments.map((segment) => segment.text).join(''),
    segments,
  };
}
