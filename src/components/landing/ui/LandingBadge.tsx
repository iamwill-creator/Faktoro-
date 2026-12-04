import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { LandingIconName } from "../data/landing-content";
import { LandingIcon } from "./LandingIcons";
import "./LandingBadge.css";

interface LandingBadgeProps {
  children: ReactNode;
  variant?: "hero" | "surface" | "tonal" | "popular";
  icon?: LandingIconName;
  showDot?: boolean;
  className?: string;
}

export function LandingBadge({
  children,
  variant = "tonal",
  icon,
  showDot = false,
  className,
}: LandingBadgeProps) {
  return (
    <span className={cn("lp-badge", `lp-badge--${variant}`, className)}>
      {icon ? (
        <span className="lp-badge__icon-wrap">
          <LandingIcon name={icon} className="lp-badge__icon-svg" />
        </span>
      ) : showDot ? (
        <span className="lp-badge__pulse-dot" aria-hidden="true" />
      ) : null}
      <span>{children}</span>
    </span>
  );
}
