import { Slots } from "@/components/site/Blocks";
import { PageHeader } from "@/components/site/Layout";
import { CtaBanner } from "@/components/site/Sections";
import { VisitorsGrid } from "@/components/site/DusSections";
import { realPhotos } from "@/lib/verified-reports";

export function VisitorsPage() {
  return (
    <Slots page="visitors">
      <PageHeader title="Visitors" crumb="Visitors" image={realPhotos.patients.image} />
      <VisitorsGrid />
      <CtaBanner title="Need Eye Treatment?" text="Call us or visit our Free Friday OPD at Bhuter Goli, Kalabagan — every Friday 9 AM to 12 PM." button="Contact Us" />
    </Slots>
  );
}
