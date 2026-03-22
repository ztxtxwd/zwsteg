import { describe, expect, it } from "vitest";

import { decode, encode, encodeMarked } from "../src/index";

describe("public API roundtrip", () => {
  it("round-trips mixed visible and secret text", () => {
    const encoded = encode("A😀B中C", [
      { pos: 1, text: "密" },
      { pos: 4, text: "🔒" },
    ]);

    expect(decode(encoded)).toEqual({
      text: "A密😀B中🔒C",
      segments: [
        { text: "A", isSecret: false },
        { text: "密", isSecret: true },
        { text: "😀B中", isSecret: false },
        { text: "🔒", isSecret: true },
        { text: "C", isSecret: false },
      ],
    });
  });

  it("exposes the marked-text convenience API from the package root", () => {
    expect(decode(encodeMarked("前{{密文}}后{{🔒}}")).text).toBe("前密文后🔒");
  });
});
