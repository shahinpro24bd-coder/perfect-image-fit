import { describe, expect, it } from "vitest";
import { contrast, lookCol, parseColor, tidyLook } from "@/lib/box-look";

const reads = (fg: string | undefined, bg: string) => contrast(parseColor(fg)!, parseColor(bg)!);

describe("look of a box the admin adds", () => {
  it("never leaves white writing on a white box", () => {
    const l = tidyLook({ bg: "rgb(255, 255, 255)", tColor: "rgb(255, 255, 255)", xColor: "rgb(107, 107, 107)" });
    expect(reads(l.tColor, "rgb(255, 255, 255)")).toBeGreaterThanOrEqual(4.5);
    expect(l.xColor).toBe("rgb(107, 107, 107)");
  });
  it("keeps light writing on a dark section and makes dark writing light there", () => {
    const l = tidyLook({ band: "rgb(11, 37, 88)", bg: "rgba(0, 0, 0, 0)", tColor: "rgb(255, 255, 255)", xColor: "rgb(11, 37, 88)", bl: "3px solid rgb(26, 111, 209)" });
    expect(l.tColor).toBe("rgb(255, 255, 255)");
    expect(l.xColor).toBe("rgba(255, 255, 255, 0.85)");
  });
  it("gives a box with no fill, border or shadow a visible card", () => {
    const l = tidyLook({ bg: "rgba(0, 0, 0, 0)", shadow: "none", bt: "0px none" });
    expect(l.bg).toBe("rgb(255, 255, 255)");
    expect(l.bt).toBe("1px solid rgb(230, 233, 239)");
  });
  it("keeps text readable in size and the inner spacing even", () => {
    const l = tidyLook({ xSize: "11.2px", tSize: "16px", pad: "0px 24px 24px 78px" });
    expect(l.xSize).toBe("15px");
    expect(l.tSize).toBe("20px");
    expect(l.pad).toBe("24px 40px");
    expect(tidyLook({ tSize: "64px" }).tSize).toBe("34px");
  });
  it("stacks boxes on phones whatever column the section used", () => {
    expect(lookCol("col-4")).toBe("col-lg-4 col-md-6 col-12");
    expect(lookCol("col-6 col-lg-3")).toBe("col-lg-3 col-sm-6 col-12");
    expect(lookCol("col-lg-6")).toBe("col-md-6 col-12");
    expect(lookCol(undefined)).toBe("col-12");
  });
});
