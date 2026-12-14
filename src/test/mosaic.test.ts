import { describe, expect, it } from "vitest";
import { isUpload, showsWhole, stageLayout } from "@/lib/editable";

describe("added photos are shown whole", () => {
  it("an uploaded photo on its own fills its box like built-in photos", () => {
    expect(isUpload("/api/public/media/uploads/a.jpg")).toBe(true);
    expect(showsWhole("/api/public/media/uploads/a.jpg", [])).toBe(false);
  });
  it("keeps the built-in crop only for a built-in photo without extra photos", () => {
    expect(showsWhole("/media/agm-stage.jpg", [])).toBe(false);
    expect(showsWhole("/media/agm-stage.jpg", ["/api/public/media/uploads/b.jpg"])).toBe(true);
  });
  it("previews every photo together when the image space has room", () => {
    expect(stageLayout(3, 520, 470)).toEqual({ strip: true, thumb: 56, arrows: true });
    expect(stageLayout(3, 214, 211)).toEqual({ strip: true, thumb: 40, arrows: true });
    expect(stageLayout(3, 150, 100)).toEqual({ strip: false, thumb: 0, arrows: true });
    expect(stageLayout(1, 520, 470)).toEqual({ strip: false, thumb: 0, arrows: false });
  });
});
