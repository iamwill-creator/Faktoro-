import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import "./LandingSection.css";

interface LandingSectionProps {
  id?: string;
  variant?: "default" | "muted" | "roundedTop" | "inverse";
  ariaLabelledBy?: string;
  children: ReactNode;
  className?: string;
  containerClassName?: string;
}

export function LandingSection({
  id,
  variant = "default",
  ariaLabelledBy,
  children,
  className,
  containerClassName,
}: LandingSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={cn("lp-section", `lp-section--${variant}`, className)}
    >
      <div className={cn("lp-section__container", containerClassName)}>
        {children}
      </div>
    </section>
  );
}
