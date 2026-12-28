import { useState, type FormEvent } from "react";
import { Slots } from "@/components/site/Blocks";
import { T } from "@/lib/editable";
import { useT } from "@/lib/i18n";
import { PageHeader } from "@/components/site/Layout";
import { realPhotos } from "@/lib/verified-reports";
import {
  usePortalRows, youtubeEmbed,
  type Campaign, type DusDocument, type PatientStory,
} from "@/lib/portals";

const fmtDate = (d: string | null) => {
  if (!d) return "";
  const date = new Date(`${d}T00:00:00`);
  return Number.isNaN(date.getTime()) ? d : date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
};

function Empty({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="portal-empty">
      <i className={`fa ${icon}`}></i>
      <h3><T d={title} /></h3>
      <p className="mb-0"><T d={text} /></p>
    </div>
  );
}

/* ---------------- Campaigns ---------------- */

type CampaignTab = "upcoming" | "recent" | "past";
const campaignTab = (c: Campaign): CampaignTab => {
  const today = new Date().toISOString().slice(0, 10);
  if (c.status === "completed" || (c.end_date && c.end_date < today) || (c.campaign_date && c.campaign_date < today && c.status !== "ongoing")) return "past";
  if (c.status === "ongoing") return "recent";
  return "upcoming";
};

export function CampaignsPage() {
  const [tab, setTab] = useState<CampaignTab>("upcoming");
  const { rows, loaded } = usePortalRows<Campaign>("campaigns");
  const shown = rows.filter((c) => campaignTab(c) === tab);
  const tabs: [CampaignTab, string, string][] = [
    ["upcoming", "Upcoming Campaigns", "fa-calendar-plus"],
    ["recent", "Recent Campaigns", "fa-bullhorn"],
    ["past", "Past Campaigns", "fa-history"],
  ];
  return (
    <Slots page="campaigns">
      <PageHeader title="Campaigns" crumb="Campaigns" image={realPhotos.mithamoinCamp.image} />
      <div className="band py-5">
        <div className="container">
          <div className="text-center mx-auto mb-4" style={{ maxWidth: 720 }}>
            <h4 className="section-title"><T d={"Eye Care Campaigns"} /></h4>
            <h1 className="display-5 mb-3"><T d={"Free Eye Camps Across Bangladesh"} /></h1>
            <p><T d={"See our upcoming, recent and past eye care campaigns. Come to a camp near you for a free eye check-up."} /></p>
          </div>
          <div className="portal-tabs" role="tablist">
            {tabs.map(([k, label, icon]) => (
              <button key={k} type="button" role="tab" aria-selected={tab === k}
                className={`portal-tab ${tab === k ? "is-active" : ""}`} onClick={() => setTab(k)}>
                <i className={`fa ${icon}`}></i><T d={label} />
                <span className="portal-tab-count">{rows.filter((c) => campaignTab(c) === k).length}</span>
              </button>
            ))}
          </div>
          {loaded && shown.length === 0 && (
            <Empty icon="fa-calendar-alt" title="No campaigns here yet"
              text="New eye camp dates will appear here. Please call us to know about the next camp." />
          )}
          <div className="row g-4">
            {shown.map((c) => (
              <div className="col-lg-4 col-md-6" key={c.id}>
                <article className="portal-card">
                  {c.image_url
                    ? <img src={c.image_url} alt={c.title} loading="lazy" />
                    : <div className="portal-card-noimg"><i className="fa fa-eye"></i></div>}
                  <div className="portal-card-body">
                    <span className={`portal-badge is-${campaignTab(c)}`}>
                      <T d={tab === "upcoming" ? "Upcoming" : tab === "recent" ? "Ongoing" : "Completed"} />
                    </span>
                    <h3>{c.title}</h3>
                    {(c.campaign_date || c.location) && (
                      <p className="portal-meta">
                        {c.campaign_date && <span><i className="fa fa-calendar-alt"></i>{fmtDate(c.campaign_date)}{c.end_date && c.end_date !== c.campaign_date ? ` – ${fmtDate(c.end_date)}` : ""}</span>}
                        {c.location && <span><i className="fa fa-map-marker-alt"></i>{c.location}</span>}
                      </p>
                    )}
                    {c.description && <p className="mb-0">{c.description}</p>}
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Slots>
  );
}

/* ---------------- Volunteer registration ---------------- */

export function VolunteerPage() {
  const tr = useT();
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    if (v("phone").replace(/\D/g, "").length < 7) { setErr("Please write a correct mobile number."); return; }
    setBusy(true); setErr("");
    try {
      const { supabase } = await import("@/integrations/supabase/client");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { error } = await (supabase as any).from("volunteers").insert({
        full_name: v("full_name"), phone: v("phone"), email: v("email") || null,
        address: v("address") || null, occupation: v("occupation") || null,
        skills: v("skills") || null, availability: v("availability") || null, message: v("message") || null,
      });
      if (error) throw error;
      setSent(true);
    } catch { setErr("Sorry, we couldn't send your registration. Please try again or call us."); }
    finally { setBusy(false); }
  };
  const h = { height: 55 };
  return (
    <Slots page="volunteer">
      <PageHeader title="Volunteer" crumb="Volunteer" image={realPhotos.workshop.image} />
      <div className="band py-5">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-5">
              <h4 className="section-title"><T d={"Join Us"} /></h4>
              <h1 className="display-5 mb-4"><T d={"Become a DUS Volunteer"} /></h1>
              <p><T d={"Our eye camps run on the love and hard work of volunteers. Help with patient registration, crowd management, medicine distribution, photography, transport and awareness work."} /></p>
              <ul className="portal-list">
                <li><i className="fa fa-check"></i><T d={"Help poor patients get free eye treatment"} /></li>
                <li><i className="fa fa-check"></i><T d={"Work beside experienced eye doctors"} /></li>
                <li><i className="fa fa-check"></i><T d={"Serve in Dhaka and in villages across Bangladesh"} /></li>
                <li><i className="fa fa-check"></i><T d={"Students, professionals and retired people — everyone is welcome"} /></li>
              </ul>
              <p className="mb-0"><T d={"Fill in the form and our team will call you before the next campaign."} /></p>
            </div>
            <div className="col-lg-7">
              {sent ? (
                <div className="qt-form qt-thanks text-center h-100 d-flex flex-column justify-content-center">
                  <i className="fa fa-check-circle fa-4x text-primary mb-4"></i>
                  <h3><T d={"Thank You!"} /></h3>
                  <p className="mb-0"><T d={"Your volunteer registration has been received. We will call you soon, In Sha Allah."} /></p>
                </div>
              ) : (
                <form onSubmit={submit} className="qt-form row g-3 mx-0">
                  <div className="col-12 qt-form-head">
                    <span className="qt-form-tag"><T d={"Volunteer Registration"} /></span>
                    <h3 className="mb-1"><T d={"Register as a Volunteer"} /></h3>
                    <p className="mb-0"><T d={"Your information stays with DUS and is used only to contact you about volunteering."} /></p>
                  </div>
                  <div className="col-12 col-sm-6"><input name="full_name" required maxLength={120} className="form-control" placeholder={tr("Full Name")} style={h} /></div>
                  <div className="col-12 col-sm-6"><input name="phone" required maxLength={40} type="tel" className="form-control" placeholder={tr("Mobile Number")} style={h} /></div>
                  <div className="col-12 col-sm-6"><input name="email" maxLength={200} type="email" className="form-control" placeholder={tr("Email Address (Optional)")} style={h} /></div>
                  <div className="col-12 col-sm-6"><input name="occupation" maxLength={120} className="form-control" placeholder={tr("Occupation / Student")} style={h} /></div>
                  <div className="col-12"><input name="address" maxLength={300} className="form-control" placeholder={tr("Your Address / District")} style={h} /></div>
                  <div className="col-12 col-sm-6"><input name="skills" maxLength={300} className="form-control" placeholder={tr("Your Skills (e.g. photography, driving)")} style={h} /></div>
                  <div className="col-12 col-sm-6">
                    <select name="availability" className="form-select" style={h} defaultValue="">
                      <option value="" disabled>{tr("When Can You Volunteer?")}</option>
                      <option value="Weekends">{tr("Weekends")}</option>
                      <option value="Weekdays">{tr("Weekdays")}</option>
                      <option value="Any day">{tr("Any day")}</option>
                      <option value="Only in my district">{tr("Only in my district")}</option>
                    </select>
                  </div>
                  <div className="col-12"><textarea name="message" maxLength={2000} className="form-control" rows={4} placeholder={tr("Why do you want to volunteer? (Optional)")} /></div>
                  {err && <div className="col-12 text-danger"><T d={err} /></div>}
                  <div className="col-12"><button className="btn btn-primary w-100 py-3" type="submit" disabled={busy}><T d={busy ? "Sending…" : "Register as Volunteer"} /></button></div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </Slots>
  );
}

/* ---------------- Patient stories ---------------- */

export function StoriesPage() {
  const { rows, loaded } = usePortalRows<PatientStory>("patient_stories");
  return (
    <Slots page="stories">
      <PageHeader title="Patient Stories" crumb="Patient Stories" image={realPhotos.patients.image} />
      <div className="band py-5">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 720 }}>
            <h4 className="section-title"><T d={"Operated Patients"} /></h4>
            <h1 className="display-5 mb-3"><T d={"Stories of Restored Sight"} /></h1>
            <p><T d={"Patients who received free treatment and surgery tell their own stories — in their own words and videos."} /></p>
          </div>
          {loaded && rows.length === 0 && (
            <Empty icon="fa-heart" title="Patient stories are coming soon"
              text="Stories and videos of our operated patients will appear here." />
          )}
          <div className="row g-4">
            {rows.map((s) => {
              const embed = youtubeEmbed(s.video_url);
              return (
                <div className="col-lg-6" key={s.id}>
                  <article className="portal-card portal-story">
                    {embed ? (
                      <div className="portal-video">
                        <iframe src={embed} title={s.title || s.patient_name} loading="lazy"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
                      </div>
                    ) : s.image_url ? (
                      <img src={s.image_url} alt={s.patient_name} loading="lazy" />
                    ) : null}
                    <div className="portal-card-body">
                      <h3>{s.title || s.patient_name}</h3>
                      <p className="portal-meta">
                        <span><i className="fa fa-user"></i>{s.patient_name}</span>
                        {s.surgery_type && <span><i className="fa fa-procedures"></i>{s.surgery_type}</span>}
                        {s.hospital && <span><i className="fa fa-hospital"></i>{s.hospital}</span>}
                        {s.story_date && <span><i className="fa fa-calendar-alt"></i>{fmtDate(s.story_date)}</span>}
                      </p>
                      {s.story && s.story.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
                      {s.video_url && !embed && (
                        <a className="btn btn-primary btn-sm" href={s.video_url} target="_blank" rel="noreferrer">
                          <i className="fa fa-play me-2"></i><T d={"Watch the video"} />
                        </a>
                      )}
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Slots>
  );
}

/* ---------------- Documents (About) ---------------- */

const docGroups: [string, string, string][] = [
  ["organisation", "Organisation Documents", "fa-building"],
  ["licences", "Hospital Licences & Agreements", "fa-file-contract"],
  ["reports", "Reports & Audits", "fa-chart-bar"],
];

export function DocumentsSection() {
  const { rows, loaded } = usePortalRows<DusDocument>("documents");
  return (
    <section className="band py-5 portal-docs">
      <div className="container">
        <div className="text-center mx-auto mb-5" style={{ maxWidth: 720 }}>
          <h4 className="section-title"><T d={"Transparency"} /></h4>
          <h1 className="display-5 mb-3"><T d={"Documents, Licences & Reports"} /></h1>
          <p><T d={"DUS is a registered non-profit organisation. Our documents, hospital licences and reports are open for everyone to see."} /></p>
        </div>
        <div className="row g-4">
          {docGroups.map(([cat, label, icon]) => {
            const docs = rows.filter((d) => d.category === cat);
            return (
              <div className="col-lg-4 col-md-6" key={cat}>
                <div className="portal-doc-group">
                  <h3><span className="portal-doc-icon"><i className={`fa ${icon}`}></i></span><T d={label} /></h3>
                  {loaded && docs.length === 0 && <p className="text-muted mb-0"><T d={"Documents will be added here soon."} /></p>}
                  <ul className="portal-doc-list">
                    {docs.map((d) => (
                      <li key={d.id}>
                        <i className="fa fa-file-pdf"></i>
                        <span>
                          {d.file_url
                            ? <a href={d.file_url} target="_blank" rel="noreferrer">{d.title}</a>
                            : <strong>{d.title}</strong>}
                          {d.description && <small>{d.description}</small>}
                          {d.doc_date && <small>{fmtDate(d.doc_date)}</small>}
                        </span>
                        {d.file_url && <a className="portal-doc-open" href={d.file_url} target="_blank" rel="noreferrer" aria-label={d.title}><i className="fa fa-external-link-alt"></i></a>}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
