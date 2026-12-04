import { LandingButton } from "../ui/LandingButton";
import { LandingSection } from "../ui/LandingSection";
import { ScrollReveal } from "../ui/ScrollReveal";
import "./FinalCtaSection.css";

export function FinalCtaSection() {
  return (
    <LandingSection variant="inverse" ariaLabelledBy="cta-final-heading">
      <ScrollReveal>
        <div className="lp-final-cta">
          <h2 id="cta-final-heading" className="lp-final-cta__title">
            Rejoignez les entrepreneurs qui facturent comme des pros
          </h2>
          <p className="lp-final-cta__subtitle">
            Simplifiez votre gestion financière dès aujourd&apos;hui et gagnez un
            temps précieux pour développer votre activité.
          </p>
          <div className="lp-final-cta__btn-wrap">
            <LandingButton
              href="/inscription"
              variant="heroPrimary"
              size="lg"
              withArrow
            >
              Commencer gratuitement
            </LandingButton>
          </div>
        </div>
      </ScrollReveal>
    </LandingSection>
  );
}
