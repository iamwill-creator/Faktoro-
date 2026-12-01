import Link from "next/link";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

interface FaktoroLogoProps {
  href?: string;
  className?: string;
  showWordmark?: boolean;
  showMotto?: boolean;
  size?: "sm" | "md" | "lg";
}

/**
 * Identité visuelle officielle Faktoro — uniforme sur mobile et desktop :
 * - Monogramme géométrique "F" tricolore (bleu #004E92, orange #FF6B00, vert #00A84F)
 * - Écriture "Faktoro" bleu nuit (#061A48 / clair en mode sombre)
 * - Signature optionnelle "Facturez. Gérez. Grandissez."
 */
export function FaktoroMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="18 16 64 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0 transition-transform duration-300", className)}
      aria-hidden="true"
    >
      {/* Fût vertical bleu */}
      <path
        d="M42.2 19.5 L25.8 35.9 Q21.5 40.2 21.5 46.3 L21.5 68.5 A11 11 0 0 0 32.5 79.5 L42.2 79.5 Z"
        fill="#004E92"
      />
      {/* Barre supérieure orange */}
      <path
        d="M42.2 19.5 L78.5 19.5 L78.5 27.2 A12.2 12.2 0 0 1 57.67 35.83 Z"
        fill="#FF6B00"
      />
      {/* Barre centrale verte */}
      <path
        d="M42.2 46.5 L67.2 46.5 L67.2 51.4 A8.5 8.5 0 0 1 52.69 57.41 Z"
        fill="#00A84F"
      />
    </svg>
  );
}

export function FaktoroLogo({
  href = "/tableau-de-bord",
  className,
  showWordmark = true,
  showMotto = false,
  size = "md",
}: FaktoroLogoProps) {
  const markSize =
    size === "sm"
      ? "h-7 w-7"
      : size === "lg"
        ? "h-10 w-10"
        : "h-8 w-8";

  const wordmarkSize =
    size === "sm"
      ? "text-[18px]"
      : size === "lg"
        ? "text-[23px]"
        : "text-[20px]";

  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
        className
      )}
    >
      <span
        className={cn(
          "flex items-center justify-center rounded-xl bg-white p-1 shadow-[0_1px_3px_rgba(6,26,72,0.08)] ring-1 ring-slate-200/80 transition-transform duration-300 group-hover:scale-105 dark:bg-slate-900 dark:ring-slate-700/80",
          markSize
        )}
      >
        <FaktoroMark className="h-full w-full" />
      </span>

      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              "font-extrabold tracking-[-0.035em] text-[#061A48] transition-colors dark:text-white",
              wordmarkSize
            )}
          >
            {siteConfig.name}
          </span>
          {showMotto && (
            <span className="mt-1 text-[10px] font-semibold tracking-[-0.01em] text-[#061A48]/75 dark:text-slate-400">
              {siteConfig.motto}
            </span>
          )}
        </span>
      )}
    </Link>
  );
}
