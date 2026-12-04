import { PROBLEM_ITEMS, type ProblemItem } from "../data/landing-content";
import { ProblemCard } from "../cards/ProblemCard";
import { LandingSection } from "../ui/LandingSection";
import { ScrollReveal } from "../ui/ScrollReveal";
import { SectionHeader } from "../ui/SectionHeader";
import "./LandingGrids.css";

const DELAY_STEPS = [0, 1, 2] as const;

interface ProblemsSectionProps {
  items?: ProblemItem[];
}

export function ProblemsSection({ items = PROBLEM_ITEMS }: ProblemsSectionProps) {
  return (
    <LandingSection variant="roundedTop" ariaLabelledBy="defis-heading">
      <ScrollReveal>
        <SectionHeader
          id="defis-heading"
          badge="Les défis du quotidien"
          badgeVariant="surface"
          title="Pourquoi la facturation classique vous fait perdre du temps"
        />
      </ScrollReveal>

      <div className="lp-grid-three">
        {items.map((item, index) => (
          <ScrollReveal
            key={item.id}
            delayStep={DELAY_STEPS[index % DELAY_STEPS.length]}
            className="lp-full-height"
          >
            <ProblemCard item={item} />
          </ScrollReveal>
        ))}
      </div>
    </LandingSection>
  );
}
