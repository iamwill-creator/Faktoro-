import type { StepItem } from "../data/landing-content";
import { LandingIcon } from "../ui/LandingIcons";
import "./StepCard.css";

interface StepCardProps {
  item: StepItem;
}

export function StepCard({ item }: StepCardProps) {
  return (
    <article className="lp-step-card">
      <span className="lp-step-card__watermark" aria-hidden="true">
        {item.stepNumber}
      </span>
      <div className="lp-step-card__badges">
        <span className="lp-step-card__circle">{item.badgeNumber}</span>
        <span className="lp-step-card__mini-icon-wrap">
          <LandingIcon name={item.icon} className="lp-step-card__mini-icon" />
        </span>
      </div>
      <h3 className="lp-step-card__title">{item.title}</h3>
      <p className="lp-step-card__desc">{item.description}</p>
    </article>
  );
}
