<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->


## Project rules (DUS website)
- Site photos live in `public/media/`; field photos are registered once in `realPhotos` (src/lib/verified-reports.ts). Why: provenance stays in one place.
- Every visible string goes through `tr()` / `<T d="English" />`; the English text is the key, Bangla lives in `src/lib/bn.ts` + `src/lib/bn-dus.ts` (bn-dus wins). Why: the language toggle switches the whole site and tests check Bangla coverage.
- Site styling is Bootstrap template CSS in public/vendor plus prefixed classes in src/styles.css; follow that instead of Tailwind utilities. Why: sections stay consistent.
- Page bodies live in `src/components/site/pages/*` wrapped in `<Slots page="…">`; route files only add head(); new pages go into `editorPages` and `sitePages`. Why: the page editor renders the same components and Slots gives every section an "add box" place.
- All edits are rows in `site_content`: `text:<English>` (en+bn), `image:<field>`, `list:<name>` (JSON, English; Bangla via text rows), `blocks:<slot>` (added boxes, both languages inside), `gallery:<image field>` (extra photos). Why: one content model for site, dashboard and page editor, no extra tables.
- Repeating content (services, counters, hospitals, activities, visitors, partners, council) is a `ListDef` in `src/lib/lists.ts` with defaults in `src/lib/dus-data.ts`, read with `useList`/`useServices` and edited by `components/admin/ListEditor.tsx`. Why: a new list needs only a definition, and admin add/remove/reorder works everywhere.
- Content images render through `<Img>` (src/lib/editable.tsx); hero and page-header decorative photos use cover images with `useRotating` and separate `<Photos>` controls. Why: banners must fill their section while retaining replacement and extra-photo support.
- Photos fill their box (object-fit: cover): a single photo, uploaded or built-in, is shown whole only when cropping would hide more than half (`minVisible`, src/lib/editable.tsx); `bg` photos always fill; an image with extra photos becomes a `Stage` gallery. Built-in wide field photos are stored as 4:3 versions. Why: owner wants no empty gaps between photos and their boxes on PC or phone.
- Every admin save, including the instant extra-photo saves, calls `router.invalidate()`. Why: the root loader holds public content for the whole session, so the site shows stale content otherwise.
- Every fixed photo is listed in `imageFields` (src/lib/content-schema.ts) with its real field key (the `k` or the default src) and edited in Admin → Website Photos. Why: all site images stay editable from the dashboard.
- A photo used as a CSS background gets a `<Photos field=… className="xg-bg">` button inside its (position: relative) section; dashboard list photos keep extras under `gallery:<image address>` via ListEditor. Why: every photo, not only `<img>` tags, accepts extra photos.
- Admin sign-in is username/password: one auth account with the fixed address `ADMIN_EMAIL` and the `admin` role, username in `admin_account`; admin reads/writes go through the browser client under admin-only RLS; sign-ups stay disabled. Why: owner wants a simple single-admin login.
- Uploads go to the private `site-media` bucket under `uploads/` and are served via `/api/public/media/*`. Why: saved content keeps stable same-site image addresses.
- An added box stores a `look` (src/lib/box-look.ts) sampled in the page editor from the boxes of the section above its slot and applied as sanitised inline styles; never copy section class names onto it. Every look passes through `tidyLook` at render (readable contrast, text/padding limits, visible card, phone-safe columns), so fix look problems there, not per section. Why: new boxes match any section without per-section code, and already-saved boxes get the fix too.
- A list item that can have no photo (e.g. council) renders an "Add photo" button in the page editor that uploads and writes the address into the `list:<name>` row; never leave a non-clickable placeholder. Why: an empty photo spot has no `<Img>`, so the editor could not set it.
- A list value that shows a "To be updated" style placeholder when empty (counter numbers, notes) gets a typing box in the page editor via `useListEdit` (DusSections.tsx) that writes the `list:<name>` row; the filled value renders with the same classes as filled neighbours. Why: owner fills empty spots on the page itself and they must match the boxes around them.
- Built-in hero slides fill the banner, with tall phone versions mapped in `heroTall` (HomeContent.tsx). Why: banners must fill on PC and mobile.
- The first admin is created from /auth only while no admin role exists (`createFirstAdmin`, src/lib/admin-setup.functions.ts). Why: a moved project has no admin account and passwords cannot be copied.
