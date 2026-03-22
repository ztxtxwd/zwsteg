export class ZwstegError extends Error {
  constructor(message = "zwsteg error") {
    super(message);
    this.name = "ZwstegError";
  }
}

export class ParseError extends ZwstegError {
  constructor(message = "parse error") {
    super(message);
    this.name = "ParseError";
  }
}

export class EncodeError extends ZwstegError {
  constructor(message = "encode error") {
    super(message);
    this.name = "EncodeError";
  }
}

export class DecodeError extends ZwstegError {
  constructor(message = "decode error") {
    super(message);
    this.name = "DecodeError";
  }
}

export function encode(): string {
  return "";
}

export function decode(): string {
  return "";
}

export function parseMarked(): Record<string, never> {
  return {};
}

export function encodeMarked(): string {
  return "";
}
