import { useT } from "@/lib/i18n";
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SectionTitle } from "@/components/site/Layout";
import { Achievements, ActivitiesCarousel, Hospitals, Partners } from "@/components/site/DusSections";
import { DistrictMap } from "@/components/site/DistrictMap";
import { DonateStrip } from "@/components/site/pages/DonatePage";
import { Slots } from "@/components/site/Blocks";
import { CtaBanner, Faq, Process, QuoteSection, ServicesGrid, WhoWeServe, WhyUs } from "@/components/site/Sections";

import { T, Img, Photos, useEditable, useRotating } from "@/lib/editable";

/** Tall phone versions of the built-in hero photos (same scene, extended above and below). */
const heroTall: Record<string, string> = {
  "/media/hero-eye-examination-ai.jpg": "/media/hero-eye-examination-mobile.jpg",
  "/media/hero-baniachong-eye-test-ai.jpg": "/media/hero-baniachong-eye-test-mobile.jpg",
  "/media/hero-mithamoin-workshop-ai.jpg": "/media/hero-mithamoin-workshop-mobile.jpg",
};

function HeroBg({ active, field, src }: { active: boolean; field: string; src: string }) {
  const rot = useRotating(field, src);
  // Every slide photo fills the whole banner; built-in slides have a tall phone version of the same photo.
  const tall = heroTall[rot.src];
  return (
    <picture>
      {tall && <source media="(max-width: 767.98px)" srcSet={tall} />}
      <img className={`hero-bg ${active ? "is-active" : ""}`} src={rot.src} alt="" loading="eager" decoding="async" />
    </picture>
  );
}
import { AgmHighlights, AgmPeople, AgmUpdates, GlaucomaImpact } from "@/components/site/AgmSections";
import { FounderStrip } from "@/components/site/FounderSection";
import { ChairmanStrip } from "@/components/site/ChairmanSection";
import { realPhotos } from "@/lib/verified-reports";
import { useCompany } from "@/lib/use-company";
// Each field photograph appears once on the home page.
const hero1 = "/media/hero-eye-examination-ai.jpg"; // AI recreation of realPhotos.examination
const hero2 = "/media/hero-baniachong-eye-test-ai.jpg"; // AI recreation of realPhotos.baniachongEye
const hero3 = "/media/hero-mithamoin-workshop-ai.jpg"; // AI recreation of realPhotos.workshop
const about1 = realPhotos.ashtagram.image;
const about2 = realPhotos.speech.image;
const childImg = realPhotos.child.image;
const familiesImg = realPhotos.itna.image;
const opdImg = realPhotos.patients.image;
const elderlyImg = realPhotos.kishoreganj.image;

const slides = [
  { img: hero1, title: "Free Eye Treatment For Poor & Needy People", text: "Free eye camps, glaucoma screening and a free Friday OPD — because no one should lose their sight for lack of money." },
  { img: hero2, title: "Free Cataract Surgery With Lens", text: "Supported by our Strong Partners and done at DUS Eye Hospital, Lions Eye Hospital and Dr Shahid Eye Hospital." },
  { img: hero3, title: "Eye-Care Skills For Our Communities", text: "DUS brings eye-care knowledge to communities through awareness programmes and practical training, including the HBB-supported Mithamoin workshop in October 2026." },
];


const exploreLinks = [
  { to: "/amc", label: "Free Cataract Surgery", desc: "Partner hospitals & how to apply", icon: "fa-eye" },
  { to: "/visitors", label: "Visitors", desc: "Eye examinations, cataract patients, camps & visits", icon: "fa-images" },
  { to: "/", hash: "partners", label: "Strong Partners", desc: "The hands behind free cataract surgery", icon: "fa-hands-helping" },
] as const;

const audiences = [
  {
    img: childImg, icon: "fa-child", title: "School Children", sub: "Sight Testing",
    text: "Vision tests in schools so that no child struggles to see the board.",
  },
  {
    img: familiesImg, icon: "fa-home", title: "Poor Families", sub: "Dhaka & Villages",
    text: "Free check-ups and medicine for families who cannot afford an eye doctor.",
  },
  {
    img: opdImg, icon: "fa-clinic-medical", title: "OPD Patients", sub: "Every Friday",
    text: "Free outpatient eye care at Bhuter Goli, Kalabagan, 9 AM to 12 PM.",
  },
  {
    img: elderlyImg, icon: "fa-user", title: "Elderly People", sub: "Cataract & Glaucoma",
    text: "Free cataract surgery with lens and glaucoma screening for older people.",
  },
];


export function HomeContent() {
  const tr = useT();
  const company = useCompany();
  const { edit, get } = useEditable();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (edit) return;
    const t = setInterval(() => setI((x) => (x + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [edit]);
  const s = slides[i];
  if (!s) return null;
  return (
    <Slots page="home">
      {/* Hero */}
      <section className="hero">
        {slides.map((sl, n) => (
          <HeroBg key={n} active={n === i} field={`home.hero.${n}.img`} src={get(`home.hero.${n}.img`, sl.img)} />
        ))}
        <div className="hero-overlay" />
        <div className="container hero-content">
          <div className="row">
            <div className="col-lg-11 col-xl-9" key={i}>
              <span className="hero-kicker animated fadeInDown"><T k="home.hero.kicker" d="Dristy Unnayan Sangstha (DUS) Dhaka" /></span>
              <h1 className="hero-title text-white animated fadeInUp"><T k={`home.hero.${i}.title`} d={s.title} /></h1>
              <p className="hero-text animated fadeInUp"><T k={`home.hero.${i}.text`} d={s.text} /></p>
              <div className="d-flex flex-wrap gap-3 animated fadeInUp">
                <Link to="/contact" className="btn btn-primary py-3 px-5"><T k="home.hero.btn1" d="Get Free Treatment" line /></Link>
                <Link to="/contact" className="btn hero-btn-outline py-3 px-5"><T k="home.hero.btn2" d="Contact Us" line /></Link>
                <a href={company.whatsappHref} target="_blank" rel="noreferrer" className="btn hero-btn-wa py-3 px-4" aria-label={tr("Chat on WhatsApp")}>
                  <i className="fab fa-whatsapp fs-5 me-2"></i><T k="home.hero.btn3" d="WhatsApp" line />
                </a>
              </div>
            </div>
          </div>
        </div>
        <Photos field={`home.hero.${i}.img`} current={get(`home.hero.${i}.img`, s.img)} label={`Slide ${i + 1} photo: change / add photos`} className="xg-bg xg-top" />
        <div className="hero-nav">
          <div className="container d-flex align-items-center justify-content-between">
            <div className="d-flex gap-4">
              {slides.map((sl, n) => (
                <button key={n} type="button" onClick={() => setI(n)} className={`hero-step ${n === i ? "is-active" : ""}`}>
                  <span>{tr(`0${n + 1}`)}</span>
                  <small className="d-none d-md-block"><T k={`home.hero.${n}.step`} d={["Eye Camps", "Surgery", "Training"][n] ?? "Eye Care"} line /></small>
                </button>
              ))}
            </div>
            <div className="d-flex gap-2">
              <button type="button" className="hero-arrow" aria-label={tr("Previous")} onClick={() => setI((i + slides.length - 1) % slides.length)}><i className="fa fa-arrow-left"></i></button>
              <button type="button" className="hero-arrow" aria-label={tr("Next")} onClick={() => setI((i + 1) % slides.length)}><i className="fa fa-arrow-right"></i></button>
            </div>
          </div>
        </div>
      </section>
      <div className="pb-5"></div>

      {/* About */}
      <div className="band py-5 ab-section">
        <div className="ab-gridbg" aria-hidden="true" />
        <div className="container position-relative">
          <div className="row g-5 align-items-center">
            <div className="col-lg-6">
              <div className="ab-media">
                <span className="ab-frame" aria-hidden="true" />
                <span className="why-tick why-tick-tl" aria-hidden="true" />
                <span className="why-tick why-tick-tr" aria-hidden="true" />
                <Img k="home.about.img1" d={about1} className="ab-img-main" style={{ objectPosition: "100% 50%" }} alt={realPhotos.ashtagram.alt} />
                <Img k="home.about.img2" d={about2} className="ab-img-sub" alt={realPhotos.speech.alt} />
                <div className="ab-badge">
                  <span className="ab-badge-num"><T k="home.about.badgeNum" d="10" line /></span>
                  <span className="ab-badge-text"><small><T k="home.about.badge1" d="Core" line /></small><strong><T k="home.about.badge2" d="Free Services" line /></strong></span>
                </div>
                <span className="ab-vert" aria-hidden="true"><T d={"DUS · Unite For Sight"} /></span>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="why-kicker"><span><T k="home.about.kicker" d="About Us" line /></span></div>
              <h1 className="display-5 mb-3"><T k="home.about.title" d="Unite For Sight — Free Eye Care For The Poor" /></h1>
              <p className="ab-lead mb-4"><T k="home.about.lead" d="Dristy Unnayan Sangstha (DUS) Dhaka is a registered non-profit (Reg. No. Dha-08926, 28-07-2011) giving free eye treatment to poor and needy people in Bangladesh." /></p>
              <p className="ab-text mb-4"><T k="home.about.text" d="Founded by eye surgeon Prof. Dr. Md. Shaheen Reza Chowdhury of Dhaka National Medical College & Hospital and chaired by Engineer Abdul Wadud Chowdhury, our doctors and members run eye camps, a weekly free OPD, cataract surgery and awareness programmes." /></p>
              <div className="row g-3 mb-4">
                {[
                  { icon: "fa-campground", text: "Free Eye Camps" },
                  { icon: "fa-eye", text: "Free Cataract Surgery" },
                  { icon: "fa-search", text: "Glaucoma Screening" },
                  { icon: "fa-school", text: "School Sight Testing" },
                ].map((f, fi) => (
                  <div key={f.text} className="col-sm-6">
                    <div className="ab-check"><i className={`fa ${f.icon}`}></i><span><T k={`home.about.f${fi}`} d={f.text} /></span></div>
                  </div>
                ))}
              </div>
              <div className="d-flex flex-wrap gap-3">
                <Link className="btn btn-primary py-3 px-5" to="/services"><T k="home.about.btn1" d="Discover Our Services" line /></Link>
                <Link className="ab-btn-ghost btn py-3 px-4" to="/" hash="achievements"><T k="home.about.btn2" d="Total Achievements" line /></Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <FounderStrip />
      <ChairmanStrip />
      <Achievements />
      <Hospitals />
      <DistrictMap />
      <DonateStrip />

      <ServicesGrid />
      <section className="container-xxl py-5">
        <div className="container">
          <SectionTitle kicker="Explore" title="More About Our Work" />
          <div className="row g-4">
            {exploreLinks.map((m) => (
              <div className="col-md-4" key={m.label}>
                <Link to={m.to} {...("hash" in m ? { hash: m.hash } : {})} className="explore-card">
                  <span className="explore-icon"><i className={`fa ${m.icon}`} /></span>
                  <span className="explore-body">
                    <strong><T d={m.label} /></strong>
                    <small><T d={m.desc} /></small>
                    <em><T d={"Read More"} /> <i className="fa fa-arrow-right" /></em>
                  </span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
      <WhyUs />

      <ActivitiesCarousel />

      {/* Who we serve */}
      <WhoWeServe audiences={audiences} />


      <Partners />
      <GlaucomaImpact />
      <AgmHighlights />
      <AgmPeople />
      <AgmUpdates />
      <Process />
      <CtaBanner k="home.cta" title="Free Cataract Surgery With Lens" text="Supported by our Strong Partners. Bring your NID copy, one passport-size photo and two mobile numbers to apply." button="Apply For Free Surgery" />
      <QuoteSection />
      <Faq />
    </Slots>
  );
}
