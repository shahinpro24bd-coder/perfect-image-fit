import { createFileRoute } from "@tanstack/react-router";
import { services } from "@/lib/site";
import { ServiceDetailPage, ServiceNotFound } from "@/components/site/pages/ServiceDetailPage";

// Services can be added from the admin panel, so an unknown address is decided by the page (live list), not here.
export const Route = createFileRoute("/services_/$slug")({
  loader: ({ params }) => ({ slug: params.slug }),
  head: ({ loaderData }) => {
    const s = services.find((x) => x.slug === loaderData?.slug);
    const title = s ? `${s.title} | DUS Dhaka` : "Service | DUS Dhaka";
    const desc = s?.summary ?? "Free eye care services by Dristy Unnayan Sangstha (DUS) Dhaka.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  notFoundComponent: ServiceNotFound,
  errorComponent: ServiceNotFound,
  component: ServiceRoute,
});

function ServiceRoute() {
  const { slug } = Route.useLoaderData();
  return <ServiceDetailPage slug={slug} />;
}
