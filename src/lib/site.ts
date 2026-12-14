import { defaultFaqs, defaultServices, type ServiceItem } from "@/lib/dus-data";

export const company = {
  name: "Dristy Unnayan Sangstha (DUS) Dhaka",
  short: "DUS",
  phone: "01611-150748",
  phoneHref: "tel:+8801611150748",
  whatsappHref: "https://wa.me/8801611150748",
  email: "dristyunnayan@gmail.com",
  address: "4, Circular Road, Bhuter Goli, Kalabagan, Dhaka",
  hours: "Free Friday OPD: 9:00 AM – 12:00 PM",
};

export type Service = ServiceItem & { imageAlt: string };
/** Built-in services; the live list comes from useServices() so the admin can add, remove and reorder. */
export const withAlt = (s: ServiceItem): Service => ({ ...s, imageAlt: s.title });
export const services: Service[] = defaultServices.map(withAlt);

export const whyUs = [
  { icon: "fa-hand-holding-heart", title: "Completely Free Service", text: "Check-ups, camps and cataract operations are free for poor and needy patients." },
  { icon: "fa-user-md", title: "Experienced Eye Doctors", text: "Led by eye specialists, including a Professor of Ophthalmology." },
  { icon: "fa-certificate", title: "Registered Organisation", text: "Government registered — Reg. No. Dha-08926, dated 28-07-2011." },
  { icon: "fa-hands-helping", title: "Strong Partners", text: "Working with DBBL, Lions Eye Hospital, Anwar Hossain Foundation and more." },
  { icon: "fa-users", title: "Dedicated Members", text: "Doctors, engineers, businessmen and volunteers united for sight." },
  { icon: "fa-heart", title: "Unite For Sight", text: "Our motto: no one should lose their sight for lack of money." },
];

export const processSteps = [
  { title: "Contact Us", text: "Call 01611-150748 or come to our Friday OPD at Bhuter Goli, Kalabagan." },
  { title: "Free Eye Check-up", text: "Our doctors examine your eyes and find out what treatment you need." },
  { title: "Bring Documents", text: "For surgery bring your NID copy, one passport-size photo and two mobile numbers." },
  { title: "Free Treatment", text: "Cataract surgery with lens is done free at our partner eye hospitals." },
  { title: "Follow-Up", text: "We check your eyes again after treatment to make sure you see well." },
];

export const faqs = defaultFaqs;
