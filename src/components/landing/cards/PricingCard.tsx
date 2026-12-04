import { cn } from "@/lib/utils";
import type { PricingPlanItem } from "../data/landing-content";
import { LandingBadge } from "../ui/LandingBadge";
import { LandingButton } from "../ui/LandingButton";
import { LandingIcon } from "../ui/LandingIcons";
import "./PricingCard.css";

interface PricingCardProps {
  plan: PricingPlanItem;
}

export function PricingCard({ plan }: PricingCardProps) {
  return (
    <article
      className={cn(
        "lp-pricing-card",
        plan.popular && "lp-pricing-card--popular"
      )}
    >
      {plan.popular && plan.popularLabel && (
        <div className="lp-pricing-card__popular-badge">
          <LandingBadge variant="popular">{plan.popularLabel}</LandingBadge>
        </div>
      )}

      <div className="lp-pricing-card__top">
        <div>
          <h3 className="lp-pricing-card__name">{plan.name}</h3>
          <p className="lp-pricing-card__desc">{plan.description}</p>
        </div>

        <div className="lp-pricing-card__price-row">
          <span
            className={cn(
              "lp-pricing-card__price",
              plan.popular && "lp-pricing-card__price--popular"
            )}
          >
            {plan.price}
          </span>
          <span className="lp-pricing-card__period">{plan.period}</span>
        </div>

        <ul className="lp-pricing-card__features">
          {plan.features.map((feature) => (
            <li key={feature} className="lp-pricing-card__feature-item">
              <span className="lp-pricing-card__check-wrap">
                <LandingIcon
                  name="check"
                  className="lp-pricing-card__check-svg"
                />
              </span>
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="lp-pricing-card__footer">
        <LandingButton
          href={plan.ctaHref}
          variant={plan.popular ? "primary" : "tonal"}
          size="md"
          fullWidth
          withArrow={plan.popular}
        >
          {plan.ctaLabel}
        </LandingButton>
      </div>
    </article>
  );
}
