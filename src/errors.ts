export class ZwstegError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class ParseError extends ZwstegError {}

export class EncodeError extends ZwstegError {}

export class DecodeError extends ZwstegError {}
