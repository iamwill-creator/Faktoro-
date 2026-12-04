import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import "./LandingButton.css";

interface LandingButtonProps {
  href: string;
  children: ReactNode;
  variant?: "heroPrimary" | "primary" | "secondary" | "tonal" | "ghost";
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
  withArrow?: boolean;
  className?: string;
  onClick?: () => void;
}

export function LandingButton({
  href,
  children,
  variant = "primary",
  size = "md",
  fullWidth = false,
  withArrow = false,
  className,
  onClick,
}: LandingButtonProps) {
  const classes = cn(
    "lp-btn",
    `lp-btn--${variant}`,
    `lp-btn--${size}`,
    fullWidth && "lp-btn--full",
    className
  );

  const content = (
    <>
      {variant === "heroPrimary" && (
        <span className="lp-btn__shine" aria-hidden="true" />
      )}
      <span className="lp-btn__label">{children}</span>
      {withArrow && <ArrowRight className="lp-btn__arrow" aria-hidden="true" />}
    </>
  );

  if (href.startsWith("#")) {
    return (
      <a href={href} className={classes} onClick={onClick}>
        {content}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} onClick={onClick}>
      {content}
    </Link>
  );
}
