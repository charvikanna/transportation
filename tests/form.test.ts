import { describe, expect, it } from "vitest";
import { checkForm, readForm } from "../src/lib/form";

const NOW = new Date("2027-01-01T12:00:00Z");
const good = { airport: "JFK", date: "2027-01-15", time: "18:00" };

describe("form checks", () => {
  it("accepts a good form and fills in defaults", () => {
    expect(checkForm(readForm(good), NOW)).toEqual({
      ...good, direction: "to-airport", flightType: "domestic", extraMinutes: 30, filter: "all",
    });
  });

  it("allows extra time of 0", () => {
    expect(checkForm(readForm({ ...good, buffer: "0" }), NOW))
      .toMatchObject({ extraMinutes: 0 });
  });

  it("reads the direction", () => {
    expect(checkForm(readForm({ ...good, direction: "to-ithaca" }), NOW))
      .toMatchObject({ direction: "to-ithaca" });
  });

  it.each([
    { airport: "LAX" }, { airport: "toString" }, { date: "2027-02-31" }, { date: "soon" },
    { time: "25:00" }, { type: "space" }, { buffer: "-5" }, { buffer: "abc" },
    { date: "2026-12-01" },
  ])("rejects %o", (change) => {
    expect(checkForm(readForm({ ...good, ...change }), NOW)).toHaveProperty("error");
  });
});
