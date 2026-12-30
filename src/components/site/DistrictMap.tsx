import { useEffect, useMemo, useRef, useState } from "react";
import { SectionTitle } from "@/components/site/Layout";
import { BD_MAP_H, BD_MAP_W, bdDistricts, type BdDistrict } from "@/lib/bd-districts";
import type { DistrictItem } from "@/lib/dus-data";
import { T } from "@/lib/editable";
import { useLang, useT } from "@/lib/i18n";
import { districtsList, useList } from "@/lib/lists";

/** "1,250" / "১২৫০" -> 1250; empty or unreadable -> null (shown as “To be updated”, never invented). */
export function districtNumber(v: string): number | null {
  const digits = v.replace(/[০-৯]/g, (c) => String("০১২৩৪৫৬৭৮৯".indexOf(c))).replace(/[^0-9.]/g, "");
  if (!digits) return null;
  const n = Number(digits);
  return Number.isFinite(n) ? n : null;
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");
const ALIASES: Record<string, string> = {
  barisal: "barishal", bogra: "bogura", chittagong: "chattogram", comilla: "cumilla",
  jessore: "jashore", nawabganj: "chapainawabganj", brahamanbaria: "brahmanbaria", maulvibazar: "moulvibazar",
};

/** Match saved admin rows to map districts by name (old spellings too), falling back to row order. */
export function matchDistricts(rows: DistrictItem[]): Map<string, DistrictItem> {
  const byName = new Map<string, DistrictItem>();
  for (const r of rows) {
    const key = norm(r.name);
    byName.set(ALIASES[key] ?? key, r);
  }
  const out = new Map<string, DistrictItem>();
  bdDistricts.forEach((d, i) => {
    const row = byName.get(norm(d.en)) ?? (rows.length === bdDistricts.length ? rows[i] : undefined);
    if (row) out.set(d.id, row);
  });
  return out;
}

/** Operation-count summary for the panel: total, districts with operations, top districts. */
export function districtOpsSummary(rows: DistrictItem[]) {
  const stats = matchDistricts(rows);
  const ranked = bdDistricts
    .map((d) => ({ district: d, operations: districtNumber(stats.get(d.id)?.operations ?? "") ?? 0 }))
    .filter((r) => r.operations > 0)
    .sort((a, b) => b.operations - a.operations);
  return {
    total: ranked.reduce((sum, r) => sum + r.operations, 0),
    covered: ranked.length,
    top: ranked.slice(0, 5),
  };
}

// Printed-atlas colours: one hue family per division, shade varies per district
// so neighbours stay distinct. Operations deepen the district colour + add a dot.
const DIVISION_HUES: Record<string, [number, number]> = {
  Rangpur: [105, 45], Rajshahi: [32, 85], Khulna: [172, 45], Barishal: [335, 65],
  Dhaka: [47, 85], Mymensingh: [268, 45], Sylhet: [205, 65], Chattogram: [6, 70],
};
export const DIVISIONS = Object.keys(DIVISION_HUES);
const shadeIndex = new Map(bdDistricts.map((d, i) => [d.id, (i * 0.6180339887) % 1]));

export function DistrictMap() {
  const tr = useT();
  const { lang } = useLang();
  const rows = useList<DistrictItem>(districtsList);
  const stats = useMemo(() => matchDistricts(rows), [rows]);
  const [selectedId, setSelectedId] = useState("dhaka");
  const [hoverId, setHoverId] = useState<string | null>(null);
  // Google-Maps style view: scale k + pan offset x/y (px, clamped to stage).
  const [view, setView] = useState({ k: 1, x: 0, y: 0 });
  const [smooth, setSmooth] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [stageSize, setStageSize] = useState({ w: 0, h: 0 });
  const stageRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ dist: number; view: { k: number; x: number; y: number }; mid: { x: number; y: number } } | null>(null);
  const moved = useRef(0);
  const lastTap = useRef(0);
  const viewRef = useRef(view);
  viewRef.current = view;

  const clampView = (v: { k: number; x: number; y: number }) => {
    const el = stageRef.current;
    const k = Math.min(4, Math.max(1, v.k));
    if (!el || k <= 1) return { k, x: 0, y: 0 };
    const r = el.getBoundingClientRect();
    return { k, x: Math.min(0, Math.max(r.width * (1 - k), v.x)), y: Math.min(0, Math.max(r.height * (1 - k), v.y)) };
  };
  const zoomAt = (cx: number, cy: number, factor: number, animate = false) => {
    setSmooth(animate);
    setView((v) => {
      const k = Math.min(4, Math.max(1, v.k * factor));
      const s = k / v.k;
      return clampView({ k, x: cx - (cx - v.x) * s, y: cy - (cy - v.y) * s });
    });
  };
  const zoomCenter = (factor: number) => {
    const r = stageRef.current?.getBoundingClientRect();
    if (r) zoomAt(r.width / 2, r.height / 2, factor, true);
  };
  const resetView = () => { setSmooth(true); setView({ k: 1, x: 0, y: 0 }); };

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      setStageSize({ w: r.width, h: r.height });
      setView((v) => clampView(v));
    });
    ro.observe(el);
    // Ctrl/⌘ + wheel (and trackpad pinch) zooms to cursor; plain wheel scrolls page.
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const r = el.getBoundingClientRect();
      zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * 0.0022));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => { ro.disconnect(); el.removeEventListener("wheel", onWheel); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const localPos = (e: React.PointerEvent) => {
    const r = stageRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, localPos(e));
    moved.current = 0;
    setSmooth(false);
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()] as [{ x: number; y: number }, { x: number; y: number }];
      gesture.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), view: viewRef.current, mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
      setHoverId(null);
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const pos = localPos(e);
    pointers.current.set(e.pointerId, pos);
    if (pointers.current.size === 2 && gesture.current) {
      const [a, b] = [...pointers.current.values()] as [{ x: number; y: number }, { x: number; y: number }];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const g = gesture.current;
      const k = Math.min(4, Math.max(1, g.view.k * (dist / Math.max(1, g.dist))));
      const s = k / g.view.k;
      moved.current = 99;
      setDragging(true);
      setView(clampView({ k, x: mid.x - (g.mid.x - g.view.x) * s, y: mid.y - (g.mid.y - g.view.y) * s }));
      return;
    }
    const dx = pos.x - prev.x, dy = pos.y - prev.y;
    moved.current += Math.abs(dx) + Math.abs(dy);
    if (moved.current > 6) { setDragging(true); setHoverId(null); }
    if (viewRef.current.k > 1 && (dx || dy)) {
      setView((v) => clampView({ ...v, x: v.x + dx, y: v.y + dy }));
    }
  };
  const endPointer = (e: React.PointerEvent) => {
    const wasPinch = pointers.current.size >= 2;
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) gesture.current = null;
    if (pointers.current.size === 0) {
      setDragging(false);
      // Double-tap zoom (touch), without fighting district tap-select.
      if (e.pointerType === "touch" && !wasPinch && moved.current <= 6) {
        const now = Date.now();
        if (now - lastTap.current < 320) {
          const pos = localPos(e);
          if (viewRef.current.k >= 2.4) resetView(); else zoomAt(pos.x, pos.y, 1.9, true);
          lastTap.current = 0;
        } else lastTap.current = now;
      }
    }
  };

  const ops = (d: BdDistrict) => districtNumber(stats.get(d.id)?.operations ?? "");
  const maxOps = Math.max(0, ...bdDistricts.map((d) => ops(d) ?? 0));
  const totalOps = bdDistricts.reduce((sum, d) => sum + (ops(d) ?? 0), 0);
  const totalCamps = bdDistricts.reduce((sum, d) => sum + (districtNumber(stats.get(d.id)?.camps ?? "") ?? 0), 0);
  const summary = useMemo(() => districtOpsSummary(rows), [rows]);
  const covered = summary.covered;
  const zoomToDistrict = (d: BdDistrict) => {
    setSelectedId(d.id); setHoverId(null);
    const r = stageRef.current?.getBoundingClientRect();
    if (!r) return;
    const k = 2.2;
    setSmooth(true);
    setView(clampView({ k, x: r.width / 2 - k * (d.cx / BD_MAP_W) * r.width, y: r.height / 2 - k * (d.cy / BD_MAP_H) * r.height }));
  };

  const active = bdDistricts.find((d) => d.id === (hoverId ?? selectedId)) ?? bdDistricts[0]!;
  const activeStats = stats.get(active.id);
  const name = (d: BdDistrict) => (lang === "bn" ? d.bn : d.en);
  const fill = (d: BdDistrict) => {
    const [hue, sat] = DIVISION_HUES[d.division] ?? [205, 60];
    const v = ops(d);
    const depth = v && maxOps > 0 ? Math.sqrt(v / maxOps) * 20 : 0;
    const light = 74 - (shadeIndex.get(d.id) ?? 0) * 13 - depth;
    return `hsl(${hue} ${Math.min(88, sat + depth)}% ${Math.max(42, light)}%)`;
  };
  const labelSize = (d: BdDistrict) => Math.max(7.5, Math.min(13, (d.size * 2.75) / Math.max(4, name(d).length)));
  // Hand nudges so crowded central labels never sit on top of each other.
  const NUDGE: Record<string, [number, number]> = {
    chapainawabganj: [42, 0], dhaka: [-8, -15], narayanganj: [18, 9], habiganj: [-12, -4],
    moulvibazar: [16, 10], shariatpur: [-14, -3], chandpur: [16, 4], munshiganj: [12, 12], faridpur: [-10, 2],
  };
  const statBox = (label: string, value: string | undefined, icon: string) => {
    const n = districtNumber(value ?? "");
    return (
      <div className="bdmap-stat">
        <span className="bdmap-stat-icon"><i className={`fa ${icon}`}></i></span>
        <strong>{n === null ? <small><T d="To be updated" /></small> : tr(n.toLocaleString("en-US"))}</strong>
        <span><T d={label} /></span>
      </div>
    );
  };

  return (
    <section className="band py-5 bdmap" id="district-map">
      <div className="container position-relative">
        <SectionTitle k="bdmap" kicker="Operations by District" title="Free Operations in Every District" />
        <p className="bdmap-lead">
          <T k="bdmap.lead" d="This map shows how many free operations DUS has done in each of the 64 districts. The number on every district is its operation count — hover or tap a district to see its details." />
        </p>
        <div className="row g-4 align-items-stretch">
          <div className="col-lg-7">
            <div className="bdmap-card">
              <div className="bdmap-zoom" role="group" aria-label={tr("Map zoom")}>
                <button type="button" aria-label={tr("Zoom in")} disabled={view.k >= 4} onClick={() => zoomCenter(1.5)}><i className="fa fa-plus"></i></button>
                <button type="button" aria-label={tr("Zoom out")} disabled={view.k <= 1} onClick={() => zoomCenter(1 / 1.5)}><i className="fa fa-minus"></i></button>
                <button type="button" aria-label={tr("Reset map")} disabled={view.k === 1 && view.x === 0 && view.y === 0} onClick={resetView}><i className="fa fa-compress"></i></button>
              </div>
              <div
                ref={stageRef}
                className={`bdmap-stage${dragging ? " is-dragging" : ""}`}
                style={{ touchAction: view.k > 1.01 ? "none" : "pan-y" }}
                onPointerDown={onPointerDown} onPointerMove={onPointerMove}
                onPointerUp={endPointer} onPointerCancel={endPointer}
                onClickCapture={(e) => { if (moved.current > 7) { e.preventDefault(); e.stopPropagation(); } }}
                onDoubleClick={(e) => {
                  const r = stageRef.current!.getBoundingClientRect();
                  if (e.shiftKey || viewRef.current.k >= 3.4) resetView();
                  else zoomAt(e.clientX - r.left, e.clientY - r.top, 1.8, true);
                }}
                onMouseLeave={() => setHoverId(null)}
              >
                <svg
                  className="bdmap-svg" viewBox={`0 0 ${BD_MAP_W} ${BD_MAP_H}`} role="group"
                  aria-label={tr("Map of Bangladesh with 64 districts")}
                  style={{
                    transform: `translate(${view.x}px, ${view.y}px) scale(${view.k})`,
                    transformOrigin: "0 0",
                    transition: smooth ? "transform .35s ease" : "none",
                  }}
                >
                  {bdDistricts.map((d) => (
                    <path
                      key={d.id} d={d.path} fill={fill(d)} tabIndex={0} role="button"
                      className={`bdmap-district${d.id === active.id ? " is-active" : ""}`}
                      aria-label={`${name(d)} — ${ops(d) === null ? tr("To be updated") : `${tr((ops(d) ?? 0).toLocaleString("en-US"))} ${tr("free operations")}`}`}
                      onMouseEnter={() => setHoverId(d.id)}
                      onClick={() => setSelectedId(d.id)}
                      onFocus={() => { setHoverId(d.id); setSelectedId(d.id); }}
                      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelectedId(d.id); } }}
                    />
                  ))}
                  {bdDistricts.map((d) => {
                    const v = ops(d);
                    const text = v === null ? "—" : tr(v.toLocaleString("en-US"));
                    const font = v === null ? 9 : 9.5 + (maxOps > 0 ? Math.sqrt(v / maxOps) * 3.5 : 0);
                    const w = Math.max(17, text.length * font * 0.62 + 9);
                    const x = d.cx + (NUDGE[d.id]?.[0] ?? 0);
                    const y = d.cy + (NUDGE[d.id]?.[1] ?? 0) + labelSize(d) * 0.85 + font * 0.55;
                    const counter = Math.max(0.55, 1 / Math.sqrt(view.k));
                    return (
                      <g key={`badge-${d.id}`} transform={`translate(${x} ${y}) scale(${counter})`} className="bdmap-badge">
                        <rect x={-w / 2} y={-(font + 6) / 2} width={w} height={font + 6} rx={(font + 6) / 2}
                          className={v === null ? "bdmap-badge-empty" : "bdmap-badge-count"} />
                        <text textAnchor="middle" dominantBaseline="central" fontSize={font}
                          className={v === null ? "bdmap-badge-text-empty" : "bdmap-badge-text"}>{text}</text>
                      </g>
                    );
                  })}
                  {bdDistricts.map((d) => (
                    <text key={`label-${d.id}`} x={d.cx + (NUDGE[d.id]?.[0] ?? 0)} y={d.cy + (NUDGE[d.id]?.[1] ?? 0)} textAnchor="middle" dominantBaseline="middle"
                      className={`bdmap-label${d.id === active.id ? " is-active" : ""}`} fontSize={labelSize(d)}>
                      {name(d)}
                    </text>
                  ))}
                </svg>
                {hoverId && !dragging && (
                  <div className="bdmap-tip" style={{
                    left: view.x + view.k * (active.cx / BD_MAP_W) * stageSize.w,
                    top: view.y + view.k * (active.cy / BD_MAP_H) * stageSize.h,
                  }}>
                    <span className="bdmap-tip-name">{name(active)}</span>
                    <strong className="bdmap-tip-count">{ops(active) === null ? "—" : tr((ops(active) ?? 0).toLocaleString("en-US"))}</strong>
                    <span>{ops(active) === null ? tr("Operation number not added yet") : tr("free operations")}</span>
                  </div>
                )}
                <div className="bdmap-move-hint"><i className="fa fa-arrows-up-down-left-right"></i><T d="Drag to move · Ctrl + scroll or pinch to zoom" /></div>
              </div>
              <div className="bdmap-legend">
                <span className="bdmap-legend-badge"><i>125</i><T d="Number = free operations in that district" /></span>
                <span className="bdmap-legend-badge is-empty"><i>—</i><T d="Number not added yet" /></span>
                {DIVISIONS.map((div) => (
                  <span key={div} className="bdmap-legend-div">
                    <i style={{ background: `hsl(${DIVISION_HUES[div]![0]} ${DIVISION_HUES[div]![1]}% 68%)` }}></i>
                    <T d={`${div} Division`} />
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="col-lg-5">
            <div className="bdmap-panel">
              <label className="bdmap-search-label" htmlFor="bdmap-select"><T d="Find your district" /></label>
              <select id="bdmap-select" className="form-select bdmap-select" value={selectedId}
                onChange={(e) => { setSelectedId(e.target.value); setHoverId(null); }}>
                {bdDistricts.map((d) => (
                  <option key={d.id} value={d.id}>{name(d)} — {ops(d) === null ? "—" : tr((ops(d) ?? 0).toLocaleString("en-US"))}</option>
                ))}
              </select>
              <div className="bdmap-active">
                <span className="bdmap-active-pin"><i className="fa fa-map-marker-alt"></i></span>
                <div>
                  <h3>{name(active)}</h3>
                  <p>{lang === "bn" ? active.en : active.bn} · <T d={`${active.division} Division`} /></p>
                </div>
              </div>
              <div className="bdmap-ops-hero">
                <span className="bdmap-ops-hero-label"><i className="fa fa-eye"></i><T d="Free operations in this district" /></span>
                <strong>{ops(active) === null ? "—" : tr((ops(active) ?? 0).toLocaleString("en-US"))}</strong>
                <span>{ops(active) === null
                  ? <T d="Operation number not added yet for this district." />
                  : <T d="free operations done by DUS here" />}</span>
              </div>
              <div className="bdmap-stats bdmap-stats-two">
                {statBox("Eye Camps", activeStats?.camps, "fa-campground")}
                {statBox("Patients Served", activeStats?.patients, "fa-users")}
              </div>
              {activeStats?.note?.trim() ? <p className="bdmap-note"><T d={activeStats.note.trim()} /></p> : null}
              <div className="bdmap-totals">
                <div><strong>{totalOps > 0 ? tr(totalOps.toLocaleString("en-US")) : "—"}</strong><span><T d="Total operations (all districts)" /></span></div>
                <div><strong>{tr(String(covered))}<small> / {tr("64")}</small></strong><span><T d="Districts with operations" /></span></div>
                <div><strong>{totalCamps > 0 ? tr(totalCamps.toLocaleString("en-US")) : "—"}</strong><span><T d="Eye camps on this map" /></span></div>
              </div>
              {summary.top.length > 0 ? (
                <div className="bdmap-top">
                  <h4><T d="Districts with the most operations" /></h4>
                  {summary.top.map((r, i) => (
                    <button key={r.district.id} type="button" className={r.district.id === selectedId ? "is-active" : ""}
                      onClick={() => zoomToDistrict(r.district)}>
                      <span className="bdmap-top-rank">{tr(String(i + 1))}</span>
                      <span className="bdmap-top-name">{name(r.district)}</span>
                      <strong>{tr(r.operations.toLocaleString("en-US"))}</strong>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="bdmap-empty">
                  <i className="fa fa-circle-info me-2"></i>
                  <T d="District-wise operation numbers are not added yet. When they are added from Admin → Achievements → Operations by district (map), every district badge, the total and the top-districts list will show here automatically." />
                </p>
              )}
              <p className="bdmap-hint"><i className="fa fa-hand-pointer me-2"></i><T d="Hover, tap or search a district — its details will show here." /></p>
            </div>
          </div>
        </div>
        <p className="bdmap-credit"><T d="District boundaries: geoBoundaries (Bangladesh Bureau of Statistics, OCHA ROAP), CC BY 3.0 IGO." /></p>
      </div>
    </section>
  );
}
