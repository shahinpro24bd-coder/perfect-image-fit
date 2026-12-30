import { describe, expect, it } from "vitest";
import { BKASH_NUMBER } from "@/components/site/pages/DonatePage";
import { defaultPayments } from "@/lib/dus-data";
import { listKey, paymentsList, readList } from "@/lib/lists";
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
      "Give Someone Their Sight Back",
      "Donate by bKash",
      "Copy Number",
      "Ways To Donate",
      "Choose How You Want To Give",
      "Bank Account",
      "Nagad",
      "Rocket",
      "Upay",
      "Coming soon",
      "Number coming soon",
      "Where Your Donation Goes",
      "Donate Now",
      "Choose a payment option",
      "All options",
      "Number (tap to copy)",
    ];
    for (const t of texts) {
      expect(translate("bn", t)).not.toBe(t);
    }
  });
  it("only bKash has a number until the admin adds the others", () => {
    expect(defaultPayments.map((p) => p.method)).toEqual(["bkash", "bank", "nagad", "rocket", "upay"]);
    expect(defaultPayments[0]!.number).toBe("01711150748");
    for (const p of defaultPayments.slice(1)) {
      expect(p.number).toBe("");
      expect(p.accountName).toBe("");
      expect(p.bank).toBe("");
      expect(p.branch).toBe("");
    }
  });
  it("reads admin-saved payment numbers from the payment list", () => {
    const saved = defaultPayments.map((p) =>
      p.method === "nagad" ? { ...p, number: "01000000000" } : p,
    );
    const rows = readList(
      { [listKey("payments")]: { en: JSON.stringify(saved), bn: "", kind: "json" } },
      paymentsList,
    );
    expect(rows).toHaveLength(5);
    expect((rows[2] as { number: string }).number).toBe("01000000000");
  });
});
