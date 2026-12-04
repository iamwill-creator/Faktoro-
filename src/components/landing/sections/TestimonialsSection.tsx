import {
  TESTIMONIAL_ITEMS,
  type TestimonialItem,
} from "../data/landing-content";
import { TestimonialCard } from "../cards/TestimonialCard";
import { LandingSection } from "../ui/LandingSection";
import { ScrollReveal } from "../ui/ScrollReveal";
import { SectionHeader } from "../ui/SectionHeader";
import "./LandingGrids.css";

const DELAY_STEPS = [0, 1, 2] as const;

interface TestimonialsSectionProps {
  items?: TestimonialItem[];
}

export function TestimonialsSection({
  items = TESTIMONIAL_ITEMS,
}: TestimonialsSectionProps) {
  return (
    <LandingSection
      id="temoignages"
      variant="default"
      ariaLabelledBy="temoignages-heading"
    >
      <ScrollReveal>
        <SectionHeader
          id="temoignages-heading"
          badge="Avis clients"
          badgeVariant="tonal"
          title="Ils font confiance à Faktoro"
          subtitle="Témoignages d'entrepreneurs partenaires en Afrique francophone"
        />
      </ScrollReveal>

      <div className="lp-grid-three">
        {items.map((item, index) => (
          <ScrollReveal
            key={item.id}
            delayStep={DELAY_STEPS[index % DELAY_STEPS.length]}
            className="lp-full-height"
          >
            <TestimonialCard item={item} />
          </ScrollReveal>
        ))}
      </div>
    </LandingSection>
  );
}
