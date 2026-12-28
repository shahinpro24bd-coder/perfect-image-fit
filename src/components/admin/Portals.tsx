import { toast } from "sonner";
import { CrudTable, useTable, adminTable as db } from "@/components/admin/Business";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = any;
const pill = (s: string, map: Record<string, string>) => <span className={`badge bg-${map[s] ?? "secondary"}`}>{s}</span>;

export function CampaignsAdmin() {
  const t = useTable("campaigns", "campaign_date");
  return <CrudTable title="Campaigns" table="campaigns" {...t} defaults={{ status: "upcoming", sort_order: 0 }}
    fields={[
      { key: "title", label: "Campaign title", required: true, wide: true },
      { key: "status", label: "Status", type: "select", options: ["upcoming", "ongoing", "completed"] },
      { key: "campaign_date", label: "Start date", type: "date" },
      { key: "end_date", label: "End date", type: "date" },
      { key: "location", label: "Location" },
      { key: "sort_order", label: "Order (small first)", type: "number" },
      { key: "image_url", label: "Photo", type: "upload", wide: true },
      { key: "description", label: "Description", type: "textarea" },
    ]}
    columns={[
      { label: "Campaign", render: (r: Row) => <><strong>{r.title}</strong><small className="d-block text-muted">{r.location}</small></> },
      { label: "Date", render: (r: Row) => <>{r.campaign_date}{r.end_date && r.end_date !== r.campaign_date ? ` → ${r.end_date}` : ""}</> },
      { label: "Status", render: (r: Row) => pill(r.status, { upcoming: "primary", ongoing: "success", completed: "secondary" }) },
    ]} />;
}

export function VolunteersAdmin() {
  const t = useTable("volunteers");
  const setStatus = async (r: Row, status: string) => {
    const { error } = await db.from("volunteers").update({ status }).eq("id", r.id);
    if (error) toast.error(error.message); else { toast.success(`Volunteer ${status}`); t.load(); }
  };
  const newCount = t.rows.filter((r: Row) => r.status === "new").length;
  return (
    <div>
      {newCount > 0 && <div className="alert alert-info">{newCount} new volunteer registration{newCount > 1 ? "s" : ""} waiting. Call them, then mark Approved.</div>}
      <CrudTable title="Volunteers" table="volunteers" {...t} defaults={{ status: "new" }}
        fields={[
          { key: "full_name", label: "Full name", required: true },
          { key: "phone", label: "Mobile number", required: true },
          { key: "email", label: "Email" },
          { key: "occupation", label: "Occupation" },
          { key: "address", label: "Address / district", wide: true },
          { key: "skills", label: "Skills" },
          { key: "availability", label: "Availability" },
          { key: "status", label: "Status", type: "select", options: ["new", "approved", "rejected"] },
          { key: "message", label: "Message", type: "textarea" },
        ]}
        badge={(r: Row) => (r.status === "new" ? "table-warning" : undefined)}
        extra={(r: Row) => <>
          {r.status !== "approved" && <button className="btn btn-sm btn-outline-success me-1" onClick={() => setStatus(r, "approved")}>Approve</button>}
          {r.status !== "rejected" && <button className="btn btn-sm btn-outline-secondary me-1" onClick={() => setStatus(r, "rejected")}>Reject</button>}
        </>}
        columns={[
          { label: "Volunteer", render: (r: Row) => <><strong>{r.full_name}</strong><small className="d-block text-muted">{r.occupation}</small></> },
          { label: "Phone", render: (r: Row) => r.phone && <a href={`tel:${r.phone}`}>{r.phone}</a> },
          { label: "Skills / availability", render: (r: Row) => <>{r.skills}<small className="d-block text-muted">{r.availability}</small></> },
          { label: "Registered", render: (r: Row) => String(r.created_at ?? "").slice(0, 10) },
          { label: "Status", render: (r: Row) => pill(r.status, { new: "warning", approved: "success", rejected: "danger" }) },
        ]} />
    </div>
  );
}

export function StoriesAdmin() {
  const t = useTable("patient_stories", "story_date");
  const toggle = async (r: Row) => {
    const { error } = await db.from("patient_stories").update({ published: !r.published }).eq("id", r.id);
    if (error) toast.error(error.message); else t.load();
  };
  return <CrudTable title="Patient Stories" table="patient_stories" {...t} defaults={{ published: true, sort_order: 0 }}
    fields={[
      { key: "patient_name", label: "Patient name", required: true },
      { key: "title", label: "Story title", wide: true },
      { key: "surgery_type", label: "Treatment / surgery" },
      { key: "hospital", label: "Hospital" },
      { key: "story_date", label: "Story date", type: "date" },
      { key: "sort_order", label: "Order (small first)", type: "number" },
      { key: "video_url", label: "Video link (YouTube / Facebook)", wide: true, hint: "Paste the video link" },
      { key: "image_url", label: "Photo", type: "upload", wide: true },
      { key: "published", label: "Published", type: "checkbox", hint: "Show on website" },
      { key: "story", label: "Story (blog text)", type: "textarea" },
    ]}
    badge={(r: Row) => (!r.published ? "table-secondary" : undefined)}
    extra={(r: Row) => <button className="btn btn-sm btn-outline-dark me-1" onClick={() => toggle(r)}>{r.published ? "Hide" : "Publish"}</button>}
    columns={[
      { label: "Patient", render: (r: Row) => <><strong>{r.patient_name}</strong><small className="d-block text-muted">{r.title}</small></> },
      { label: "Treatment", render: (r: Row) => <>{r.surgery_type}<small className="d-block text-muted">{r.hospital}</small></> },
      { label: "Video", render: (r: Row) => r.video_url ? <a href={r.video_url} target="_blank" rel="noreferrer">Watch</a> : "—" },
      { label: "On website", render: (r: Row) => pill(r.published ? "published" : "hidden", { published: "success", hidden: "secondary" }) },
    ]} />;
}

const categoryLabels: Record<string, string> = {
  organisation: "Organisation Documents",
  licences: "Hospital Licences & Agreements",
  reports: "Reports & Audits",
};

export function DocumentsAdmin() {
  const t = useTable("documents", "doc_date");
  return <CrudTable title="Documents" table="documents" {...t} defaults={{ category: "organisation", sort_order: 0 }}
    fields={[
      { key: "title", label: "Document title", required: true, wide: true },
      { key: "category", label: "Section", type: "select", options: ["organisation", "licences", "reports"] },
      { key: "doc_date", label: "Document date", type: "date" },
      { key: "sort_order", label: "Order (small first)", type: "number" },
      { key: "file_url", label: "File link (PDF / Drive link)", wide: true, hint: "Paste the document link" },
      { key: "description", label: "Short description", type: "textarea" },
    ]}
    columns={[
      { label: "Document", render: (r: Row) => <><strong>{r.title}</strong><small className="d-block text-muted">{r.description}</small></> },
      { label: "Section", render: (r: Row) => categoryLabels[r.category] ?? r.category },
      { label: "Date", render: (r: Row) => r.doc_date },
      { label: "File", render: (r: Row) => r.file_url ? <a href={r.file_url} target="_blank" rel="noreferrer">Open</a> : "—" },
    ]} />;
}
