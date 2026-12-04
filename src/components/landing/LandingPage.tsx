import "./styles/landing-tokens.css";
import { FeaturesSection } from "./sections/FeaturesSection";
import { FinalCtaSection } from "./sections/FinalCtaSection";
import { HowItWorksSection } from "./sections/HowItWorksSection";
import { LandingFooter } from "./sections/LandingFooter";
import { LandingHero } from "./sections/LandingHero";
import { LandingNavbar } from "./sections/LandingNavbar";
import { PricingSection } from "./sections/PricingSection";
import { ProblemsSection } from "./sections/ProblemsSection";
import { TestimonialsSection } from "./sections/TestimonialsSection";

export function LandingPage() {
  return (
    <div className="faktoro-landing">
      <LandingNavbar />
      <main>
        <LandingHero />
        <ProblemsSection />
        <FeaturesSection />
        <HowItWorksSection />
        <TestimonialsSection />
        <PricingSection />
        <FinalCtaSection />
      </main>
      <LandingFooter />
    </div>
  );
}
