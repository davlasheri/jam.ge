import { describe, expect, it } from "vitest";
import { normalizePlate, normalizeTechPassport, parseYear } from "../validate";

describe("normalizePlate", () => {
  it("accepts current format with any spacing/case", () => {
    expect(normalizePlate("aa123bb")).toBe("AA-123-BB");
    expect(normalizePlate(" AA-123 bb ")).toBe("AA-123-BB");
  });
  it("accepts old format", () => {
    expect(normalizePlate("abc-123")).toBe("ABC-123");
  });
  it("rejects garbage", () => {
    expect(normalizePlate("A1-23-BB")).toBeNull();
    expect(normalizePlate("")).toBeNull();
    expect(normalizePlate("ააა-123")).toBeNull();
  });
});

describe("normalizeTechPassport", () => {
  it("normalises and validates", () => {
    expect(normalizeTechPassport("ag 1234567")).toBe("AG1234567");
    expect(normalizeTechPassport("12")).toBeNull();
    expect(normalizeTechPassport("AB-123456")).toBeNull();
  });
});

describe("parseYear", () => {
  it("bounds the year", () => {
    expect(parseYear("2015")).toBe(2015);
    expect(parseYear("1900")).toBeUndefined();
    expect(parseYear("abc")).toBeUndefined();
  });
});
