import { createFileRoute } from "@tanstack/react-router";
import { DonatePage } from "@/components/site/pages/DonatePage";

export const Route = createFileRoute("/donate")({
  head: () => ({
    meta: [
      { title: "Donate | Dristy Unnayan Sangstha (DUS) Dhaka" },
      { name: "description", content: "Donate to DUS by bKash (Send Money) 01711150748 and help poor patients get free eye treatment and free cataract surgery in Bangladesh." },
      { property: "og:title", content: "Donate For Sight — DUS Dhaka" },
      { property: "og:description", content: "Your donation can bring back a poor patient's eyesight. Donate by bKash Send Money: 01711150748." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DonatePage,
});
