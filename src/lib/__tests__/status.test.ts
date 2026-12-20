import { describe, expect, it } from "vitest";
import { amountDueToday, inspectionState, totalDue } from "../status";
import type { Fine } from "../types";

const now = new Date("2026-12-20T12:00:00Z");

describe("inspectionState", () => {
  it("classifies due dates", () => {
    expect(inspectionState(undefined, now)).toBe("unknown");
    expect(inspectionState("2026-12-01", now)).toBe("expired");
    expect(inspectionState("2027-01-10", now)).toBe("expiring");
    expect(inspectionState("2027-06-01", now)).toBe("valid");
  });
});

describe("amountDueToday", () => {
  const base: Fine = { id: "1", source: "camera", issuer: "x", amount: 100, discountedAmount: 50, issuedAt: "2026-12-01", paid: false };
  it("applies an active discount", () => {
    expect(amountDueToday({ ...base, discountDeadline: "2026-12-25" }, now)).toBe(50);
  });
  it("uses full amount after the discount ends", () => {
    expect(amountDueToday({ ...base, discountDeadline: "2026-12-10" }, now)).toBe(100);
  });
  it("is zero when paid, and totals unpaid fines", () => {
    expect(amountDueToday({ ...base, paid: true }, now)).toBe(0);
    expect(totalDue([{ ...base, discountDeadline: "2026-12-25" }, { ...base, id: "2" }], now)).toBe(150);
  });
});
