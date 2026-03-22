import { describe, expect, it } from "vitest";

import {
  DecodeError,
  EncodeError,
  ParseError,
  ZwstegError,
  decode,
  encode,
  encodeMarked,
  parseMarked
} from "../src/index";

describe("public API smoke test", () => {
  it("exports the expected API as functions", () => {
    expect(typeof encode).toBe("function");
    expect(typeof decode).toBe("function");
    expect(typeof parseMarked).toBe("function");
    expect(typeof encodeMarked).toBe("function");
    expect(typeof ZwstegError).toBe("function");
    expect(typeof ParseError).toBe("function");
    expect(typeof EncodeError).toBe("function");
    expect(typeof DecodeError).toBe("function");
  });
});
