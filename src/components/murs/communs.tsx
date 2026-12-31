import type { ReactNode } from "react";
import { HeroMedia } from "@/components/HeroMedia";
import { Eyebrow } from "@/components/Eyebrow";
import { Button } from "@/components/Button";
import { Reveal } from "@/components/Reveal";
import { FondPhoto } from "@/components/FondPhoto";
import { EstimationForm } from "@/components/EstimationForm";
import { Chiffre } from "@/components/Chiffre";
import { CarteVente } from "@/components/CarteVente";
import { LigneDefilante } from "@/components/LigneDefilante";
import { SITE, PREUVES, nombre } from "@/lib/site";
import type { Chiffres, TypeMurs, MotifRefusMurs } from "@/lib/chiffres";
import type { Vente } from "@/lib/biens";

/**
 * Briques de la section des murs commerciaux (MAV, 20, 22 et 23/11/2026) :
 * en production et ouvertes à Google le 31/12/2026 (MAV : « publie tel quel », « enlève le no index »).
 */

/**
 * Photo du haut de chaque page (MAV, 01/12/2026 : une photo par type, libre et sans crédit à
 * afficher, « ça fait pas sérieux »). Licences Unsplash et Pexels : usage commercial libre, sans
 * mention. Choisies sans marque connue en vitrine, téléchargées par les API officielles avec le
 * compte de l'agence (03/12/2026), dans `public/media/murs/` :
 *   mere              Pexels 40076593 (Bingqian Li), rez-de-chaussée commerçant d'une rue de Paris
 *   local-commercial  Unsplash pn3W8W2LfC4 (Camille Brodard), boutique d'angle rue des Martyrs
 *   retail-park       Pexels 16140813 (Dextar Studio), cellules commerciales neuves, vitrines vides
 *   entrepot          Pexels 36006588 (Peter Xie), entrepôt logistique, portes fermées
 *   bureaux           Unsplash zM4_vC_9qvI (Howard Walsh), immeuble haussmannien en pierre
 */
export const PHOTOS_MURS = {
  mere: { src: "/media/murs/murs-mere.webp", alt: "Immeuble parisien en pierre avec ses commerces au rez-de-chaussée" },
  "local-commercial": { src: "/media/murs/murs-local-commercial.webp", alt: "Boutique à l’angle d’une rue pavée de Paris, devanture vert sombre" },
  "retail-park": { src: "/media/murs/murs-retail-park.webp", alt: "Cellules commerciales neuves en verre et métal autour d’une place" },
  entrepot: { src: "/media/murs/murs-entrepot.webp", alt: "Façade d’un grand entrepôt logistique, portes fermées" },
  bureaux: { src: "/media/murs/murs-bureaux.webp", alt: "Façade en pierre d’un immeuble haussmannien à Paris" },
};
export type PhotoMurs = keyof typeof PHOTOS_MURS;

const trace = (chemin: ReactNode) => (
  <svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" strokeWidth="1.6"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{chemin}</svg>
);
export const PICTOS_MURS = {
  boutique: trace(<><path d="M6 20h36M8 20v20h32V20M5 20l4-10h30l4 10" /><path d="M5 20c0 3 2.5 5 5 5s5-2 5-5c0 3 2.5 5 5 5s4-2 4-5c0 3 2 5 4.5 5s4.5-2 4.5-5c0 3 2.5 5 5 5s5-2 5-5" /><path d="M14 40V30h8v10M27 30h9v6h-9z" /></>),
  entrepot: trace(<><path d="M5 18 24 8l19 10v22H5z" /><path d="M13 40V24h22v16M13 30h22M13 35h22" /></>),
  retail: trace(<><path d="M4 40h40M7 40V22h14v18M27 40V16h14v24" /><path d="M7 22l7-5 7 5M27 16l7-5 7 5" /><path d="M10 28h8M30 22h8M30 28h8" /><circle cx="14" cy="34" r="1.5" /><circle cx="34" cy="34" r="1.5" /></>),
  rue: trace(<><path d="M24 42s-13-12-13-22a13 13 0 0 1 26 0c0 10-13 22-13 22z" /><circle cx="24" cy="20" r="4.5" /></>),
  bail: trace(<><path d="M13 6h16l8 8v28H13z" /><path d="M29 6v8h8M18 22h14M18 28h14M18 34h9" /></>),
  local: trace(<><path d="M6 40h36M9 40V16h30v24" /><path d="M9 16l3-8h24l3 8M14 40V24h9v16M28 24h7v8h-7z" /></>),
  bureaux: trace(<><path d="M12 42V8h24v34M6 42h36" /><path d="M17 14h4M27 14h4M17 20h4M27 20h4M17 26h4M27 26h4M17 32h4M27 32h4M21 42v-5h6v5" /></>),
  rendement: trace(<><path d="M6 40h36M10 34l9-9 7 6 12-14" /><path d="M32 17h6v6" /></>),
  locataire: trace(<><circle cx="24" cy="15" r="7" /><path d="M9 42c1.5-9 7.5-14 15-14s13.5 5 15 14" /></>),
  reversible: trace(<><path d="M10 18h26l-6-6M38 30H12l6 6" /></>),
  loi: trace(<><path d="M24 6v34M14 40h20M10 12h28" /><path d="M10 12 5 24h10zM38 12l-5 12h10z" /><path d="M5 24c0 3 2 5 5 5s5-2 5-5M33 24c0 3 2 5 5 5s5-2 5-5" /></>),
  pourcent: trace(<><path d="M12 36 36 12" /><circle cx="14" cy="14" r="4" /><circle cx="34" cy="34" r="4" /></>),
  transformation: trace(<><path d="M8 42V18h14v24M26 42V8h14v34M4 42h40" /><path d="M12 24h6M12 30h6M30 14h6M30 20h6M30 26h6" /><path d="M16 12c2-4 6-6 10-5" /><path d="M23 5l3 2-2 3" /></>),
  lots: trace(<><path d="M6 14h16v12H6zM26 14h16v12H26zM6 30h16v12H6zM26 30h16v12H26z" /><path d="M14 6v8M34 6v8" /></>),
  parc: trace(<><path d="M4 22h40M6 22V12h36v10" /><path d="M8 22v18M40 22v18M8 40h32" /><path d="M14 30h6v10M28 30h6v10" /><path d="M10 16h8M22 16h8M34 16h4" /></>),
  camion: trace(<><path d="M4 14h24v20H4zM28 22h9l6 6v6H28z" /><circle cx="12" cy="36" r="3.5" /><circle cx="35" cy="36" r="3.5" /></>),
  particuliers: trace(<><circle cx="17" cy="16" r="6" /><circle cx="33" cy="18" r="5" /><path d="M5 40c1-8 6-12 12-12s11 4 12 12" /><path d="M30 28c6 0 11 4 12 12" /></>),
  mallette: trace(<><path d="M6 16h36v24H6z" /><path d="M18 16v-5h12v5M6 26h36M21 26v4h6v-4" /></>),
  institution: trace(<><path d="M6 18 24 8l18 10z" /><path d="M11 22v14M19 22v14M29 22v14M37 22v14M6 38h36M5 42h38" /></>),
  dossier: trace(<><path d="M6 12h13l4 5h19v23H6z" /><path d="M14 26h20M14 32h14" /></>),
  cible: trace(<><circle cx="24" cy="24" r="16" /><circle cx="24" cy="24" r="9" /><circle cx="24" cy="24" r="2.5" /></>),
  offre: trace(<><circle cx="24" cy="24" r="17" /><path d="M16 24l6 6 11-12" /></>),
  calendrier: trace(<><path d="M8 12h32v28H8zM8 20h32M16 7v9M32 7v9" /><path d="M15 27h5M22 27h5M29 27h5M15 33h5M22 33h5" /></>),
  travaux: trace(<><path d="M30 6a10 10 0 0 0-9 13L7 33l8 8 14-14a10 10 0 0 0 13-9l-6 5-6-2-2-6z" /></>),
};

export function CarteMurs({ picto, titre, children, lien }: {
  picto: ReactNode; titre: string; children: ReactNode; lien?: { href: string; libelle: string };
}) {
  return (
    <article className="card murs-carte">
      <span className="card__picto">{picto}</span>
      <h3>{titre}</h3>
      <p>{children}</p>
      {lien && <a className="murs-carte__lien" href={lien.href}>{lien.libelle}</a>}
    </article>
  );
}

/** Hero des pages de la section, avec la photo de son type. */
export function HeroMurs({ surtitre, children, lead, chiffres, photo = "mere", bouton = { href: "#estimer", libelle: "Estimer mes murs" } }: {
  surtitre: string; children: ReactNode; lead: ReactNode; chiffres: Chiffres;
  photo?: PhotoMurs;
  /** Acheter, Murs à vendre : le bouton mène au dépôt de recherche. */
  bouton?: { href: string; libelle: string };
}) {
  return (
    <HeroMedia image={PHOTOS_MURS[photo].src} alt={PHOTOS_MURS[photo].alt} className="hero-murs">
      <>
        <Eyebrow>{surtitre}</Eyebrow>
        <h1>{children}</h1>
        <p className="lead">{lead}</p>
        <div className="btn-row">
          <Button href={bouton.href} icone>{bouton.libelle}</Button>
        </div>
        <div className="hero-proof">
          {/* Le chiffre des acheteurs de murs vient du BO (`acheteurs_murs`) : rien d'affiché tant qu'il manque. */}
          {chiffres.acheteursMurs != null && (
            <Chiffre picto="reseau" valeur={nombre(chiffres.acheteursMurs)} libelle="acheteurs de murs commerciaux" />
          )}
          <Chiffre picto="best" valeur={`${PREUVES.noteGoogle}/5`} libelle={`sur Google, ${PREUVES.nbAvis} avis`} />
          <Chiffre picto="agenda" valeur="2018" libelle="nos premières ventes" />
        </div>
      </>
    </HeroMedia>
  );
}

/** Les ventes publiées qui sont des murs (Hagondange compris, MAV, 22/11/2026). */
export const estUneVenteDeMurs = (v: Vente) => estDesMurs(`${v.type ?? ""} ${v.titre ?? ""}`);
/**
 * Des murs, et non un immeuble de rapport ou mixte (MAV, 01/12/2026 : « qui ne concerne que les biens
 * commerciaux, entrepôts etc. ») : murs, local commercial ou d'activité, entrepôt, bureaux.
 */
export const estDesMurs = (texte: string) =>
  /murs|local d.activit|local commercial|entrep|bureau/i.test(texte) && !/mixte|de rapport/i.test(texte);

/** Le formulaire, en fin de page, comme sur Vendre et Estimer : un seul formulaire par page (§9). */
export function SectionEstimationMurs({ titre, texte, typeInitial }: {
  titre: ReactNode; texte: ReactNode;
  /** Le type déjà choisi dans le formulaire (`local-commercial`, `retail-park`, `entrepot`, `bureaux`). */
  typeInitial?: string;
}) {
  return (
    <section id="estimer" className="section section--noir section--ecran sec-formulaire">
      <FondPhoto image="/media/atouts/signature-dossier.webp" position="40% center" clair />
      <div className="container split">
        <Reveal>
          <Eyebrow bare>Première étape</Eyebrow>
          <h2>{titre}</h2>
          <p className="lead">{texte}</p>
          <div className="btn-row" style={{ marginTop: "var(--space-m)" }}>
            <Button href={SITE.telHref} variant="outline">Préférer le téléphone · {SITE.tel}</Button>
          </div>
        </Reveal>
        <EstimationForm formulaire="estimer" murs typeInitial={typeInitial} />
      </div>
    </section>
  );
}

/**
 * « Ce que recherchent nos investisseurs » (MAV, 30/12/2026 : « on a les recherches de beaucoup
 * d'invest et leurs retours »). Agrégats déposés par le BO dans `chiffres` : un type ne s'affiche
 * qu'à partir de 10 acheteurs. Section absente tant que rien n'est déposé.
 * Les motifs de refus ne s'affichent pas (MAV, 31/12/2026 : « c'est trop négatif ») : ils rangent
 * seulement les conseils de la section suivante (`ordonnerConseils`), à partir de 30 refus.
 */
const SEUIL_ACHETEURS = 10;
const SEUIL_REFUS = 30;
export const demandeVisible = (chiffres: Chiffres, types: TypeMurs[]) =>
  types.some((t) => (chiffres.demandeMurs[t].acheteurs ?? 0) >= SEUIL_ACHETEURS);
const TYPE_LIBELLE: Record<TypeMurs, { titre: string; cherchent: string; picto: keyof typeof PICTOS_MURS }> = {
  commerce: { titre: "Locaux commerciaux", cherchent: "cherchent un local commercial loué", picto: "boutique" },
  retail: { titre: "Retail parks", cherchent: "cherchent un local en retail park", picto: "retail" },
  activite: { titre: "Locaux d’activité et entrepôts", cherchent: "cherchent un local d’activité ou un entrepôt", picto: "entrepot" },
  bureaux: { titre: "Bureaux", cherchent: "cherchent des bureaux loués", picto: "bureaux" },
};
const pourcent = (x: number) => `${x.toLocaleString("fr-FR", { maximumFractionDigits: 1 })}\u00a0%`;
const montant = (x: number) =>
  x >= 1_000_000 ? `${(x / 1_000_000).toLocaleString("fr-FR", { maximumFractionDigits: 1 })}\u00a0M€` : `${nombre(Math.round(x / 1000) * 1000)}\u00a0€`;

export function SectionDemandeMurs({ chiffres, types, titre, fond = "section--creme" }: {
  chiffres: Chiffres; types: TypeMurs[]; titre: ReactNode; fond?: string;
}) {
  const montres = types.filter((t) => (chiffres.demandeMurs[t].acheteurs ?? 0) >= SEUIL_ACHETEURS);
  if (montres.length === 0) return null;
  return (
    <section className={`section ${fond}`}>
      <div className="container">
        <Reveal className="section__head tete-2col">
          <Eyebrow>Ce que recherchent nos investisseurs</Eyebrow>
          <h2>{titre}</h2>
          <p className="lead">Tirés des recherches en cours de nos acquéreurs, mises à jour chaque jour.</p>
        </Reveal>
        <div className={`grid grid--${montres.length >= 3 ? 3 : montres.length === 2 ? 2 : 1} grid--ligne-mob`}>
          {montres.map((t) => {
            const d = chiffres.demandeMurs[t];
            const l = TYPE_LIBELLE[t];
            return (
              <article key={t} className="card murs-carte murs-demande">
                <span className="card__picto">{PICTOS_MURS[l.picto]}</span>
                <h3>{l.titre}</h3>
                <p><strong className="murs-demande__chiffre">{nombre(d.acheteurs as number)}</strong> investisseurs {l.cherchent}.</p>
                {d.budgetMin != null && d.budgetMax != null && d.budgetMax > d.budgetMin ? (
                  <p>
                    Budgets : de {montant(d.budgetMin)} à {montant(d.budgetMax)}
                    {d.budgetMedian != null && <>, {montant(d.budgetMedian)} en médiane</>}.
                  </p>
                ) : (
                  d.budgetMedian != null && <p>Budget médian : {montant(d.budgetMedian)}.</p>
                )}
                {d.rendementMin != null && <p>Rendement : à partir de {pourcent(d.rendementMin)}.</p>}
              </article>
            );
          })}
        </div>
        <RelanceMurs />
      </div>
    </section>
  );
}

/**
 * Le bouton de fin de section (MAV, 31/12/2026 : « Oui bouton fin de section », comme sur la page
 * Paris) : il mène au formulaire de la même page. Au téléphone, la pilule fixe le remplace
 * (`double-fixe`, posé par `BoutonFixeMobile` sur tout bouton qui mène au même endroit qu'elle).
 */
export function RelanceMurs({ href = "#estimer", libelle = "Estimer mes murs" }: { href?: string; libelle?: string }) {
  return (
    <div className="btn-row murs-relance">
      <Button href={href}>{libelle}</Button>
    </div>
  );
}

/**
 * Ce sont des conseils au propriétaire pour anticiper sa vente (bail, loyer, travaux), pas la préparation
 * du dossier, qui est notre travail (MAV, 31/12/2026 : « le dossier c'est nous, préparer c'est eux »).
 * Les conseils qui suivent les recherches (MAV, 31/12/2026 : « non pas des freins à la vente mais des
 * astuces pour les anticiper avec les solutions qui peuvent permettre aux proprios d'avoir plus
 * d'acquéreurs et donc plus d'offres »). Une carte peut porter le motif de refus qu'elle prévient :
 * quand le BO a déposé au moins 30 refus pour ces types, ces cartes passent dans l'ordre des refus
 * les plus fréquents, les autres gardent leur place. Aucun chiffre de refus à l'écran.
 */
export type ConseilMurs = { picto: keyof typeof PICTOS_MURS; titre: string; texte: ReactNode; motif?: MotifRefusMurs };
export function ordonnerConseils(cartes: ConseilMurs[], chiffres: Chiffres, types: TypeMurs[]): ConseilMurs[] {
  const part: Partial<Record<MotifRefusMurs, number>> = {};
  let total = 0;
  for (const t of types) {
    const d = chiffres.demandeMurs[t];
    total += d.refusTotal ?? 0;
    for (const r of d.refus) part[r.motif] = (part[r.motif] ?? 0) + r.part * (d.refusTotal ?? 0);
  }
  if (total < SEUIL_REFUS) return cartes;
  const avecMotif = cartes.filter((c) => c.motif).sort((a, b) => (part[b.motif!] ?? 0) - (part[a.motif!] ?? 0));
  let i = 0;
  return cartes.map((c) => (c.motif ? avecMotif[i++] : c));
}

export function SectionConseilsMurs({ surtitre = "Nos conseils", titre, lead, cartes, colonnes, fond, exemple }: {
  surtitre?: string; titre: ReactNode; lead?: ReactNode; cartes: ConseilMurs[]; colonnes: 2 | 3 | 4; fond: string;
  /** Un cas réel sous les cartes (MAV, 31/12/2026 : l'exemple du blog, le bail renégocié avant la vente). */
  exemple?: ReactNode;
}) {
  return (
    <section className={`section ${fond}`}>
      <div className="container">
        <Reveal className="section__head tete-2col">
          <Eyebrow>{surtitre}</Eyebrow>
          <h2>{titre}</h2>
          {lead && <p className="lead">{lead}</p>}
        </Reveal>
        <div className={`grid grid--${colonnes} grid--ligne-mob`}>
          {cartes.map((c) => (
            <CarteMurs key={c.titre} picto={PICTOS_MURS[c.picto]} titre={c.titre}>{c.texte}</CarteMurs>
          ))}
        </div>
        {exemple && <p className="murs-note">{exemple}</p>}
        <RelanceMurs />
      </div>
    </section>
  );
}

/** « Comment nous vendons », commun à la page mère et aux pages Vendre : texte propre, ventes de murs publiées. */
export function SectionVenteMurs({ titre, texte, ventes }: { titre: ReactNode; texte: ReactNode; ventes: Vente[] }) {
  return (
    <section className="section section--noir paris-ventes-sec region-sec--noir">
      <div className="container">
        <Reveal className="section__head tete-2col">
          <Eyebrow>Comment nous vendons</Eyebrow>
          <h2>{titre}</h2>
          <p className="lead">{texte}</p>
        </Reveal>
        {ventes.length > 0 && (
          <LigneDefilante marches className="paris-ventes-ligne">
            {ventes.map((v) => (
              <article key={v.id} className="vente">
                <CarteVente v={v} />
              </article>
            ))}
          </LigneDefilante>
        )}
        <div className="btn-row" style={{ marginTop: "var(--space-m)" }}>
          <Button href="#estimer">Estimer mes murs</Button>
          <Button href="/murs-commerciaux/biens-vendus/" variant="outline">Voir nos murs vendus</Button>
        </div>
      </div>
    </section>
  );
}
