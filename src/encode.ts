import { EncodeError } from './errors';
import { buildFrame } from './protocol';
import type { Fragment } from './types';
import { toChars } from './unicode';

function assertValidFragment(fragment: Fragment): void {
  if (fragment === null || typeof fragment !== 'object') {
    throw new EncodeError('Fragment must be an object');
  }

  if (!Number.isInteger(fragment.pos) || fragment.pos < 0) {
    throw new EncodeError('Fragment pos must be a non-negative integer');
  }

  if (typeof fragment.text !== 'string' || fragment.text.length === 0) {
    throw new EncodeError('Fragment text must be a non-empty string');
  }
}

export function encode(cover: string, fragments: Fragment[]): string {
  if (typeof cover !== 'string') {
    throw new EncodeError('Cover must be a string');
  }

  if (!Array.isArray(fragments) || fragments.length === 0) {
    throw new EncodeError('At least one fragment is required');
  }

  const coverChars = toChars(cover);
  const maxPos = coverChars.length;

  const sortedFragments = fragments
    .map((fragment, index) => ({ fragment, index }))
    .map(({ fragment, index }) => {
      assertValidFragment(fragment);
      return {
        text: fragment.text,
        pos: Math.min(fragment.pos, maxPos),
        index,
      };
    })
    .sort((a, b) => (a.pos !== b.pos ? a.pos - b.pos : a.index - b.index));

  const buckets = new Map<number, string[]>();
  for (const fragment of sortedFragments) {
    const bucket = buckets.get(fragment.pos);
    const frame = buildFrame(fragment.text);

    if (bucket) {
      bucket.push(frame);
      continue;
    }

    buckets.set(fragment.pos, [frame]);
  }

  const output: string[] = [];

  for (let pos = 0; pos <= coverChars.length; pos += 1) {
    const bucket = buckets.get(pos);
    if (bucket) {
      output.push(...bucket);
    }

    if (pos < coverChars.length) {
      output.push(coverChars[pos]);
    }
  }

  return output.join('');
}
