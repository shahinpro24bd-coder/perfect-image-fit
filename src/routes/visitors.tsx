import { createFileRoute } from "@tanstack/react-router";
import { VisitorsPage } from "@/components/site/pages/VisitorsPage";

export const Route = createFileRoute("/visitors")({
  head: () => ({
    meta: [
      { title: "Visitors — Photos & Writing | Dristy Unnayan Sangstha (DUS) Dhaka" },
      { name: "description", content: "Photos and writing about eye examinations, cataract patients, free eye camps and visits of Dristy Unnayan Sangstha (DUS) Dhaka." },
      { property: "og:title", content: "Visitors — Photos & Writing | DUS Dhaka" },
      { property: "og:description", content: "Eye examinations, cataract patients, camps and visits — in photos and words." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: VisitorsPage,
});
