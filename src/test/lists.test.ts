import { describe, expect, it } from "vitest";
import type { ContentMap } from "@/lib/content";
import { defaultServices } from "@/lib/dus-data";
import { translate } from "@/lib/i18n";
import { blocksKey, galleryKey, countUp, galleryList, listKey, partnersList, readBlocks, readList, safeHref, servicesList, slugify } from "@/lib/lists";

const json = (v: unknown): ContentMap[string] => ({ en: JSON.stringify(v), bn: "", kind: "json" });

describe("admin-editable lists", () => {
  it("shows the built-in ten services until the admin saves a list", () => {
    expect(readList(({}), servicesList)).toHaveLength(10);
    expect(readList({ [listKey("services")]: { en: "not json", bn: "", kind: "json" } }, servicesList)).toHaveLength(10);
  });
  it("uses the admin's list, including a newly added item and an emptied list", () => {
    const saved = { [listKey("partners")]: json([{ name: "New Partner", sub: "" }, { name: "Second" }]) };
    expect(readList(saved, partnersList)).toEqual([{ name: "New Partner", sub: "" }, { name: "Second", sub: "" }]);
    expect(readList({ [listKey("partners")]: json([]) }, partnersList)).toEqual([]);
  });
  it("has Bangla for every built-in service text", () => {
    const all = defaultServices.flatMap((s) => [s.title, s.summary, s.intro, s.cta, s.signsTitle, ...s.items, ...s.signs, ...s.faqs.flatMap((f) => [f.q, f.a])]);
    expect(all.filter((s) => translate("bn", s) === s)).toEqual([]);
  });
  it("makes a page address from a service name", () => {
    expect(slugify("Free Eye Camp & Surgery!")).toBe("free-eye-camp-surgery");
  });
});

describe("extra photos and added boxes", () => {
  it("keeps only safe image addresses as extra photos", () => {
    const c = { [galleryKey("home.about.img1")]: json(["/api/public/media/uploads/a.jpg", "javascript:alert(1)", 5]) };
    expect(galleryList(c, "home.about.img1")).toEqual(["/api/public/media/uploads/a.jpg"]);
    expect(galleryList({}, "home.about.img1")).toEqual([]);
  });
  it("reads the boxes saved for a place and drops broken ones", () => {
    const c = { [blocksKey("home.3")]: json([
      { id: "abcd1234", width: "half", layout: "top", bg: "dark", title: { en: "Hello", bn: "হ্যালো" }, text: { en: "T" }, href: "/contact", image: "" },
      { id: "x", title: { en: "bad id" } },
    ]) };
    const boxes = readBlocks(c, "home.3");
    expect(boxes).toHaveLength(1);
    expect(boxes[0]).toMatchObject({ width: "half", layout: "top", bg: "dark", title: { en: "Hello", bn: "হ্যালো" }, text: { en: "T", bn: "" } });
    expect(readBlocks(c, "home.4")).toEqual([]);
  });
  it("keeps a box's copied section look but drops anything that could load outside content", () => {
    const c = { [blocksKey("home.9")]: json([
      { id: "abcd1234", width: "match", look: { col: "col-lg-4 col-md-6", bg: "rgb(255, 255, 255)", shadow: "rgba(0, 0, 0, 0.08) 0px 0px 45px 0px", bgi: "url(https://evil.example/x.png)", radius: "8px; position: fixed", align: "middle", evil: "x" } },
      { id: "efgh5678", look: { col: "col-12 hack" } },
    ]) };
    const boxes = readBlocks(c, "home.9");
    expect(boxes[0]?.width).toBe("match");
    expect(boxes[0]?.look).toEqual({ col: "col-lg-4 col-md-6", bg: "rgb(255, 255, 255)", shadow: "rgba(0, 0, 0, 0.08) 0px 0px 45px 0px" });
    expect(boxes[1]?.look).toBeUndefined();
  });
  it("only allows same-site, web, mail and phone links on a box button", () => {
    expect(safeHref("/services")).toBe("/services");
    expect(safeHref("https://example.org")).toBe("https://example.org");
    expect(safeHref("javascript:alert(1)")).toBe("/contact");
    expect(safeHref("//evil.example")).toBe("/contact");
  });
});

import { countersList as _counters, totalsList as _totals } from "@/lib/lists";
describe("achievement lists", () => {
  it("lets the admin add and remove totals and counters", () => {
    expect(_totals.fixed).toBeFalsy();
    expect(_counters.fixed).toBeFalsy();
  });
});

describe("countUp", () => {
  it("never shows a negative or too-large number", () => {
    expect(countUp(3316, -5)).toBe(0);
    expect(countUp(3316, 0)).toBe(0);
    expect(countUp(3316, 1800)).toBe(3316);
    expect(countUp(3316, 5000)).toBe(3316);
    const mid = countUp(3316, 600);
    expect(mid).toBeGreaterThan(0);
    expect(mid).toBeLessThan(3316);
  });
});
