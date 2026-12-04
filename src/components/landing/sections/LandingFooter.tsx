import { FOOTER_LINKS, type NavLinkItem } from "../data/landing-content";
import { LandingBrand } from "../ui/LandingBrand";
import "./LandingFooter.css";

interface LandingFooterProps {
  links?: NavLinkItem[];
}

export function LandingFooter({ links = FOOTER_LINKS }: LandingFooterProps) {
  return (
    <footer id="mentions-fiscales" className="lp-footer">
      <div className="lp-footer__container">
        <div className="lp-footer__top">
          <LandingBrand href="#accueil" />

          <div className="lp-footer__links">
            {links.map((item) => (
              <a key={item.label} href={item.href} className="lp-footer__link">
                {item.label}
              </a>
            ))}
          </div>
        </div>

        <div className="lp-footer__bottom">
          <p className="lp-footer__disclaimer">
            Faktoro est un outil de gestion : les obligations de facturation
            normalisée varient selon les pays.
          </p>
          <p className="lp-footer__copyright">
            © 2026 Faktoro. Tous droits réservés. Conçu pour les entrepreneurs
            d&apos;Afrique de l&apos;Ouest et Centrale.
          </p>
        </div>
      </div>
    </footer>
  );
}
