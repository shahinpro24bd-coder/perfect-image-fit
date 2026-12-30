import { useContext, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Slots } from "@/components/site/Blocks";
import { EditContext, Img, Photos, T, useContent } from "@/lib/editable";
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

const steps = [
  "Open the bKash app",
  "Tap Send Money",
  "Enter our bKash number",
  "Write your amount",
  "Confirm with your PIN",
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
const methodLook: Record<string, { label: string; sub: string; cls: string }> = {
  bkash: { label: "bKash", sub: "Send Money", cls: "is-bkash" },
  bank: { label: "Bank Account", sub: "Direct bank transfer", cls: "is-bank" },
  nagad: { label: "Nagad", sub: "Send Money", cls: "is-nagad" },
  rocket: { label: "Rocket", sub: "Send Money", cls: "is-rocket" },
  upay: { label: "Upay", sub: "Send Money", cls: "is-upay" },
};

/** Light fade-up when a block scrolls into view. */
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

export function DonatePage() {
  const company = useCompany();
  const edit = useContext(EditContext);
  const { get } = useContent();
  const saved = useList<PaymentItem>(paymentsList);
  // Always show the five methods in this order; a missing saved row falls back to the built-in.
  const payments = defaultPayments.map((d) => saved.find((p) => p.method === d.method) ?? d);
  const bkash = payments[0]!;
  const bkashNumber = bkash.number.trim() || BKASH_NUMBER;

  const [copied, setCopied] = useState<string | null>(null);
  const [amount, setAmount] = useState<number | null>(null);
  const [amountCopied, setAmountCopied] = useState(false);

  const onCopy = async (key: string, text: string) => {
    if (await copyText(text)) {
      setCopied(key);
      window.setTimeout(() => setCopied((c) => (c === key ? null : c)), 3000);
    }
  };

  const onPickAmount = async (value: number) => {
    setAmount(value);
    setAmountCopied(await copyText(String(value)));
  };

  /** In the admin page editor each payment card becomes typing boxes saved to the payment list. */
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

  const heroPhoto = realPhotos.patients;

  return (
    <Slots page="donate">
      <div className="don2-page">
        {/* ===== Hero: real patients photo + floating bKash card ===== */}
        <section className="don2-hero">
          <Img className="don2-hero-bg" src={heroPhoto.image} alt={heroPhoto.alt} bg />
          <Photos field={heroPhoto.image} current={get(heroPhoto.image, heroPhoto.image)} alt={heroPhoto.alt} label="Background photo: change / add photos" className="xg-bg" />
          <div className="don2-hero-shade" aria-hidden="true" />
          <div className="container don2-hero-inner">
            <div className="row g-5 align-items-center">
              <div className="col-lg-6">
                <span className="don2-kicker"><i className="fa fa-heart" aria-hidden="true"></i> <T d={"Donate For Sight"} /></span>
                <h1 className="don2-title"><T d={"Give Someone Their Sight Back"} /></h1>
                <p className="don2-sub">
                  <T d={"One free cataract operation can return the light to a person's eyes — a mother can see her children's faces again, an old father can walk on his own again. Dristy Unnayan Sangstha (DUS) gives free eye treatment and free cataract surgery to poor and needy people across Bangladesh."} />
                </p>
                <div className="don2-hero-points">
                  <span><i className="fa fa-eye" aria-hidden="true"></i> <T d={"Free cataract surgery for poor patients"} /></span>
                  <span><i className="fa fa-shield-alt" aria-hidden="true"></i> <T d={"Registered non-profit (Reg. No. Dha-08926)"} /></span>
                  <span><i className="fa fa-hand-holding-heart" aria-hidden="true"></i> <T d={"Small or big — every taka helps"} /></span>
                </div>
              </div>

              <div className="col-lg-6">
                <div className="don2-card" id="bkash-card">
                  <div className="don2-card-head">
                    <span className="don-bkash-badge" aria-hidden="true">bKash</span>
                    <div>
                      <h2><T d={"Donate by bKash"} /></h2>
                      <small><T d={"Send Money to this number"} /></small>
                    </div>
                    <span className="don2-live-dot" aria-hidden="true"></span>
                  </div>

                  <button type="button" className="don2-number" onClick={() => void onCopy("bkash", bkashNumber)} aria-label={bkashNumber}>
                    <span className="don-number-label"><T d={"bKash Number (tap to copy)"} /></span>
                    <strong>{bkashNumber}</strong>
                  </button>

                  <button type="button" className={`don-copy-btn ${copied === "bkash" ? "is-copied" : ""}`} onClick={() => void onCopy("bkash", bkashNumber)}>
                    <i className={`fa ${copied === "bkash" ? "fa-check" : "fa-copy"}`} aria-hidden="true"></i>
                    {copied === "bkash" ? <T d={"Number copied! Now paste it in the bKash app."} /> : <T d={"Copy Number"} />}
                  </button>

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
                    <p className="don2-impact-line"><i className="fa fa-heart" aria-hidden="true"></i> <T d={"Every taka goes to free eye treatment for poor patients."} /></p>
                    {amount !== null && (
                      <p className="don-amount-note">
                        <T d={"You chose"} /> ৳{amount.toLocaleString("en-IN")}
                        {amountCopied ? <> — <T d={"amount copied, paste it in the bKash app."} /></> : <> — <T d={"write this amount in the bKash app."} /></>}
                      </p>
                    )}
                  </div>

                  <ol className="don2-mini-steps">
                    {steps.map((s, i) => (
                      <li key={s}><span>{i + 1}</span> <T d={s} /></li>
                    ))}
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===== Payment methods ===== */}
        <section className="don2-methods">
          <div className="container">
            <Reveal className="text-center mx-auto don2-head">
              <h4 className="section-title"><T d={"Ways To Donate"} /></h4>
              <h2 className="display-6 mb-2"><T d={"Choose How You Want To Give"} /></h2>
              <p><T d={"Donate through the method that is easiest for you. Tap a number to copy it."} /></p>
            </Reveal>
            <div className="don2-method-grid">
              {payments.map((p, i) => {
                const look = methodLook[p.method] ?? methodLook.bkash!;
                const active = p.number.trim() !== "";
                const isBank = p.method === "bank";
                return (
                  <Reveal key={p.method} delay={i * 70}>
                    <article className={`don2-method ${look.cls} ${active ? "is-active" : "is-soon"}`}>
                      <div className="don2-method-top">
                        <span className="don2-method-badge"><T d={look.label} /></span>
                        {active
                          ? <span className="don2-method-state is-on"><i className="fa fa-check-circle" aria-hidden="true"></i> <T d={"Available now"} /></span>
                          : <span className="don2-method-state"><i className="fa fa-clock" aria-hidden="true"></i> <T d={"Coming soon"} /></span>}
                      </div>
                      <p className="don2-method-sub"><T d={look.sub} /></p>

                      {edit.edit ? (
                        <div className="don2-edit-fields">
                          {isBank && editBox(p, "accountName", "Account name")}
                          {editBox(p, "number", isBank ? "Account number" : "Number")}
                          {isBank && editBox(p, "bank", "Bank name")}
                          {isBank && editBox(p, "branch", "Branch name")}
                          {editBox(p, "note", "Note (optional)")}
                        </div>
                      ) : active ? (
                        <>
                          {isBank && p.accountName.trim() && (
                            <p className="don2-method-row"><span><T d={"Account name"} /></span><strong>{p.accountName}</strong></p>
                          )}
                          <button type="button" className="don2-method-number" onClick={() => void onCopy(p.method, p.number.trim())} aria-label={p.number.trim()}>
                            <strong>{p.number.trim()}</strong>
                            <i className={`fa ${copied === p.method ? "fa-check" : "fa-copy"}`} aria-hidden="true"></i>
                          </button>
                          {isBank && p.bank.trim() && (
                            <p className="don2-method-row"><span><T d={"Bank"} /></span><strong>{p.bank}</strong></p>
                          )}
                          {isBank && p.branch.trim() && (
                            <p className="don2-method-row"><span><T d={"Branch"} /></span><strong>{p.branch}</strong></p>
                          )}
                          {p.note.trim() && <p className="don2-method-note">{p.note}</p>}
                          <button type="button" className={`don2-method-copy ${copied === p.method ? "is-copied" : ""}`} onClick={() => void onCopy(p.method, p.number.trim())}>
                            {copied === p.method ? <T d={"Number copied!"} /> : <T d={isBank ? "Copy Account Number" : "Copy Number"} />}
                          </button>
                        </>
                      ) : (
                        <div className="don2-soon">
                          <strong><T d={"Number coming soon"} /></strong>
                          <p><T d={"We are adding this option. Until then, please donate by bKash."} /></p>
                        </div>
                      )}
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ===== Impact photo cards ===== */}
        <section className="don2-impact">
          <div className="container">
            <Reveal className="text-center mx-auto don2-head">
              <h4 className="section-title"><T d={"Where Your Donation Goes"} /></h4>
              <h2 className="display-6 mb-0"><T d={"Every Taka Works For A Patient's Eyes"} /></h2>
            </Reveal>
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
                <T d={"Many of our patients are too poor to pay for an operation. Your donation, small or big, helps us treat them free of cost. Please donate through bKash and stand beside humanity."} />
              </p>
              <a className="don2-quote-btn" href="#bkash-card">
                <i className="fa fa-hand-holding-heart" aria-hidden="true"></i> <T d={"Donate Now"} />
              </a>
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
                <p>
                  <T d={"bKash (Send Money):"} /> <strong>{bkashNumber}</strong>
                </p>
                <div className="d-flex flex-wrap justify-content-center gap-2">
                  <button type="button" className={`don-copy-btn don-copy-btn--light ${copied === "final" ? "is-copied" : ""}`} onClick={() => void onCopy("final", bkashNumber)}>
                    <i className={`fa ${copied === "final" ? "fa-check" : "fa-copy"}`} aria-hidden="true"></i>
                    {copied === "final" ? <T d={"Number copied!"} /> : <T d={"Copy bKash Number"} />}
                  </button>
                  <a className="don-wa-btn" href={company.whatsappHref} target="_blank" rel="noreferrer">
                    <i className="fab fa-whatsapp" aria-hidden="true"></i> <T d={"Inform Us on WhatsApp"} />
                  </a>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ===== Mobile sticky donate bar ===== */}
        <div className="don2-sticky">
          <div className="don2-sticky-text">
            <small><T d={"Donate by bKash"} /></small>
            <strong>{bkashNumber}</strong>
          </div>
          <button type="button" className={`don2-sticky-btn ${copied === "sticky" ? "is-copied" : ""}`} onClick={() => void onCopy("sticky", bkashNumber)}>
            <i className={`fa ${copied === "sticky" ? "fa-check" : "fa-copy"}`} aria-hidden="true"></i>
            {copied === "sticky" ? <T d={"Copied!"} /> : <T d={"Copy"} />}
          </button>
        </div>
      </div>
    </Slots>
  );
}

export function DonateStrip() {
  return (
    <section className="don-strip">
      <div className="container don-strip-inner">
        <div className="don-strip-text">
          <span className="don-strip-kicker"><i className="fa fa-heart" aria-hidden="true"></i> <T d={"Donate For Sight"} /></span>
          <h2><T d={"Your donation can bring back a poor patient's eyesight."} /></h2>
          <p><T d={"Donate easily by bKash Send Money:"} /> <strong>{BKASH_NUMBER}</strong></p>
        </div>
        <Link to="/donate" className="don-strip-btn">
          <i className="fa fa-hand-holding-heart" aria-hidden="true"></i> <T d={"Donate Now"} />
        </Link>
      </div>
    </section>
  );
}
