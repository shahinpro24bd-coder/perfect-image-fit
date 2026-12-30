import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent, type JSX } from "react";
import { toast } from "sonner";
import { EditContext, ContentProvider } from "@/lib/editable";
import { LangProvider, useLang } from "@/lib/i18n";
import { imageKey, type ContentMap } from "@/lib/content";
import { loadContent, saveContent, uploadImage, withText } from "@/lib/admin-content";
import { isAdmin } from "@/lib/admin-auth";
import { SiteLayout } from "@/components/site/Layout";
import { HomeContent } from "@/components/site/HomeContent";
import { AboutPage } from "@/components/site/pages/AboutPage";
import { ServicesPage } from "@/components/site/pages/ServicesPage";
import { AmcPage } from "@/components/site/pages/AmcPage";
import { ProjectsPage } from "@/components/site/pages/ProjectsPage";
import { JourneyPage } from "@/components/site/pages/JourneyPage";
import { IndustriesPage } from "@/components/site/pages/IndustriesPage";
import { ContactPage } from "@/components/site/pages/ContactPage";
import { ServiceDetailPage } from "@/components/site/pages/ServiceDetailPage";
import { VisitorsPage } from "@/components/site/pages/VisitorsPage";
import { CampaignsPage, StoriesPage, VolunteerPage } from "@/components/site/Portals";
import { DonatePage } from "@/components/site/pages/DonatePage";
import { galleryKey, galleryList } from "@/lib/lists";

// Every editable page: key in the URL, its name, live path and the page body.
const editorPages: Record<string, { name: string; path: string; render: () => JSX.Element }> = {
  home: { name: "Home", path: "/", render: () => <HomeContent /> },
  about: { name: "About", path: "/about", render: () => <AboutPage /> },
  services: { name: "Services", path: "/services", render: () => <ServicesPage /> },
  amc: { name: "Free Surgery", path: "/amc", render: () => <AmcPage /> },
  projects: { name: "Activities", path: "/projects", render: () => <ProjectsPage /> },
  journey: { name: "Our Journey", path: "/journey", render: () => <JourneyPage /> },
  industries: { name: "Who We Serve", path: "/industries", render: () => <IndustriesPage /> },
  visitors: { name: "Visitors", path: "/visitors", render: () => <VisitorsPage /> },
  contact: { name: "Contact", path: "/contact", render: () => <ContactPage /> },
  campaigns: { name: "Campaigns", path: "/campaigns", render: () => <CampaignsPage /> },
  volunteer: { name: "Volunteer", path: "/volunteer", render: () => <VolunteerPage /> },
  stories: { name: "Patient Stories", path: "/stories", render: () => <StoriesPage /> },
  donate: { name: "Donate", path: "/donate", render: () => <DonatePage /> },
};
/** Service pages come from the live services list, so any `service-<address>` key opens that service. */
const pageDef = (key: string) => {
  if (!key.startsWith("service-")) return editorPages[key];
  const slug = key.slice("service-".length);
  return { name: "Service page", path: `/services/${slug}`, render: () => <ServiceDetailPage slug={slug} /> };
};

export const Route = createFileRoute("/_authenticated/admin_/pages/$page")({
  head: () => ({
    meta: [
      { title: "Edit Page | DUS Admin" },
      { name: "description", content: "Edit the texts and images of a DUS website page." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Edit Page | DUS Admin" },
      { property: "og:description", content: "DUS page editor." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: PageEditor,
});

function PageEditor() {
  const { page } = Route.useParams();
  const { lang } = useLang();
  const def = pageDef(page);
  const router = useRouter();
  const [ready, setReady] = useState<"loading" | "ok" | "denied">("loading");
  const [saved, setSaved] = useState<ContentMap>({});
  const [draft, setDraft] = useState<ContentMap>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const pickKey = useRef<string>("");
  const waiting = useRef<((url: string) => void) | null>(null);
  const [imgDialog, setImgDialog] = useState<{ field: string; current: string } | null>(null);
  const dirty = Object.keys(draft).length > 0;
  const draftRef = useRef(draft);
  draftRef.current = draft;

  useEffect(() => {
    void (async () => {
      try {
        if (!(await isAdmin())) { setReady("denied"); return; }
        setSaved(await loadContent());
        setReady("ok");
      } catch { setReady("denied"); }
    })();
  }, []);

  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  const merged = useMemo(() => ({ ...saved, ...draft }), [saved, draft]);

  // Every upload (replace a photo, extra photo, box photo) goes through one file picker and hands back the address.
  const onFile = async (file: File) => {
    const k = pickKey.current;
    const done = waiting.current;
    waiting.current = null;
    if (!k || !done) return;
    setUploading(true);
    try {
      done(await uploadImage(file, k));
      toast.success("Photo added — click Save to publish.");
    } catch (e) {
      toast.error("Upload failed: " + (e instanceof Error ? e.message : ""));
    } finally { setUploading(false); }
  };

  const save = async () => {
    setSaving(true);
    try {
      await saveContent(draft);
      setSaved(await loadContent());
      setDraft({});
      toast.success(`Saved! The ${def?.name ?? ""} page is updated.`);
      await router.invalidate();
    } catch (e) {
      toast.error("Could not save: " + (e instanceof Error ? e.message : ""));
    } finally { setSaving(false); }
  };

  // Several extra photos can be chosen at once; each one is added as soon as it is uploaded.
  const addExtras = async (field: string, files: File[]) => {
    let list = galleryList({ ...saved, ...draftRef.current }, field);
    setUploading(true);
    for (const file of files) {
      try {
        list = [...list, await uploadImage(file, `${field}-extra`)];
        setJson(galleryKey(field), list);
      } catch (e) {
        toast.error(`${file.name}: ` + (e instanceof Error ? e.message : "upload failed"));
      }
    }
    // Extra photos are saved right away, so they never get lost by leaving without clicking Save.
    const key = galleryKey(field);
    const entry = { en: JSON.stringify(list), bn: "", kind: "json" as const };
    try {
      await saveContent({ [key]: entry } as ContentMap);
      setSaved((s) => ({ ...s, [key]: entry } as ContentMap));
      setDraft((d) => { const n = { ...d }; delete n[key]; return n; });
      await router.invalidate();
      toast.success("Photos added and published.");
    } catch (e) {
      toast.error("Could not save: " + (e instanceof Error ? e.message : ""));
    }
    setUploading(false);
  };

  const upload = useCallback((hint: string) => new Promise<string>((resolve) => {
    pickKey.current = hint;
    waiting.current = resolve;
    fileRef.current?.click();
  }), []);
  const setJson = useCallback((key: string, value: unknown) => {
    setDraft((d) => ({ ...d, [key]: { en: JSON.stringify(value), bn: "", kind: "json" } }));
  }, []);
  const pick = useCallback((field: string, current?: string) => setImgDialog({ field, current: current ?? "" }), []);

  const reset = () => {
    if (!confirm("Discard all unsaved changes?")) return;
    setDraft({});
  };

  // Keep the admin on this page: links inside the preview don't navigate while editing.
  const blockLinks = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest("a")) e.preventDefault();
  };

  if (ready === "loading") return <div className="p-5 text-center">Loading editor…</div>;
  if (!def) return <div className="p-5 text-center"><h3>Page not found</h3><Link to="/admin" className="btn btn-primary mt-3">Back</Link></div>;
  if (ready === "denied") return <div className="p-5 text-center"><h3>No admin access</h3><Link to="/admin" className="btn btn-primary mt-3">Back</Link></div>;

  return (
    <ContentProvider value={merged}>
      <LangProvider initial={lang}>
        <EditorBody
          def={def} dirty={dirty} saving={saving} uploading={uploading}
          onSave={() => void save()} onReset={reset}
          setText={(d, l, v) => setDraft((x) => withText(saved, x, d, l, v))}
          pick={pick} setJson={setJson} upload={upload}
          blockLinks={blockLinks}
        />
        {imgDialog && (() => {
          const { field } = imgDialog;
          const current = merged[imageKey(field)]?.en || imgDialog.current;
          const extras = galleryList(merged, field);
          return (
            <div className="cms-modal" role="dialog" aria-modal="true" aria-label="Image options" onClick={(e) => { if (e.target === e.currentTarget) setImgDialog(null); }}>
              <div className="cms-modal-box">
                <h4 className="mb-1">Photos of this image</h4>
                <p className="text-muted small mb-3">Every photo here is shown on the page. Add as many extra photos as you like.</p>
                <div className="cms-thumbs mb-3">
                  {current && <div className="cms-thumb"><img src={current} alt="Main photo" /></div>}
                  {extras.map((src, i) => (
                    <div className="cms-thumb" key={src + i}>
                      <img src={src} alt={`Extra photo ${i + 1}`} />
                      <button type="button" aria-label={`Remove extra photo ${i + 1}`} onClick={() => setJson(galleryKey(field), extras.filter((_, j) => j !== i))}><i className="fa fa-times"></i></button>
                    </div>
                  ))}
                </div>
                <p className="text-muted small">All of these photos are shown together on the website; visitors tap one to see it full size.</p>
                <div className="d-flex flex-wrap gap-2">
                  <button type="button" className="btn btn-outline-primary" disabled={uploading}
                    onClick={() => void upload(field).then((url) => setDraft((d) => ({ ...d, [imageKey(field)]: { en: url, bn: url, kind: "image" } })))}>
                    <i className="fa fa-sync me-1"></i>Replace main photo
                  </button>
                  <label className={`btn btn-primary ${uploading ? "disabled" : ""}`}>
                    <i className="fa fa-plus me-1"></i>Add extra photos
                    <input type="file" accept="image/*" multiple hidden disabled={uploading} aria-label="Add extra photos"
                      onChange={(e) => { const files = Array.from(e.target.files ?? []); e.target.value = ""; if (files.length) void addExtras(field, files); }} />
                  </label>
                  <button type="button" className="btn btn-dark ms-auto" onClick={() => setImgDialog(null)}>Done</button>
                </div>
                {uploading && <p className="small text-primary mt-2 mb-0">Uploading…</p>}
              </div>
            </div>
          );
        })()}
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void onFile(f); }} />
      </LangProvider>
    </ContentProvider>
  );
}

function EditorBody({ def, dirty, saving, uploading, onSave, onReset, setText, pick, setJson, upload, blockLinks }: {
  def: { name: string; path: string; render: () => JSX.Element };
  dirty: boolean; saving: boolean; uploading: boolean;
  onSave: () => void; onReset: () => void;
  setText: (d: string, lang: "en" | "bn", v: string) => void;
  pick: (k: string, current?: string) => void;
  setJson: (key: string, value: unknown) => void;
  upload: (hint: string) => Promise<string>;
  blockLinks: (e: MouseEvent) => void;
}) {
  const { lang, setLang } = useLang();
  const ctx = useMemo(() => ({ edit: true, setText: (d: string, v: string) => setText(d, lang, v), pick, setJson, upload }), [lang, setText, pick, setJson, upload]);
  return (
    <>
      <div className="cms-toolbar">
        <Link to="/admin" className="btn btn-outline-light btn-sm"><i className="fa fa-arrow-left me-1"></i>Dashboard</Link>
        <div className="cms-toolbar-title">Editing: <strong>{def.name}</strong>
          <small className="d-none d-md-inline">Click any text to type · click any photo to replace it or add more · use “Add a new box here” between sections</small>
        </div>
        <div className="btn-group btn-group-sm" role="group" aria-label="Editing language">
          <button className={`btn ${lang === "en" ? "btn-primary" : "btn-outline-light"}`} onClick={() => setLang("en")}>English</button>
          <button className={`btn ${lang === "bn" ? "btn-primary" : "btn-outline-light"}`} onClick={() => setLang("bn")}>বাংলা</button>
        </div>
        {uploading && <span className="cms-toolbar-note">Uploading…</span>}
        <a href={def.path} target="_blank" rel="noreferrer" className="btn btn-outline-light btn-sm">View live</a>
        <button className="btn btn-outline-light btn-sm" onClick={onReset} disabled={!dirty}>Discard</button>
        <button className="btn btn-primary btn-sm px-4" onClick={onSave} disabled={saving || !dirty}>
          {saving ? "Saving…" : dirty ? "Save changes •" : "Saved"}
        </button>
      </div>
      <div className="cms-editing" onClickCapture={blockLinks}>
        <EditContext.Provider value={ctx}>
          <SiteLayout>{def.render()}</SiteLayout>
        </EditContext.Provider>
      </div>
    </>
  );
}
