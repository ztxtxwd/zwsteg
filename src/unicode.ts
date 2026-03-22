export function toChars(str: string): string[] {
  return Array.from(str);
}

export function toCodePoints(str: string): number[] {
  return Array.from(str, (char) => char.codePointAt(0)!);
}

export function fromCodePoints(codePoints: number[]): string {
  return String.fromCodePoint(...codePoints);
}

export function charCount(str: string): number {
  return Array.from(str).length;
}
