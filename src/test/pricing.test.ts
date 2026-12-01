import { describe, expect, it } from "vitest";
import { applyPromo, rentalRemaining, luhnValid, expiryValid, cvcValid, RENTAL_MS } from "../lib/pricing";

describe("pricing rules", () => {
  it("applies 20% promo only to matching genre", () => {
    const promo = { active: true, discount: 20, genre: "Acción" };
    expect(applyPromo(59.99, "Acción", promo)).toBe(47.99);
    expect(applyPromo(59.99, "Rol", promo)).toBe(59.99);
  });
  it("ignores inactive promo", () => {
    expect(applyPromo(10, "Acción", { active: false, discount: 50, genre: "all" })).toBe(10);
  });
  it("fresh 7-day rental shows 6 days 23h", () => {
    const now = 1_000_000;
    expect(rentalRemaining(now + RENTAL_MS - 60_000, now)).toEqual({ expired: false, days: 6, hours: 23 });
    expect(rentalRemaining(now - 1, now).expired).toBe(true);
  });
  it("validates cards", () => {
    expect(luhnValid("4242 4242 4242 4242")).toBe(true);
    expect(luhnValid("4242 4242 4242 4241")).toBe(false);
    expect(expiryValid("12/99", new Date(2026, 0, 1))).toBe(true);
    expect(expiryValid("01/20", new Date(2026, 0, 1))).toBe(false);
    expect(cvcValid("12")).toBe(false);
  });
});
