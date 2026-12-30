import { useMemo, useState } from "react";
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
  const [zoom, setZoom] = useState(1);

  const ops = (d: BdDistrict) => districtNumber(stats.get(d.id)?.operations ?? "");
  const maxOps = Math.max(0, ...bdDistricts.map((d) => ops(d) ?? 0));
  const totalOps = bdDistricts.reduce((sum, d) => sum + (ops(d) ?? 0), 0);
  const totalCamps = bdDistricts.reduce((sum, d) => sum + (districtNumber(stats.get(d.id)?.camps ?? "") ?? 0), 0);
  const covered = bdDistricts.filter((d) => (ops(d) ?? 0) > 0 || (districtNumber(stats.get(d.id)?.camps ?? "") ?? 0) > 0).length;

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
        <SectionTitle k="bdmap" kicker="Where We Work" title="Our Work Across 64 Districts" />
        <p className="bdmap-lead">
          <T k="bdmap.lead" d="Touch or move your cursor over any district of Bangladesh to see how many free operations, eye camps and patients DUS has served there." />
        </p>
        <div className="row g-4 align-items-stretch">
          <div className="col-lg-7">
            <div className="bdmap-card">
              <div className="bdmap-zoom" role="group" aria-label={tr("Map zoom")}>
                <button type="button" aria-label={tr("Zoom in")} disabled={zoom >= 2.6} onClick={() => setZoom((z) => Math.min(2.6, +(z + 0.4).toFixed(2)))}><i className="fa fa-plus"></i></button>
                <button type="button" aria-label={tr("Zoom out")} disabled={zoom <= 1} onClick={() => setZoom((z) => Math.max(1, +(z - 0.4).toFixed(2)))}><i className="fa fa-minus"></i></button>
                <button type="button" aria-label={tr("Reset map")} disabled={zoom === 1} onClick={() => setZoom(1)}><i className="fa fa-compress"></i></button>
              </div>
              <div className="bdmap-stage">
                <svg
                  className="bdmap-svg" viewBox={`0 0 ${BD_MAP_W} ${BD_MAP_H}`} role="group"
                  aria-label={tr("Map of Bangladesh with 64 districts")}
                  style={{ transform: `scale(${zoom})`, transformOrigin: `${(active.cx / BD_MAP_W) * 100}% ${(active.cy / BD_MAP_H) * 100}%` }}
                  onMouseLeave={() => setHoverId(null)}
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
                  {bdDistricts.filter((d) => (ops(d) ?? 0) > 0).map((d) => (
                    <circle key={`ops-${d.id}`} cx={d.cx + (NUDGE[d.id]?.[0] ?? 0)} cy={d.cy + (NUDGE[d.id]?.[1] ?? 0) + labelSize(d) * 0.95}
                      r={4.6} className="bdmap-ops-dot" />
                  ))}
                  {bdDistricts.map((d) => (
                    <text key={`label-${d.id}`} x={d.cx + (NUDGE[d.id]?.[0] ?? 0)} y={d.cy + (NUDGE[d.id]?.[1] ?? 0)} textAnchor="middle" dominantBaseline="middle"
                      className={`bdmap-label${d.id === active.id ? " is-active" : ""}`} fontSize={labelSize(d)}>
                      {name(d)}
                    </text>
                  ))}
                </svg>
                {hoverId && (
                  <div className="bdmap-tip" style={{ left: `${(active.cx / BD_MAP_W) * 100}%`, top: `${(active.cy / BD_MAP_H) * 100}%` }}>
                    <strong>{name(active)}</strong>
                    <span>{ops(active) === null ? tr("To be updated") : `${tr((ops(active) ?? 0).toLocaleString("en-US"))} ${tr("free operations")}`}</span>
                  </div>
                )}
              </div>
              <div className="bdmap-legend">
                {DIVISIONS.map((div) => (
                  <span key={div} className="bdmap-legend-div">
                    <i style={{ background: `hsl(${DIVISION_HUES[div]![0]} ${DIVISION_HUES[div]![1]}% 68%)` }}></i>
                    <T d={`${div} Division`} />
                  </span>
                ))}
                <span className="bdmap-legend-ops"><i></i><T d="Operations recorded" /></span>
              </div>
            </div>
          </div>
          <div className="col-lg-5">
            <div className="bdmap-panel">
              <label className="bdmap-search-label" htmlFor="bdmap-select"><T d="Find your district" /></label>
              <select id="bdmap-select" className="form-select bdmap-select" value={selectedId}
                onChange={(e) => { setSelectedId(e.target.value); setHoverId(null); }}>
                {bdDistricts.map((d) => (
                  <option key={d.id} value={d.id}>{name(d)}{lang === "bn" ? ` (${d.en})` : ` (${d.bn})`}</option>
                ))}
              </select>
              <div className="bdmap-active">
                <span className="bdmap-active-pin"><i className="fa fa-map-marker-alt"></i></span>
                <div>
                  <h3>{name(active)}</h3>
                  <p>{lang === "bn" ? active.en : active.bn} · <T d={`${active.division} Division`} /></p>
                </div>
              </div>
              <div className="bdmap-stats">
                {statBox("Free Operations", activeStats?.operations, "fa-eye")}
                {statBox("Eye Camps", activeStats?.camps, "fa-campground")}
                {statBox("Patients Served", activeStats?.patients, "fa-users")}
              </div>
              {activeStats?.note?.trim() ? <p className="bdmap-note"><T d={activeStats.note.trim()} /></p> : null}
              <div className="bdmap-totals">
                <div><strong>{totalOps > 0 ? tr(totalOps.toLocaleString("en-US")) : tr("64")}</strong><span><T d={totalOps > 0 ? "Operations on this map" : "Districts on this map"} /></span></div>
                <div><strong>{tr(String(covered))}<small> / {tr("64")}</small></strong><span><T d="Districts with DUS work recorded" /></span></div>
                <div><strong>{totalCamps > 0 ? tr(totalCamps.toLocaleString("en-US")) : tr("8")}</strong><span><T d={totalCamps > 0 ? "Eye camps on this map" : "Divisions covered"} /></span></div>
              </div>
              <p className="bdmap-hint"><i className="fa fa-hand-pointer me-2"></i><T d="Hover, tap or search a district — its details will show here." /></p>
            </div>
          </div>
        </div>
        <p className="bdmap-credit"><T d="District boundaries: geoBoundaries (Bangladesh Bureau of Statistics, OCHA ROAP), CC BY 3.0 IGO." /></p>
      </div>
    </section>
  );
}
