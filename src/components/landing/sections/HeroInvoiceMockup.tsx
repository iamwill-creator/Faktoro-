import Link from "next/link";
import { FaktoroMark } from "@/components/layout/faktoro-logo";
import {
  HERO_FLOATING_BADGES,
  type FloatingBadgeItem,
} from "../data/landing-content";
import { FloatingIconBadge } from "../ui/FloatingIconBadge";
import { LandingIcon } from "../ui/LandingIcons";
import "./HeroInvoiceMockup.css";

interface HeroInvoiceMockupProps {
  floatingBadges?: FloatingBadgeItem[];
}

export function HeroInvoiceMockup({
  floatingBadges = HERO_FLOATING_BADGES,
}: HeroInvoiceMockupProps) {
  return (
    <div id="mockup-section" className="lp-mockup">
      <div className="lp-mockup__card">
        <div className="lp-mockup__orb" aria-hidden="true" />

        <div className="lp-mockup__header">
          <div className="lp-mockup__brand-group">
            <span className="lp-mockup__mark-wrap">
              <FaktoroMark className="lp-mockup__mark-svg" />
            </span>
            <div>
              <span className="lp-mockup__eyebrow">Facture</span>
              <h3 className="lp-mockup__number">FAC-2026-0001</h3>
            </div>
          </div>

          <span className="lp-mockup__status">
            <span className="lp-mockup__status-dot" aria-hidden="true" />
            Partiellement payée
          </span>
        </div>

        <div className="lp-mockup__meta-list">
          <div className="lp-mockup__meta-row">
            <span className="lp-mockup__meta-label">Client :</span>
            <span className="lp-mockup__meta-val--strong">
              SARL Tech Abidjan
            </span>
          </div>
          <div className="lp-mockup__meta-row">
            <span className="lp-mockup__meta-label">Date d&apos;émission :</span>
            <span className="lp-mockup__meta-val">12 Mars 2026</span>
          </div>
          <div className="lp-mockup__meta-row">
            <span className="lp-mockup__meta-label">Échéance :</span>
            <span className="lp-mockup__meta-val">12 Avril 2026</span>
          </div>
        </div>

        <div className="lp-mockup__lines">
          <div className="lp-mockup__line-row">
            <span className="lp-mockup__line-title">
              Développement Web Sur-mesure
            </span>
            <span className="lp-mockup__amount">450 000 FCFA</span>
          </div>
          <div className="lp-mockup__line-row">
            <span className="lp-mockup__line-muted">TVA (18 %)</span>
            <span className="lp-mockup__amount">81 000 FCFA</span>
          </div>
          <div className="lp-mockup__total-row">
            <span>Total TTC</span>
            <span className="lp-mockup__total-highlight">531 000 FCFA</span>
          </div>
        </div>

        <div className="lp-mockup__progress">
          <div className="lp-mockup__progress-labels">
            <span>Encaissé via Wave : 331 000 FCFA</span>
            <span>62 %</span>
          </div>
          <div className="lp-mockup__progress-track" aria-hidden="true">
            <div className="lp-mockup__progress-fill" />
          </div>
        </div>

        <div className="lp-mockup__footer">
          <span>
            Reste à payer :{" "}
            <strong className="lp-mockup__remaining">200 000 FCFA</strong>
          </span>

          <Link href="/inscription" className="lp-mockup__pdf-pill">
            <LandingIcon name="eye" className="lp-mockup__eye-icon" />
            <span>Aperçu PDF</span>
          </Link>
        </div>
      </div>

      <div className="lp-mockup__floating-cluster">
        {floatingBadges.map((badge) => (
          <FloatingIconBadge key={badge.id} item={badge} />
        ))}
      </div>
    </div>
  );
}
