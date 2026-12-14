import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useT } from "@/lib/i18n";

export type LightboxItem = { src: string; title: string; text?: string; meta?: string };

/** Full-screen photo viewer with previous / next, used by galleries, Visitors and extra photos. */
export function Lightbox({ items, index, onIndex, onClose, children }: {
  items: LightboxItem[]; index: number; onIndex: (i: number) => void; onClose: () => void; children?: ReactNode;
}) {
  const tr = useT();
  const n = items.length;
  const item = items[index];
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" && n > 1) onIndex((index + 1) % n);
      if (e.key === "ArrowLeft" && n > 1) onIndex((index - 1 + n) % n);
    };
    document.addEventListener("keydown", key);
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", key); document.body.style.overflow = old; };
  }, [index, n, onClose, onIndex]);
  if (!item || typeof document === "undefined") return null;
  return createPortal(
    <div className="dus-overlay open" role="dialog" aria-modal="true" aria-label={item.title || tr("Photos")}
      onClick={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet">
        <div className="sheet-img" style={{ aspectRatio: "auto" }}>
          <img className="lightbox-img" src={item.src} alt={item.title} />
          <button type="button" className="sheet-close" aria-label={tr("Close")} onClick={onClose} autoFocus><i className="fa fa-times"></i></button>
        </div>
        <div className="sheet-body">
          <div className="sheet-meta">
            {item.meta && <span><i className="fa fa-calendar-alt"></i>{item.meta}</span>}
            {n > 1 && <span><i className="fa fa-images"></i>{tr(String(index + 1))} / {tr(String(n))}</span>}
          </div>
          {item.title && <h2 style={{ fontSize: "2rem" }}>{item.title}</h2>}
          {item.text && <p>{item.text}</p>}
          <div className="d-flex flex-wrap gap-3">
            {n > 1 && (
              <>
                <button type="button" className="btn btn-dark py-3 px-4" onClick={() => onIndex((index - 1 + n) % n)}><i className="fa fa-arrow-left me-2"></i>{tr("Previous Photo")}</button>
                <button type="button" className="btn btn-primary py-3 px-4" onClick={() => onIndex((index + 1) % n)}>{tr("Next Photo")}<i className="fa fa-arrow-right ms-2"></i></button>
              </>
            )}
            {children}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
