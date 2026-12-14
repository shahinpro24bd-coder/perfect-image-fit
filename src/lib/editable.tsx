import { createContext, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ImgHTMLAttributes, type ReactNode } from "react";
import { useT } from "@/lib/i18n";
import { imageKey, type ContentMap } from "@/lib/content";
import { ContentContext, useContentMap } from "@/lib/content-context";
import { galleryList } from "@/lib/lists";
import { Lightbox } from "@/components/site/Lightbox";

export function ContentProvider({ value, children }: { value: ContentMap; children: ReactNode }) {
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

/** Read an image or link override by its stable field name. */
export function useContent() {
  const content = useContentMap();
  return {
    content,
    get: (field: string, fallback: string) => content[imageKey(field)]?.en || fallback,
    link: (field: string, fallback: string) => content[`link:${field}`]?.en || fallback,
  };
}

/** Admin page editor state. On the public site edit is false and nothing is editable. */
type EditCtx = {
  edit: boolean;
  /** Change the text whose English original is `d`, in the language being edited. */
  setText: (d: string, value: string) => void;
  /** Open the image options (replace, add extra photos) for the image stored under `field`. */
  pick: (field: string, current?: string) => void;
  /** Save a JSON value (boxes, extra photos) under a content key; it is published with Save. */
  setJson: (key: string, value: unknown) => void;
  /** Ask the admin for an image file and return its address once uploaded. */
  upload: (hint: string) => Promise<string>;
};
export const EditContext = createContext<EditCtx>({ edit: false, setText() {}, pick() {}, setJson() {}, upload: () => new Promise<string>(() => {}) });

export function useEditable() {
  const c = useContext(EditContext);
  const { get } = useContent();
  return { edit: c.edit, get, pick: c.pick };
}

const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();

/** Visible text. In the admin page editor it becomes a textbox. */
export function T({ d, line }: { k?: string | undefined; d: string; line?: boolean }) {
  const tr = useT();
  const c = useContext(EditContext);
  const v = tr(d);
  if (!c.edit || !d) return <>{v}</>;
  return line ? (
    <input className="cms-field cms-line" value={v} size={Math.max(3, v.length + 1)}
      onChange={(e) => c.setText(d, e.target.value)} onClick={stop} onKeyDown={stop} onKeyUp={(e) => e.preventDefault()} />
  ) : (
    <textarea className="cms-field" value={v} rows={1}
      onChange={(e) => c.setText(d, e.target.value)} onClick={stop} onKeyDown={stop} onKeyUp={(e) => e.preventDefault()} />
  );
}

type EditableImgProps = ImgHTMLAttributes<HTMLImageElement> & { k?: string; d?: string; /** A thumbnail copy inside a button: no photos button of its own. */ noPhotos?: boolean; /** A decorative photo behind text. */ bg?: boolean };

export type Rotation = { src: string; count: number; playing: boolean; toggle: () => void };

/**
 * On the public site an image with extra photos cycles through all of them, so the extras are
 * actually seen; visitors can pause it, and reduced-motion visitors start paused.
 */
export function useRotating(field: string, current: string, enabled = true): Rotation {
  const { content } = useContent();
  const c = useContext(EditContext);
  const extras = galleryList(content, field);
  const key = extras.join("|");
  const all = useMemo(() => [current, ...extras], [current, key]); // eslint-disable-line react-hooks/exhaustive-deps
  const [n, setN] = useState(0);
  const [playing, setPlaying] = useState(false);
  useEffect(() => { setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  useEffect(() => { setN(0); }, [all]);
  useEffect(() => {
    if (c.edit || !enabled || !playing || all.length < 2) return;
    const id = setInterval(() => setN((x) => (x + 1) % all.length), 4000);
    return () => clearInterval(id);
  }, [c.edit, enabled, playing, all]);
  return { src: c.edit || !enabled ? current : all[n % all.length] ?? current, count: all.length, playing, toggle: () => setPlaying((p) => !p) };
}

/**
 * The photos button of one image. Visitors see "+N" when extra photos exist and open them all;
 * in the admin page editor it is always shown and opens the photo options (replace, add more).
 */
export function Photos({ field, current, alt, label, className, style, rotation }: {
  field: string; current: string; alt?: string | undefined; label?: string; className?: string; style?: CSSProperties; rotation?: Rotation;
}) {
  const { content } = useContent();
  const c = useContext(EditContext);
  const tr = useT();
  const extras = galleryList(content, field);
  const [open, setOpen] = useState(-1);
  if (!c.edit && extras.length === 0) return null;
  const all = [current, ...extras];
  return (
    <>
      <button type="button" className={`xg-badge ${c.edit ? "is-edit" : ""} ${label === "" ? "xg-mini" : ""} ${className ?? ""}`} style={style}
        {...(c.edit ? {} : { "aria-label": `${tr("View photos")} (${all.length})` })}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); if (c.edit) c.pick(field, current); else setOpen(0); }}>
        {c.edit
          ? <><i className="fa fa-plus" aria-hidden="true"></i>{label === "" ? <span className="visually-hidden">Add photos</span> : (label ?? "Add photos")}{extras.length > 0 && ` (${all.length})`}</>
          : <><i className="fa fa-images" aria-hidden="true"></i>{tr(String(all.length))} {tr("photos")}</>}
      </button>
      {!c.edit && rotation && rotation.count > 1 && (
        <button type="button" className={`xg-badge xg-play ${className ?? ""}`} style={style}
          aria-label={rotation.playing ? tr("Pause photos") : tr("Play photos")}
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); rotation.toggle(); }}>
          <i className={`fa ${rotation.playing ? "fa-pause" : "fa-play"}`} aria-hidden="true"></i>
        </button>
      )}
      {open >= 0 && (
        <Lightbox items={all.map((s) => ({ src: s, title: alt ?? "" }))} index={open} onIndex={setOpen} onClose={() => setOpen(-1)} />
      )}
    </>
  );
}

/** Photos the admin uploaded. They are always shown whole (never cropped), wherever they sit. */
export const isUpload = (src: string) => src.startsWith("/api/public/media/");

/** Whether an image space shows its photos whole: any uploaded photo, or any image with extra photos. */
export const showsWhole = (_src: string, extras: string[]) => extras.length > 0;

/** How one image space presents its photos: a row of small previews of every photo when there is room for it. */
export function stageLayout(count: number, width: number, height: number): { strip: boolean; thumb: number; arrows: boolean } {
  const strip = count > 1 && width >= 200 && height >= 180;
  return { strip, thumb: strip ? (width >= 320 && height >= 300 ? 56 : 40) : 0, arrows: count > 1 };
}

/** One whole photo: the photo itself, uncropped, over a soft blurred copy that fills the leftover space. */
export function Whole({ src, alt, lazy }: { src: string; alt?: string | undefined; lazy?: boolean }) {
  return (
    <>
      <img className="xg-fill" src={src} alt="" aria-hidden="true" loading={lazy ? "lazy" : "eager"} />
      <img className="xg-whole" src={src} alt={alt ?? ""} loading={lazy ? "lazy" : "eager"} />
    </>
  );
}

/** A photo layer that fills a section (cover) for sections that use a photo as their background. */
export function BgWhole({ src, className }: { src: string; className?: string }) {
  return <div className={`xg-bgwhole ${className ?? ""}`} aria-hidden="true"><img src={src} alt="" loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 35%" }} /></div>;
}

type Box = { left: number; top: number; width: number; height: number; right: number; bottom: number; z: string; radius: string; big: boolean; keep: number };

/** Share of a cropped (object-fit: cover) photo that stays visible in its space; 1 when nothing is cut. */
export function visibleShare(boxW: number, boxH: number, natW: number, natH: number): number {
  if (!boxW || !boxH || !natW || !natH) return 1;
  const r = boxW / boxH, n = natW / natH;
  return Math.min(r / n, n / r);
}
/** Photos fill their box; only one that would lose more than half to cropping is shown whole instead. */
export const minVisible = (bg: boolean) => (bg ? 0 : 0.5);

/**
 * The photos of one image, laid over the image's own space: one whole photo at a time with
 * previous / next, plus small previews of every photo; a tap opens the full-size viewer.
 */
function Stage({ photos, box, alt, lazy, bg, onPick }: { photos: string[]; box: Box; alt?: string | undefined; lazy: boolean; bg: boolean; onPick?: (() => void) | undefined }) {
  const tr = useT();
  const [open, setOpen] = useState(-1);
  const [n, setN] = useState(0);
  const [playing, setPlaying] = useState(false);
  const count = photos.length;
  const key = photos.join("|");
  useEffect(() => { setPlaying(!window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  useEffect(() => { setN(0); }, [key]);
  useEffect(() => {
    if (onPick || !playing || count < 2 || open >= 0) return;
    const id = setInterval(() => setN((x) => (x + 1) % count), 5000);
    return () => clearInterval(id);
  }, [onPick, playing, count, open]);
  const i = n % count;
  const src = photos[i] ?? photos[0] ?? "";
  const { strip, thumb, arrows } = stageLayout(count, box.width, box.height);
  const act = (fn: () => void) => (e: { preventDefault: () => void; stopPropagation: () => void }) => { e.preventDefault(); e.stopPropagation(); fn(); };
  const style: CSSProperties = { left: box.left, top: box.top, width: box.width, height: box.height, borderRadius: box.radius };
  if (box.z !== "auto") style.zIndex = Number(box.z);
  if (bg) return <div className="xg-stage xg-stage-bg" style={style} aria-hidden="true"><div className="xg-view"><Whole src={src} lazy={lazy} /></div></div>;
  return (
    <>
      <div className="xg-stage" style={style}>
        <button type="button" className="xg-view" aria-label={`${tr("View photos")} ${tr(String(i + 1))}`} onClick={act(() => { if (onPick) onPick(); else setOpen(i); })}>
          <Whole src={src} alt={alt} lazy={lazy} />
        </button>
        {arrows && !onPick && (
          <>
            <button type="button" className="xg-arrow xg-prev" aria-label={tr("Previous Photo")} onClick={act(() => setN((i - 1 + count) % count))}><i className="fa fa-chevron-left" aria-hidden="true"></i></button>
            <button type="button" className="xg-arrow xg-next" aria-label={tr("Next Photo")} onClick={act(() => setN((i + 1) % count))}><i className="fa fa-chevron-right" aria-hidden="true"></i></button>
            <span className="xg-count">
              <button type="button" aria-label={playing ? tr("Pause photos") : tr("Play photos")} onClick={act(() => setPlaying((p) => !p))}><i className={`fa ${playing ? "fa-pause" : "fa-play"}`} aria-hidden="true"></i></button>
              {tr(String(i + 1))} / {tr(String(count))}
            </span>
          </>
        )}
        {strip && (
          <div className="xg-strip" style={{ height: thumb + 8 }}>
            {photos.map((p, j) => (
              <button type="button" key={p + j} className={`xg-thumb ${j === i ? "is-on" : ""}`} style={{ width: Math.round(thumb * 1.3), height: thumb }}
                aria-label={`${tr("View photos")} ${tr(String(j + 1))}`} onClick={act(() => { if (onPick) onPick(); else setN(j); })}>
                <img src={p} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        )}
      </div>
      {open >= 0 && (
        <Lightbox items={photos.map((s) => ({ src: s, title: alt ?? "" }))} index={open} onIndex={setOpen} onClose={() => setOpen(-1)} />
      )}
    </>
  );
}

/**
 * An image the admin can replace and attach extra photos to.
 * Uploaded photos and images with extra photos are shown whole inside the image's space (see Stage);
 * an image too small for that keeps its own crop and cycles through its photos instead.
 * `bg` marks a decorative photo that sits behind text: it gets no buttons of its own.
 */
export function Img({ k, d, src, className, noPhotos, bg, ...rest }: EditableImgProps) {
  const { get, content } = useContent();
  const c = useContext(EditContext);
  const fallback = d ?? src ?? "";
  const field = k ?? fallback;
  const base = get(field, fallback);
  const extras = noPhotos ? [] : galleryList(content, field);
  const extrasKey = extras.join("|");
  const ref = useRef<HTMLImageElement>(null);
  const [box, setBox] = useState<Box | null>(null);
  const show = !noPhotos && (c.edit || extras.length > 0);
  // Every image is measured: one that would be cut too much in its space is shown whole too.
  const measure = true;
  const whole = showsWhole(base, extras) || (!!box && box.keep < minVisible(!!bg));
  const staged = whole && !!box?.big;
  const rotation = useRotating(field, base, !staged && !noPhotos);
  const current = rotation.src;

  // Buttons and the photo stage sit over the image without wrapping it, so page layouts stay untouched.
  useEffect(() => {
    const el = ref.current;
    if (!measure || !el) return;
    const place = () => {
      const cs = getComputedStyle(el);
      const px = (v: string) => parseFloat(v) || 0;
      const bl = px(cs.borderLeftWidth), bt = px(cs.borderTopWidth);
      const width = el.offsetWidth - bl - px(cs.borderRightWidth), height = el.offsetHeight - bt - px(cs.borderBottomWidth);
      setBox({
        left: el.offsetLeft + bl, top: el.offsetTop + bt, width, height,
        right: el.offsetLeft + el.offsetWidth, bottom: el.offsetTop + el.offsetHeight,
        z: cs.zIndex, radius: cs.borderRadius, big: el.offsetWidth >= 130 && el.offsetHeight >= 80,
        keep: cs.objectFit === "cover" ? visibleShare(width, height, el.naturalWidth, el.naturalHeight) : 1,
      });
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    if (el.offsetParent) ro.observe(el.offsetParent);
    window.addEventListener("resize", place);
    el.addEventListener("load", place);
    return () => { ro.disconnect(); window.removeEventListener("resize", place); el.removeEventListener("load", place); };
  }, [measure, current, c.edit, extrasKey]);

  return (
    <>
      <img {...rest} ref={ref} src={current}
        className={[className, c.edit ? "cms-img" : "", staged ? "xg-under" : ""].filter(Boolean).join(" ") || undefined}
        title={c.edit ? "Click to change this image or add more photos" : rest.title}
        onClick={c.edit ? (e) => { e.preventDefault(); e.stopPropagation(); c.pick(field, base); } : rest.onClick} />
      {staged && box && <Stage photos={[base, ...extras]} box={box} alt={rest.alt} lazy={rest.loading === "lazy"} bg={!!noPhotos || (!!bg && !c.edit)} onPick={c.edit ? () => c.pick(field, base) : undefined} />}
      {/* While editing, the button sits on the top-left corner; small images get an icon-only one. Visitors get it only on images too small for the stage. */}
      {show && box && (c.edit || !staged) && (
        <Photos field={field} current={base} alt={rest.alt} rotation={rotation} {...(c.edit && !box.big ? { label: "" } : {})}
          style={c.edit ? { left: box.left, top: box.top } : { left: box.right, top: box.bottom }} />
      )}
    </>
  );
}
