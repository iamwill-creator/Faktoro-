import type { FeatureItem } from "../data/landing-content";
import { LandingIcon } from "../ui/LandingIcons";
import "./FeatureCard.css";

interface FeatureCardProps {
  item: FeatureItem;
}

export function FeatureCard({ item }: FeatureCardProps) {
  return (
    <article className="lp-feature-card">
      <div className="lp-feature-card__top">
        <div className="lp-feature-card__icon-box">
          <LandingIcon name={item.icon} className="lp-feature-card__icon-svg" />
        </div>
        <span className="lp-feature-card__chip">{item.highlight}</span>
      </div>
      <div>
        <h3 className="lp-feature-card__title">{item.title}</h3>
        <p className="lp-feature-card__desc">{item.description}</p>
      </div>
    </article>
  );
}
