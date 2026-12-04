import { HERO_TRUST_ITEMS } from "../data/landing-content";
import { LandingBadge } from "../ui/LandingBadge";
import { LandingButton } from "../ui/LandingButton";
import { LandingIcon } from "../ui/LandingIcons";
import { ScrollReveal } from "../ui/ScrollReveal";
import { HeroInvoiceMockup } from "./HeroInvoiceMockup";
import "./LandingHero.css";

export function LandingHero() {
  return (
    <section id="accueil" className="lp-hero">
      <div className="lp-hero__glow" aria-hidden="true" />

      <div className="lp-hero__floater-left" aria-hidden="true">
        <LandingIcon name="bolt" className="lp-hero__floater-icon" />
      </div>
      <div className="lp-hero__floater-right" aria-hidden="true">
        <LandingIcon name="shieldCheck" className="lp-hero__floater-icon" />
      </div>

      <div className="lp-hero__container">
        <div className="lp-hero__badge-enter">
          <LandingBadge variant="hero" icon="sparkles">
            Facturation simple &amp; pro en FCFA
          </LandingBadge>
        </div>

        <h1 className="lp-hero__title">
          Fini les factures sur{" "}
          <span className="lp-hero__title-accent">Word et Excel.</span>
        </h1>

        <p className="lp-hero__subtitle">
          Créez, envoyez et suivez vos factures et paiements en toute sérénité.
          Conçu spécifiquement pour les réalités des entrepreneurs africains.
        </p>

        <div className="lp-hero__cta-group">
          <LandingButton
            href="/inscription"
            variant="heroPrimary"
            size="lg"
            withArrow
          >
            Commencer gratuitement
          </LandingButton>

          <LandingButton href="#mockup-section" variant="secondary" size="lg">
            Voir la démo
          </LandingButton>
        </div>

        <ul className="lp-hero__trust-list">
          {HERO_TRUST_ITEMS.map((item) => (
            <li key={item.label} className="lp-hero__trust-item">
              <LandingIcon name={item.icon} className="lp-hero__trust-icon" />
              <span>{item.label}</span>
            </li>
          ))}
        </ul>

        <ScrollReveal className="lp-hero__mockup-wrap">
          <HeroInvoiceMockup />
        </ScrollReveal>
      </div>
    </section>
  );
}
