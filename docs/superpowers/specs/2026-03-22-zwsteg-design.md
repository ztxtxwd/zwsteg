# zwsteg Design Specification

**Date:** 2026-03-22
**Status:** Approved by user in chat, pending spec review
**Package Name:** `zwsteg`
**Target Runtime:** Node.js 18+ and modern browsers

## Goal

Build a publishable JavaScript/TypeScript library that hides secret text inside visible cover text using zero-width Unicode characters. The library must preserve the document-defined public API and protocol while allowing modest engineering improvements to the internal structure, validation, error handling, build tooling, and documentation.

## In Scope

- Publishable npm package named `zwsteg`
- TypeScript source with generated type declarations
- Public API:
  - `encode(cover, fragments)`
  - `decode(encoded)`
  - `parseMarked(marked, options?)`
  - `encodeMarked(marked, options?)`
- Public types:
  - `Fragment`
  - `Segment`
  - `DecodeResult`
  - `ParseResult`
  - `MarkOptions`
- Public error classes:
  - `ZwstegError`
  - `ParseError`
  - `EncodeError`
  - `DecodeError`
- CJS + ESM + `.d.ts` package output
- Test suite covering protocol behavior, parser behavior, Unicode behavior, and roundtrips
- README suitable for npm consumers

## Out of Scope

- Any encryption or key management
- CLI tooling
- Browser UI or playground
- Grapheme-cluster-aware indexing beyond Unicode code point handling
- Compatibility work for legacy Node.js or browsers below the agreed baseline

## Public API

### `encode(cover: string, fragments: Fragment[]): string`

Encodes one or more secret fragments into the visible cover string using zero-width characters.

Behavior:

- `fragments` must be a non-empty array
- Each fragment must have a non-empty `text` string
- Each fragment must have an integer `pos`
- `pos < 0` is invalid and throws `EncodeError`
- `pos > charCount(cover)` is clamped to the end of the cover
- Multiple fragments at the same `pos` keep input order
- Output must render visually the same as `cover` while containing zero-width encoded data

### `decode(encoded: string): DecodeResult`

Scans the input for protocol frames, reconstructs secret text, and returns:

- `text`: visible cover text with decoded secret text inserted at the frame positions
- `segments`: ordered segments with `isSecret` markers for downstream highlighting or inspection

Behavior:

- If no valid protocol frame exists, return the visible text as a single plain segment
- Stray zero-width characters that do not begin a valid frame are ignored
- Once a valid frame head is detected, malformed frame contents cause `DecodeError`

### `parseMarked(marked: string, options?: MarkOptions): ParseResult`

Parses marked text into:

- `cover`: visible text with marks removed
- `fragments`: secret fragments whose `pos` values are computed from the visible cover text

Behavior:

- Default delimiters are `{{` and `}}`
- Custom `open` and `close` delimiters must both be non-empty strings
- Empty secrets are invalid
- Nested opening marks are invalid
- Unclosed opening marks are invalid

### `encodeMarked(marked: string, options?: MarkOptions): string`

Convenience composition:

1. Parse marked input with `parseMarked`
2. Encode the resulting `cover` and `fragments` with `encode`

## Public Types

```ts
export interface Fragment {
  pos: number
  text: string
}

export interface Segment {
  text: string
  isSecret: boolean
}

export interface DecodeResult {
  text: string
  segments: Segment[]
}

export interface ParseResult {
  cover: string
  fragments: Fragment[]
}

export interface MarkOptions {
  open?: string
  close?: string
}
```

## Protocol

The protocol remains aligned with the design document.

- `ZWJ` (`\u200D`) represents bit `1`
- `ZWNJ` (`\u200C`) represents bit `0`
- `ZWSP` (`\u200B`) participates in frame delimiters
- `HEAD = ZWSP + ZWJ + ZWSP`
- `TAIL = ZWSP + ZWNJ + ZWSP`

Each secret fragment is encoded as:

1. `HEAD`
2. Data bits derived from 16-bit UTF-16 code units
3. `TAIL`

This preserves the document's intended behavior:

- BMP characters encode as one 16-bit unit
- Supplementary-plane characters are encoded as surrogate pairs
- Decoding reconstructs UTF-16 code units back into the original JavaScript string

## Unicode and Indexing Semantics

The library uses two distinct internal semantics:

- Fragment positions are based on Unicode code point indexing
- Frame payload encoding is based on 16-bit UTF-16 units

Consequences:

- Chinese, Japanese, Korean, and ordinary emoji are handled correctly for insertion positions
- Complex grapheme clusters joined by ZWJ are not treated as a single visible character for indexing
- This is acceptable because the original design requires Unicode code point handling, not full grapheme segmentation

## Module Layout

The codebase will be structured as follows:

- `src/types.ts`
  - Public TypeScript interfaces
- `src/errors.ts`
  - `ZwstegError`, `ParseError`, `EncodeError`, `DecodeError`
- `src/unicode.ts`
  - Code point splitting, counting, and reconstruction helpers
- `src/protocol.ts`
  - Zero-width constants, bit conversion, frame construction, and low-level protocol helpers
- `src/encode.ts`
  - Input validation, fragment ordering, and frame insertion into cover text
- `src/decode.ts`
  - Single-pass frame scanning and segment reconstruction
- `src/parse.ts`
  - Marked text parsing and `encodeMarked`
- `src/index.ts`
  - Public exports only

Internal protocol and Unicode helpers are not exported from the package root. This keeps the public compatibility surface narrow.

## Encoding Flow

`encode()` will execute these steps:

1. Validate `cover` is a string
2. Validate `fragments` is a non-empty array
3. Validate each fragment:
   - `text` is a non-empty string
   - `pos` is a non-negative integer
4. Clamp positions greater than `charCount(cover)` to the end
5. Stable-sort fragments by `pos`
6. Convert `cover` to a code-point-aware character array
7. Convert each fragment text to a zero-width frame
8. Insert frames by position using a bucketed insertion strategy
9. Join and return the encoded string

The bucketed insertion strategy avoids offset bookkeeping bugs when multiple fragments target later positions after earlier insertions.

## Decoding Flow

`decode()` will use a single left-to-right scan over the input string converted into a code-point-aware array.

State:

- `plainBuffer` for visible non-secret text
- `segments` for structured output
- index pointer for scanning

Rules:

- On a valid `HEAD`, flush `plainBuffer` into a plain segment if non-empty
- Consume only `ZWJ` and `ZWNJ` as frame bits until a valid `TAIL` is found
- Ignore stray zero-width characters outside a recognized frame
- If a frame starts but no valid `TAIL` is found, throw `DecodeError`
- If bit count is not divisible by 16, throw `DecodeError`
- Convert the decoded payload into a secret segment
- Continue scanning until the end
- Flush remaining visible text into the final plain segment
- Compute `text` as `segments.map(segment => segment.text).join("")`

## Marked Text Parsing

`parseMarked()` will scan the raw marked string and build visible cover text incrementally.

Rules:

- Default delimiters are `{{` and `}}`
- `open` and `close` must both be non-empty strings
- When an opening mark is found:
  - search for the next closing mark
  - reject nested opening marks before the closing mark
  - reject empty secret content
  - record fragment position as `charCount(coverSoFar)`
- Non-mark characters are appended to `cover`

`encodeMarked()` remains a thin convenience wrapper with no extra parsing behavior beyond `parseMarked()`.

## Error Model

All library errors inherit from `ZwstegError`.

### `ParseError`

Used for marked-text syntax failures, including:

- empty delimiters
- unclosed opening marks
- nested marks
- empty secret content

Representative messages:

- `Open mark must be a non-empty string`
- `Close mark must be a non-empty string`
- `Unclosed opening mark "{{" at index 12`
- `Nested opening mark not allowed`
- `Empty secret between marks`

### `EncodeError`

Used for invalid `encode()` input, including:

- `fragments` not being a non-empty array
- fragment text being empty or non-string
- fragment position being negative or non-integer

Representative messages:

- `At least one fragment is required`
- `Fragment text must be a non-empty string`
- `Fragment pos must be a non-negative integer`

### `DecodeError`

Used for corrupted or incomplete protocol frames after a valid frame head has been recognized.

Representative messages:

- `Corrupted frame: missing tail delimiter`
- `Corrupted frame: bit count not multiple of 16`

## Testing Strategy

The repository will include `vitest` tests under `test/`.

### Unit Tests

- `test/encode.test.ts`
  - single fragment
  - multiple fragments
  - same-position fragments preserve input order
  - `pos = 0`
  - `pos = end`
  - `pos > cover length` clamps to end
  - invalid fragment inputs throw `EncodeError`

- `test/decode.test.ts`
  - encoded string with no frames returns visible text only
  - one frame
  - multiple frames separated by visible text
  - stray zero-width characters are ignored
  - missing tail throws `DecodeError`
  - invalid bit count throws `DecodeError`

- `test/parse.test.ts`
  - default delimiters
  - custom delimiters
  - empty secret throws `ParseError`
  - unclosed mark throws `ParseError`
  - nested marks throw `ParseError`
  - empty custom delimiters throw `ParseError`

- `test/roundtrip.test.ts`
  - fixed roundtrip cases for ASCII, Chinese, emoji, and mixed text
  - verify `decode.text`
  - verify `segments`

- `test/errors.test.ts`
  - error class inheritance and `instanceof` behavior

## Package and Build Layout

Files to add at repository root:

- `package.json`
- `tsconfig.json`
- `tsup.config.ts`
- `.gitignore`

Output layout:

- `dist/index.js`
- `dist/index.mjs`
- `dist/index.d.ts`

Package expectations:

- Package name is `zwsteg`
- Version starts at `1.0.0`
- Publishable to npm as a library package
- Supports `import`, `require`, and TypeScript consumers through `exports`
- `files` limits published content to the build output and package docs/license

Suggested scripts:

- `test`
- `typecheck`
- `build`
- `clean`
- `prepublishOnly`

## README Requirements

The README must describe:

- what the package does
- installation
- basic `encode` / `decode` usage
- `parseMarked` and `encodeMarked`
- delimiter customization
- Unicode behavior notes
- a note that the library provides hiding, not encryption

README examples must match the implemented API and verified behavior instead of copying illustrative pseudo-output from the original document verbatim.

## Implementation Constraints

- Zero runtime dependencies
- TypeScript source of truth
- Public API remains limited to the documented functions, types, and error classes
- No extra user-facing features beyond modest engineering improvements required to make the library publishable and maintainable

## Success Criteria

This spec is complete when it can drive an implementation plan without requiring additional product decisions. A successful implementation will:

- produce a publishable `zwsteg` npm package
- preserve the agreed public API and protocol
- handle Unicode positions at the code point level
- decode secret content back into structured segments and a merged text string
- expose stable typed errors
- pass tests, typecheck, and build locally
