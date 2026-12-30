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
 * Briques de la section des murs commerciaux (MAV, 20, 22 et 23/11/2026). Sur l'aperçu seulement :
 * pages hors index, hors sitemap, en attente de l'accord de MAV pour la production.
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
 * « Ce que cherchent nos investisseurs » (MAV, 30/12/2026 : « on a les recherches de beaucoup
 * d'invest et leurs retours »). Agrégats déposés par le BO dans `chiffres` : un type ne s'affiche
 * qu'à partir de 10 acheteurs, ses motifs de refus qu'à partir de 30 refus sur douze mois, pour ne
 * pas tirer de conclusion d'une poignée de cas. Section absente tant que rien n'est déposé.
 */
const SEUIL_ACHETEURS = 10;
const SEUIL_REFUS = 30;
const TYPE_LIBELLE: Record<TypeMurs, { titre: string; cherchent: string; picto: keyof typeof PICTOS_MURS }> = {
  commerce: { titre: "Locaux commerciaux", cherchent: "cherchent un local commercial loué", picto: "boutique" },
  retail: { titre: "Retail parks", cherchent: "cherchent un local en retail park", picto: "retail" },
  activite: { titre: "Locaux d’activité et entrepôts", cherchent: "cherchent un local d’activité ou un entrepôt", picto: "entrepot" },
  bureaux: { titre: "Bureaux", cherchent: "cherchent des bureaux loués", picto: "bureaux" },
};
const MOTIF_LIBELLE: Record<MotifRefusMurs, string> = {
  prix: "le prix demandé",
  rendement: "un rendement trop bas",
  emplacement: "l’emplacement",
  locataire: "le locataire",
  bail: "le bail (durée, loyer)",
  travaux: "des travaux à prévoir",
  taille: "la taille ou le montant",
};
const pourcent = (x: number) => `${x.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} %`;
const montant = (x: number) =>
  x >= 1_000_000 ? `${(x / 1_000_000).toLocaleString("fr-FR", { maximumFractionDigits: 1 })} M€` : `${nombre(Math.round(x / 1000) * 1000)} €`;

export function SectionDemandeMurs({ chiffres, types, titre, fond = "section--creme" }: {
  chiffres: Chiffres; types: TypeMurs[]; titre: ReactNode; fond?: string;
}) {
  const montres = types.filter((t) => (chiffres.demandeMurs[t].acheteurs ?? 0) >= SEUIL_ACHETEURS);
  if (montres.length === 0) return null;
  return (
    <section className={`section ${fond}`}>
      <div className="container">
        <Reveal className="section__head tete-2col">
          <Eyebrow>Ce que cherchent nos investisseurs</Eyebrow>
          <h2>{titre}</h2>
          <p className="lead">
            Tirés des recherches actives de nos acquéreurs et de leurs réponses aux dossiers que nous leur avons envoyés
            depuis un an.
          </p>
        </Reveal>
        <div className={`grid grid--${montres.length >= 3 ? 3 : montres.length === 2 ? 2 : 1} grid--ligne-mob`}>
          {montres.map((t) => {
            const d = chiffres.demandeMurs[t];
            const l = TYPE_LIBELLE[t];
            const refus = (d.refusTotal ?? 0) >= SEUIL_REFUS ? d.refus.slice(0, 3) : [];
            return (
              <article key={t} className="card murs-carte murs-demande">
                <span className="card__picto">{PICTOS_MURS[l.picto]}</span>
                <h3>{l.titre}</h3>
                <p><strong className="murs-demande__chiffre">{nombre(d.acheteurs as number)}</strong> investisseurs {l.cherchent}.</p>
                {d.rendementMin != null && <p>Rendement minimum demandé : {pourcent(d.rendementMin)} en médiane.</p>}
                {d.budgetMedian != null && <p>Budget médian : {montant(d.budgetMedian)}.</p>}
                {refus.length > 0 && (
                  <p>
                    Quand ils refusent un dossier, c’est d’abord pour{" "}
                    {refus.map((r, i) => (
                      <span key={r.motif}>{i > 0 && (i === refus.length - 1 ? " et " : ", ")}{MOTIF_LIBELLE[r.motif]} ({pourcent(r.part)})</span>
                    ))}.
                  </p>
                )}
              </article>
            );
          })}
        </div>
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
          <Button href="/murs-commerciaux/biens-vendus/" variant="outline">Voir nos murs vendus</Button>
        </div>
      </div>
    </section>
  );
}
