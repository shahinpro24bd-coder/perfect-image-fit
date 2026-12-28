import { company } from "@/lib/site";
import { bn } from "@/lib/bn";
import { realPhotos } from "@/lib/verified-reports";

export type SettingField = { label: string; value: string; multiline?: boolean };
export const settingFields: SettingField[] = [
  { label: "Organisation name", value: company.name },
  { label: "Phone number", value: company.phone },
  { label: "Email address", value: company.email },
  { label: "Office address", value: company.address, multiline: true },
  { label: "Opening hours", value: company.hours, multiline: true },
];

export type ImageField = { field: string; src: string; label: string };
const semanticImages: ImageField[] = [
  { field: "/media/dus_logo_clear.png", src: "/media/dus_logo_clear.png", label: "Website logo" },
  { field: "home.hero.0.img", src: "/media/hero-eye-examination-ai.jpg", label: "Home slideshow — eye examination" },
  { field: "home.hero.1.img", src: "/media/hero-baniachong-eye-test-ai.jpg", label: "Home slideshow — Baniachong" },
  { field: "home.hero.2.img", src: "/media/hero-mithamoin-workshop-ai.jpg", label: "Home slideshow — workshop" },
  { field: "home.about.img1", src: realPhotos.ashtagram.image, label: "Home about — main photo" },
  { field: "home.about.img2", src: realPhotos.speech.image, label: "Home about — second photo" },
  { field: "why.img1", src: realPhotos.presentation.image, label: "Why choose us — main photo" },
  { field: "why.img2", src: realPhotos.baniachongStage.image, label: "Why choose us — second photo" },
  { field: "aud.0.img", src: realPhotos.child.image, label: "Audience — school children" },
  { field: "aud.1.img", src: realPhotos.itna.image, label: "Audience — poor families" },
  { field: "aud.2.img", src: realPhotos.patients.image, label: "Audience — OPD patients" },
  { field: "aud.3.img", src: realPhotos.kishoreganj.image, label: "Audience — elderly people" },
];

const extraPublicImages = [
  "/media/people-shaheen.jpg", "/media/people-abdul-wadud.jpg", "/media/agm-stage.jpg",
  "/media/agm-speech.jpg", "/media/alor-pothe-book.jpg", "/media/agm-2025-poster.jpg",
  "/media/agm-award-1.jpg", "/media/agm-award-2.jpg", "/media/agm-award-3.jpg",
  "/media/agm-award-4.jpg", "/media/agm-award-5.jpg", "/media/agm-2020-record-170148.jpg",
  "/media/agm-2020-record-170149.jpg", "/media/agm-2020-record-170415.jpg", "/media/agm-2020-record-170418.jpg",
  "/media/people-nurunnabi.jpg", "/media/people-shakhawat.jpg", "/media/people-abu-taher.jpg",
  "/media/people-talita.jpg", "/media/people-talita-family.jpg", "/media/people-zahid-family.jpg", "/media/people-bodiul.jpg",
];

export const imageFields: ImageField[] = Array.from(new Map([
  ...semanticImages,
  ...Object.values(realPhotos).map((photo) => ({ field: photo.image as string, src: photo.image as string, label: photo.alt as string })),
  ...extraPublicImages.map((src) => ({ field: src, src, label: src.split("/").pop() ?? src })),
].map((item) => [item.field, item])).values());

export const textDefaults = Object.keys(bn).sort((a, b) => a.localeCompare(b));
export const defaultBangla = (english: string) => bn[english] ?? "";

export const socialFields = [
  { key: "social-facebook", label: "Facebook page link" },
  { key: "social-youtube", label: "YouTube channel link" },
  { key: "social-instagram", label: "Instagram link" },
  { key: "social-linkedin", label: "LinkedIn link" },
  { key: "social-x", label: "X (Twitter) link" },
  { key: "social-tiktok", label: "TikTok link" },
  { key: "social-whatsapp", label: "WhatsApp channel/group link (optional)" },
];
