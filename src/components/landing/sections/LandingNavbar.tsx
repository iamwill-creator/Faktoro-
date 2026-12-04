"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_LINKS, type NavLinkItem } from "../data/landing-content";
import { LandingBrand } from "../ui/LandingBrand";
import { LandingButton } from "../ui/LandingButton";
import "./LandingNavbar.css";

interface LandingNavbarProps {
  links?: NavLinkItem[];
}

export function LandingNavbar({ links = NAV_LINKS }: LandingNavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };

    const handleResize = () => {
      if (window.innerWidth >= 960) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <header className={cn("lp-nav", isScrolled && "lp-nav--scrolled")}>
        <nav className="lp-nav__inner" aria-label="Navigation principale">
          <LandingBrand href="#accueil" onClick={closeMenu} />

          <div className="lp-nav__desktop-links">
            {links.map((item) => (
              <a key={item.href} href={item.href} className="lp-nav__link">
                {item.label}
              </a>
            ))}
          </div>

          <div className="lp-nav__actions">
            <Link href="/connexion" className="lp-nav__login">
              Connexion
            </Link>

            <LandingButton
              href="/inscription"
              variant="primary"
              size="sm"
              className="lp-nav__trial"
            >
              Essai gratuit
            </LandingButton>

            <button
              type="button"
              className="lp-nav__toggle"
              aria-expanded={menuOpen}
              aria-controls="landing-mobile-menu"
              aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? (
                <X className="lp-nav__icon" aria-hidden="true" />
              ) : (
                <Menu className="lp-nav__icon" aria-hidden="true" />
              )}
            </button>
          </div>
        </nav>

        <div
          id="landing-mobile-menu"
          className={cn("lp-nav__drawer", menuOpen && "lp-nav__drawer--open")}
        >
          <ul className="lp-nav__mobile-list">
            {links.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="lp-nav__mobile-link"
                  onClick={closeMenu}
                >
                  <span>{item.label}</span>
                  <ChevronRight className="lp-nav__icon" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>

          <div className="lp-nav__mobile-actions">
            <LandingButton
              href="/connexion"
              variant="secondary"
              size="md"
              fullWidth
            >
              Connexion
            </LandingButton>
            <LandingButton
              href="/inscription"
              variant="primary"
              size="md"
              fullWidth
              withArrow
            >
              Essai gratuit
            </LandingButton>
          </div>
        </div>
      </header>

      <div
        className={cn("lp-nav__backdrop", menuOpen && "lp-nav__backdrop--open")}
        onClick={closeMenu}
        aria-hidden="true"
      />
    </>
  );
}
