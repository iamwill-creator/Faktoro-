import { cn } from "@/lib/utils";
import { LandingBadge } from "./LandingBadge";
import "./SectionHeader.css";

interface SectionHeaderProps {
  badge: string;
  badgeVariant?: "surface" | "tonal";
  title: string;
  subtitle?: string;
  id?: string;
  className?: string;
}

export function SectionHeader({
  badge,
  badgeVariant = "tonal",
  title,
  subtitle,
  id,
  className,
}: SectionHeaderProps) {
  return (
    <header className={cn("lp-section-header", className)}>
      <div className="lp-section-header__badge-row">
        <span className="lp-section-header__dot-left" aria-hidden="true" />
        <LandingBadge variant={badgeVariant} showDot>
          {badge}
        </LandingBadge>
        <span className="lp-section-header__dot-right" aria-hidden="true" />
      </div>
      <h2 id={id} className="lp-section-header__title">
        {title}
      </h2>
      <span className="lp-section-header__accent-bar" aria-hidden="true" />
      {subtitle && <p className="lp-section-header__subtitle">{subtitle}</p>}
    </header>
  );
}
