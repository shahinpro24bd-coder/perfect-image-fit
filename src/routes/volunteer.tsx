import { createFileRoute } from "@tanstack/react-router";
import { VolunteerPage } from "@/components/site/Portals";

export const Route = createFileRoute("/volunteer")({
  head: () => ({
    meta: [
      { title: "Volunteer Registration | Dristy Unnayan Sangstha (DUS) Dhaka" },
      { name: "description", content: "Register as a DUS volunteer and help poor patients get free eye treatment at eye camps across Bangladesh." },
      { property: "og:title", content: "Become a DUS Volunteer" },
      { property: "og:description", content: "Unite for sight — join our volunteer team." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VolunteerPage,
});
