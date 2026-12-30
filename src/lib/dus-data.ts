// Built-in DUS content. Each list can be replaced from the admin panel (saved as list:<name> in site_content).
// English text is stored here; its Bangla lives in src/lib/bn-dus.ts.
import { bdDistricts } from "@/lib/bd-districts";
export type ServiceItem = {
  slug: string; icon: string; image: string; title: string; summary: string; intro: string; items: string[]; cta: string;
  stats: { value: string; label: string }[]; signsTitle: string; signs: string[];
  benefits: { icon: string; title: string; text: string }[]; faqs: { q: string; a: string }[];
};
export type CounterItem = { icon: string; label: string; value: string; note: string };
export type HospitalItem = { name: string; location: string; address: string; value: string };
export type ActivityItem = { image: string; date: string; place: string; title: string; text: string; credit: string };
export type VisitorItem = { image: string; date: string; title: string; text: string };
export type PartnerItem = { name: string; sub: string };
export type CouncilItem = { name: string; role: string; image: string };
export type TotalItem = { label: string; value: string; note: string };
export type ContactCard = { tag: string; name: string; address: string };
export type DistrictItem = { name: string; operations: string; camps: string; patients: string; note: string };
export type PaymentItem = { method: string; accountName: string; number: string; bank: string; branch: string; note: string };

/**
 * Donation payment methods shown on the Donate page. Only the bKash number is known
 * (given by Shahin on 2026-12-30); the rest start empty and show "Coming soon"
 * until the admin writes the real number in Admin → Company → Donation payment methods.
 */
export const defaultPayments: PaymentItem[] = [
  { method: "bkash", accountName: "", number: "01711150748", bank: "", branch: "", note: "" },
  { method: "bank", accountName: "", number: "", bank: "", branch: "", note: "" },
  { method: "nagad", accountName: "", number: "", bank: "", branch: "", note: "" },
  { method: "rocket", accountName: "", number: "", bank: "", branch: "", note: "" },
  { method: "upay", accountName: "", number: "", bank: "", branch: "", note: "" },
];

/** All 64 districts for the home-page map. Numbers start empty — the admin fills the real counts. */
export const defaultDistricts: DistrictItem[] = bdDistricts.map((d) => ({
  name: d.en, operations: "", camps: "", patients: "", note: "",
}));

export const defaultServices: ServiceItem[] = [
  {
    "slug": "free-eye-camp",
    "icon": "fa-campground",
    "image": "/media/dus-mithamoin-camp-2025.jpg",
    "title": "Free Eye Treatment Camps",
    "summary": "Free eye check-up camps for people who cannot afford treatment — in Dhaka and in villages across Bangladesh.",
    "intro": "Many poor people in Bangladesh never see an eye doctor. Our free eye camps bring specialists to them — checking eyes, giving medicine and selecting cataract patients for free surgery.",
    "items": [
      "Free eye examination by eye specialists",
      "Vision testing and refraction",
      "Free medicine and eye drops",
      "Spectacles for those in need",
      "Cataract patients selected for free surgery",
      "Camps held with partner organisations"
    ],
    "cta": "Join Our Next Camp",
    "stats": [
      {
        "value": "Free",
        "label": "check-up & medicine"
      },
      {
        "value": "Dhaka",
        "label": "& village camps"
      },
      {
        "value": "Reg.",
        "label": "Dha-08926 · 2011"
      }
    ],
    "signsTitle": "Come To A Camp If You Have",
    "signs": [
      "Blurred or cloudy vision",
      "Difficulty reading or seeing far",
      "Red, watery or painful eyes",
      "White spot in the eye (cataract)",
      "Headache after reading",
      "No eye check-up for years"
    ],
    "benefits": [
      {
        "icon": "fa-hand-holding-heart",
        "title": "No Cost",
        "text": "Check-up and basic medicine are completely free."
      },
      {
        "icon": "fa-user-md",
        "title": "Specialist Doctors",
        "text": "Patients are examined by experienced eye doctors."
      },
      {
        "icon": "fa-route",
        "title": "Close To Home",
        "text": "Camps are held where poor people live."
      }
    ],
    "faqs": [
      {
        "q": "Who can come to the eye camp?",
        "a": "Anyone, especially poor and elderly people who cannot afford eye treatment."
      },
      {
        "q": "How do I know when the next camp is?",
        "a": "Call 01611-150748 to know the date and place of the next camp."
      },
      {
        "q": "Can my organisation host a camp?",
        "a": "Yes. Contact us to arrange a free eye camp in your area."
      }
    ]
  },
  {
    "slug": "cataract-surgery",
    "icon": "fa-eye",
    "image": "/media/dus-itna-cataract-screening-2025.jpg",
    "title": "Free Cataract Surgery",
    "summary": "Free cataract operations with lens, supported by our Strong Partners and done at three partner eye hospitals.",
    "intro": "Cataract is the biggest cause of blindness in Bangladesh, and a simple operation can cure it. Dristy Unnayan Sangstha (DUS) Dhaka arranges free cataract surgery with lens for poor patients at DUS Eye Hospital (Mohammadpur), Lions Eye Hospital (Agargaon) and Dr Shahid Eye Hospital (Habiganj).",
    "items": [
      "Free cataract operation with lens (IOL)",
      "Done at DUS Eye Hospital, Lions Eye Hospital and Dr Shahid Eye Hospital",
      "Pre-operation check-up",
      "Follow-up after surgery",
      "Bring NID copy, 1 passport photo and 2 mobile numbers",
      "Supported by our Strong Partners"
    ],
    "cta": "Apply For Free Surgery",
    "stats": [
      {
        "value": "Free",
        "label": "surgery with lens"
      },
      {
        "value": "3",
        "label": "partner hospitals"
      },
      {
        "value": "Strong",
        "label": "partners support"
      }
    ],
    "signsTitle": "What To Bring For Surgery",
    "signs": [
      "Original National ID card",
      "One photocopy of the NID",
      "One passport-size photo",
      "Two mobile numbers",
      "Previous eye reports (if any)",
      "One attendant with the patient"
    ],
    "benefits": [
      {
        "icon": "fa-eye",
        "title": "Sight Restored",
        "text": "Most patients see clearly again after surgery."
      },
      {
        "icon": "fa-hospital",
        "title": "Trusted Hospitals",
        "text": "DUS Eye Hospital, Lions Eye Hospital and Dr Shahid Eye Hospital."
      },
      {
        "icon": "fa-hand-holding-usd",
        "title": "Fully Funded",
        "text": "The lens and operation cost is covered by our Strong Partners."
      }
    ],
    "faqs": [
      {
        "q": "Where is the surgery done?",
        "a": "DUS Eye Hospital (Mohammadpur, Dhaka), Lions Eye Hospital (Agargaon, Dhaka) or Dr Shahid Eye Hospital (Habiganj). Call 01611-150748 to apply."
      },
      {
        "q": "Is the lens included?",
        "a": "Yes, the operation is done free with lens."
      },
      {
        "q": "Who pays for it?",
        "a": "Our Strong Partners support the free cataract surgery programme of Dristy Unnayan Sangstha (DUS) Dhaka."
      }
    ]
  },
  {
    "slug": "glaucoma-screening",
    "icon": "fa-search",
    "image": "/media/dus-baniachong-examination-2025.jpg",
    "title": "Glaucoma Screening",
    "summary": "Glaucoma steals sight silently. Our screening programmes find it early, when vision can still be saved.",
    "intro": "Glaucoma damages the eye nerve slowly and without pain. Lost sight cannot come back — so early screening is the only protection. In our recorded programme of 2014–2019, 3,316 people were examined over 46 screening days.",
    "items": [
      "Eye pressure (IOP) measurement",
      "Optic nerve examination",
      "Screening for people over 40",
      "Screening for families with glaucoma history",
      "Referral for treatment",
      "3,316 people examined, 2014–2019"
    ],
    "cta": "Book a Screening",
    "stats": [
      {
        "value": "40+",
        "label": "age group"
      },
      {
        "value": "3,316",
        "label": "examined 2014–2019"
      },
      {
        "value": "Early",
        "label": "detection"
      }
    ],
    "signsTitle": "Who Should Be Screened",
    "signs": [
      "People over 40 years",
      "Family history of glaucoma",
      "Diabetes or high blood pressure",
      "Frequent change of spectacles",
      "Seeing halos around lights",
      "Narrowing side vision"
    ],
    "benefits": [
      {
        "icon": "fa-shield-alt",
        "title": "Save Your Sight",
        "text": "Early treatment stops further vision loss."
      },
      {
        "icon": "fa-stethoscope",
        "title": "Simple Tests",
        "text": "Eye pressure and nerve checks are quick and painless."
      },
      {
        "icon": "fa-notes-medical",
        "title": "Proper Referral",
        "text": "Patients are guided to the right treatment."
      }
    ],
    "faqs": [
      {
        "q": "Does glaucoma have symptoms?",
        "a": "Usually not at first. That is why regular screening after 40 is important."
      },
      {
        "q": "Is the screening free?",
        "a": "Screening at our camps and Friday OPD is free for needy patients."
      },
      {
        "q": "Can glaucoma be cured?",
        "a": "Lost sight cannot return, but treatment can stop further damage."
      }
    ]
  },
  {
    "slug": "free-friday-opd",
    "icon": "fa-clinic-medical",
    "image": "/media/dus-punak-clinic-2022.jpg",
    "title": "Anwar Hossain Free Friday OPD",
    "summary": "A free outpatient eye clinic every Friday, 9:00 AM to 12:00 PM, at our Bhuter Goli office in Kalabagan.",
    "intro": "Started on 6 December 2013, the free Friday eye OPD has run every week since. From 1 July 2014 it continues as the Anwar Hossain Free Friday OPD, supported by Anwar Hossain Foundation. In 2014–2018 alone, 2,056 patients were seen.",
    "items": [
      "Every Friday, 9:00 AM – 12:00 PM",
      "Free eye check-up by doctors",
      "Cataract, conjunctivitis, pterygium and other cases",
      "Running since 6 December 2013",
      "Supported by Anwar Hossain Foundation",
      "Bhuter Goli office, Kalabagan, Dhaka"
    ],
    "cta": "Visit This Friday",
    "stats": [
      {
        "value": "Every",
        "label": "Friday"
      },
      {
        "value": "9–12",
        "label": "AM to noon"
      },
      {
        "value": "2,056",
        "label": "patients 2014–2018"
      }
    ],
    "signsTitle": "Cases We See At The OPD",
    "signs": [
      "Cataract",
      "Conjunctivitis",
      "Pterygium",
      "Refractive errors",
      "Eye allergy and infection",
      "Other eye problems"
    ],
    "benefits": [
      {
        "icon": "fa-calendar-check",
        "title": "Every Week",
        "text": "Open every Friday morning."
      },
      {
        "icon": "fa-map-marker-alt",
        "title": "Easy To Reach",
        "text": "Bhuter Goli office, Kalabagan, Dhaka."
      },
      {
        "icon": "fa-hand-holding-heart",
        "title": "Completely Free",
        "text": "Check-up at the Friday OPD costs nothing."
      }
    ],
    "faqs": [
      {
        "q": "Do I need an appointment?",
        "a": "No. Just come on Friday between 9:00 AM and 12:00 PM."
      },
      {
        "q": "Where is the OPD?",
        "a": "4, Circular Road, Bhuter Goli, Kalabagan, Dhaka."
      },
      {
        "q": "Is there any fee?",
        "a": "No, the OPD is free."
      }
    ]
  },
  {
    "slug": "school-sight-testing",
    "icon": "fa-school",
    "image": "/media/dus-ashtagram-child-examination-2025.jpg",
    "title": "School Sight Testing",
    "summary": "Vision testing for school students, so that poor eyesight does not hold any child back in class.",
    "intro": "Many children cannot see the blackboard clearly and nobody notices. Our school sight testing programme checks every student's vision and helps them get the care they need.",
    "items": [
      "Eye chart vision testing in schools",
      "Finding short and long sight early",
      "Advice for parents and teachers",
      "Referral for spectacles",
      "Eye care awareness for students",
      "Programmes arranged with schools"
    ],
    "cta": "Invite Us To Your School",
    "stats": [
      {
        "value": "Schools",
        "label": "vision testing"
      },
      {
        "value": "Free",
        "label": "vision test"
      },
      {
        "value": "Early",
        "label": "detection"
      }
    ],
    "signsTitle": "Signs A Child Needs An Eye Test",
    "signs": [
      "Sitting very close to the TV or board",
      "Squinting or rubbing eyes",
      "Headache after study",
      "Poor results without reason",
      "Holding books too close",
      "One eye turning in or out"
    ],
    "benefits": [
      {
        "icon": "fa-child",
        "title": "Better Learning",
        "text": "Clear sight helps children study well."
      },
      {
        "icon": "fa-glasses",
        "title": "Spectacle Referral",
        "text": "Children who need glasses are guided."
      },
      {
        "icon": "fa-chalkboard-teacher",
        "title": "Awareness",
        "text": "Teachers and parents learn eye care basics."
      }
    ],
    "faqs": [
      {
        "q": "How can our school join?",
        "a": "Call 01611-150748 or email dristyunnayan@gmail.com to arrange a visit."
      },
      {
        "q": "Is there any charge?",
        "a": "No, school sight testing is free."
      },
      {
        "q": "What age groups do you test?",
        "a": "Primary and secondary school students."
      }
    ]
  },
  {
    "slug": "eye-seminars",
    "icon": "fa-chalkboard-teacher",
    "image": "/media/dus-mithamoin-workshop-session-2026.jpg",
    "title": "Eye Seminars",
    "summary": "Eye health seminars on World Sight Day and other occasions, spreading awareness among doctors, students and the public.",
    "intro": "Dristy Unnayan Sangstha (DUS) Dhaka spreads eye health knowledge through seminars — such as World Sight Day and World White Cane Day programmes at Dhaka National Medical College.",
    "items": [
      "World Sight Day eye seminars",
      "World White Cane Day programmes",
      "Routine eye check-up awareness",
      "Talks for doctors and students",
      "Eye health awareness for the public"
    ],
    "cta": "Arrange A Seminar",
    "stats": [
      {
        "value": "World",
        "label": "Sight Day"
      },
      {
        "value": "White Cane",
        "label": "Day programmes"
      },
      {
        "value": "Awareness",
        "label": "for everyone"
      }
    ],
    "signsTitle": "What We Do",
    "signs": [
      "World Sight Day seminars",
      "World White Cane Day programmes",
      "Routine eye check-up awareness",
      "Talks for doctors and students",
      "Eye health awareness for the public",
      "Prevention of avoidable blindness"
    ],
    "benefits": [
      {
        "icon": "fa-lightbulb",
        "title": "Awareness",
        "text": "People learn to protect their eyes."
      },
      {
        "icon": "fa-user-md",
        "title": "Expert Talks",
        "text": "Eye specialists share practical knowledge."
      },
      {
        "icon": "fa-users",
        "title": "Community Reach",
        "text": "Seminars reach students and the public together."
      }
    ],
    "faqs": [
      {
        "q": "When are seminars held?",
        "a": "On World Sight Day, World White Cane Day and other occasions during the year."
      },
      {
        "q": "Can we invite DUS for a seminar?",
        "a": "Yes, contact us to arrange an eye health seminar."
      },
      {
        "q": "Who can attend?",
        "a": "Doctors, students and members of the public are welcome."
      }
    ]
  },
  {
    "slug": "drivers-eye-check-up",
    "icon": "fa-car",
    "image": "/media/dus-punak-eye-examination-2022.jpg",
    "title": "Drivers Eye Check-up",
    "summary": "Eye examination for drivers, so unsafe vision is caught before it causes an accident.",
    "intro": "A driver who cannot see clearly is a danger to everyone on the road. Dristy Unnayan Sangstha (DUS) Dhaka examines drivers' eyes so that weak vision, cataract and other problems are found and treated in time.",
    "items": [
      "Vision testing for drivers",
      "Cataract and eye disease screening",
      "Advice on spectacles for safe driving",
      "Referral for free treatment when needed"
    ],
    "cta": "Book A Drivers Check-up",
    "stats": [
      {
        "value": "Vision",
        "label": "testing"
      },
      {
        "value": "Safe",
        "label": "driving"
      },
      {
        "value": "Free",
        "label": "for needy drivers"
      }
    ],
    "signsTitle": "Come For A Check-up If You",
    "signs": [
      "Cannot read road signs clearly",
      "See halos around lights at night",
      "Have cloudy or blurred vision",
      "Get headaches while driving",
      "Have never had your eyes tested",
      "Wear old or damaged spectacles"
    ],
    "benefits": [
      {
        "icon": "fa-car",
        "title": "Safer Roads",
        "text": "Clear vision prevents accidents."
      },
      {
        "icon": "fa-eye",
        "title": "Problems Found Early",
        "text": "Cataract and weak sight are caught in time."
      },
      {
        "icon": "fa-glasses",
        "title": "Right Spectacles",
        "text": "Advice on glasses for safe driving."
      }
    ],
    "faqs": [
      {
        "q": "Who is this check-up for?",
        "a": "Drivers whose eyes need testing so unsafe vision is caught before it causes an accident."
      },
      {
        "q": "How do I arrange a check-up?",
        "a": "Call 01611-150748 or come to the Free Friday OPD, 9:00 AM to 12:00 PM."
      },
      {
        "q": "What if I need treatment?",
        "a": "You will be guided to free treatment, including free cataract surgery if needed."
      }
    ]
  },
  {
    "slug": "scholarship",
    "icon": "fa-graduation-cap",
    "image": "/media/agm-award-5.jpg",
    "title": "Scholarship",
    "summary": "Merit scholarships for medical and engineering students in financial need — a separate service of DUS Dhaka.",
    "intro": "Dristy Unnayan Sangstha (DUS) Dhaka supports bright students with merit scholarships for medical and engineering studies, so that poverty does not stop a future doctor or engineer.",
    "items": [
      "DUS merit scholarship (medical & engineering)",
      "For meritorious students in financial need",
      "Scholarship supported by Everway Yarn Dyeing Ltd",
      "Contact the office to learn more"
    ],
    "cta": "Learn About Scholarships",
    "stats": [
      {
        "value": "Medical",
        "label": "scholarship"
      },
      {
        "value": "Engineering",
        "label": "scholarship"
      },
      {
        "value": "Merit",
        "label": "based support"
      }
    ],
    "signsTitle": "Who The Scholarship Helps",
    "signs": [
      "Meritorious medical students",
      "Meritorious engineering students",
      "Students in financial need",
      "Future doctors for Bangladesh",
      "Future engineers for Bangladesh",
      "Families who cannot bear study costs"
    ],
    "benefits": [
      {
        "icon": "fa-graduation-cap",
        "title": "Support Students",
        "text": "Scholarships for meritorious students."
      },
      {
        "icon": "fa-heart",
        "title": "Poverty Should Not Stop Study",
        "text": "Help so bright students can continue."
      },
      {
        "icon": "fa-handshake",
        "title": "Partner Supported",
        "text": "Scholarship supported by Everway Yarn Dyeing Ltd."
      }
    ],
    "faqs": [
      {
        "q": "Who gives the scholarship?",
        "a": "The DUS merit scholarship is supported by Everway Yarn Dyeing Ltd."
      },
      {
        "q": "Who can apply?",
        "a": "Meritorious medical and engineering students in financial need. Contact us for details."
      },
      {
        "q": "How do I learn more?",
        "a": "Call 01611-150748 or email dristyunnayan@gmail.com."
      }
    ]
  },
  {
    "slug": "primary-eye-care-training",
    "icon": "fa-hand-holding-medical",
    "image": "/media/dus-mithamoin-workshop-2026.jpg",
    "title": "Primary Eye Care Training",
    "summary": "Training for health assistants, paramedics, nurses, teachers, Imams and volunteers to recognise eye problems early.",
    "intro": "Dristy Unnayan Sangstha (DUS) Dhaka trains health assistants, paramedics, nurses, teachers, Imams and volunteers, so they can recognise eye problems early and refer patients in time. A primary eye-care skills workshop was held in Mithamoin in October 2026 with HBB support.",
    "items": [
      "For health assistants and paramedics",
      "For nurses and teachers",
      "For Imams and volunteers",
      "Recognising eye problems early",
      "Referring patients in time",
      "Lectures, demonstrations and practical sessions"
    ],
    "cta": "Join The Training",
    "stats": [
      {
        "value": "Health",
        "label": "assistants & nurses"
      },
      {
        "value": "Teachers",
        "label": "& Imams"
      },
      {
        "value": "Early",
        "label": "referral"
      }
    ],
    "signsTitle": "Who This Training Is For",
    "signs": [
      "Health assistants",
      "Paramedics",
      "Nurses",
      "Teachers",
      "Imams",
      "Volunteers"
    ],
    "benefits": [
      {
        "icon": "fa-search",
        "title": "Recognise Early",
        "text": "Spot eye problems before sight is lost."
      },
      {
        "icon": "fa-route",
        "title": "Refer In Time",
        "text": "Send patients to treatment without delay."
      },
      {
        "icon": "fa-hands-helping",
        "title": "Skills In Every Community",
        "text": "Trained hands close to home."
      }
    ],
    "faqs": [
      {
        "q": "What does the training cover?",
        "a": "Recognising common eye problems early and referring patients in time, with lectures, demonstrations and practical sessions."
      },
      {
        "q": "Who can join?",
        "a": "Health assistants, paramedics, nurses, teachers, Imams and volunteers."
      },
      {
        "q": "How do I join a training?",
        "a": "Call 01611-150748 or email dristyunnayan@gmail.com."
      }
    ]
  },
  {
    "slug": "reading-glasses-medicine",
    "icon": "fa-glasses",
    "image": "/media/dus-baniachong-eye-test-2025.jpg",
    "title": "Reading Glasses & Medicine Distribution",
    "summary": "Free reading glasses and eye medicine for poor patients at our camps and Friday OPD.",
    "intro": "Many elderly people cannot read the Quran, a newspaper or a medicine label simply for want of a pair of reading glasses. Dristy Unnayan Sangstha (DUS) Dhaka distributes free reading glasses and eye medicine to poor patients.",
    "items": [
      "Free reading glasses (chasma) for poor patients",
      "Free eye medicine and drops",
      "Given at eye camps and the Friday OPD",
      "Vision checked before glasses are given"
    ],
    "cta": "Get Glasses & Medicine",
    "stats": [
      {
        "value": "Free",
        "label": "reading glasses"
      },
      {
        "value": "Free",
        "label": "eye medicine"
      },
      {
        "value": "Camps",
        "label": "& Friday OPD"
      }
    ],
    "signsTitle": "Come To Us If You",
    "signs": [
      "Cannot read small print",
      "Hold books far away to read",
      "Cannot read medicine labels",
      "Have dry, red or itchy eyes",
      "Cannot afford glasses or drops",
      "Are elderly and poor"
    ],
    "benefits": [
      {
        "icon": "fa-glasses",
        "title": "Read Again",
        "text": "Reading glasses for daily life."
      },
      {
        "icon": "fa-pills",
        "title": "Medicine In Hand",
        "text": "Eye medicine and drops given free."
      },
      {
        "icon": "fa-eye",
        "title": "Vision Checked First",
        "text": "Eyes are tested before glasses are given."
      }
    ],
    "faqs": [
      {
        "q": "Where are glasses and medicine given?",
        "a": "At our free eye camps and the Anwar Hossain Free Friday OPD."
      },
      {
        "q": "Is there any charge?",
        "a": "No. Reading glasses and eye medicine are free for poor patients."
      },
      {
        "q": "When is the Friday OPD?",
        "a": "Every Friday, 9:00 AM to 12:00 PM, at Bhuter Goli, Kalabagan, Dhaka."
      }
    ]
  }
];

export const defaultTotals: TotalItem[] = [
  {
    "label": "Total Operations",
    "value": "",
    "note": "Free cataract operations at DUS Eye Hospital, Lions Eye Hospital and Dr Shahid Eye Hospital, counted together."
  }
];

export const defaultCounters: CounterItem[] = [
  {
    "icon": "fa-campground",
    "label": "Eye Camps",
    "value": "",
    "note": ""
  },
  {
    "icon": "fa-users",
    "label": "Camp Patients Served",
    "value": "",
    "note": ""
  },
  {
    "icon": "fa-eye",
    "label": "Free Cataract Surgeries",
    "value": "",
    "note": ""
  },
  {
    "icon": "fa-search",
    "label": "Glaucoma Screening",
    "value": "3,316",
    "note": "2014–2019"
  },
  {
    "icon": "fa-clinic-medical",
    "label": "Free Friday OPD Patients",
    "value": "2,056",
    "note": "2014–2018"
  },
  {
    "icon": "fa-school",
    "label": "School Sight Testing",
    "value": "",
    "note": ""
  },
  {
    "icon": "fa-chalkboard-teacher",
    "label": "Seminars",
    "value": "",
    "note": ""
  },
  {
    "icon": "fa-car",
    "label": "Drivers Eye Check-up",
    "value": "",
    "note": ""
  },
  {
    "icon": "fa-graduation-cap",
    "label": "Scholarships",
    "value": "",
    "note": ""
  },
  {
    "icon": "fa-hand-holding-medical",
    "label": "Primary Eye Care Training",
    "value": "",
    "note": ""
  },
  {
    "icon": "fa-glasses",
    "label": "Reading Glasses Distributed",
    "value": "",
    "note": ""
  },
  {
    "icon": "fa-pills",
    "label": "Medicine Distributed",
    "value": "",
    "note": ""
  }
];

export const defaultHospitals: HospitalItem[] = [
  {
    "name": "DUS Eye Hospital",
    "location": "Mohammadpur, Dhaka",
    "address": "House 4, Road 4, Chand Uddan, Mohammadpur, Dhaka, 2nd floor",
    "value": ""
  },
  {
    "name": "Lions Eye Hospital",
    "location": "Agargaon, Dhaka",
    "address": "Lions Tower, 3/C Begum Rokeya Sarani, Agargaon, Dhaka",
    "value": ""
  },
  {
    "name": "Dr Shahid Eye Hospital",
    "location": "Habiganj",
    "address": "Old Hospital Road, Habiganj",
    "value": ""
  }
];

export const defaultActivities: ActivityItem[] = [
  {
    "image": "/media/dus-mithamoin-workshop-2026.jpg",
    "date": "10 October 2026",
    "place": "Mithamoin, Kishoreganj",
    "title": "Primary Eye-Care Skills Workshop In Mithamoin",
    "text": "DUS organised an HBB-supported primary eye-care skills workshop with lectures, live demonstrations and practical sessions. Participants received certificates and eye-care learning materials.",
    "credit": "Dainik Bangla"
  },
  {
    "image": "/media/dus-ashtagram-camp-2025.jpg",
    "date": "5 December 2025",
    "place": "Ashtagram, Kishoreganj",
    "title": "Free Eye Camp In Ashtagram",
    "text": "Eye specialists examined patients at the Ashtagram free eye camp, gave spectacles and medicines, and selected cataract patients for free surgery at Dr Shahid Eye Hospital, Habiganj.",
    "credit": "The Bangladesh Today"
  },
  {
    "image": "/media/dus-mithamoin-camp-2025.jpg",
    "date": "29 August 2025",
    "place": "Ghagra, Mithamoin",
    "title": "Free Eye Camp In Ghagra, Mithamoin",
    "text": "A DUS free eye camp at Ghagra in Mithamoin, where specialists saw patients, gave free spectacles and medicines, and selected cataract patients for free surgery.",
    "credit": "Ruposi Desh"
  },
  {
    "image": "/media/dus-baniachong-examination-2025.jpg",
    "date": "12 June 2025",
    "place": "Baniachong, Habiganj",
    "title": "Eye Camp & Cataract Screening In Baniachong",
    "text": "A free eye camp, cataract screening and operation camp in Baniachong, funded by Dutch-Bangla Bank PLC and supervised by Dristy Unnayan Sangstha (DUS) Dhaka.",
    "credit": "Shaistaganjer Bani"
  },
  {
    "image": "/media/dus-itna-camp-2025.jpg",
    "date": "17 May 2025",
    "place": "Laimpasha, Itna",
    "title": "Free Eye Care In Laimpasha, Itna",
    "text": "Eye examinations, cataract screening, medicines and spectacles in Laimpasha, Itna — supervised by DUS, funded by Humanity Beyond Barriers (HBB).",
    "credit": "Barta24"
  },
  {
    "image": "/media/dus-punak-eye-examination-2022.jpg",
    "date": "26 November 2022",
    "place": "Rajarbag, Dhaka",
    "title": "DUS & PUNAK Eye Camp At Rajarbag",
    "text": "A joint DUS–PUNAK camp at Bangladesh Police Auditorium, Rajarbag, where ten doctors provided free eye care to police personnel and their families.",
    "credit": "DMP News"
  },
  {
    "image": "/media/dus-kishoreganj-lions-camp-2017.jpg",
    "date": "18 February 2017",
    "place": "Kishoreganj",
    "title": "Lions Club & DUS Eye Camp In Kishoreganj",
    "text": "A free eye camp in Kishoreganj jointly organised by Lions Club of Dhaka Imperial and Dristy Unnayan Sangstha (DUS) Dhaka.",
    "credit": "NTV Online"
  },
  {
    "image": "/media/dus-punak-clinic-2022.jpg",
    "date": "Every Friday",
    "place": "Bhuter Goli, Kalabagan, Dhaka",
    "title": "Anwar Hossain Free Friday OPD",
    "text": "Our free outpatient eye clinic opens every Friday from 9:00 AM to 12:00 PM at the Bhuter Goli office — running since 6 December 2013.",
    "credit": "Dristy Unnayan Sangstha (DUS) Dhaka"
  }
];

export const defaultVisitors: VisitorItem[] = [
  {
    "image": "/media/dus-punak-eye-examination-2022.jpg",
    "date": "26 November 2022",
    "title": "Eye Examination At Rajarbag",
    "text": "A patient being examined at the joint DUS–PUNAK free eye camp at Bangladesh Police Auditorium, Rajarbag. Ten doctors gave free eye care that day."
  },
  {
    "image": "/media/dus-ashtagram-child-examination-2025.jpg",
    "date": "5 December 2025",
    "title": "A Child's Eyes Examined In Ashtagram",
    "text": "A young child's eyes being examined at the Ashtagram free eye camp. Early testing protects a child's sight — and their studies."
  },
  {
    "image": "/media/dus-baniachong-discussion-2025.jpg",
    "date": "12 June 2025",
    "title": "Opening Discussion In Baniachong",
    "text": "The discussion meeting at the opening of the Baniachong eye camp and cataract operation camp, supervised by Dristy Unnayan Sangstha (DUS) Dhaka."
  },
  {
    "image": "/media/dus-itna-cataract-screening-2025.jpg",
    "date": "18 May 2025",
    "title": "Cataract Screening In Itna",
    "text": "Volunteers registering patients for free cataract surgery at Laimpasha High School, Itna — the first step from darkness back to light."
  },
  {
    "image": "/media/dus-founder-patients-2025.jpg",
    "date": "May 2025",
    "title": "With Patients In The Haor Region",
    "text": "The Founder of Dristy Unnayan Sangstha (DUS) Dhaka with patients during eye-care work in the haor districts of Kishoreganj, Habiganj and Sunamganj."
  },
  {
    "image": "/media/dus-mithamoin-workshop-certificate-2026.jpg",
    "date": "10 October 2026",
    "title": "Certificate For A Trainee In Mithamoin",
    "text": "A trainee receiving a certificate at the primary eye-care skills workshop in Mithamoin. Trained hands in every village mean earlier care for every patient."
  },
  {
    "image": "/media/agm-stage.jpg",
    "date": "Annual General Meeting",
    "title": "At The Annual General Meeting",
    "text": "Members and well-wishers of Dristy Unnayan Sangstha (DUS) Dhaka gathered at the Annual General Meeting — doctors, engineers, businessmen and volunteers united for sight."
  },
  {
    "image": "/media/dus-founder-speech-2026.jpg",
    "date": "27 April 2026",
    "title": "Speaking In Kishoreganj",
    "text": "Prof. Dr. Md. Shaheen Reza Chowdhury, Founder & Executive Director of Dristy Unnayan Sangstha (DUS) Dhaka, speaking at a programme in Kishoreganj."
  }
];

export const defaultPartners: PartnerItem[] = [
  {
    "name": "DBBL",
    "sub": "Dutch-Bangla Bank PLC"
  },
  {
    "name": "Spreeha Foundation",
    "sub": ""
  },
  {
    "name": "HBB",
    "sub": "Humanity Beyond Barriers"
  },
  {
    "name": "Lions Club of Dhaka Imperial",
    "sub": ""
  },
  {
    "name": "District A2",
    "sub": "Lions District A2"
  },
  {
    "name": "Everway Yarn Dyeing Ltd",
    "sub": ""
  },
  {
    "name": "Anwar Hossain Foundation",
    "sub": ""
  },
  {
    "name": "Dr Sabneen Rahman",
    "sub": ""
  },
  {
    "name": "PUNAK",
    "sub": ""
  },
  {
    "name": "Masuk Najim Foundation",
    "sub": ""
  },
  {
    "name": "Rotary Club",
    "sub": ""
  }
];

export const defaultCouncil: CouncilItem[] = [
  {
    "name": "Abdul Wadud Chowdhury",
    "role": "Chairman",
    "image": "/media/people-abdul-wadud.jpg"
  },
  {
    "name": "Prof. Dr. Sohel Reza Chowdhury",
    "role": "Vice Chairman",
    "image": ""
  },
  {
    "name": "Mahida Chowdhury",
    "role": "Vice Chairman",
    "image": ""
  },
  {
    "name": "Prof. Dr. Md. Shaheen Reza Chowdhury",
    "role": "Secretary General",
    "image": "/media/people-shaheen.jpg"
  },
  {
    "name": "Md. Kamal Anwar",
    "role": "Joint Secretary General",
    "image": ""
  },
  {
    "name": "Abu Taher Santu",
    "role": "Finance Secretary",
    "image": "/media/people-abu-taher.jpg"
  },
  {
    "name": "Ziaur Rahman Zia",
    "role": "Social Welfare Secretary",
    "image": ""
  },
  {
    "name": "Kamrul Hasan Babu",
    "role": "Office Secretary",
    "image": ""
  },
  {
    "name": "Kh Asraful Munim Nahal",
    "role": "Member",
    "image": ""
  },
  {
    "name": "Dr Intesar Faruque",
    "role": "Member",
    "image": ""
  },
  {
    "name": "Dr. Fatima Akter Ruby",
    "role": "Member",
    "image": ""
  }
];

export const defaultFaqs: { q: string; a: string }[] = [
  {
    "q": "What is Dristy Unnayan Sangstha (DUS) Dhaka?",
    "a": "Dristy Unnayan Sangstha (DUS) Dhaka is a government-registered non-profit organisation (Reg. No. Dha-08926, dated 28-07-2011) that gives free eye treatment to poor and needy people in Bangladesh."
  },
  {
    "q": "Is the treatment really free?",
    "a": "Yes. Eye check-ups at our Friday OPD, eye camps and cataract operations with lens are free for needy patients."
  },
  {
    "q": "When is the Free Friday OPD open?",
    "a": "Every Friday from 9:00 AM to 12:00 PM at our head office, 4 Circular Road, Bhuter Goli, Kalabagan, Dhaka. No appointment is needed."
  },
  {
    "q": "What do I need for free cataract surgery?",
    "a": "One original National ID card and a photocopy, one passport-size photo, and two mobile numbers. Come to the Friday OPD or call 01611-150748 first."
  },
  {
    "q": "Which hospitals do the surgery?",
    "a": "DUS Eye Hospital (Mohammadpur, Dhaka), Lions Eye Hospital (Agargaon, Dhaka) and Dr Shahid Eye Hospital (Habiganj)."
  },
  {
    "q": "How can I become a member or volunteer?",
    "a": "Call 01611-150748 or email dristyunnayan@gmail.com. Doctors, students and anyone who wants to help are welcome."
  },
  {
    "q": "How can I donate?",
    "a": "Contact Dristy Unnayan Sangstha (DUS) Dhaka by phone or email. Every donation helps restore someone's sight."
  }
];

export const contactCards: ContactCard[] = [
  {
    "tag": "Head Office",
    "name": "Dristy Unnayan Sangstha (DUS) Dhaka",
    "address": "4, Circular Road, Bhuter Goli, Kalabagan, Dhaka"
  },
  {
    "tag": "Eye Hospital",
    "name": "DUS Eye Hospital",
    "address": "House 4, Road 4, Chand Uddan, Mohammadpur, Dhaka, 2nd floor"
  },
  {
    "tag": "Eye Hospital",
    "name": "Lions Eye Hospital",
    "address": "Lions Tower, 3/C Begum Rokeya Sarani, Agargaon, Dhaka"
  },
  {
    "tag": "Eye Hospital",
    "name": "Dr Shahid Eye Hospital",
    "address": "Old Hospital Road, Habiganj"
  }
];
