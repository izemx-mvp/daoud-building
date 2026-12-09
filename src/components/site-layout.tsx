import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useSpring,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import {
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  Facebook,
  Linkedin,
  Phone,
  FileDown,
} from "lucide-react";
import { Link, useRouterState } from "@tanstack/react-router";

import { STACK_BLOCKS, TONES } from "@/components/brand/block-stack";
import { WhatsAppIcon } from "@/components/brand/icons";
import { Logo } from "@/components/brand/logo";
import { EASE_OUT } from "@/components/fx";
import { Photo } from "@/components/photo";
import { ProductArtwork } from "@/components/product-artwork";
import { activities } from "@/data/company";
import { navigation, site, telHref, whatsappHref } from "@/config/site";
import { photos, type SitePhoto } from "@/data/photos";
import { productCategories } from "@/data/products";

const SOCIAL_ICONS = { Facebook, LinkedIn: Linkedin } as const;

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/* -------------------------------------------------------------------------- */
/* Header                                                                     */
/* -------------------------------------------------------------------------- */

function ProductionMenu({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const active = isActive(pathname, "/production");

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (wrapper.current && !wrapper.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div
      className="nav-dropdown"
      ref={wrapper}
      onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setOpen(false)}
      onBlur={(e) => {
        if (!wrapper.current?.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <Link to="/production" className={`nav-link${active ? " nav-link-active" : ""}`}>
        Notre production
        {active && <motion.span layoutId="nav-underline" className="nav-underline" />}
      </Link>
      <button
        ref={toggle}
        type="button"
        className="nav-dropdown-toggle"
        aria-expanded={open}
        aria-controls="production-menu"
        aria-label="Afficher les gammes de production"
        onClick={() => setOpen((v) => !v)}
      >
        <ChevronDown size={15} aria-hidden="true" className={open ? "rotate-180" : ""} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id="production-menu"
            className="nav-dropdown-panel"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.18 }}
          >
            <p className="micro-label nav-dropdown-label">Préfabriqué béton · 4 gammes</p>
            <ul>
              {productCategories.map((category) => (
                <li key={category.id}>
                  <Link
                    to="/production/$categorie"
                    params={{ categorie: category.id }}
                    className="nav-dropdown-item"
                  >
                    <span className="nav-dropdown-art">
                      <ProductArtwork category={category.id} label={category.title} />
                    </span>
                    <span>
                      <strong>{category.title}</strong>
                      <small>{category.application}</small>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/production" className="text-link nav-dropdown-all">
              L’unité de production <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const MENU_PHOTOS: Record<string, SitePhoto> = {
  "/": photos.sitePanorama,
  "/entreprise": photos.facadeRoute,
  "/activites": photos.stockChariot,
  "/production": photos.robot,
  "/galerie": photos.entreeUsine,
  "/contact": photos.stock,
};

/** Full-screen overlay menu: giant numbered links, photo preview that follows hover / focus. */
function OverlayMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<string>(navigation[0].href);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab" || !panel.current) return;
      // Keep focus inside the dialog (the header toggle stays reachable through it).
      const focusables = [
        document.querySelector<HTMLElement>(".menu-toggle"),
        ...panel.current.querySelectorAll<HTMLElement>("a, button"),
      ].filter((el): el is HTMLElement => Boolean(el));
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    panel.current?.querySelector<HTMLElement>("a")?.focus();
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panel}
          id="site-menu"
          className="overlay-menu navy-band grain grain-dark"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          initial={{ clipPath: "inset(0 0 100% 0)" }}
          animate={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="overlay-menu-grid container-wide">
            <nav className="overlay-menu-nav" aria-label="Menu principal">
              <p className="overlay-menu-label mono">
                Index · {String(navigation.length).padStart(2, "0")}
              </p>
              <ul>
                {navigation.map((item, index) => (
                  <li key={item.href} className="mask-line">
                    <motion.span
                      className="mask-line-inner"
                      initial={{ y: "110%" }}
                      animate={{ y: "0%" }}
                      transition={{ delay: 0.18 + index * 0.05, duration: 0.7, ease: EASE_OUT }}
                    >
                      <Link
                        to={item.href}
                        className="overlay-menu-link"
                        onClick={onClose}
                        onPointerEnter={() => setPreview(item.href)}
                        onFocus={() => setPreview(item.href)}
                      >
                        <span className="mono">{String(index + 1).padStart(2, "0")}</span>
                        <span className="overlay-menu-text">{item.label}</span>
                      </Link>
                    </motion.span>
                  </li>
                ))}
              </ul>
            </nav>

            <aside className="overlay-menu-side" aria-label="Accès rapides">
              <div className="overlay-menu-preview" aria-hidden="true">
                <AnimatePresence initial={false}>
                  <motion.div
                    key={preview}
                    className="overlay-menu-photo"
                    initial={{ clipPath: "inset(100% 0 0 0)", scale: 1.12 }}
                    animate={{ clipPath: "inset(0% 0 0 0)", scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.6, ease: EASE_OUT }}
                  >
                    <Photo
                      photo={MENU_PHOTOS[preview] ?? photos.sitePanorama}
                      tint="grade"
                      alt=""
                    />
                  </motion.div>
                </AnimatePresence>
                <span className="fig overlay-menu-fig">
                  {navigation.find((item) => item.href === preview)?.label}
                </span>
              </div>
              <p className="overlay-menu-label mono">Préfabriqué béton</p>
              <div className="overlay-menu-ranges">
                {productCategories.map((category) => (
                  <Link
                    key={category.id}
                    to="/production/$categorie"
                    params={{ categorie: category.id }}
                    onClick={onClose}
                  >
                    {category.label}
                  </Link>
                ))}
              </div>
              <div className="overlay-menu-contact">
                <a href={telHref(site.telephone)} className="overlay-menu-phone mono tabular-nums">
                  {site.telephone}
                </a>
                <div className="overlay-menu-actions">
                  <a href={telHref(site.telephone)} className="btn btn-ghost-inverse">
                    <Phone aria-hidden="true" /> Appeler
                  </a>
                  <a
                    href={whatsappHref()}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-whatsapp"
                  >
                    <WhatsAppIcon /> WhatsApp
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => setMenuOpen(false), [pathname]);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <>
      <header
        className={`site-header${scrolled ? " is-scrolled" : ""}${menuOpen ? " is-menu-open" : ""}`}
      >
        <div className="site-header-inner container-wide">
          <Link to="/" className="brand-link" aria-label="Daoud Building, accueil">
            <Logo variant="color" className="logo-on-light" />
            <Logo variant="white" className="logo-on-dark" />
          </Link>

          <nav className="desktop-nav" aria-label="Navigation principale">
            {navigation.map((item) =>
              item.href === "/production" ? (
                <ProductionMenu key={item.href} pathname={pathname} />
              ) : (
                <Link
                  key={item.href}
                  to={item.href}
                  className={`nav-link${isActive(pathname, item.href) ? " nav-link-active" : ""}`}
                >
                  {item.label}
                  {isActive(pathname, item.href) && (
                    <motion.span layoutId="nav-underline" className="nav-underline" />
                  )}
                </Link>
              ),
            )}
          </nav>

          <div className="header-actions">
            <a className="header-phone tabular-nums" href={telHref(site.telephone)}>
              <Phone size={15} aria-hidden="true" />
              <span>{site.telephone}</span>
            </a>
            <Link to="/contact" className="btn btn-sm header-cta">
              Parlons de votre projet
            </Link>
            <button
              type="button"
              className="menu-toggle"
              aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span className="menu-toggle-text mono" aria-hidden="true">
                {menuOpen ? "Fermer" : "Menu"}
              </span>
              <span className="menu-toggle-bars" aria-hidden="true">
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>
      </header>
      <OverlayMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Footer                                                                     */
/* -------------------------------------------------------------------------- */

function SiteFooter() {
  return (
    <footer className="site-footer navy-band grain grain-dark">
      <div className="footer-concrete" aria-hidden="true" />
      <div className="footer-top container-wide">
        <p className="footer-headline">
          Bâtir le Souss, <span className="text-outline-inverse">bloc après bloc.</span>
        </p>
        <LiftBlock />
      </div>
      <div className="footer-main container-wide">
        <div className="footer-brand">
          <Link to="/" className="footer-logo-link" aria-label="Daoud Building, accueil">
            <Logo variant="white" />
          </Link>
          <p className="footer-tagline">{site.tagline}</p>
          <p className="footer-intro">{site.activitySummary}</p>
          <a href={site.catalogue} className="footer-catalogue" download>
            <FileDown size={18} aria-hidden="true" /> Télécharger le catalogue (PDF)
          </a>
          <div className="footer-socials">
            {site.social.map((network) => {
              const Icon = SOCIAL_ICONS[network.label];
              return (
                <a
                  key={network.label}
                  href={network.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Daoud Building sur ${network.label}`}
                  className="footer-social"
                >
                  <Icon size={18} aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </div>

        <div className="footer-column">
          <h2>Entreprise</h2>
          <Link to="/entreprise">Qui sommes-nous</Link>
          <Link to="/entreprise" hash="vision">
            Vision & mission
          </Link>
          <Link to="/entreprise" hash="localisation">
            Nous trouver
          </Link>
          <Link to="/galerie">Galerie</Link>
        </div>

        <div className="footer-column">
          <h2>Activités</h2>
          {activities.map((activity) => (
            <Link key={activity.id} to="/activites" hash={activity.id}>
              {activity.short}
            </Link>
          ))}
        </div>

        <div className="footer-column">
          <h2>Production</h2>
          <Link to="/production">L’unité de production</Link>
          {productCategories.map((category) => (
            <Link key={category.id} to="/production/$categorie" params={{ categorie: category.id }}>
              {category.title}
            </Link>
          ))}
        </div>

        <div className="footer-column footer-contact">
          <h2>Contact</h2>
          <a href={telHref(site.telephone)} className="tabular-nums">
            {site.telephone}
          </a>
          <a href={whatsappHref()} target="_blank" rel="noreferrer" className="tabular-nums">
            WhatsApp {site.whatsapp}
          </a>
          {site.emails.map((email) => (
            <a key={email} href={`mailto:${email}`}>
              {email}
            </a>
          ))}
          <p>{site.address}</p>
        </div>
      </div>
      <div className="footer-wordmark container-wide" aria-hidden="true">
        <svg viewBox="0 0 1000 124" preserveAspectRatio="xMidYMid meet" focusable="false">
          <defs>
            <linearGradient id="footer-wordmark-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="white" stopOpacity="0.12" />
              <stop offset="100%" stopColor="white" stopOpacity="0.01" />
            </linearGradient>
          </defs>
          <text
            x="500"
            y="108"
            textAnchor="middle"
            textLength="996"
            lengthAdjust="spacingAndGlyphs"
          >
            DAOUD BUILDING
          </text>
        </svg>
      </div>
      <div className="footer-bottom container-wide">
        <span>© 2026 Daoud Building. Tous droits réservés.</span>
        <span className="mono footer-coords">{site.coordinatesLabel} · Sidi Bibi</span>
        <span>Réalisé par IZEMX</span>
      </div>
    </footer>
  );
}

/** Back-to-top as a concrete block that lifts off the course on hover, then flies up. */
function LiftBlock() {
  return (
    <button
      type="button"
      className="lift-block"
      onClick={() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      }}
    >
      <span className="lift-block-course" aria-hidden="true">
        <span className="lift-block-piece lift-block-fixed" />
        <span className="lift-block-piece lift-block-moving">
          <span />
          <span />
          <span />
        </span>
        <span className="lift-block-piece lift-block-fixed" />
      </span>
      <span className="lift-block-label mono">
        Haut de page <ArrowUp size={14} aria-hidden="true" />
      </span>
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* Floating actions, progress, loader                                         */
/* -------------------------------------------------------------------------- */

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, restDelta: 0.001 });
  return <motion.div className="scroll-progress" style={{ scaleX }} aria-hidden="true" />;
}

function FloatingActions() {
  const [showTop, setShowTop] = useState(false);
  const { scrollYProgress } = useScroll();
  const dash = useTransform(scrollYProgress, [0, 1], [113, 0]);

  useEffect(() => {
    const update = () => setShowTop(window.scrollY > 600);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div className="floating-actions">
      <AnimatePresence>
        {showTop && (
          <motion.button
            type="button"
            className="back-to-top"
            aria-label="Remonter en haut de page"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
          >
            <svg viewBox="0 0 40 40" aria-hidden="true" className="back-to-top-ring">
              <circle cx="20" cy="20" r="18" className="ring-track" />
              <motion.circle
                cx="20"
                cy="20"
                r="18"
                className="ring-progress"
                style={{ strokeDashoffset: dash }}
              />
            </svg>
            <ArrowUp size={17} aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
      <a
        className="whatsapp-float"
        href={whatsappHref()}
        aria-label="Parlons de votre projet sur WhatsApp"
        target="_blank"
        rel="noreferrer"
      >
        <span className="whatsapp-pulse" aria-hidden="true" />
        <WhatsAppIcon size={26} />
        <span className="whatsapp-tooltip" role="presentation">
          Parlons de votre projet
        </span>
      </a>
    </div>
  );
}

/** First-load loader: pure CSS so it paints before hydration. Hidden after the first visit (see __root). */
export function SiteLoader() {
  return (
    <div className="site-loader" aria-hidden="true">
      <span className="site-loader-coords mono">{site.coordinatesLabel}</span>
      <svg viewBox="0 0 82 70" className="site-loader-mark">
        {STACK_BLOCKS.map((block, index) => (
          <rect
            key={index}
            x={block.col * 42}
            y={block.row * 24}
            width={40}
            height={22}
            fill={TONES[block.tone]}
            style={{ ["--i" as string]: index }}
          />
        ))}
      </svg>
      <span className="site-loader-pct mono" />
      <span className="site-loader-bar" />
    </div>
  );
}

/**
 * Route change: a navy panel holding the six logo blocks wipes off the new page (≤ 600 ms).
 * Never on first load, never with reduced motion.
 */
function RouteWipe() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const pending = useRouterState({ select: (state) => state.status === "pending" });
  const reduce = useReducedMotion();
  const previous = useRef(pathname);
  // idle → cover (navy panel cuts in: the router may render the new page in the same frame, so it
  // can't slide in without exposing the swap) → covered (waits for the route) → reveal (wipe up).
  const [phase, setPhase] = useState<"idle" | "cover" | "covered" | "reveal">("idle");

  useEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    if (!reduce) setPhase("cover");
  }, [pathname, reduce]);

  useEffect(() => {
    if (phase !== "cover") return;
    const timer = window.setTimeout(() => setPhase("covered"), 200);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === "covered" && !pending) setPhase("reveal");
  }, [phase, pending]);

  return (
    <AnimatePresence>
      {phase !== "idle" && (
        <motion.div
          className="route-wipe"
          aria-hidden="true"
          initial={{ clipPath: "inset(0% 0 0% 0)" }}
          animate={{ clipPath: phase === "reveal" ? "inset(0% 0 100% 0)" : "inset(0% 0 0% 0)" }}
          transition={{ duration: 0.36, ease: [0.76, 0, 0.24, 1] }}
          onAnimationComplete={() => {
            if (phase === "reveal") setPhase("idle");
          }}
        >
          <svg viewBox="0 0 82 70" className="route-wipe-mark">
            {STACK_BLOCKS.map((block, index) => (
              <motion.rect
                key={index}
                x={block.col * 42}
                y={block.row * 24}
                width={40}
                height={22}
                fill={TONES[block.tone]}
                initial={{ opacity: 0, y: -18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, delay: index * 0.025, ease: EASE_OUT }}
              />
            ))}
          </svg>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <a href="#contenu" className="skip-link">
        Aller au contenu
      </a>
      <SiteLoader />
      <ScrollProgress />
      <SiteHeader />
      <main id="contenu">{children}</main>
      <RouteWipe />
      <SiteFooter />
      <FloatingActions />
    </MotionConfig>
  );
}
