import { cn } from "@/lib/utils";
import type { ProblemItem } from "../data/landing-content";
import { LandingIcon } from "../ui/LandingIcons";
import "./ProblemCard.css";

interface ProblemCardProps {
  item: ProblemItem;
}

export function ProblemCard({ item }: ProblemCardProps) {
  return (
    <article className="lp-problem-card">
      <div
        className={cn(
          "lp-problem-card__icon-box",
          `lp-problem-card__icon-box--${item.tone}`
        )}
      >
        <LandingIcon name={item.icon} className="lp-problem-card__icon-svg" />
      </div>
      <h3 className="lp-problem-card__title">{item.title}</h3>
      <p className="lp-problem-card__desc">{item.description}</p>
    </article>
  );
}
