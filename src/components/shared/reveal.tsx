import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}

/**
 * Apparition fluide CSS pure sans masquage JS (zéro flash blanc sur desktop et mobile).
 */
export function Reveal({ children, className, delayMs = 0 }: RevealProps) {
  const cappedDelay = Math.min(Math.max(0, delayMs), 100);

  return (
    <div
      style={cappedDelay > 0 ? { animationDelay: `${cappedDelay}ms` } : undefined}
      className={cn("animate-fade-up", className)}
    >
      {children}
    </div>
  );
}
