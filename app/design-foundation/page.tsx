import { DesignSpecimens } from "@/components/design-specimens";
import { SiteHeader, type NavLink } from "@/components/site-header";

const reviewNavLinks: readonly NavLink[] = [
  { label: "Destinations", href: "/#destinations" },
  { label: "Planner", href: "/#planner-preview" },
  { label: "Concierge", href: "/#concierge-preview" },
] as const;

/** Reviewer-only M1 reference; not a customer-facing M2 route. */
export default function DesignFoundationPage() {
  return (
    <>
      <SiteHeader links={reviewNavLinks} variant="default" />
      <main>
        <DesignSpecimens />
      </main>
    </>
  );
}
