import {
  PRICING_PLANS,
  type PricingPlanItem,
} from "../data/landing-content";
import { PricingCard } from "../cards/PricingCard";
import { LandingSection } from "../ui/LandingSection";
import { ScrollReveal } from "../ui/ScrollReveal";
import { SectionHeader } from "../ui/SectionHeader";
import "./LandingGrids.css";

const DELAY_STEPS = [0, 1, 2] as const;

interface PricingSectionProps {
  plans?: PricingPlanItem[];
}

export function PricingSection({ plans = PRICING_PLANS }: PricingSectionProps) {
  return (
    <LandingSection
      id="tarifs"
      variant="muted"
      ariaLabelledBy="tarifs-heading"
    >
      <ScrollReveal>
        <SectionHeader
          id="tarifs-heading"
          badge="Tarification transparente"
          badgeVariant="surface"
          title="Choisissez la formule adaptée à votre activité"
        />
      </ScrollReveal>

      <div className="lp-grid-pricing">
        {plans.map((plan, index) => (
          <ScrollReveal
            key={plan.id}
            delayStep={DELAY_STEPS[index % DELAY_STEPS.length]}
            className="lp-full-height"
          >
            <PricingCard plan={plan} />
          </ScrollReveal>
        ))}
      </div>
    </LandingSection>
  );
}
