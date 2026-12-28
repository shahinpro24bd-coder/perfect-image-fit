import { createFileRoute } from "@tanstack/react-router";
import { CampaignsPage } from "@/components/site/Portals";

export const Route = createFileRoute("/campaigns")({
  head: () => ({
    meta: [
      { title: "Campaigns | Dristy Unnayan Sangstha (DUS) Dhaka" },
      { name: "description", content: "Upcoming, recent and past free eye care campaigns and eye camps by DUS Dhaka across Bangladesh." },
      { property: "og:title", content: "Campaigns | DUS Dhaka" },
      { property: "og:description", content: "Free eye camps across Bangladesh." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CampaignsPage,
});
