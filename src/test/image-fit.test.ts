import { describe, expect, it } from "vitest";
import { minVisible, showsWhole, visibleShare } from "@/lib/editable";

describe("photo fit", () => {
  it("a 4:3 photo in a phone card (340x420) fills the box", () => {
    expect(visibleShare(340, 420, 1472, 1104)).toBeGreaterThanOrEqual(minVisible(false));
  });
  it("a 16:9 photo in a 4:3 box fills the box (no gaps)", () => {
    expect(visibleShare(400, 300, 1600, 900)).toBeGreaterThanOrEqual(minVisible(true));
  });
  it("a 3:1 strip in a portrait card would lose too much and is shown whole", () => {
    expect(visibleShare(340, 420, 1600, 525)).toBeLessThan(minVisible(false));
  });
  it("an uploaded photo alone fills its box; extra photos make a gallery", () => {
    expect(showsWhole("/api/public/media/uploads/a.jpg", [])).toBe(false);
    expect(showsWhole("/media/a.jpg", ["/media/b.jpg"])).toBe(true);
  });
});
