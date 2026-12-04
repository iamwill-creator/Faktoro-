import { STEP_ITEMS, type StepItem } from "../data/landing-content";
import { StepCard } from "../cards/StepCard";
import { LandingSection } from "../ui/LandingSection";
import { ScrollReveal } from "../ui/ScrollReveal";
import { SectionHeader } from "../ui/SectionHeader";
import "./LandingGrids.css";

const DELAY_STEPS = [0, 1, 2] as const;

interface HowItWorksSectionProps {
  items?: StepItem[];
}

export function HowItWorksSection({ items = STEP_ITEMS }: HowItWorksSectionProps) {
  return (
    <LandingSection
      id="comment-ca-marche"
      variant="muted"
      ariaLabelledBy="etapes-heading"
    >
      <ScrollReveal>
        <SectionHeader
          id="etapes-heading"
          badge="Rapide et intuitif"
          badgeVariant="surface"
          title="Démarrez en 3 étapes simples"
        />
      </ScrollReveal>

      <div className="lp-grid-three">
        {items.map((item, index) => (
          <ScrollReveal
            key={item.id}
            delayStep={DELAY_STEPS[index % DELAY_STEPS.length]}
            className="lp-full-height"
          >
            <StepCard item={item} />
          </ScrollReveal>
        ))}
      </div>
    </LandingSection>
  );
}
