import { cn } from "@/lib/utils";
import type { FloatingBadgeItem } from "../data/landing-content";
import { LandingIcon } from "./LandingIcons";
import "./FloatingIconBadge.css";

interface FloatingIconBadgeProps {
  item: FloatingBadgeItem;
  className?: string;
}

export function FloatingIconBadge({ item, className }: FloatingIconBadgeProps) {
  return (
    <div
      className={cn(
        "lp-float-badge",
        `lp-float-badge--${item.position}`,
        className
      )}
    >
      <span
        className={cn(
          "lp-float-badge__icon-box",
          `lp-float-badge__icon-box--${item.tone}`
        )}
      >
        <LandingIcon name={item.icon} className="lp-float-badge__icon-svg" />
      </span>
      <span className="lp-float-badge__texts">
        <span className="lp-float-badge__title">{item.title}</span>
        <span className="lp-float-badge__subtitle">{item.subtitle}</span>
      </span>
    </div>
  );
}
