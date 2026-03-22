export { decode } from './decode';
export { encode } from './encode';
export { encodeMarked, parseMarked } from './parse';
export { DecodeError, EncodeError, ParseError, ZwstegError } from './errors';

export type {
  DecodeResult,
  Fragment,
  MarkOptions,
  ParseResult,
  Segment,
} from './types';
