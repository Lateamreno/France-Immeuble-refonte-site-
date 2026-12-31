"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useState } from "react";
import { MURS, NAV, NAV_MURS, SITE, estMurs, formulaireSurPlace, type LienNav } from "@/lib/site";
import { Button } from "./Button";
import { Logo } from "./Logo";

export function Header() {
  const pathname = usePathname();
  const surPlace = formulaireSurPlace(pathname);
  /* Section des murs commerciaux (MAV, 20 et 22/11/2026) : son menu, son bouton, et le logo mène à
     l'accueil des murs. Au téléphone, menu en accordéon partout (murs le 23/11/2026, immeubles ensuite : « c'est un peu trop », MAV). */
  const murs = estMurs(pathname);
  const nav = murs ? NAV_MURS : NAV;
  const cta = murs ? "Estimer mes murs" : "Estimer mon immeuble";
  const ctaHref = surPlace ? "#estimer" : murs ? "/murs-commerciaux/estimation/#estimer" : "/estimer-un-immeuble/#estimer";
  const [ouvert, setOuvert] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  /** Le sous-menu ouvert, par `href` du parent. Un seul à la fois. */
  const [deroule, setDeroule] = useState<string | null>(null);

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > 8);
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOuvert(false);
    setDeroule(null);
  }, [pathname]);

  /* Retour #257 (MAV, 04/11/2026) : menu ouvert, la page derrière ne défile plus. */
  useEffect(() => {
    document.documentElement.classList.toggle("menu-ouvert", ouvert);
    return () => document.documentElement.classList.remove("menu-ouvert");
  }, [ouvert]);

  /* Retour #278 (MAV, 05/11/2026) : un clic ailleurs sur la page, ou en dehors
     de la fenêtre, referme le sous-menu ouvert, même s'il gardait le focus. */
  useEffect(() => {
    const fermer = () => {
      setDeroule(null);
      const actif = document.activeElement as HTMLElement | null;
      if (actif?.closest(".nav-groupe")) actif.blur();
    };
    const dehors = (e: PointerEvent) => {
      if (!(e.target as HTMLElement | null)?.closest?.(".nav-groupe")) fermer();
    };
    document.addEventListener("pointerdown", dehors);
    window.addEventListener("blur", fermer);
    return () => {
      document.removeEventListener("pointerdown", dehors);
      window.removeEventListener("blur", fermer);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOuvert(false);
        setDeroule(null);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    /* Transparente au-dessus du hero, pleine dès qu'on défile ou que le tiroir
       est ouvert, comme sur les sites Grey Stone et La Team Reno (MAV,
       22/10/2026). */
    <header className={`site-header${murs ? " site-header--murs" : ""}${scrolled || ouvert ? " is-scrolled" : ""}`}>
      <div className="container site-header__inner">
        {murs ? (
          /* MAV, 01/12/2026 : « France Immeuble » mène aux immeubles, « Commerces » à l'accueil des murs. */
          <div className="brand brand--murs">
            <Link className="brand__logo" href="/" aria-label="France Immeuble, accueil des immeubles">
              <Logo titre={null} />
            </Link>
            <span className="brand__filet" aria-hidden="true" />
            <Link className="brand__section" href={MURS} aria-label="Murs commerciaux, accueil">
              <span className="brand__section-ordi">Commerces</span>
              <span className="brand__section-mob">Murs commerciaux</span>
            </Link>
          </div>
        ) : (
        <Link className="brand" href="/" aria-label="France Immeuble — accueil">
          {/* `titre={null}` : le nom accessible vient du lien, inutile de le
              doubler dans le SVG (le lecteur d'écran l'annoncerait deux fois). */}
          <Logo titre={null} />
        </Link>
        )}

        <nav
          id="nav"
          className={`nav ${ouvert ? "is-open" : ""}`.trim()}
          aria-label={murs ? "Navigation des murs commerciaux" : "Navigation principale"}
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) {
              setOuvert(false);
              setDeroule(null);
            }
          }}
        >
          {nav.map((item) => (
            <Fragment key={item.href}>
            {/* MAV, 05/11/2026 : l'espace client dans le menu du téléphone, juste avant Contact. */}
            {item.href === "/contactez-nous/" && (
              <Link href="/mon-compte/" className="nav__compte"
                aria-current={pathname.startsWith("/mon-compte") ? "page" : undefined}>
                Mon espace client
              </Link>
            )}
            {item.enfants ? (
              <SousMenu
                key={item.href}
                item={item}
                pathname={pathname}
                ouvert={deroule === item.href}
                onBascule={() =>
                  setDeroule((v) => (v === item.href ? null : item.href))
                }
              />
            ) : (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
              >
                {item.label}
              </Link>
            )}
            </Fragment>
          ))}
          {/* Retour #204 (MAV, 04/11/2026) : droit au formulaire d'estimation. Lot 140 : sur une page
              qui porte son propre formulaire (pages des annonces, page Paris), le bouton y mène et
              ferme le menu. */}
          {surPlace ? (
            <a className="btn btn--primary" href="#estimer" onClick={() => setOuvert(false)}>{cta}</a>
          ) : (
            <Button href={ctaHref}>{cta}</Button>
          )}
        </nav>

        <div className="header-cta">
          <a className="header-tel" href={SITE.telHref}>
            {SITE.tel.replace(/ /g, " ")}
          </a>
          {/* Sur la page Paris et les pages des annonces, le bouton reste sur la page et mène à son
              propre formulaire : la demande est comptée là où elle naît. */}
          <Button href={ctaHref}>{cta}</Button>
          <Link
            className="header-compte"
            href="/mon-compte/"
            aria-label="Espace client"
            title="Espace client"
            aria-current={pathname.startsWith("/mon-compte") ? "page" : undefined}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
              strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="8" r="3.6" />
              <path d="M4.5 20c.9-3.6 3.9-5.6 7.5-5.6s6.6 2 7.5 5.6" />
            </svg>
          </Link>
          <button
            className="nav-toggle"
            type="button"
            aria-expanded={ouvert}
            aria-controls="nav"
            aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => {
              /* Au téléphone, le menu s'ouvre sur le groupe de la page où l'on est (MAV, 23/11/2026 :
                 « pas idiot d'ouvrir en déplié la page où on se trouve »). */
              if (!ouvert) setDeroule(groupeDeLaPage(nav, pathname));
              setOuvert((v) => !v);
            }}
          >
            <span />
          </button>
        </div>
      </div>
    </header>
  );
}

/**
 * Entrée de menu à sous-menu.
 *
 * §6 : « le survol doit être un tap sur mobile ». Le bouton porte donc la
 * bascule au clic, qui marche au doigt comme à la souris ; le survol se
 * contente d'ouvrir en plus sur les écrans qui ont un vrai pointeur (CSS,
 * `@media (hover: hover)`). Le parent reste atteignable par son premier
 * enfant, qui pointe sur la même URL.
 *
 * Avec `lien` (Vendre), le libellé est un vrai lien vers la page et seule la
 * flèche, à côté, bascule la liste.
 */
/** Le groupe du menu qui contient la page affichée (lien du groupe ou d'un de ses enfants), sans `?` ni `#`. */
function groupeDeLaPage(nav: readonly LienNav[], pathname: string): string | null {
  const chemin = (h: string) => h.split(/[?#]/)[0];
  const g = nav.find(
    (i) => i.enfants && (chemin(i.href) === pathname || i.enfants.some((e) => chemin(e.href) === pathname)),
  );
  return g ? g.href : null;
}

function SousMenu({
  item,
  pathname,
  ouvert,
  onBascule,
}: {
  item: LienNav;
  pathname: string;
  ouvert: boolean;
  onBascule: () => void;
}) {
  /* Après un clic sur une entrée, le pointeur est encore au-dessus de la liste
     et le focus sur le lien : le survol et `:focus-within` la gardaient
     ouverte sur la page d'arrivée (retour de MAV du 22/10/2026). On la
     verrouille fermée jusqu'à ce que le pointeur quitte le groupe. */
  const [verrou, setVerrou] = useState(false);
  const actif =
    pathname === item.href || (item.enfants ?? []).some((e) => e.href === pathname);
  const id = `sm-${item.href.replace(/\W+/g, "")}`;

  return (
    <div
      className={`nav-groupe${ouvert ? " is-open" : ""}${verrou ? " is-ferme" : ""}`}
      onMouseLeave={() => setVerrou(false)}
    >
      {item.lien ? (
        <span className="nav-groupe__tete">
          <Link
            className="nav-groupe__lien"
            href={item.href}
            aria-current={pathname === item.href ? "page" : actif ? "true" : undefined}
          >
            {item.label}
          </Link>
          <button
            type="button"
            className="nav-groupe__btn nav-groupe__btn--fleche"
            aria-expanded={ouvert}
            aria-controls={id}
            aria-label={`Sous-menu ${item.label}`}
            onClick={() => {
              setVerrou(false);
              onBascule();
            }}
          >
            {chevron}
          </button>
        </span>
      ) : (
        <button
          type="button"
          className="nav-groupe__btn"
          aria-expanded={ouvert}
          aria-controls={id}
          aria-current={actif ? "page" : undefined}
          onClick={() => {
            setVerrou(false);
            onBascule();
          }}
        >
          {item.label}
          {chevron}
        </button>
      )}
      <div className="nav-groupe__liste" id={id}>
        {(item.enfants ?? []).map((e) => (
          <Fragment key={e.href}>
          {e.separe && <span className="nav-sep" aria-hidden="true">{e.separe}</span>}
          <Link
            href={e.href}
            aria-current={pathname === e.href ? "page" : undefined}
            onClick={(ev) => {
              setVerrou(true);
              ev.currentTarget.blur();
            }}
          >
            {e.label}
            {e.badge && <sup className="nav-badge">{e.badge}</sup>}
          </Link>
          </Fragment>
        ))}
      </div>
    </div>
  );
}

/** La flèche du sous-menu, partagée par les deux formes d'entrée. */
const chevron = (
  <svg
    className="nav-groupe__chev"
    viewBox="0 0 24 24"
    width="14"
    height="14"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
);
