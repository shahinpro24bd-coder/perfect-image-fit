import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { toast } from "sonner";
import { bn } from "@/lib/bn";
import type { ContentMap } from "@/lib/content";
import { loadContent, saveContent, textValue, uploadImage } from "@/lib/admin-content";
import { galleryKey, galleryList, listKey, readList, slugify, type Field, type ListDef } from "@/lib/lists";

/** Extra photos of the list's images; the website shows them as "+N" on the photo they belong to. */
const GalleryCtx = createContext<{ get: (src: string) => string[]; set: (src: string, list: string[]) => void; publish: (src: string, list: string[]) => Promise<void> }>({ get: () => [], set() {}, async publish() {} });

type Bi = { en: string; bn: string };
type Row = Record<string, unknown>;

export const iconChoices = [
  "fa-eye", "fa-campground", "fa-search", "fa-clinic-medical", "fa-school", "fa-chalkboard-teacher", "fa-car", "fa-graduation-cap",
  "fa-hand-holding-medical", "fa-glasses", "fa-pills", "fa-users", "fa-hospital", "fa-heart", "fa-hand-holding-heart", "fa-user-md",
  "fa-stethoscope", "fa-notes-medical", "fa-shield-alt", "fa-calendar-check", "fa-map-marker-alt", "fa-child", "fa-lightbulb",
  "fa-handshake", "fa-hands-helping", "fa-route", "fa-book", "fa-star", "fa-certificate", "fa-hand-holding-usd", "fa-home", "fa-user",
];

const blank = (f: Field): unknown =>
  f.type === "list" || f.type === "group" ? [] : f.type === "text" || f.type === "long" ? { en: "", bn: "" } : f.type === "icon" ? "fa-eye" : "";
const newRow = (fields: Field[]): Row => Object.fromEntries(fields.map((f) => [f.key, blank(f)]));

/** Saved English values become { en, bn } pairs so both languages are edited side by side. */
function toForm(fields: Field[], item: Row, content: ContentMap): Row {
  const pair = (en: string): Bi => { const v = textValue(content, {}, en); return { en: v.en, bn: v.bn }; };
  return Object.fromEntries(fields.map((f) => {
    const v = item[f.key];
    if (f.type === "text" || f.type === "long") return [f.key, pair(typeof v === "string" ? v : "")];
    if (f.type === "list") return [f.key, (Array.isArray(v) ? v : []).map((x) => pair(String(x)))];
    if (f.type === "group") return [f.key, (Array.isArray(v) ? v : []).map((x) => toForm(f.fields ?? [], x as Row, content))];
    return [f.key, typeof v === "string" ? v : ""];
  }));
}

/** Back to English values; every text's Bangla is collected into `texts`. */
function fromForm(fields: Field[], row: Row, texts: ContentMap, saved: ContentMap): Row {
  const keep = (b: Bi): string => {
    const en = b.en.trim();
    const bangla = b.bn.trim() || (bn[en] ?? "");
    // Only texts that differ from the built-in Bangla (or were saved before) need a row of their own.
    if (en && (bangla !== (bn[en] ?? "") || saved[`text:${en}`])) texts[`text:${en}`] = { en, bn: bangla, kind: "text" };
    return en;
  };
  return Object.fromEntries(fields.map((f) => {
    const v = row[f.key];
    if (f.type === "text" || f.type === "long") return [f.key, keep(v as Bi)];
    if (f.type === "list") return [f.key, (v as Bi[]).map(keep).filter(Boolean)];
    if (f.type === "group") return [f.key, (v as Row[]).map((x) => fromForm(f.fields ?? [], x, texts, saved))];
    return [f.key, String(v ?? "").trim()];
  }));
}

function BiInput({ value, onChange, long, label }: { value: Bi; onChange: (v: Bi) => void; long?: boolean; label: string }) {
  const props = (lang: "en" | "bn") => ({
    className: "form-control", value: value[lang], "aria-label": `${label} (${lang === "en" ? "English" : "বাংলা"})`,
    placeholder: lang === "en" ? "English" : "বাংলা",
    onChange: (e: { target: { value: string } }) => onChange({ ...value, [lang]: e.target.value }),
  });
  return (
    <div className="row g-2">
      <div className="col-md-6">{long ? <textarea rows={3} {...props("en")} /> : <input {...props("en")} />}</div>
      <div className="col-md-6">{long ? <textarea rows={3} {...props("bn")} /> : <input {...props("bn")} />}</div>
    </div>
  );
}

function FieldInput({ f, value, set }: { f: Field; value: unknown; set: (v: unknown) => void }) {
  const [busy, setBusy] = useState(false);
  const gallery = useContext(GalleryCtx);
  if (f.type === "text" || f.type === "long") return <BiInput value={value as Bi} onChange={set} long={f.type === "long"} label={f.label} />;
  if (f.type === "plain") return <input className="form-control" value={String(value ?? "")} onChange={(e) => set(e.target.value)} aria-label={f.label} />;
  if (f.type === "icon") {
    return (
      <div className="d-flex flex-wrap gap-1" role="group" aria-label={f.label}>
        {iconChoices.map((ic) => (
          <button key={ic} type="button" className={`btn btn-sm ${value === ic ? "btn-primary" : "btn-light border"}`} aria-label={ic.replace("fa-", "")} aria-pressed={value === ic} onClick={() => set(ic)}>
            <i className={`fa ${ic}`}></i>
          </button>
        ))}
      </div>
    );
  }
  if (f.type === "image") {
    const src = String(value ?? "");
    const extras = src ? gallery.get(src) : [];
    const addExtras = async (files: File[]) => {
      let list = extras;
      setBusy(true);
      for (const file of files) {
        try { list = [...list, await uploadImage(file, `${f.key}-extra`)]; gallery.set(src, list); }
        catch (err) { toast.error(`${file.name}: ` + (err instanceof Error ? err.message : "upload failed")); }
      }
      // Extra photos are saved right away, so leaving without clicking Save never loses them.
      if (src && list !== extras) {
        try { await gallery.publish(src, list); toast.success("Photos added and published."); }
        catch (err) { toast.error("Could not save: " + (err instanceof Error ? err.message : "")); }
      }
      setBusy(false);
    };
    return (
      <>
      <div className="d-flex flex-wrap align-items-end gap-3">
        {src ? <img src={src} alt="" className="le-photo" /> : <div className="le-photo d-grid text-muted small" style={{ placeItems: "center" }}>No photo</div>}
        <div className="d-flex flex-column gap-2">
          <label className="btn btn-outline-primary btn-sm">
            <i className="fa fa-upload me-1"></i>{busy ? "Uploading…" : src ? "Change photo" : "Upload photo"}
            <input type="file" accept="image/*" hidden disabled={busy} onChange={async (e) => {
              const file = e.target.files?.[0]; e.target.value = "";
              if (!file) return;
              setBusy(true);
              try {
                const url = await uploadImage(file, f.key);
                // The extra photos stay with this item when its main photo is changed.
                if (extras.length) gallery.set(url, extras);
                set(url);
              } catch (err) { toast.error("Upload failed: " + (err instanceof Error ? err.message : "")); }
              setBusy(false);
            }} />
          </label>
          {src && <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => set("")}>Remove photo</button>}
        </div>
      </div>
      {src && (
        <div className="le-extras">
          <div className="small fw-bold mb-1">Extra photos ({extras.length})</div>
          <div className="form-text mt-0 mb-2">All of these photos are shown together with the main photo on the website.</div>
          {extras.length > 0 && (
            <div className="cms-thumbs mb-2">
              {extras.map((x, i) => (
                <div className="cms-thumb" key={x + i}>
                  <img src={x} alt={`Extra photo ${i + 1}`} />
                  <button type="button" aria-label={`Remove extra photo ${i + 1}`} onClick={() => gallery.set(src, extras.filter((_, j) => j !== i))}><i className="fa fa-times"></i></button>
                </div>
              ))}
            </div>
          )}
          <label className={`btn btn-primary btn-sm ${busy ? "disabled" : ""}`}>
            <i className="fa fa-plus me-1"></i>{busy ? "Uploading…" : "Add extra photos"}
            <input type="file" accept="image/*" multiple hidden disabled={busy} aria-label="Add extra photos"
              onChange={(e) => { const files = Array.from(e.target.files ?? []); e.target.value = ""; if (files.length) void addExtras(files); }} />
          </label>
        </div>
      )}
      </>
    );
  }
  if (f.type === "list") {
    const list = value as Bi[];
    return (
      <>
        {list.map((line, i) => (
          <div className="d-flex gap-2 mb-2" key={i}>
            <div className="flex-grow-1"><BiInput value={line} label={`${f.label} ${i + 1}`} onChange={(v) => set(list.map((x, j) => (j === i ? v : x)))} /></div>
            <button type="button" className="btn btn-outline-danger btn-sm align-self-start" aria-label={`Remove line ${i + 1}`} onClick={() => set(list.filter((_, j) => j !== i))}><i className="fa fa-times"></i></button>
          </div>
        ))}
        <button type="button" className="btn btn-light border btn-sm" onClick={() => set([...list, { en: "", bn: "" }])}><i className="fa fa-plus me-1"></i>Add line</button>
      </>
    );
  }
  const rows = value as Row[];
  const sub = f.fields ?? [];
  return (
    <>
      {rows.map((r, i) => (
        <div className="le-sub" key={i}>
          <div className="d-flex justify-content-between mb-2"><strong className="small">{i + 1}</strong>
            <button type="button" className="btn btn-outline-danger btn-sm" aria-label={`Remove row ${i + 1}`} onClick={() => set(rows.filter((_, j) => j !== i))}><i className="fa fa-times"></i></button></div>
          {sub.map((sf) => (
            <div className="mb-2" key={sf.key}>
              <label className="form-label small mb-1 d-block">{sf.label}</label>
              <FieldInput f={sf} value={r[sf.key]} set={(v) => set(rows.map((x, j) => (j === i ? { ...x, [sf.key]: v } : x)))} />
            </div>
          ))}
        </div>
      ))}
      <button type="button" className="btn btn-light border btn-sm" onClick={() => set([...rows, newRow(sub)])}><i className="fa fa-plus me-1"></i>Add row</button>
    </>
  );
}

/** One editable list (services, counters, partners…): add, delete, reorder and edit both languages in one place. */
export function ListEditor({ def }: { def: ListDef }) {
  const router = useRouter();
  const [rows, setRows] = useState<Row[] | null>(null);
  const [saved, setSaved] = useState<ContentMap>({});
  const [open, setOpen] = useState(-1);
  const [more, setMore] = useState(false);
  const [query, setQuery] = useState("");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [galleries, setGalleries] = useState<ContentMap>({});
  const main = useMemo(() => def.fields.filter((f) => !f.more), [def]);
  const extra = useMemo(() => def.fields.filter((f) => f.more), [def]);

  const apply = (content: ContentMap) => {
    setSaved(content);
    setRows(readList<Row>(content, def).map((x) => toForm(def.fields, x, content)));
    setGalleries({});
    setDirty(false);
  };
  const load = async () => apply(await loadContent());
  // Only the latest request may fill the form, so a slow first answer never wipes what the admin already typed.
  useEffect(() => {
    let current = true;
    loadContent().then((c) => { if (current) apply(c); }).catch(() => toast.error("Could not load this list."));
    return () => { current = false; };
  }, [def]);

  if (!rows) return <div className="bg-white p-4 shadow-sm">Loading…</div>;
  const galleryCtx = {
    get: (src: string) => galleryList({ ...saved, ...galleries }, src),
    set: (src: string, list: string[]) => { setGalleries((g) => ({ ...g, [galleryKey(src)]: { en: JSON.stringify(list), bn: "", kind: "json" } })); setDirty(true); },
    publish: async (src: string, list: string[]) => {
      const key = galleryKey(src);
      const entry = { en: JSON.stringify(list), bn: "", kind: "json" as const };
      await saveContent({ [key]: entry } as ContentMap);
      setSaved((s) => ({ ...s, [key]: entry } as ContentMap));
      setGalleries((g) => { const n = { ...g }; delete n[key]; return n; });
      await router.invalidate();
    },
  };
  const change = (next: Row[]) => { setRows(next); setDirty(true); };
  const label = (r: Row) => { const f = def.fields[0]; const v = f ? r[f.key] : ""; return (typeof v === "string" ? v : (v as Bi | undefined)?.en) || `New ${def.item}`; };
  const move = (i: number, by: number) => {
    const a = rows[i], b = rows[i + by];
    if (!a || !b) return;
    change(rows.map((x, n) => (n === i ? b : n === i + by ? a : x)));
    setOpen(open === i ? i + by : open);
  };

  const save = async () => {
    setSaving(true);
    try {
      const texts: ContentMap = {};
      const list = rows.map((r) => fromForm(def.fields, r, texts, saved));
      if (def.fields.some((f) => f.key === "slug")) {
        const used = new Set<string>();
        for (const item of list) {
          let slug = slugify(String(item["slug"] || item["title"] || "")) || "service";
          const base = slug;
          for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
          used.add(slug);
          item["slug"] = slug;
        }
      }
      await saveContent({ ...texts, ...galleries, [listKey(def.name)]: { en: JSON.stringify(list), bn: "", kind: "json" } });
      await load();
      await router.invalidate();
      toast.success(`Saved! ${def.title} is updated on the website.`);
    } catch (e) {
      toast.error("Could not save: " + (e instanceof Error ? e.message : ""));
    } finally { setSaving(false); }
  };

  return (
    <section className="mb-5" aria-label={def.title}>
      <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
        <h4 className="m-0 me-auto">{def.title}</h4>
        <button className="btn btn-primary px-4" onClick={() => void save()} disabled={!dirty || saving}>{saving ? "Saving…" : dirty ? `Save ${def.title} •` : "Saved"}</button>
      </div>
      <p className="text-muted">{def.help}</p>
      {def.searchable && (
        <div className="mb-3" style={{ maxWidth: 420 }}>
          <input className="form-control" type="search" value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${def.item} name…`} aria-label={`Search ${def.title}`} />
        </div>
      )}
      {rows.map((r, i) => ({ r, i })).filter(({ r }) => !def.searchable || !query.trim() || label(r).toLowerCase().includes(query.trim().toLowerCase())).map(({ r, i }) => (
        <div className="le-item" key={i}>
          <div className="le-head">
            <span className="le-num">{i + 1}</span>
            <button type="button" className="le-head-title" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
              <i className={`fa ${open === i ? "fa-chevron-down" : "fa-chevron-right"} me-2 text-primary`}></i>{label(r)}
            </button>
            <div className="d-flex gap-1">
              {!def.fixed && (
                <>
                  <button type="button" className="btn btn-light border btn-sm" aria-label={`Move ${label(r)} up`} disabled={i === 0} onClick={() => move(i, -1)}><i className="fa fa-arrow-up"></i></button>
                  <button type="button" className="btn btn-light border btn-sm" aria-label={`Move ${label(r)} down`} disabled={i === rows.length - 1} onClick={() => move(i, 1)}><i className="fa fa-arrow-down"></i></button>
                  <button type="button" className="btn btn-outline-danger btn-sm" aria-label={`Delete ${label(r)}`}
                    onClick={() => { if (confirm(`Delete “${label(r)}”?`)) { change(rows.filter((_, j) => j !== i)); setOpen(-1); } }}><i className="fa fa-trash"></i></button>
                </>
              )}
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setOpen(open === i ? -1 : i)}>{open === i ? "Close" : "Edit"}</button>
            </div>
          </div>
          {open === i && (
            <div className="le-body">
              <GalleryCtx.Provider value={galleryCtx}>
              {(more ? def.fields : main).map((f) => (
                <div className="mb-3" key={f.key}>
                  <label className="form-label fw-bold mb-1 d-block">{f.label}</label>
                  {f.hint && <div className="form-text mt-0 mb-1">{f.hint}</div>}
                  <FieldInput f={f} value={r[f.key]} set={(v) => change(rows.map((x, j) => (j === i ? { ...x, [f.key]: v } : x)))} />
                </div>
              ))}
              </GalleryCtx.Provider>
              {extra.length > 0 && (
                <button type="button" className="btn btn-link px-0" onClick={() => setMore(!more)}>
                  <i className={`fa ${more ? "fa-minus" : "fa-plus"} me-1`}></i>{more ? "Hide page details" : "Show more page details"}
                </button>
              )}
            </div>
          )}
        </div>
      ))}
      {!def.fixed && (
        <button type="button" className="btn btn-outline-primary" onClick={() => { change([...rows, newRow(def.fields)]); setOpen(rows.length); }}>
          <i className="fa fa-plus me-1"></i>Add {def.item}
        </button>
      )}
    </section>
  );
}
