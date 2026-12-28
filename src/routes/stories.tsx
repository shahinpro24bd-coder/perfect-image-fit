import { createFileRoute } from "@tanstack/react-router";
import { StoriesPage } from "@/components/site/Portals";

export const Route = createFileRoute("/stories")({
  head: () => ({
    meta: [
      { title: "Patient Stories | Dristy Unnayan Sangstha (DUS) Dhaka" },
      { name: "description", content: "Operated patients of DUS Dhaka tell their stories of restored sight, in words and videos." },
      { property: "og:title", content: "Patient Stories | DUS Dhaka" },
      { property: "og:description", content: "Stories of restored sight." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StoriesPage,
});
