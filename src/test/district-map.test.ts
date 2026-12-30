import { describe, expect, it } from "vitest";
import { bdDistricts } from "@/lib/bd-districts";
import { defaultDistricts } from "@/lib/dus-data";
import { districtNumber, districtOpsSummary, matchDistricts } from "@/components/site/DistrictMap";

describe("Bangladesh district map", () => {
  it("has all 64 districts with unique ids, Bangla names and shapes", () => {
    expect(bdDistricts).toHaveLength(64);
    expect(new Set(bdDistricts.map((d) => d.id)).size).toBe(64);
    for (const d of bdDistricts) {
      expect(d.bn.length).toBeGreaterThan(1);
      expect(d.path.startsWith("M")).toBe(true);
      expect(d.path.length).toBeGreaterThan(100);
    }
    expect(bdDistricts.map((d) => d.en)).toContain("Dinajpur");
    expect(bdDistricts.map((d) => d.en)).toContain("Cox's Bazar");
  });
  it("starts with empty numbers so nothing is invented", () => {
    expect(defaultDistricts).toHaveLength(64);
    expect(defaultDistricts.every((d) => d.operations === "" && d.camps === "" && d.patients === "")).toBe(true);
  });
  it("parses admin numbers and matches old district spellings", () => {
    expect(districtNumber("1,250")).toBe(1250);
    expect(districtNumber("১২৫০")).toBe(1250);
    expect(districtNumber("")).toBeNull();
    const rows = defaultDistricts.map((d) =>
      d.name === "Chattogram" ? { ...d, name: "Chittagong", operations: "500" } : d);
    expect(matchDistricts(rows).get("chattogram")?.operations).toBe("500");
  });
});

describe("operation-count summary", () => {
  it("totals, counts covered districts and ranks the top districts", () => {
    const rows = defaultDistricts.map((d) =>
      d.name === "Dhaka" ? { ...d, operations: "1,250" }
      : d.name === "Habiganj" ? { ...d, operations: "৩০০" }
      : d.name === "Kishoreganj" ? { ...d, operations: "450" } : d);
    const s = districtOpsSummary(rows);
    expect(s.total).toBe(2000);
    expect(s.covered).toBe(3);
    expect(s.top.map((r) => r.district.en)).toEqual(["Dhaka", "Kishoreganj", "Habiganj"]);
    expect(districtOpsSummary(defaultDistricts)).toEqual({ total: 0, covered: 0, top: [] });
  });
});
