import Link from "next/link";
import { FaktoroMark } from "@/components/layout/faktoro-logo";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import "./LandingBrand.css";

interface LandingBrandProps {
  href?: string;
  className?: string;
  onClick?: () => void;
}

export function LandingBrand({
  href = "#accueil",
  className,
  onClick,
}: LandingBrandProps) {
  const inner = (
    <>
      <span className="lp-brand__tile">
        <FaktoroMark className="lp-brand__svg" />
      </span>
      <span className="lp-brand__wordmark">{siteConfig.name}</span>
    </>
  );

  if (href.startsWith("#")) {
    return (
      <a href={href} className={cn("lp-brand", className)} onClick={onClick}>
        {inner}
      </a>
    );
  }

  return (
    <Link href={href} className={cn("lp-brand", className)} onClick={onClick}>
      {inner}
    </Link>
  );
}
