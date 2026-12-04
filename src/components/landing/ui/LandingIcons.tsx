import {
  Activity,
  Calculator,
  Check,
  CheckCircle2,
  Eye,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Percent,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import type { LandingIconName } from "../data/landing-content";

interface LandingIconProps {
  name: LandingIconName;
  className?: string;
}

/**
 * Icônes vectorielles haute précision adaptées à l'univers Faktoro
 * (facturation FCFA, Mobile Money, WhatsApp, PDF A4, TVA, suivi temps réel).
 */
export function LandingIcon({ name, className }: LandingIconProps) {
  switch (name) {
    case "sparkles":
      return <Sparkles className={className} strokeWidth={2.1} aria-hidden="true" />;
    case "checkCircle":
      return <CheckCircle2 className={className} strokeWidth={2.2} aria-hidden="true" />;
    case "check":
      return <Check className={className} strokeWidth={2.5} aria-hidden="true" />;
    case "fileWarning":
      return <FileSpreadsheet className={className} strokeWidth={1.9} aria-hidden="true" />;
    case "calculator":
      return <Calculator className={className} strokeWidth={1.9} aria-hidden="true" />;
    case "walletAlert":
      return <Wallet className={className} strokeWidth={1.9} aria-hidden="true" />;
    case "bolt":
      return <Zap className={className} strokeWidth={2} aria-hidden="true" />;
    case "percent":
      return <Percent className={className} strokeWidth={2.2} aria-hidden="true" />;
    case "activity":
      return <Activity className={className} strokeWidth={2.1} aria-hidden="true" />;
    case "users":
      return <Users className={className} strokeWidth={2} aria-hidden="true" />;
    case "mobileMoney":
      return <Smartphone className={className} strokeWidth={2.1} aria-hidden="true" />;
    case "pdfDoc":
      return <FileText className={className} strokeWidth={2.1} aria-hidden="true" />;
    case "shieldCheck":
      return <ShieldCheck className={className} strokeWidth={2.1} aria-hidden="true" />;
    case "eye":
      return <Eye className={className} strokeWidth={2.1} aria-hidden="true" />;
    case "userPlus":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <line x1="19" x2="19" y1="8" y2="14" />
          <line x1="22" x2="16" y1="11" y2="11" />
        </svg>
      );
    case "fileCheck":
      return <FileCheck2 className={className} strokeWidth={2} aria-hidden="true" />;
    case "send":
      return <Send className={className} strokeWidth={2} aria-hidden="true" />;
    case "whatsappShare":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
        >
          <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
          <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1Zm0 0a5 5 0 0 0 5 5m0 0h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1Z" />
        </svg>
      );
  }
}

export function StarFilledIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.17 3.599a1 1 0 0 0 .95.69h3.784c.969 0 1.371 1.24.588 1.81l-3.061 2.224a1 1 0 0 0-.364 1.118l1.17 3.599c.3.921-.755 1.688-1.54 1.118l-3.062-2.224a1 1 0 0 0-1.175 0l-3.062 2.224c-.784.57-1.838-.197-1.539-1.118l1.17-3.599a1 1 0 0 0-.364-1.118L2.556 9.026c-.783-.57-.38-1.81.588-1.81h3.784a1 1 0 0 0 .951-.69l1.17-3.599Z" />
    </svg>
  );
}
