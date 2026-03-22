import { encode } from './encode';
import { ParseError } from './errors';
import type { Fragment, MarkOptions, ParseResult } from './types';
import { charCount } from './unicode';

function getMarkTokens(options: MarkOptions): { open: string; close: string } {
  if (options === null || typeof options !== 'object') {
    throw new ParseError('Mark options must be an object');
  }

  const open = options.open ?? '{{';
  const close = options.close ?? '}}';

  if (typeof open !== 'string' || open.length === 0) {
    throw new ParseError('Open mark must be a non-empty string');
  }

  if (typeof close !== 'string' || close.length === 0) {
    throw new ParseError('Close mark must be a non-empty string');
  }

  return { open, close };
}

export function parseMarked(marked: string, options: MarkOptions = {}): ParseResult {
  if (typeof marked !== 'string') {
    throw new ParseError('Marked text must be a string');
  }

  const { open, close } = getMarkTokens(options);
  const fragments: Fragment[] = [];
  let cover = '';
  let index = 0;

  while (index < marked.length) {
    if (marked.startsWith(open, index)) {
      const openIndex = index;
      const contentStart = index + open.length;
      const closeIndex = marked.indexOf(close, contentStart);

      if (closeIndex === -1) {
        throw new ParseError(`Unclosed opening mark "${open}" at index ${openIndex}`);
      }

      const nestedIndex = marked.indexOf(open, contentStart);
      if (nestedIndex !== -1 && nestedIndex < closeIndex) {
        throw new ParseError('Nested opening mark not allowed');
      }

      const text = marked.slice(contentStart, closeIndex);
      if (text.length === 0) {
        throw new ParseError('Empty secret between marks');
      }

      fragments.push({ pos: charCount(cover), text });
      index = closeIndex + close.length;
      continue;
    }

    const codePoint = marked.codePointAt(index)!;
    const char = String.fromCodePoint(codePoint);
    cover += char;
    index += char.length;
  }

  return { cover, fragments };
}

export function encodeMarked(marked: string, options?: MarkOptions): string {
  const { cover, fragments } = parseMarked(marked, options);
  return encode(cover, fragments);
}
