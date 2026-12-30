import { useContext, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Slots } from "@/components/site/Blocks";
import { PageHeader, SectionTitle } from "@/components/site/Layout";
import { EditContext, Img, T } from "@/lib/editable";
import { useCompany } from "@/lib/use-company";
import { realPhotos } from "@/lib/verified-reports";
import { listKey, paymentsList, useList } from "@/lib/lists";
import { defaultPayments, type PaymentItem } from "@/lib/dus-data";

// bKash number given by Shahin on 2026-12-30. Keep the digits exactly as given.
// It is also the built-in default of the admin-editable payment list (dus-data.ts).
export const BKASH_NUMBER = "01711150748";

const AMOUNTS = [100, 500, 1000, 5000];

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

const mobileSteps = [
  "Open the app",
  "Tap Send Money",
  "Enter our number",
  "Write your amount",
  "Confirm with your PIN",
];

const bankSteps = [
  "Open your bank app or visit a branch",
  "Choose fund transfer",
  "Enter our account number",
  "Write your amount",
  "Confirm the transfer",
];

const uses = [
  {
    photo: realPhotos.itnaScreening,
    icon: "fa-eye",
    title: "Free Cataract Operations",
    text: "Your donation helps pay for free cataract surgery with lens for poor patients who cannot afford treatment.",
  },
  {
    photo: realPhotos.ashtagram,
    icon: "fa-campground",
    title: "Free Eye Camps",
    text: "It helps DUS run free eye camps in villages and districts where people have no eye doctor nearby.",
  },
  {
    photo: realPhotos.baniachongEye,
    icon: "fa-pills",
    title: "Medicine & Glasses",
    text: "It helps give free medicine and reading glasses to poor and elderly patients after their check-up.",
  },
  {
    photo: realPhotos.child,
    icon: "fa-hands-helping",
    title: "Care for Poor Patients",
    text: "It supports free Friday OPD, glaucoma screening and follow-up care for needy families.",
  },
];

/** Brand look of each payment method. Numbers come from the admin payment list, never from here. */
const methodLook: Record<string, { label: string; sub: string; cls: string; icon: string }> = {
  bkash: { label: "bKash", sub: "Send Money", cls: "is-bkash", icon: "fa-mobile-alt" },
  bank: { label: "Bank Account", sub: "Direct bank transfer", cls: "is-bank", icon: "fa-university" },
  nagad: { label: "Nagad", sub: "Send Money", cls: "is-nagad", icon: "fa-mobile-alt" },
  rocket: { label: "Rocket", sub: "Send Money", cls: "is-rocket", icon: "fa-mobile-alt" },
  upay: { label: "Upay", sub: "Send Money", cls: "is-upay", icon: "fa-mobile-alt" },
};

/** Light fade-up when a block scrolls into view; content is never fully hidden. */
function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) { setOn(true); return; }
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { setOn(true); io.disconnect(); }
    }, { threshold: 0.05, rootMargin: "0px 0px -4% 0px" });
    io.observe(el);
    const fallback = window.setTimeout(() => setOn(true), 1600);
    return () => { io.disconnect(); window.clearTimeout(fallback); };
  }, []);
  return (
    <div ref={ref} className={`don2-reveal ${on ? "is-on" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

function usePayments(): PaymentItem[] {
  const saved = useList<PaymentItem>(paymentsList);
  // Always show the five methods in this order; a missing saved row falls back to the built-in.
  return defaultPayments.map((d) => saved.find((p) => p.method === d.method) ?? d);
}

/**
 * Donate flow Shahin asked for: Donate Now -> choose a payment option ->
 * the number for that option appears with a copy button.
 */
export function DonateModal({ open, onClose, payments }: { open: boolean; onClose: () => void; payments: PaymentItem[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [amount, setAmount] = useState<number | null>(null);
  const [amountCopied, setAmountCopied] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    setSelected(null);
    setCopied(false);
    setAmount(null);
    setAmountCopied(false);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  const current = payments.find((p) => p.method === selected) ?? null;
  const currentLook = current ? (methodLook[current.method] ?? methodLook.bkash!) : null;
  const isBank = current?.method === "bank";
  const number = current ? (current.number.trim() || (current.method === "bkash" ? BKASH_NUMBER : "")) : "";

  const onCopy = async () => {
    if (number && (await copyText(number))) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3000);
    }
  };

  const onPickAmount = async (value: number) => {
    setAmount(value);
    setAmountCopied(await copyText(String(value)));
  };

  const pick = (method: string) => {
    setSelected(method);
    setCopied(false);
    setAmount(null);
    setAmountCopied(false);
  };

  return (
    <div className="don3-overlay" onClick={onClose} role="presentation">
      <div
        className="don3-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Donate"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="don3-head">
          {current ? (
            <button type="button" className="don3-back" onClick={() => setSelected(null)}>
              <i className="fa fa-arrow-left" aria-hidden="true"></i> <T d={"All options"} />
            </button>
          ) : (
            <span className="don3-head-kicker"><i className="fa fa-heart" aria-hidden="true"></i> <T d={"Donate For Sight"} /></span>
          )}
          <button type="button" ref={closeRef} className="don3-close" onClick={onClose} aria-label="Close">
            <i className="fa fa-times" aria-hidden="true"></i>
          </button>
        </div>

        {!current && (
          <div className="don3-body" key="options">
            <h2 className="don3-title"><T d={"Choose a payment option"} /></h2>
            <p className="don3-sub"><T d={"Select how you want to donate. The number will appear next."} /></p>
            <div className="don3-options">
              {payments.map((p) => {
                const look = methodLook[p.method] ?? methodLook.bkash!;
                const active = p.number.trim() !== "" || p.method === "bkash";
                return (
                  <button
                    key={p.method}
                    type="button"
                    className={`don3-option ${look.cls}`}
                    onClick={() => pick(p.method)}
                  >
                    <span className="don3-option-badge"><T d={look.label} /></span>
                    <span className="don3-option-text">
                      <strong><T d={look.label} /></strong>
                      <small>
                        <T d={look.sub} />
                        {active
                          ? <> · <span className="don3-option-on"><T d={"Available now"} /></span></>
                          : <> · <T d={"Coming soon"} /></>}
                      </small>
                    </span>
                    <i className="fa fa-chevron-right don3-option-arrow" aria-hidden="true"></i>
                  </button>
                );
              })}
            </div>
            <p className="don3-note"><i className="fa fa-shield-alt" aria-hidden="true"></i> <T d={"Registered non-profit (Reg. No. Dha-08926)"} /></p>
          </div>
        )}

        {current && currentLook && (
          <div className="don3-body" key={current.method}>
            <div className={`don3-detail-head ${currentLook.cls}`}>
              <span className="don3-option-badge is-big"><T d={currentLook.label} /></span>
              <div>
                <h2 className="don3-title mb-0"><T d={currentLook.label} /></h2>
                <p className="don3-sub mb-0"><T d={currentLook.sub} /></p>
              </div>
            </div>

            {number ? (
              <>
                {isBank && current.accountName.trim() && (
                  <p className="don2-method-row"><span><T d={"Account name"} /></span><strong>{current.accountName}</strong></p>
                )}
                <button type="button" className={`don3-number ${currentLook.cls}`} onClick={() => void onCopy()} aria-label={number}>
                  <span className="don-number-label">
                    <T d={isBank ? "Account Number (tap to copy)" : "Number (tap to copy)"} />
                  </span>
                  <strong>{number}</strong>
                </button>

                <button type="button" className={`don-copy-btn ${copied ? "is-copied" : ""}`} onClick={() => void onCopy()}>
                  <i className={`fa ${copied ? "fa-check" : "fa-copy"}`} aria-hidden="true"></i>
                  {copied
                    ? <T d={"Number copied!"} />
                    : <T d={isBank ? "Copy Account Number" : "Copy Number"} />}
                </button>

                {isBank && current.bank.trim() && (
                  <p className="don2-method-row"><span><T d={"Bank"} /></span><strong>{current.bank}</strong></p>
                )}
                {isBank && current.branch.trim() && (
                  <p className="don2-method-row"><span><T d={"Branch"} /></span><strong>{current.branch}</strong></p>
                )}
                {current.note.trim() && <p className="don2-method-note">{current.note}</p>}

                <div className="don-amounts">
                  <span className="don-amounts-label"><T d={"Choose an amount (suggestion only — give any amount you wish)"} /></span>
                  <div className="don-chips" role="group">
                    {AMOUNTS.map((value) => (
                      <button
                        key={value}
                        type="button"
                        className={`don-chip ${amount === value ? "is-active" : ""}`}
                        aria-pressed={amount === value}
                        onClick={() => void onPickAmount(value)}
                      >
                        ৳{value.toLocaleString("en-IN")}
                      </button>
                    ))}
                  </div>
                  {amount !== null && (
                    <p className="don-amount-note">
                      <T d={"You chose"} /> ৳{amount.toLocaleString("en-IN")}
                      {amountCopied
                        ? <> — <T d={"amount copied, paste it in the app."} /></>
                        : <> — <T d={"write this amount in the app."} /></>}
                    </p>
                  )}
                </div>

                <ol className="don2-mini-steps">
                  {(isBank ? bankSteps : mobileSteps).map((s, i) => (
                    <li key={s}><span>{i + 1}</span> <T d={s} /></li>
                  ))}
                </ol>
                <p className="don2-impact-line"><i className="fa fa-heart" aria-hidden="true"></i> <T d={"Every taka goes to free eye treatment for poor patients."} /></p>
              </>
            ) : (
              <div className="don3-soon">
                <span className="don3-soon-icon"><i className="fa fa-clock" aria-hidden="true"></i></span>
                <h3><T d={"Number coming soon"} /></h3>
                <p><T d={"We are adding this option. Until then, please donate by bKash."} /></p>
                <button type="button" className="don3-bkash-btn" onClick={() => pick("bkash")}>
                  <i className="fa fa-hand-holding-heart" aria-hidden="true"></i> <T d={"Donate by bKash"} />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function DonatePage() {
  const company = useCompany();
  const edit = useContext(EditContext);
  const payments = usePayments();
  const [modalOpen, setModalOpen] = useState(false);
  const openModal = () => setModalOpen(true);

  /** In the admin page editor the payment methods stay editable typing boxes. */
  const setPayment = (method: string, key: keyof PaymentItem, value: string) => {
    edit.setJson(listKey(paymentsList.name), payments.map((p) => (p.method === method ? { ...p, [key]: value } : p)));
  };
  const editBox = (p: PaymentItem, key: keyof PaymentItem, hint: string) => (
    <input
      className="cms-field cms-line don2-edit"
      value={p[key]}
      placeholder={hint}
      aria-label={hint}
      onChange={(e) => setPayment(p.method, key, e.target.value)}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    />
  );

  const donateBtn = (cls = "") => (
    <button type="button" className={`don3-now-btn ${cls}`} onClick={openModal}>
      <i className="fa fa-hand-holding-heart" aria-hidden="true"></i> <T d={"Donate Now"} />
    </button>
  );

  return (
    <Slots page="donate">
      <div className="don3-page">
        <PageHeader title="Donate" crumb="Donate" image={realPhotos.patients.image} />

        {/* ===== Intro: same structure as About page ===== */}
        <div className="band py-5 ab-section">
          <div className="ab-gridbg" aria-hidden="true" />
          <div className="container position-relative">
            <div className="row g-5 align-items-center">
              <div className="col-lg-6">
                <div className="ab-media">
                  <span className="ab-frame" aria-hidden="true" />
                  <span className="why-tick why-tick-tl" aria-hidden="true" />
                  <span className="why-tick why-tick-tr" aria-hidden="true" />
                  <Img className="ab-img-main" src={realPhotos.examination.image} alt={realPhotos.examination.alt} />
                  <Img className="ab-img-sub" src={realPhotos.baniachongEye.image} alt={realPhotos.baniachongEye.alt} />
                  <span className="ab-vert" aria-hidden="true"><T d={"DUS · Dhaka · Bangladesh"} /></span>
                </div>
              </div>
              <div className="col-lg-6">
                <div className="why-kicker"><span><T d={"Donate For Sight"} /></span></div>
                <h2 className="display-5 mb-3"><T d={"Give Someone Their Sight Back"} /></h2>
                <p className="ab-lead mb-4">
                  <T d={"One free cataract operation can return the light to a person's eyes — a mother can see her children's faces again, an old father can walk on his own again. Dristy Unnayan Sangstha (DUS) gives free eye treatment and free cataract surgery to poor and needy people across Bangladesh."} />
                </p>
                <p className="ab-text mb-4">
                  <T d={"Many of our patients are too poor to pay for an operation. Your donation, small or big, helps us treat them free of cost. Please donate and stand beside humanity."} />
                </p>
                <div className="don3-points">
                  <span><i className="fa fa-eye" aria-hidden="true"></i> <T d={"Free cataract surgery for poor patients"} /></span>
                  <span><i className="fa fa-shield-alt" aria-hidden="true"></i> <T d={"Registered non-profit (Reg. No. Dha-08926)"} /></span>
                  <span><i className="fa fa-hand-holding-heart" aria-hidden="true"></i> <T d={"Small or big — every taka helps"} /></span>
                </div>
                <div className="d-flex flex-wrap gap-3 align-items-center">
                  {donateBtn("is-big")}
                  <span className="don3-btn-hint"><T d={"bKash, Bank, Nagad, Rocket or Upay — choose inside."} /></span>
                </div>
              </div>
            </div>

            {edit.edit && (
              <div className="don3-edit-box">
                <h3><T d={"Payment methods (admin)"} /></h3>
                <div className="don2-method-grid">
                  {payments.map((p) => {
                    const look = methodLook[p.method] ?? methodLook.bkash!;
                    const isBank = p.method === "bank";
                    return (
                      <article key={p.method} className={`don2-method ${look.cls}`}>
                        <div className="don2-method-top">
                          <span className="don2-method-badge"><T d={look.label} /></span>
                        </div>
                        <p className="don2-method-sub"><T d={look.sub} /></p>
                        <div className="don2-edit-fields">
                          {isBank && editBox(p, "accountName", "Account name")}
                          {editBox(p, "number", isBank ? "Account number" : "Number")}
                          {isBank && editBox(p, "bank", "Bank name")}
                          {isBank && editBox(p, "branch", "Branch name")}
                          {editBox(p, "note", "Note (optional)")}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ===== Where the donation goes ===== */}
        <section className="don2-impact">
          <div className="container">
            <SectionTitle kicker="Where Your Donation Goes" title="Every Taka Works For A Patient's Eyes" />
            <div className="row g-4">
              {uses.map((u, i) => (
                <div className="col-lg-3 col-md-6" key={u.title}>
                  <Reveal delay={i * 80} className="h-100">
                    <article className="don2-photo-card">
                      <Img src={u.photo.image} alt={u.photo.alt} />
                      <div className="don2-photo-shade" aria-hidden="true" />
                      <div className="don2-photo-text">
                        <span className="don2-photo-icon"><i className={`fa ${u.icon}`} aria-hidden="true"></i></span>
                        <h3><T d={u.title} /></h3>
                        <p><T d={u.text} /></p>
                      </div>
                    </article>
                  </Reveal>
                </div>
              ))}
            </div>
            <Reveal className="text-center mt-5">{donateBtn("is-big")}</Reveal>
          </div>
        </section>

        {/* ===== Emotional strip ===== */}
        <section className="don2-quote">
          <Img className="don2-quote-bg" src={realPhotos.ashtagram.image} alt={realPhotos.ashtagram.alt} bg />
          <div className="don2-quote-shade" aria-hidden="true" />
          <div className="container don2-quote-inner">
            <Reveal>
              <i className="fa fa-quote-left don2-quote-mark" aria-hidden="true"></i>
              <p className="don2-quote-line">
                <T d={"Darkness is not the end. One small operation can bring the morning back to someone's eyes."} />
              </p>
              <p className="don2-quote-sub">
                <T d={"Many of our patients are too poor to pay for an operation. Your donation, small or big, helps us treat them free of cost. Please donate and stand beside humanity."} />
              </p>
              {donateBtn()}
            </Reveal>
          </div>
        </section>

        {/* ===== Trust ===== */}
        <section className="don2-trust">
          <div className="container">
            <div className="row g-4">
              <div className="col-lg-4">
                <Reveal className="h-100">
                  <div className="don2-trust-card">
                    <span className="don2-trust-icon"><i className="fa fa-shield-alt" aria-hidden="true"></i></span>
                    <h3><T d={"Registered Non-Profit"} /></h3>
                    <p><T d={"DUS is a registered non-profit (Reg. No. Dha-08926, 28-07-2011). Your donation goes to free eye treatment for poor and needy people."} /></p>
                  </div>
                </Reveal>
              </div>
              <div className="col-lg-4">
                <Reveal delay={80} className="h-100">
                  <div className="don2-trust-card">
                    <span className="don2-trust-icon is-wa"><i className="fab fa-whatsapp" aria-hidden="true"></i></span>
                    <h3><T d={"Tell Us After Donating"} /></h3>
                    <p><T d={"After donating, you may inform us on WhatsApp or by phone so we can thank you and keep our record clear."} /></p>
                    <a className="don2-trust-link" href={company.whatsappHref} target="_blank" rel="noreferrer">
                      <i className="fab fa-whatsapp" aria-hidden="true"></i> {company.phone}
                    </a>
                  </div>
                </Reveal>
              </div>
              <div className="col-lg-4">
                <Reveal delay={160} className="h-100">
                  <div className="don2-trust-card">
                    <span className="don2-trust-icon is-map"><i className="fa fa-map-marked-alt" aria-hidden="true"></i></span>
                    <h3><T d={"See Our Work On The Map"} /></h3>
                    <p><T d={"See in which districts DUS has done free operations, on the Bangladesh map on our home page."} /></p>
                    <Link className="don2-trust-link" to="/" hash="district-map">
                      <i className="fa fa-map" aria-hidden="true"></i> <T d={"Open The District Map"} />
                    </Link>
                  </div>
                </Reveal>
              </div>
            </div>

            <Reveal>
              <div className="don-final">
                <h2><T d={"Please donate today — someone is waiting to see the light again."} /></h2>
                <p><T d={"Choose bKash, Bank, Nagad, Rocket or Upay — the number appears with a copy button."} /></p>
                <div className="d-flex flex-wrap justify-content-center gap-2">
                  {donateBtn("is-light")}
                  <a className="don-wa-btn" href={company.whatsappHref} target="_blank" rel="noreferrer">
                    <i className="fab fa-whatsapp" aria-hidden="true"></i> <T d={"Inform Us on WhatsApp"} />
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ===== Mobile sticky Donate Now ===== */}
        <div className="don3-sticky">
          <button type="button" className="don3-sticky-btn" onClick={openModal}>
            <i className="fa fa-hand-holding-heart" aria-hidden="true"></i> <T d={"Donate Now"} />
          </button>
        </div>

        <DonateModal open={modalOpen} onClose={() => setModalOpen(false)} payments={payments} />
      </div>
    </Slots>
  );
}

export function DonateStrip() {
  const payments = usePayments();
  const [modalOpen, setModalOpen] = useState(false);
  return (
    <section className="don-strip">
      <div className="container don-strip-inner">
        <div className="don-strip-text">
          <span className="don-strip-kicker"><i className="fa fa-heart" aria-hidden="true"></i> <T d={"Donate For Sight"} /></span>
          <h2><T d={"Your donation can bring back a poor patient's eyesight."} /></h2>
          <p><T d={"Donate by bKash, Bank, Nagad, Rocket or Upay — tap Donate Now and choose."} /></p>
        </div>
        <button type="button" className="don-strip-btn" onClick={() => setModalOpen(true)}>
          <i className="fa fa-hand-holding-heart" aria-hidden="true"></i> <T d={"Donate Now"} />
        </button>
      </div>
      <DonateModal open={modalOpen} onClose={() => setModalOpen(false)} payments={payments} />
    </section>
  );
}
