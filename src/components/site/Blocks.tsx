import { Children, Fragment, isValidElement, useContext, useRef, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { useContentMap } from "@/lib/content-context";
import { EditContext, Img } from "@/lib/editable";
import { lookStyles, sampleLook } from "@/lib/box-look";
import { useLang } from "@/lib/i18n";
import { blocksKey, readBlocks, safeHref, type Block } from "@/lib/lists";

const widthClass = { full: "col-12", half: "col-md-6", third: "col-lg-4 col-md-6" } as const;
const newId = () => Math.random().toString(36).slice(2, 10).padEnd(8, "0");

/** Puts an "add box" place after every section of a page, so the admin can insert boxes anywhere. */
export function Slots({ page, children }: { page: string; children: ReactNode }) {
  return (
    <>
      {Children.toArray(children).map((child, i) => {
        const spacer = isValidElement(child) && (child.props as { className?: string }).className === "pb-5";
        return <Fragment key={i}>{child}{!spacer && <Slot id={`${page}.${i}`} />}</Fragment>;
      })}
    </>
  );
}

/** The boxes saved for one place on a page. In the page editor it also shows the editing controls. */
export function Slot({ id }: { id: string }) {
  const content = useContentMap();
  const c = useContext(EditContext);
  const { lang } = useLang();
  const blocks = readBlocks(content, id);
  const root = useRef<HTMLDivElement>(null);
  if (!c.edit && blocks.length === 0) return null;

  const save = (next: Block[]) => c.setJson(blocksKey(id), next);
  const patch = (i: number, p: Partial<Block>) => save(blocks.map((b, j) => (j === i ? { ...b, ...p } : b)));
  const move = (i: number, by: number) => {
    const j = i + by;
    const a = blocks[i], b = blocks[j];
    if (!a || !b) return;
    save(blocks.map((x, n) => (n === i ? b : n === j ? a : x)));
  };
  /** A new box copies the look of the boxes in the section above; with none there it stays plain. */
  const sample = () => (root.current ? sampleLook(root.current) : null);
  const match = (i: number) => {
    const look = sample();
    if (!look) { alert("This section has no boxes to copy the look from, so the box keeps the plain style."); return; }
    patch(i, { look, width: "match" });
  };
  const plain = (i: number) => save(blocks.map((b, j) => {
    if (j !== i) return b;
    const { look: _look, ...rest } = b;
    return { ...rest, width: rest.width === "match" ? "full" : rest.width };
  }));
  const add = () => {
    const look = blocks.find((b) => b.look)?.look ?? sample();
    save([...blocks, {
    id: newId(), ...(look ? { width: "match" as const, layout: "top" as const, look } : { width: "full" as const, layout: "left" as const }), bg: "white",
    title: { en: "New box title", bn: "নতুন বক্সের শিরোনাম" },
    text: { en: "Write your text here.", bn: "এখানে আপনার লেখা লিখুন।" },
    btn: { en: "", bn: "" }, href: "/contact", image: "",
    }]);
  };
  const bandStyle = lookStyles(blocks[0]?.look).band;

  return (
    <div ref={root} className={`ub-slot ${c.edit ? "is-edit" : ""}`}>
      {blocks.length > 0 && (
        <div className="band py-5 ub-section" style={bandStyle}>
          <div className="container">
            <div className="row g-4 justify-content-center">
              {blocks.map((b, i) => { const st = lookStyles(b.look); return (
                <div key={b.id} className={b.width === "match" ? st.col : widthClass[b.width]}>
                  {c.edit && (
                    <div className="ub-tools" onClick={(e) => e.stopPropagation()}>
                      <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move box up"><i className="fa fa-arrow-up"></i></button>
                      <button type="button" onClick={() => move(i, 1)} disabled={i === blocks.length - 1} aria-label="Move box down"><i className="fa fa-arrow-down"></i></button>
                      <select value={b.width} onChange={(e) => patch(i, { width: e.target.value as Block["width"] })} aria-label="Box width">
                        {b.look && <option value="match">Same as section</option>}<option value="full">Full width</option><option value="half">Half width</option><option value="third">One third</option>
                      </select>
                      <select value={b.layout} onChange={(e) => patch(i, { layout: e.target.value as Block["layout"] })} aria-label="Photo position">
                        <option value="left">Photo left</option><option value="right">Photo right</option><option value="top">Photo on top</option>
                      </select>
                      {b.look
                        ? <button type="button" onClick={() => plain(i)}><i className="fa fa-square me-1"></i>Use plain style</button>
                        : <>
                          <select value={b.bg} onChange={(e) => patch(i, { bg: e.target.value as Block["bg"] })} aria-label="Box colour">
                            <option value="white">White</option><option value="light">Light grey</option><option value="dark">Dark blue</option>
                          </select>
                          <button type="button" onClick={() => match(i)}><i className="fa fa-clone me-1"></i>Match this section</button>
                        </>}
                      {b.image && <button type="button" onClick={() => c.pick(`ub.${b.id}`, b.image)}><i className="fa fa-plus me-1"></i>Add more photos</button>}
                      {b.image
                        ? <button type="button" onClick={() => patch(i, { image: "" })}><i className="fa fa-times me-1"></i>Remove photo</button>
                        : <button type="button" onClick={() => void c.upload(`box-${b.id}`).then((url) => patch(i, { image: url }))}><i className="fa fa-image me-1"></i>Add photo</button>}
                      <button type="button" className="is-danger" onClick={() => { if (confirm("Delete this box?")) save(blocks.filter((_, j) => j !== i)); }}><i className="fa fa-trash me-1"></i>Delete box</button>
                    </div>
                  )}
                  <div className={`ub-box ${b.look ? "ub-look" : `ub-${b.bg}`} ub-${b.image ? b.layout : "plain"}`} style={st.box}>
                    {b.image && <div className="ub-media"><Img k={`ub.${b.id}`} d={b.image} alt={b.title[lang] || b.title.en} loading="lazy" /></div>}
                    <div className="ub-body" style={st.body}>
                      {c.edit ? (
                        <>
                          <input className="cms-field ub-title" style={st.title} value={b.title[lang]} placeholder="Title" aria-label="Box title"
                            onChange={(e) => patch(i, { title: { ...b.title, [lang]: e.target.value } })} />
                          <textarea className="cms-field" style={st.text} rows={4} value={b.text[lang]} placeholder="Text" aria-label="Box text"
                            onChange={(e) => patch(i, { text: { ...b.text, [lang]: e.target.value } })} />
                          <div className="ub-btn-edit">
                            <input className="cms-field" value={b.btn[lang]} placeholder="Button text (empty = no button)" aria-label="Button text"
                              onChange={(e) => patch(i, { btn: { ...b.btn, [lang]: e.target.value } })} />
                            <input className="cms-field" value={b.href} placeholder="Button link, e.g. /contact" aria-label="Button link"
                              onChange={(e) => patch(i, { href: e.target.value })} />
                          </div>
                        </>
                      ) : (
                        <>
                          {(b.title[lang] || b.title.en) && <h2 className="ub-title" style={st.title}>{b.title[lang] || b.title.en}</h2>}
                          {(b.text[lang] || b.text.en) && <p className="ub-text" style={st.text}>{b.text[lang] || b.text.en}</p>}
                          {(b.btn[lang] || b.btn.en) && <BoxButton href={safeHref(b.href)} label={b.btn[lang] || b.btn.en} />}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ); })}
            </div>
          </div>
        </div>
      )}
      {c.edit && (
        <div className="ub-add">
          <button type="button" onClick={(e) => { e.stopPropagation(); add(); }}><i className="fa fa-plus me-2"></i>Add a new box here</button>
        </div>
      )}
    </div>
  );
}

function BoxButton({ href, label }: { href: string; label: string }) {
  const cls = "btn btn-primary py-3 px-5 mt-2";
  if (href.startsWith("/")) return <Link to={href as "/"} className={cls}>{label}</Link>;
  return <a href={href} className={cls} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">{label}</a>;
}
