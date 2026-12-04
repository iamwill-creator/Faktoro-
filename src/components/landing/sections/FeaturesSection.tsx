import { FEATURE_ITEMS, type FeatureItem } from "../data/landing-content";
import { FeatureCard } from "../cards/FeatureCard";
import { LandingSection } from "../ui/LandingSection";
import { ScrollReveal } from "../ui/ScrollReveal";
import { SectionHeader } from "../ui/SectionHeader";
import "./LandingGrids.css";

const DELAY_STEPS = [0, 1, 2, 3] as const;

interface FeaturesSectionProps {
  items?: FeatureItem[];
}

export function FeaturesSection({ items = FEATURE_ITEMS }: FeaturesSectionProps) {
  return (
    <LandingSection
      id="fonctionnalites"
      variant="default"
      ariaLabelledBy="fonctionnalites-heading"
    >
      <ScrollReveal>
        <SectionHeader
          id="fonctionnalites-heading"
          badge="Puissance & simplicité"
          badgeVariant="tonal"
          title="Tout ce dont vous avez besoin pour facturer comme un pro"
        />
      </ScrollReveal>

      <div className="lp-grid-two">
        {items.map((item, index) => (
          <ScrollReveal
            key={item.id}
            delayStep={DELAY_STEPS[index % DELAY_STEPS.length]}
            className="lp-full-height"
          >
            <FeatureCard item={item} />
          </ScrollReveal>
        ))}
      </div>
    </LandingSection>
  );
}
