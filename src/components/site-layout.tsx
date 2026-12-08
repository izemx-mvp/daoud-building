import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  Menu,
  MessageCircle,
  Phone,
  X,
} from "lucide-react";
import { Link, useRouterState } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import logoAsset from "@/assets/daoud-building-logo.webp.asset.json";
import { navigation, site } from "@/config/site";
import { productCategories } from "@/data/products";

function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const updateScrollState = () => setScrolled(window.scrollY > 24);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  return (
    <header className={`site-header${scrolled ? " site-header-scrolled" : ""}`}>
      <div className="site-header-inner container-wide">
        <Link to="/" className="brand-link" aria-label="Daoud Building, accueil">
          <img className="brand-logo" src={logoAsset.url} alt="Daoud Building" />
        </Link>

        <nav className="desktop-navigation" aria-label="Navigation principale">
          {navigation.slice(0, 2).map((item) => (
            <Link
              key={item.href}
              to={item.href}
              activeOptions={{ exact: item.href === "/" }}
              className="navigation-link"
              activeProps={{ className: "navigation-link navigation-link-active" }}
            >
              {item.label}
            </Link>
          ))}
          <details className="products-menu">
            <summary className="navigation-link">
              Produits <ChevronDown aria-hidden="true" size={14} />
            </summary>
            <div className="products-mega-menu">
              <div className="mega-menu-heading">
                <span className="micro-label">Catalogue produits</span>
                <Link to="/produits" className="text-link">
                  Toutes les références <ArrowUpRight size={14} />
                </Link>
              </div>
              <div className="mega-menu-grid">
                {productCategories.map((category) => (
                  <Link
                    key={category.id}
                    to="/produits/$categorie"
                    params={{ categorie: category.id }}
                    className="mega-menu-item"
                  >
                    <span className="mega-menu-index">{category.index}</span>
                    <span>
                      <strong>{category.title}</strong>
                      <small>{category.application}</small>
                    </span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            </div>
          </details>
          {navigation.slice(3).map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className="navigation-link"
              activeProps={{ className: "navigation-link navigation-link-active" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <a className="header-phone" href={`tel:${site.telephone.replace(/[^\d+]/g, "")}`}>
            <Phone size={15} aria-hidden="true" />
            <span>{site.telephone}</span>
          </a>
          <Button asChild className="header-quote" size="sm">
            <Link to="/contact">
              Demander un devis <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="mobile-menu-toggle"
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      <nav
        className={`mobile-navigation${menuOpen ? " mobile-navigation-open" : ""}`}
        aria-label="Navigation mobile"
        aria-hidden={!menuOpen}
      >
        {navigation.map((item) => (
          <Link key={item.href} to={item.href} className="mobile-navigation-link">
            {item.label} <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        ))}
        <div className="mobile-range-links">
          <span className="micro-label">Les gammes</span>
          {productCategories.map((category) => (
            <Link
              key={category.id}
              to="/produits/$categorie"
              params={{ categorie: category.id }}
            >
              {category.title}
            </Link>
          ))}
        </div>
        <a href={`tel:${site.telephone.replace(/[^\d+]/g, "")}`} className="mobile-phone">
          <Phone size={16} aria-hidden="true" /> {site.telephone}
        </a>
      </nav>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main container-wide">
        <div className="footer-brand-column">
          <Link to="/" className="footer-brand-link" aria-label="Daoud Building, accueil">
            <img className="footer-logo" src={logoAsset.url} alt="Daoud Building" />
          </Link>
          <p className="footer-tagline">{site.tagline}</p>
          <p className="footer-intro">
            Matériaux de construction et produits préfabriqués en béton pour le Souss-Massa.
          </p>
          <div className="footer-socials" aria-label="Réseaux sociaux">
            {site.social.map((network) => (
              <span key={network.label}>{network.label}</span>
            ))}
          </div>
        </div>

        <div className="footer-column">
          <h2>Nos gammes</h2>
          {productCategories.map((category) => (
            <Link
              key={category.id}
              to="/produits/$categorie"
              params={{ categorie: category.id }}
            >
              {category.title}
            </Link>
          ))}
          <a href={site.catalogue}>Catalogue PDF</a>
        </div>

        <div className="footer-column">
          <h2>Découvrir</h2>
          {navigation.slice(1).map((item) => (
            <Link key={item.href} to={item.href}>
              {item.label}
            </Link>
          ))}
        </div>

        <div className="footer-column footer-contact">
          <h2>Nous joindre</h2>
          <a href={`tel:${site.telephone.replace(/[^\d+]/g, "")}`}>{site.telephone}</a>
          <a href={`tel:${site.whatsapp.replace(/[^\d+]/g, "")}`}>{site.whatsapp}</a>
          {site.emails.map((email) => (
            <a key={email} href={`mailto:${email}`}>
              {email}
            </a>
          ))}
          <p>{site.address}</p>
        </div>
      </div>
      <div className="footer-bottom container-wide">
        <span>© 2026 Daoud Building</span>
        <span>Réalisé par IZEMX</span>
      </div>
    </footer>
  );
}

function FloatingActions() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const update = () => setShowTop(window.scrollY > 520);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div className="floating-actions">
      {showTop && (
        <Button
          variant="outline"
          size="icon"
          className="back-to-top"
          aria-label="Remonter en haut de page"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <ArrowUp size={18} />
        </Button>
      )}
      <a
        className="whatsapp-float"
        href={`https://wa.me/${site.whatsappDigits}?text=${encodeURIComponent("Bonjour Daoud Building, je souhaite un devis pour : ")}`}
        aria-label="Demander un devis par WhatsApp"
        target="_blank"
        rel="noreferrer"
      >
        <MessageCircle size={20} aria-hidden="true" />
      </a>
    </div>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
      <FloatingActions />
    </>
  );
}