import { useContext, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { T, Img, EditContext, useContent, useEditable } from "@/lib/editable";
import { bnDigits, useLang, useT } from "@/lib/i18n";
import { useCompany } from "@/lib/use-company";
import { type ListDef, activitiesList, councilList, countUp, countersList, galleryList, hospitalsList, listKey, partnersList, slugify, totalsList, useList, visitorsList } from "@/lib/lists";
import type { ActivityItem, CouncilItem, CounterItem, HospitalItem, PartnerItem, TotalItem, VisitorItem } from "@/lib/dus-data";
import { SectionTitle } from "@/components/site/Layout";
import { Lightbox } from "@/components/site/Lightbox";

const pad = (n: number) => String(n + 1).padStart(2, "0");
const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Page-editor writer for one list: `set(i, key, value)` stores the changed row in `list:<name>`,
 * so a number or note typed on the page is the same data the dashboard list editor shows.
 */
function useListEdit<T extends object>(def: ListDef, list: T[]) {
  const c = useContext(EditContext);
  // Rows whose note was empty when the editor opened keep their typing box while a note is typed in.
  const emptyNotes = useRef<Set<number> | null>(null);
  if (c.edit && !emptyNotes.current) emptyNotes.current = new Set(list.flatMap((r, i) => ((r as { note?: string }).note ? [] : [i])));
  return {
    edit: c.edit,
    set: (i: number, key: string, value: string) => c.setJson(listKey(def.name), list.map((r, j) => (j === i ? { ...r, [key]: value } : r))),
    noteBox: (i: number) => c.edit && !!emptyNotes.current?.has(i),
  };
}

const stopKey = (e: { stopPropagation: () => void }) => e.stopPropagation();

/** A typing box shown only in the page editor, for a value that lives in a list row. */
function ListInput({ value, hint, onEdit }: { value: string; hint: string; onEdit: (v: string) => void }) {
  return (
    <input className="cms-field cms-line" value={value} placeholder={hint} aria-label={hint} size={Math.max(hint.length, value.length) + 1}
      onChange={(e) => onEdit(e.target.value)} onClick={stopKey} onKeyDown={stopKey} />
  );
}

/** A counter number: counts up once when it scrolls into view; an empty value shows "To be updated". In the page editor it is a typing box. */
function Num({ value, className, onEdit }: { value: string; className: string; onEdit?: ((v: string) => void) | undefined }) {
  const { lang } = useLang();
  const tr = useT();
  const ref = useRef<HTMLDivElement>(null);
  const clean = value.trim();
  const target = /^[\d,]+$/.test(clean) ? Number(clean.replace(/,/g, "")) : null;
  const [shown, setShown] = useState<number | null>(target);
  useEffect(() => {
    setShown(target);
    const el = ref.current;
    if (target === null || !el || reducedMotion() || !("IntersectionObserver" in window)) return;
    let frame = 0;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      const start = performance.now();
      const step = (now: number) => {
        const p = Math.min((now - start) / 1800, 1);
        setShown(countUp(target, now - start));
        if (p < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }, { threshold: 0.35 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(frame); };
  }, [target]);
  if (onEdit) return <div className={className}><ListInput value={value} hint="Number" onEdit={onEdit} /></div>;
  if (!clean) return <div className={`${className} pending`}><span><i className="fa fa-clock me-2"></i>{tr("To be updated")}</span></div>;
  const text = target === null || shown === null ? clean : shown.toLocaleString("en-US");
  return <div className={className} ref={ref}>{lang === "bn" ? bnDigits(text) : text}</div>;
}

export function Achievements() {
  const totals = useList<TotalItem>(totalsList);
  const counters = useList<CounterItem>(countersList);
  const te = useListEdit(totalsList, totals);
  const ce = useListEdit(countersList, counters);
  return (
    <section className="band py-5 agm-band" id="achievements">
      <span className="agm-glow" aria-hidden="true" />
      <div className="container position-relative py-4">
        <div className="text-center mx-auto mb-5" style={{ maxWidth: 760 }}>
          <h4 className="section-title"><T d="Total Achievements" line /></h4>
          <h1 className="display-5 mb-4 text-white"><T d="Total Achievements of Dristy Unnayan Sangstha (DUS) Dhaka" /></h1>
          <p style={{ color: "rgba(255,255,255,.65)" }}><T d="Every service counted separately. Verified figures are shown with their period; the remaining totals will be published here after confirmation." /></p>
        </div>
        {totals.map((t, i) => (
          <div className="ach-total" key={i}>
            <div className="ach-total-icon"><i className="fa fa-eye"></i></div>
            <Num value={t.value} className="ach-total-num" onEdit={te.edit ? (v) => te.set(i, "value", v) : undefined} />
            <div className="ach-total-label"><T d={t.label} line /></div>
            {t.note && <p className="ach-total-note"><T d={t.note} /></p>}
          </div>
        ))}
        <div className="counter-grid">
          {counters.map((c, i) => (
            <div className="ctr-card" key={i}>
              <span className="ctr-icon"><i className={`fa ${c.icon || "fa-eye"}`}></i></span>
              <Num value={c.value} className="ctr-num" onEdit={ce.edit ? (v) => ce.set(i, "value", v) : undefined} />
              <div className="ctr-label"><T d={c.label} /></div>
              {ce.noteBox(i)
                ? <div className="ctr-note"><ListInput value={c.note} hint="Period / note (optional)" onEdit={(v) => ce.set(i, "note", v)} /></div>
                : c.note && <div className="ctr-note"><T d={c.note} line /></div>}
            </div>
          ))}
        </div>
        <p className="ach-note"><T d="Glaucoma Screening 3,316 (2014–2019) and Free Friday OPD 2,056 patients (2014–2018) are taken from our own programme records. All other counters are waiting for the confirmed totals — no estimated number is shown." /></p>
      </div>
    </section>
  );
}

export function Hospitals() {
  const hospitals = useList<HospitalItem>(hospitalsList);
  const he = useListEdit(hospitalsList, hospitals);
  const tr = useT();
  return (
    <div className="band py-5" id="hospitals">
      <div className="container">
        <div className="text-center mx-auto mb-5" style={{ maxWidth: 680 }}>
          <h4 className="section-title"><T d="Operations by Hospital" line /></h4>
          <h1 className="display-5 mb-4"><T d="Three Hospitals, Counted Separately" /></h1>
          <p><T d="Free cataract operations arranged by Dristy Unnayan Sangstha (DUS) Dhaka are done at these three eye hospitals. Each hospital's operation count will be shown separately." /></p>
        </div>
        <div className="row g-4 justify-content-center">
          {hospitals.map((h, i) => (
            <div className="col-lg-4 col-md-6" key={i}>
              <div className="hosp-card">
                <span className="hosp-num-bg">{tr(pad(i))}</span>
                <span className="hosp-icon"><i className="fa fa-hospital"></i></span>
                <h3><T d={h.name} /></h3>
                <div className="hosp-loc"><i className="fa fa-map-marker-alt me-2"></i><T d={h.location} line /></div>
                <Num value={h.value} className="hosp-count" onEdit={he.edit ? (v) => he.set(i, "value", v) : undefined} />
                <div className="hosp-count-label"><T d="Operations" line /></div>
                <p className="hosp-addr"><T d={h.address} /></p>
                <span className="why-corner" aria-hidden="true" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const initials = (name: string) => {
  const words = name.replace(/[^A-Za-z ]/g, "").split(" ").filter(Boolean);
  const [a, b] = words;
  if (!a) return "★";
  return (b ? `${a[0] ?? ""}${b[0] ?? ""}` : a.slice(0, 2)).toUpperCase();
};

export function Partners() {
  const partners = useList<PartnerItem>(partnersList);
  return (
    <div className="band py-5" id="partners">
      <div className="container">
        <div className="text-center mx-auto mb-5" style={{ maxWidth: 720 }}>
          <h4 className="section-title"><T d="Strong Partners — For Cataract" line /></h4>
          <h1 className="display-5 mb-4"><T d="The Hands Behind Free Cataract Surgery" /></h1>
          <p><T d="Dristy Unnayan Sangstha (DUS) Dhaka is grateful to the organisations and people whose support makes free cataract operations possible." /></p>
        </div>
        <div className="partner-grid">
          {partners.map((p, i) => (
            <div className="partner-card" key={i}>
              <span className="partner-mark">{initials(p.name)}</span>
              <strong><T d={p.name} /></strong>
              {p.sub && <small><T d={p.sub} line /></small>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Sliding activity cards. Moves by itself until paused; stays still for visitors who prefer reduced motion. */
export function ActivitiesCarousel({ title = true }: { title?: boolean }) {
  const list = useList<ActivityItem>(activitiesList);
  const tr = useT();
  const { edit } = useEditable();
  const [index, setIndex] = useState(0);
  const [perView, setPerView] = useState(3);
  const [playing, setPlaying] = useState(true);
  const [hover, setHover] = useState(false);
  const max = Math.max(list.length - perView, 0);
  const at = Math.min(index, max);

  useEffect(() => {
    const fit = () => setPerView(window.innerWidth <= 767 ? 1 : window.innerWidth <= 991 ? 2 : 3);
    fit();
    if (reducedMotion()) setPlaying(false);
    window.addEventListener("resize", fit, { passive: true });
    return () => window.removeEventListener("resize", fit);
  }, []);
  useEffect(() => {
    if (!playing || hover || edit || max === 0) return;
    const t = setInterval(() => { if (!document.hidden) setIndex((i) => (i >= max ? 0 : i + 1)); }, 4000);
    return () => clearInterval(t);
  }, [playing, hover, edit, max]);

  return (
    <div className="band py-5" id="activities">
      <div className="container">
        {title && <SectionTitle kicker="Our Activities" title="Real Work. Restored Sight." />}
        <div className="acar" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
          <button type="button" className="agm-arrow agm-prev" aria-label={tr("Previous activities")} onClick={() => setIndex(at <= 0 ? max : at - 1)}><i className="fa fa-arrow-left"></i></button>
          <div className="car-viewport">
            <div className="car-track" style={edit ? { flexWrap: "wrap" } : { transform: `translateX(calc((100% + 1.75rem) * ${-at} / ${perView}))` }}>
              {list.map((a, i) => (
                <article className="pj-card" key={i}>
                  <div className="pj-media">
                    <Img src={a.image} alt={tr(a.title)} loading="lazy" />
                    <span className="pj-shade" aria-hidden="true" />
                    <span className="pj-chip"><i className="fa fa-calendar-alt"></i><T d={a.date} line /></span>
                    <span className="pj-num">{tr(pad(i))}</span>
                    <div className="pj-overlay-title"><span><T d={a.place} line /></span><h3><T d={a.title} /></h3></div>
                  </div>
                  <div className="pj-body">
                    <div className="pj-meta">
                      <div><small><T d="Date" /></small><strong>{tr(a.date)}</strong></div>
                      <div><small><T d="Place" /></small><strong>{tr(a.place)}</strong></div>
                    </div>
                    <p className="pj-text"><T d={a.text} /></p>
                    {a.credit && <div className="pj-credit">{tr("Photo / Report: ")}{a.credit}</div>}
                  </div>
                </article>
              ))}
            </div>
          </div>
          <button type="button" className="agm-arrow agm-next" aria-label={tr("Next activities")} onClick={() => setIndex(at >= max ? 0 : at + 1)}><i className="fa fa-arrow-right"></i></button>
          {!edit && max > 0 && (
            <div className="car-dots">
              {Array.from({ length: max + 1 }, (_, i) => (
                <button key={i} type="button" className={i === at ? "is-active" : ""} aria-label={`${tr("Slide")} ${tr(String(i + 1))}`} onClick={() => setIndex(i)} />
              ))}
              <button type="button" className="car-pause" aria-label={tr(playing ? "Stop slideshow" : "Play slideshow")} onClick={() => setPlaying(!playing)}>
                <i className={`fa ${playing ? "fa-pause" : "fa-play"}`}></i>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function VisitorsGrid() {
  const list = useList<VisitorItem>(visitorsList);
  const tr = useT();
  const company = useCompany();
  const { edit, get } = useEditable();
  const { content } = useContent();
  const [open, setOpen] = useState(-1);
  // Each visitor opens on its own photo, followed by its extra photos, so added photos are never hidden.
  const visitorPhotos = list.flatMap((v) => {
    const main = get(v.image, v.image);
    return [main, ...galleryList(content, v.image)].map((src) => ({ src, title: tr(v.title), text: tr(v.text), meta: tr(v.date) }));
  });
  const startOf = (i: number) => list.slice(0, i).reduce((n, v) => n + 1 + galleryList(content, v.image).length, 0);
  return (
    <div className="band py-5" id="visitors">
      <div className="container">
        <div className="text-center mx-auto mb-5" style={{ maxWidth: 720 }}>
          <h4 className="section-title"><T d="Visitors" line /></h4>
          <h1 className="display-5 mb-4"><T d="Visitors — Photos & Writing" /></h1>
          <p><T d="A dedicated corner for photos and writing about eye examinations, cataract patients, camps and visits. Tap any photo to see it larger with the full text." /></p>
        </div>
        <div className="row g-4">
          {list.map((v, i) => {
            const body = (
              <>
                <span className="aud-media" style={{ display: "block" }}>
                  <Img src={v.image} alt={tr(v.title)} loading="lazy" noPhotos={!edit} />
                  <span className="aud-shade" aria-hidden="true" />
                  <span className="aud-num">{tr(pad(i))}</span>
                  <span className="aud-corner" aria-hidden="true" />
                </span>
                <span className="aud-body" style={{ display: "block" }}>
                  <span className="aud-icon"><i className="fa fa-camera"></i></span>
                  <span className="aud-title h3 d-block"><T d={v.title} /></span>
                  <span className="aud-sub"><i className="fa fa-calendar-alt me-1"></i><T d={v.date} line /></span>
                  <span className="aud-text d-block"><T d={v.text} /></span>
                </span>
              </>
            );
            return (
              <div className="col-lg-3 col-md-6" key={i}>
                {edit ? <div className="aud-card">{body}</div>
                  : <button type="button" className="aud-card vis-card" onClick={() => setOpen(startOf(i))}>{body}</button>}
              </div>
            );
          })}
        </div>
      </div>
      {open >= 0 && (
        <Lightbox index={open} onIndex={setOpen} onClose={() => setOpen(-1)}
          items={visitorPhotos}>
          <Link className="btn btn-outline-primary py-3 px-4" to="/contact">{tr("Get Free Treatment")}</Link>
          <a className="btn btn-outline-dark py-3 px-4" href={company.whatsappHref} target="_blank" rel="noreferrer"><i className="fab fa-whatsapp me-2"></i>{tr("WhatsApp")}</a>
        </Lightbox>
      )}
    </div>
  );
}

export function CouncilList() {
  const council = useList<CouncilItem>(councilList);
  const tr = useT();
  const c = useContext(EditContext);
  // In the page editor a member without a photo gets one by clicking the placeholder; it is stored on the member itself.
  const addPhoto = (i: number) => void c.upload(`council-${slugify(council[i]?.name ?? "member")}`)
    .then((url) => c.setJson(listKey(councilList.name), council.map((m, j) => (j === i ? { ...m, image: url } : m))));
  return (
    <ul className="fnd-council mb-0">
      {council.map((m, i) => (
        <li key={i} className={/secretary general/i.test(m.role) && !/joint/i.test(m.role) ? "is-founder" : ""}>
          {m.image
            ? <Img className="fnd-council-photo" src={m.image} alt={tr(m.name)} loading="lazy" />
            : c.edit
              ? <button type="button" className="fnd-council-photo is-demo cms-img" style={{ padding: 0 }} title="Click to add this member's photo" aria-label={`Add photo of ${m.name}`} onClick={(e) => { e.preventDefault(); e.stopPropagation(); addPhoto(i); }}><i className="fa fa-camera" aria-hidden="true"></i><small>Add photo</small></button>
              : <span className="fnd-council-photo is-demo" role="img" aria-label={tr("Demo photo — real photo coming soon")}><i className="fa fa-user" aria-hidden="true"></i><small>{tr("Demo")}</small></span>}
          <span><T d={m.name} /></span><em><T d={m.role} line /></em>
        </li>
      ))}
    </ul>
  );
}
