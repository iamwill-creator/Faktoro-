"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import "./ScrollReveal.css";

interface ScrollRevealProps {
  children: ReactNode;
  delayStep?: 0 | 1 | 2 | 3;
  className?: string;
}

export function ScrollReveal({
  children,
  delayStep = 0,
  className,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { root: null, rootMargin: "0px 0px -40px 0px", threshold: 0.08 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        "lp-reveal",
        `lp-reveal--delay-${delayStep}`,
        isVisible && "lp-reveal--visible",
        className
      )}
    >
      {children}
    </div>
  );
}
