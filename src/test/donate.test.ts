import { describe, expect, it } from "vitest";
import { BKASH_NUMBER } from "@/components/site/pages/DonatePage";
import { translate } from "@/lib/i18n";

describe("Donation page", () => {
  it("uses the exact bKash number Shahin gave", () => {
    expect(BKASH_NUMBER).toBe("01711150748");
    expect(BKASH_NUMBER).toHaveLength(11);
  });
  it("has Bangla for the main donation texts", () => {
    const texts = [
      "Donate",
      "Donate For Sight",
      "Donate by bKash",
      "Copy Number",
      "Donate in 5 Easy Steps",
      "Where Your Donation Goes",
      "Donate Now",
    ];
    for (const t of texts) {
      expect(translate("bn", t)).not.toBe(t);
    }
  });
});
