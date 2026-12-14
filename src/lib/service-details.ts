import { defaultServices } from "@/lib/dus-data";

// Built-in detail content for each service page (keyed by slug). The live values come from useServices().
export type ServiceDetail = {
  intro: string;
  stats: { value: string; label: string }[];
  signsTitle: string;
  signs: string[];
  benefits: { icon: string; title: string; text: string }[];
  faqs: { q: string; a: string }[];
};

export const serviceDetails: Record<string, ServiceDetail> = Object.fromEntries(
  defaultServices.map((s) => [s.slug, { intro: s.intro, stats: s.stats, signsTitle: s.signsTitle, signs: s.signs, benefits: s.benefits, faqs: s.faqs }]),
);
