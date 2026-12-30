import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Slots } from "@/components/site/Blocks";
import { T } from "@/lib/editable";
import { PageHeader } from "@/components/site/Layout";
import { useCompany } from "@/lib/use-company";
import { realPhotos } from "@/lib/verified-reports";

// bKash number given by Shahin on 2026-12-30. Keep the digits exactly as given.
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
  { icon: "fa-mobile-alt", title: "Open the bKash app", text: "Open your bKash app and log in with your PIN." },
  { icon: "fa-paper-plane", title: "Tap Send Money", text: "On the home screen, tap the Send Money option." },
  { icon: "fa-phone-alt", title: "Enter our bKash number", text: "Type or paste the number above. Please check every digit before you continue." },
  { icon: "fa-hand-holding-heart", title: "Write your amount", text: "Give as much as you can — every taka helps a poor patient see again." },
  { icon: "fa-check-circle", title: "Confirm with your PIN", text: "Enter your bKash PIN and confirm. Your donation is done. Thank you!" },
];

const uses = [
  { icon: "fa-eye", title: "Free Cataract Operations", text: "Your donation helps pay for free cataract surgery with lens for poor patients who cannot afford treatment." },
  { icon: "fa-campground", title: "Free Eye Camps", text: "It helps DUS run free eye camps in villages and districts where people have no eye doctor nearby." },
  { icon: "fa-pills", title: "Medicine & Glasses", text: "It helps give free medicine and reading glasses to poor and elderly patients after their check-up." },
  { icon: "fa-hands-helping", title: "Care for Poor Patients", text: "It supports free Friday OPD, glaucoma screening and follow-up care for needy families." },
];

export function DonatePage() {
  const company = useCompany();
  const [copied, setCopied] = useState(false);
  const [amount, setAmount] = useState<number | null>(null);
  const [amountCopied, setAmountCopied] = useState(false);

  const onCopyNumber = async () => {
    if (await copyText(BKASH_NUMBER)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 3000);
    }
  };

  const onPickAmount = async (value: number) => {
    setAmount(value);
    setAmountCopied(await copyText(String(value)));
  };

  return (
    <Slots page="donate">
      <PageHeader title="Donate" crumb="Donate" image={realPhotos.baniachongEye.image} />

      <section className="don-hero">
        <div className="container">
          <div className="row g-5 align-items-start">
            <div className="col-lg-6">
              <h4 className="section-title"><T d={"Donate For Sight"} /></h4>
              <h1 className="display-5 mb-4"><T d={"Your Donation Can Bring Back Someone's Eyesight"} /></h1>
              <p className="don-lead">
                <T d={"One free cataract operation can return the light to a person's eyes — a mother can see her children's faces again, an old father can walk on his own again. Dristy Unnayan Sangstha (DUS) gives free eye treatment and free cataract surgery to poor and needy people across Bangladesh."} />
              </p>
              <p>
                <T d={"Many of our patients are too poor to pay for an operation. Your donation, small or big, helps us treat them free of cost. Please donate through bKash and stand beside humanity."} />
              </p>
              <div className="don-trust">
                <i className="fa fa-shield-alt" aria-hidden="true"></i>
                <span>
                  <T d={"DUS is a registered non-profit (Reg. No. Dha-08926, 28-07-2011). After donating, you may inform us on WhatsApp or by phone so we can thank you and keep our record clear."} />{" "}
                  <a href={company.whatsappHref} target="_blank" rel="noreferrer"><T d={"WhatsApp"} />: {company.phone}</a>
                </span>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="don-card">
                <div className="don-card-head">
                  <span className="don-bkash-badge" aria-hidden="true">bKash</span>
                  <div>
                    <h2 className="mb-0"><T d={"Donate by bKash"} /></h2>
                    <small><T d={"Send Money to this number"} /></small>
                  </div>
                </div>

                <button type="button" className="don-number" onClick={onCopyNumber} aria-label={BKASH_NUMBER}>
                  <span className="don-number-label"><T d={"bKash Number (tap to copy)"} /></span>
                  <strong>{BKASH_NUMBER}</strong>
                </button>

                <button type="button" className="don-copy-btn" onClick={onCopyNumber}>
                  <i className={`fa ${copied ? "fa-check" : "fa-copy"}`} aria-hidden="true"></i>
                  {copied ? <T d={"Number copied! Now paste it in the bKash app."} /> : <T d={"Copy Number"} />}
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
                  {amount !== null && (
                    <p className="don-amount-note">
                      <T d={"You chose"} /> ৳{amount.toLocaleString("en-IN")}
                      {amountCopied ? <> — <T d={"amount copied, paste it in the bKash app."} /></> : <> — <T d={"write this amount in the bKash app."} /></>}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="don-steps-band">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 650 }}>
            <h4 className="section-title"><T d={"How To Donate"} /></h4>
            <h2 className="display-6 mb-0"><T d={"Donate in 5 Easy Steps"} /></h2>
          </div>
          <ol className="don-steps">
            {steps.map((s, i) => (
              <li className="don-step" key={s.title}>
                <span className="don-step-num">{i + 1}</span>
                <span className="don-step-icon"><i className={`fa ${s.icon}`} aria-hidden="true"></i></span>
                <h3><T d={s.title} /></h3>
                <p><T d={s.text} /></p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="don-uses">
        <div className="container">
          <div className="text-center mx-auto mb-5" style={{ maxWidth: 650 }}>
            <h4 className="section-title"><T d={"Where Your Donation Goes"} /></h4>
            <h2 className="display-6 mb-0"><T d={"Every Taka Works For A Patient's Eyes"} /></h2>
          </div>
          <div className="row g-4">
            {uses.map((u) => (
              <div className="col-lg-3 col-md-6" key={u.title}>
                <div className="don-use-card">
                  <span className="don-use-icon"><i className={`fa ${u.icon}`} aria-hidden="true"></i></span>
                  <h3><T d={u.title} /></h3>
                  <p><T d={u.text} /></p>
                </div>
              </div>
            ))}
          </div>

          <div className="don-final">
            <h2><T d={"Please donate today — someone is waiting to see the light again."} /></h2>
            <p>
              <T d={"bKash (Send Money):"} /> <strong>{BKASH_NUMBER}</strong>
            </p>
            <div className="d-flex flex-wrap justify-content-center gap-2">
              <button type="button" className="don-copy-btn don-copy-btn--light" onClick={onCopyNumber}>
                <i className={`fa ${copied ? "fa-check" : "fa-copy"}`} aria-hidden="true"></i>
                {copied ? <T d={"Number copied!"} /> : <T d={"Copy bKash Number"} />}
              </button>
              <a className="don-wa-btn" href={company.whatsappHref} target="_blank" rel="noreferrer">
                <i className="fab fa-whatsapp" aria-hidden="true"></i> <T d={"Inform Us on WhatsApp"} />
              </a>
            </div>
          </div>
        </div>
      </section>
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
