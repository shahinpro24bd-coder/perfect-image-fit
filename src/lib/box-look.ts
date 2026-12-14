import type { CSSProperties } from "react";

/**
 * The look of a section's own boxes, copied onto a box the admin adds after that section.
 * It is read once in the page editor (from the section on screen) and saved with the box,
 * so visitors get the matching box straight away.
 */
const keys = [
  "col", "bg", "bgi", "bt", "br", "bb", "bl", "radius", "shadow", "color", "align", "pad",
  "tSize", "tWeight", "tFamily", "tColor", "tTransform", "tSpacing", "xSize", "xColor", "xLine", "band", "pull",
] as const;
type Key = (typeof keys)[number];
export type Look = Partial<Record<Key, string>>;

const colRe = /^col(-(sm|md|lg|xl|xxl))?(-(\d{1,2}|auto))?$/;
const safe = (v: string) => /^[\w\s#(),.%\-/'"+]{1,300}$/.test(v) && !/url\s*\(|expression|javascript|image-set|var\s*\(/i.test(v);

/** Keeps only known style values that cannot load anything or break out of a style. */
export function readLook(v: unknown): Look | undefined {
  if (!v || typeof v !== "object") return undefined;
  const o = v as Record<string, unknown>;
  const out: Look = {};
  for (const k of keys) {
    const s = o[k];
    if (typeof s !== "string" || !safe(s)) continue;
    if (k === "col" && !s.split(" ").every((t) => colRe.test(t))) continue;
    if (k === "bgi" && !/^(repeating-)?(linear|radial|conic)-gradient\(/.test(s)) continue;
    if (k === "align" && !["left", "center", "right"].includes(s)) continue;
    if (k === "pull" && !/^\d{1,3}$/.test(s)) continue;
    out[k] = s;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

const put = (s: CSSProperties, k: keyof CSSProperties, v: string | undefined) => { if (v) (s as Record<string, string>)[k] = v; };

type Rgba = [number, number, number, number];
const WHITE: Rgba = [255, 255, 255, 1];
/** Reads `rgb()`, `rgba()` and `#hex` colours; anything else is unknown. */
export function parseColor(v: string | undefined): Rgba | null {
  if (!v) return null;
  const m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+%?))?\s*\)$/.exec(v.trim());
  if (m) {
    const a = m[4] === undefined ? 1 : m[4].endsWith("%") ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
    return [Number(m[1]), Number(m[2]), Number(m[3]), a];
  }
  const h = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(v.trim())?.[1];
  if (!h) return v.trim() === "transparent" ? [0, 0, 0, 0] : null;
  const f = h.length === 3 ? h.split("").map((x) => x + x).join("") : h;
  return [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16), 1];
}
const over = (top: Rgba, under: Rgba): Rgba => [0, 1, 2].map((i) => (top[i] ?? 0) * top[3] + (under[i] ?? 0) * (1 - top[3])).concat(1) as Rgba;
const lum = (c: Rgba) => {
  const f = (x: number) => { const v = x / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
};
/** How clearly one colour reads on another (1 = invisible, 21 = black on white). */
export function contrast(a: Rgba, b: Rgba): number {
  const x = lum(a), y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
const px = (v: string | undefined) => (v && /^[\d.]+px$/.test(v.trim()) ? parseFloat(v) : NaN);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const hasBorder = (l: Look) => [l.bt, l.br, l.bb, l.bl].some((x) => !!x && parseFloat(x) > 0 && !/none/.test(x));

/**
 * Makes a copied look safe to show: writing that can always be read, sensible text sizes and
 * inner spacing, a box that can be seen on its background, and a width that works on phones.
 */
export function tidyLook(l: Look): Look {
  const out: Look = { ...l };
  const band = parseColor(l.band);
  const page = band && band[3] > 0 ? over(band, WHITE) : WHITE;
  const dark = lum(page) < 0.35;
  const own = parseColor(l.bg);
  // A box with no fill, border or shadow would be invisible: give it a quiet card.
  if ((!own || own[3] < 0.03) && !l.bgi && !hasBorder(l) && (!l.shadow || l.shadow === "none")) {
    out.bg = dark ? "rgba(255, 255, 255, 0.06)" : "rgb(255, 255, 255)";
    out.bt = out.br = out.bb = out.bl = dark ? "1px solid rgba(255, 255, 255, 0.16)" : "1px solid rgb(230, 233, 239)";
  }
  const fill = parseColor(out.bg);
  const behind = fill ? over(fill, page) : page;
  // Over a gradient the real colour is unknown, so the copied colours are kept.
  if (!l.bgi) {
    const onDark = lum(behind) < 0.35;
    const fix = (c: string | undefined, min: number, light: string, deep: string): string => {
      const p = parseColor(c);
      return c && p && contrast(over(p, behind), behind) >= min ? c : onDark ? light : deep;
    };
    out.tColor = fix(l.tColor ?? l.color, 4.5, "rgb(255, 255, 255)", "rgb(11, 37, 88)");
    out.xColor = fix(l.xColor ?? l.color, 4.5, "rgba(255, 255, 255, 0.85)", "rgb(85, 85, 85)");
    out.color = fix(l.color, 4.5, "rgba(255, 255, 255, 0.85)", "rgb(85, 85, 85)");
  }
  const x = clamp(Number.isNaN(px(l.xSize)) ? 16 : px(l.xSize), 15, 18);
  const t = clamp(Number.isNaN(px(l.tSize)) ? 24 : px(l.tSize), Math.max(20, x + 4), 34);
  out.xSize = `${x}px`;
  out.tSize = `${t}px`;
  const sides = (l.pad ?? "").split(/\s+/).filter(Boolean).map((v) => px(v));
  const [pt = 28, pr = pt, pb = pt, pl = pr] = sides.some((v) => Number.isNaN(v)) ? [] : sides;
  const v = clamp(Math.max(pt, pb), 22, 40), h = clamp(Math.max(pr, pl), 22, 40);
  out.pad = `${v}px ${h}px`;
  out.col = lookCol(l.col);
  return out;
}

/** The copied column width, made to stack on phones: four, three or two boxes in a row, or one full-width box. */
export function lookCol(col: string | undefined): string {
  const sizes = (col ?? "").split(" ").map((t) => colRe.exec(t)).filter((m) => m !== null).map((m) => ({ bp: m[2] ?? "", n: m[4] && m[4] !== "auto" ? Number(m[4]) : 3 }));
  if (sizes.length === 0) return "col-12";
  const order = ["", "sm", "md", "lg", "xl", "xxl"];
  const n = sizes.reduce((a, b) => (order.indexOf(b.bp) >= order.indexOf(a.bp) ? b : a)).n;
  return n <= 3 ? "col-lg-3 col-sm-6 col-12" : n <= 4 ? "col-lg-4 col-md-6 col-12" : n <= 6 ? "col-md-6 col-12" : "col-12";
}

export function lookStyles(raw: Look | undefined): { band: CSSProperties; box: CSSProperties; body: CSSProperties; title: CSSProperties; text: CSSProperties; col: string } {
  const band: CSSProperties = {}, box: CSSProperties = {}, body: CSSProperties = {}, title: CSSProperties = {}, text: CSSProperties = {};
  if (!raw) return { band, box, body, title, text, col: "col-12" };
  const l = tidyLook(raw);
  put(band, "backgroundColor", l.band);
  // Sit right under the section's own boxes, one row gap below them.
  if (l.pull) { band.marginTop = `-${l.pull}px`; band.paddingTop = "1.5rem"; }
  put(box, "backgroundColor", l.bg); put(box, "backgroundImage", l.bgi);
  put(box, "borderTop", l.bt); put(box, "borderRight", l.br); put(box, "borderBottom", l.bb); put(box, "borderLeft", l.bl);
  put(box, "borderRadius", l.radius); put(box, "boxShadow", l.shadow); put(box, "color", l.color); put(box, "textAlign", l.align);
  put(body, "padding", l.pad);
  if (l.align) body.alignItems = l.align === "center" ? "center" : l.align === "right" ? "flex-end" : "flex-start";
  if (l.tSize) title.fontSize = `min(${l.tSize}, 9vw)`;
  put(title, "fontWeight", l.tWeight); put(title, "fontFamily", l.tFamily); put(title, "color", l.tColor);
  put(title, "textTransform", l.tTransform); put(title, "letterSpacing", l.tSpacing);
  put(text, "fontSize", l.xSize); put(text, "color", l.xColor); put(text, "lineHeight", l.xLine);
  return { band, box, body, title, text, col: l.col ?? "col-12" };
}

const clear = (c: string) => c === "transparent" || /^rgba\(.*,\s*0\)$/.test(c);
const boxTags = new Set(["DIV", "A", "ARTICLE", "LI"]);
const hasText = (el: Element) => !!el.textContent?.trim() || !!el.querySelector(".cms-field");

/** Reads the look of the boxes in the section just above a box place. Browser only (page editor). */
export function sampleLook(slot: HTMLElement): Look | null {
  const win = slot.ownerDocument.defaultView;
  let sec = slot.previousElementSibling;
  while (sec && sec.classList.contains("ub-slot")) sec = sec.previousElementSibling;
  if (!win || !(sec instanceof win.HTMLElement)) return null;
  const css = (el: Element) => win.getComputedStyle(el);
  const treated = (el: Element) => {
    const s = css(el);
    return !clear(s.backgroundColor) || s.backgroundImage !== "none" || s.boxShadow !== "none" || parseFloat(s.borderTopWidth) + parseFloat(s.borderLeftWidth) + parseFloat(s.borderBottomWidth) > 0;
  };
  const cardOf = (el: HTMLElement) => {
    let c = el;
    while (!treated(c) && c.children.length === 1 && c.firstElementChild instanceof win.HTMLElement && boxTags.has(c.firstElementChild.tagName)) c = c.firstElementChild;
    return c;
  };

  // Boxes of a section are siblings that share one class: find the biggest such group.
  const groups = new Map<Element, Map<string, HTMLElement[]>>();
  for (const el of sec.querySelectorAll<HTMLElement>("*")) {
    if (!boxTags.has(el.tagName) || typeof el.className !== "string" || !el.className.trim() || !el.parentElement) continue;
    if (el.closest(".ub-slot, .ub-tools, .xg-badge") || !hasText(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 120 || r.height < 60 || ["absolute", "fixed"].includes(css(el).position)) continue;
    const byClass = groups.get(el.parentElement) ?? new Map<string, HTMLElement[]>();
    groups.set(el.parentElement, byClass);
    const k = `${el.tagName} ${el.className.replace(/\b(active|show|is-\S+|wow|animated|fadeIn\S*)\b/g, "").replace(/\s+/g, " ").trim()}`;
    byClass.set(k, [...(byClass.get(k) ?? []), el]);
  }
  let best: { el: HTMLElement; card: HTMLElement; score: number } | null = null;
  for (const byClass of groups.values()) for (const els of byClass.values()) {
    const el = els[0];
    if (!el || els.length < 2) continue;
    const card = cardOf(el);
    const r = el.getBoundingClientRect();
    const score = (treated(card) ? 1e9 : 0) + r.width * r.height + els.length;
    if (!best || score > best.score) best = { el, card, score };
  }
  if (!best) return null;
  const { el, card } = best;
  const cs = css(card);
  const look: Record<string, string> = {};

  const cols = [...el.classList, ...card.classList].filter((t) => colRe.test(t));
  if (cols.length > 0) look["col"] = [...new Set(cols)].join(" ");
  else {
    const row = el.parentElement?.getBoundingClientRect().width || sec.getBoundingClientRect().width;
    const f = el.getBoundingClientRect().width / Math.max(1, row);
    look["col"] = f <= 0.29 ? "col-lg-3 col-md-6" : f <= 0.4 ? "col-lg-4 col-md-6" : f <= 0.6 ? "col-md-6" : "col-12";
  }
  look["bg"] = cs.backgroundColor;
  if (cs.backgroundImage !== "none") look["bgi"] = cs.backgroundImage;
  const side = (w: string, st: string, c: string) => (parseFloat(w) > 0 && st !== "none" ? `${w} ${st} ${c}` : "0px none");
  look["bt"] = side(cs.borderTopWidth, cs.borderTopStyle, cs.borderTopColor);
  look["br"] = side(cs.borderRightWidth, cs.borderRightStyle, cs.borderRightColor);
  look["bb"] = side(cs.borderBottomWidth, cs.borderBottomStyle, cs.borderBottomColor);
  look["bl"] = side(cs.borderLeftWidth, cs.borderLeftStyle, cs.borderLeftColor);
  look["radius"] = `${cs.borderTopLeftRadius} ${cs.borderTopRightRadius} ${cs.borderBottomRightRadius} ${cs.borderBottomLeftRadius}`;
  look["shadow"] = cs.boxShadow;
  look["color"] = cs.color;

  // Title = the biggest lettering in the box, text = the longest other piece of writing.
  const own = (e: Element) => [...e.childNodes].some((n) => n.nodeType === 3 && !!n.textContent?.trim()) || [...e.children].some((c) => c.classList.contains("cms-field"));
  const pieces = [...card.querySelectorAll<HTMLElement>("h1,h2,h3,h4,h5,h6,strong,b,p,small,span,em,div,a")].filter((e) => own(e) && !e.closest(".xg-badge, button"));
  const size = (e: Element) => parseFloat(css(e).fontSize) + (parseInt(css(e).fontWeight, 10) >= 600 ? 0.5 : 0);
  const len = (e: HTMLElement) => (e.textContent?.trim().length ?? 0) + [...e.querySelectorAll<HTMLTextAreaElement>(".cms-field")].reduce((n, f) => n + f.value.length, 0);
  const seen = pieces.filter((e) => !e.closest("[aria-hidden='true']") && !clear(css(e).color));
  const heads = seen.filter((e) => /^(H[1-6]|STRONG|B)$/.test(e.tagName));
  const title = (heads.length > 0 ? heads : seen).reduce<HTMLElement | null>((a, e) => (!a || size(e) > size(a) ? e : a), null);
  const text = seen.filter((e) => e !== title && !title?.contains(e) && !e.contains(title)).reduce<HTMLElement | null>((a, e) => (!a || len(e) > len(a) ? e : a), null);
  if (title) {
    const t = css(title);
    Object.assign(look, { tSize: t.fontSize, tWeight: t.fontWeight, tFamily: t.fontFamily, tColor: t.color, tTransform: t.textTransform, tSpacing: t.letterSpacing === "normal" ? "0px" : t.letterSpacing });
    const a = t.textAlign;
    look["align"] = a === "center" ? "center" : a === "right" || a === "end" ? "right" : "left";
  }
  if (text) {
    const t = css(text);
    Object.assign(look, { xSize: t.fontSize, xColor: t.color, xLine: t.lineHeight === "normal" ? "1.6" : t.lineHeight });
  }
  // Inner spacing: the box's own, or that of the part that holds the writing.
  let p: Element | null = title ?? card, pad = "";
  const zero = (s: string) => s.split(" ").every((x) => parseFloat(x) === 0);
  if (!zero(cs.padding)) pad = cs.padding;
  while (!pad && p && card.contains(p)) { if (!zero(css(p).padding)) pad = css(p).padding; p = p === card ? null : p.parentElement; }
  if (pad) look["pad"] = pad;

  // Let the new row sit right under the section's own boxes, on the same background.
  const ss = css(sec);
  if (ss.backgroundImage === "none") {
    if (!clear(ss.backgroundColor)) look["band"] = ss.backgroundColor;
    const pull = Math.round(parseFloat(ss.paddingBottom));
    if (pull > 0 && pull < 400) look["pull"] = String(pull);
  }
  return readLook(look) ?? null;
}
