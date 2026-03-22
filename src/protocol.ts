export const ZWJ = '\u200D';
export const ZWNJ = '\u200C';
export const ZWSP = '\u200B';

export const HEAD = `${ZWSP}${ZWJ}${ZWSP}`;
export const TAIL = `${ZWSP}${ZWNJ}${ZWSP}`;

const HEAD_CHARS = Array.from(HEAD);
const TAIL_CHARS = Array.from(TAIL);

export function buildFrame(text: string): string {
  const bits = Array.from(text)
    .flatMap((char) =>
      Array.from({ length: char.length }, (_, index) =>
        char.charCodeAt(index).toString(2).padStart(16, '0'),
      ),
    )
    .join('');

  const payload = bits
    .split('')
    .map((bit) => (bit === '1' ? ZWJ : ZWNJ))
    .join('');

  return HEAD + payload + TAIL;
}

export function bitsToText(bits: string): string {
  const codeUnits: number[] = [];

  for (let i = 0; i < bits.length; i += 16) {
    const chunk = bits.slice(i, i + 16);
    codeUnits.push(Number.parseInt(chunk, 2));
  }

  return String.fromCharCode(...codeUnits);
}

export function isZeroWidth(char: string): boolean {
  return char === ZWJ || char === ZWNJ || char === ZWSP;
}

export function isHeadAt(chars: string[], index: number): boolean {
  return HEAD_CHARS.every((char, offset) => chars[index + offset] === char);
}

export function isTailAt(chars: string[], index: number): boolean {
  return TAIL_CHARS.every((char, offset) => chars[index + offset] === char);
}
