import { useMemo } from "react";
import type { ContentMap } from "@/lib/content";
import { useContentMap } from "@/lib/content-context";
import { readLook, type Look } from "@/lib/box-look";
import {
  defaultActivities, defaultCouncil, defaultCounters, defaultDistricts, defaultHospitals, defaultPartners, defaultPayments, defaultServices, defaultTotals, defaultVisitors,
  type ServiceItem,
} from "@/lib/dus-data";
import { withAlt, type Service } from "@/lib/site";

/**
 * Admin-editable lists. Each list is stored as JSON under `list:<name>` (English text);
 * the Bangla of every text is stored against its English, like all other site text.
 * text/long = translated text, plain = not translated, list = lines of text, group = rows with their own fields.
 */
export type FieldType = "text" | "long" | "plain" | "image" | "icon" | "list" | "group";
export type Field = { key: string; label: string; type: FieldType; fields?: Field[]; hint?: string; more?: boolean };
export type ListDef = {
  name: string; title: string; item: string; help: string; fields: Field[];
  defaults: Record<string, unknown>[]; fixed?: boolean; searchable?: boolean;
};

export const listKey = (name: string) => `list:${name}`;

function coerce(fields: Field[], raw: unknown): Record<string, unknown> | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const f of fields) {
    const v = r[f.key];
    if (f.type === "list") out[f.key] = Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.trim() !== "") : [];
    else if (f.type === "group") out[f.key] = Array.isArray(v) ? v.map((x) => coerce(f.fields ?? [], x)).filter((x) => x !== null) : [];
    else out[f.key] = typeof v === "string" ? v : "";
  }
  return out;
}

/** The saved list, or the built-in one when nothing valid is saved. A saved empty list stays empty. */
export function readList<T>(content: ContentMap, def: ListDef): T[] {
  const raw = content[listKey(def.name)]?.en;
  if (!raw) return def.defaults as T[];
  try {
    const list = JSON.parse(raw) as unknown;
    if (!Array.isArray(list)) return def.defaults as T[];
    return list.map((x) => coerce(def.fields, x)).filter((x) => x !== null) as T[];
  } catch {
    return def.defaults as T[];
  }
}

export function useList<T>(def: ListDef): T[] {
  const content = useContentMap();
  return useMemo(() => readList<T>(content, def), [content, def]);
}

/** The number a counter shows `ms` into its 1.8 s count-up: never below 0 or above the target, even when the first frame's clock is behind the start. */
export function countUp(target: number, ms: number): number {
  const p = Math.min(Math.max(ms / 1800, 0), 1);
  return Math.round(target * (1 - Math.pow(1 - p, 3)));
}

export const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);

const rows = <T,>(x: T[]) => x as unknown as Record<string, unknown>[];

export const servicesList: ListDef = {
  name: "services", title: "Services", item: "service",
  help: "Add, remove or reorder services. Every service gets its own page automatically.",
  defaults: rows(defaultServices),
  fields: [
    { key: "title", label: "Service name", type: "text" },
    { key: "image", label: "Photo", type: "image" },
    { key: "icon", label: "Icon", type: "icon" },
    { key: "summary", label: "Short description (shown on cards)", type: "long" },
    { key: "items", label: "What is included (one line each)", type: "list" },
    { key: "cta", label: "Button text", type: "text" },
    { key: "intro", label: "Longer introduction (service page)", type: "long", more: true },
    { key: "stats", label: "Three key facts", type: "group", more: true, fields: [{ key: "value", label: "Big word / number", type: "text" }, { key: "label", label: "Small label", type: "text" }] },
    { key: "signsTitle", label: "Checklist heading", type: "text", more: true },
    { key: "signs", label: "Checklist lines", type: "list", more: true },
    { key: "benefits", label: "Benefits", type: "group", more: true, fields: [{ key: "icon", label: "Icon", type: "icon" }, { key: "title", label: "Title", type: "text" }, { key: "text", label: "Text", type: "long" }] },
    { key: "faqs", label: "Questions & answers", type: "group", more: true, fields: [{ key: "q", label: "Question", type: "text" }, { key: "a", label: "Answer", type: "long" }] },
    { key: "slug", label: "Page address (leave empty for automatic)", type: "plain", more: true, hint: "Only small letters, numbers and dashes, e.g. free-eye-camp" },
  ],
};

export const totalsList: ListDef = {
  name: "totals", title: "Total operations", item: "total",
  help: "The big number at the top of Total Achievements. Leave the number empty to show “To be updated”.",
  defaults: rows(defaultTotals),
  fields: [
    { key: "label", label: "Label", type: "text" },
    { key: "value", label: "Number", type: "plain", hint: "e.g. 12,500 — empty shows “To be updated”" },
    { key: "note", label: "Note under the number", type: "long" },
  ],
};

export const countersList: ListDef = {
  name: "counters", title: "Achievement counters", item: "counter",
  help: "Each box in Total Achievements. Leave the number empty to show “To be updated”.",
  defaults: rows(defaultCounters),
  fields: [
    { key: "label", label: "Name", type: "text" },
    { key: "value", label: "Number", type: "plain", hint: "e.g. 3,316 — empty shows “To be updated”" },
    { key: "note", label: "Period / note", type: "text" },
    { key: "icon", label: "Icon", type: "icon" },
  ],
};

export const hospitalsList: ListDef = {
  name: "hospitals", title: "Operations by hospital", item: "hospital",
  help: "Hospitals where free operations are done, each with its own operation count.",
  defaults: rows(defaultHospitals),
  fields: [
    { key: "name", label: "Hospital name", type: "text" },
    { key: "location", label: "Area", type: "text" },
    { key: "value", label: "Number of operations", type: "plain", hint: "Empty shows “To be updated”" },
    { key: "address", label: "Address", type: "long" },
  ],
};

export const activitiesList: ListDef = {
  name: "activities", title: "Activities (sliding cards)", item: "activity",
  help: "Cards in the Our Activities slider on the home page and the Activities page.",
  defaults: rows(defaultActivities),
  fields: [
    { key: "title", label: "Title", type: "text" },
    { key: "image", label: "Photo", type: "image" },
    { key: "date", label: "Date", type: "text" },
    { key: "place", label: "Place", type: "text" },
    { key: "text", label: "Description", type: "long" },
    { key: "credit", label: "Photo / report credit", type: "plain" },
  ],
};

export const visitorsList: ListDef = {
  name: "visitors", title: "Visitors — photos & writing", item: "post",
  help: "Photos with writing shown on the Visitors page.",
  defaults: rows(defaultVisitors),
  fields: [
    { key: "title", label: "Title", type: "text" },
    { key: "image", label: "Photo", type: "image" },
    { key: "date", label: "Date", type: "text" },
    { key: "text", label: "Writing", type: "long" },
  ],
};

export const partnersList: ListDef = {
  name: "partners", title: "Strong Partners", item: "partner",
  help: "Organisations and people shown in the Strong Partners section.",
  defaults: rows(defaultPartners),
  fields: [
    { key: "name", label: "Name", type: "text" },
    { key: "sub", label: "Second line (optional)", type: "text" },
  ],
};

export const councilList: ListDef = {
  name: "council", title: "Executive Council", item: "member",
  help: "Council members on the About page. A member without a photo shows a placeholder.",
  defaults: rows(defaultCouncil),
  fields: [
    { key: "name", label: "Name", type: "text" },
    { key: "role", label: "Position", type: "text" },
    { key: "image", label: "Photo", type: "image" },
  ],
};

export const districtsList: ListDef = {
  name: "districts", title: "Operations by district (map)", item: "district", fixed: true, searchable: true,
  help: "The 64 districts on the home-page Bangladesh map. Search a district, open it, and write how many free operations, eye camps and patients DUS has done there. Empty numbers show “To be updated” on the map. Do not rename districts.",
  defaults: rows(defaultDistricts),
  fields: [
    { key: "name", label: "District name (do not change)", type: "text" },
    { key: "operations", label: "Free operations done", type: "plain", hint: "e.g. 1,250 — empty shows “To be updated”" },
    { key: "camps", label: "Eye camps held", type: "plain", hint: "e.g. 12" },
    { key: "patients", label: "Patients served", type: "plain", hint: "e.g. 3,400" },
    { key: "note", label: "Note shown on the map (optional)", type: "long" },
  ],
};

export const paymentsList: ListDef = {
  name: "payments", title: "Donation payment methods", item: "method", fixed: true,
  help: "The payment cards on the Donate page: bKash, Bank Account, Nagad, Rocket and Upay. Write the real number and the card becomes active with a copy button; leave the number empty and the card shows “Coming soon”. For the bank card also write the account name, bank and branch. Do not rename the methods.",
  defaults: rows(defaultPayments),
  fields: [
    { key: "method", label: "Method (do not change)", type: "plain" },
    { key: "accountName", label: "Account name (bank card)", type: "plain", hint: "e.g. Dristy Unnayan Sangstha" },
    { key: "number", label: "Number / account number", type: "plain", hint: "Empty shows “Coming soon” on the Donate page" },
    { key: "bank", label: "Bank name (bank card)", type: "plain" },
    { key: "branch", label: "Branch name (bank card)", type: "plain" },
    { key: "note", label: "Note under the number (optional)", type: "plain" },
  ],
};

export const allLists = [servicesList, totalsList, countersList, hospitalsList, districtsList, activitiesList, visitorsList, partnersList, councilList, paymentsList];

/** Live services (admin list or built-in), each with a usable page address. */
export function useServices(): Service[] {
  const list = useList<ServiceItem>(servicesList);
  return useMemo(() => list.filter((s) => s.title.trim() && s.slug.trim()).map(withAlt), [list]);
}

/** Extra photos attached to an image, stored under `gallery:<image field>`. */
export const galleryKey = (field: string) => `gallery:${field}`;
export const safeImage = (v: unknown): v is string => typeof v === "string" && /^(\/|https:\/\/)[^\s"'<>]+$/.test(v);
export function galleryList(content: ContentMap, field: string): string[] {
  const raw = content[galleryKey(field)]?.en;
  if (!raw) return [];
  try {
    const list = JSON.parse(raw) as unknown;
    return Array.isArray(list) ? list.filter(safeImage) : [];
  } catch {
    return [];
  }
}

/** Extra boxes the admin adds between page sections, stored under `blocks:<slot>`. */
export type Bi = { en: string; bn: string };
export type Block = {
  id: string; width: "full" | "half" | "third" | "match"; layout: "left" | "right" | "top"; bg: "white" | "light" | "dark";
  title: Bi; text: Bi; btn: Bi; href: string; image: string;
  /** The look copied from the boxes of the section above, when the box should match them. */
  look?: Look;
};
export const blocksKey = (slot: string) => `blocks:${slot}`;
const bi = (v: unknown): Bi => {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  return { en: typeof o["en"] === "string" ? o["en"] : "", bn: typeof o["bn"] === "string" ? o["bn"] : "" };
};
const oneOf = <T extends string>(v: unknown, all: readonly T[], d: T): T => (all.includes(v as T) ? (v as T) : d);
export function readBlocks(content: ContentMap, slot: string): Block[] {
  const raw = content[blocksKey(slot)]?.en;
  if (!raw) return [];
  try {
    const list = JSON.parse(raw) as unknown;
    if (!Array.isArray(list)) return [];
    return list.flatMap((x): Block[] => {
      if (!x || typeof x !== "object") return [];
      const o = x as Record<string, unknown>;
      if (typeof o["id"] !== "string" || !/^[a-z0-9]{4,20}$/.test(o["id"])) return [];
      const look = readLook(o["look"]);
      return [{
        id: o["id"],
        width: oneOf(o["width"], ["full", "half", "third", "match"] as const, "full"),
        layout: oneOf(o["layout"], ["left", "right", "top"] as const, "left"),
        bg: oneOf(o["bg"], ["white", "light", "dark"] as const, "white"),
        title: bi(o["title"]), text: bi(o["text"]), btn: bi(o["btn"]),
        href: typeof o["href"] === "string" ? o["href"] : "",
        image: safeImage(o["image"]) ? o["image"] : "",
        ...(look ? { look } : {}),
      }];
    });
  } catch {
    return [];
  }
}
/** Only same-site paths and web, mail, phone links are allowed on a box button. */
export const safeHref = (h: string) => (/^(\/(?!\/)|https?:\/\/|mailto:|tel:)/.test(h.trim()) ? h.trim() : "/contact");
