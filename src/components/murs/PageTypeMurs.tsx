import type { ReactNode } from "react";
import { Eyebrow } from "@/components/Eyebrow";
import { Reveal } from "@/components/Reveal";
import { SectionFaq, type QR } from "@/components/SectionFaq";
import { BoutonFixeMobile } from "@/components/BoutonFixeMobile";
import { CarteMurs, HeroMurs, PICTOS_MURS, RelanceMurs, SectionConseilsMurs, SectionDemandeMurs, SectionEstimationMurs, SectionVenteMurs, demandeVisible, estUneVenteDeMurs, ordonnerConseils, type ConseilMurs, type PhotoMurs } from "./communs";
import { ventes as lesVentes } from "@/lib/biens";
import { chiffres as lesChiffres, type TypeMurs } from "@/lib/chiffres";

/**
 * Gabarit des pages filles des murs commerciaux (MAV, 01/12/2026 : « Tu peux construire les pages je
 * modifierai au besoin »). Un même ordre pour être simple à lire, un contenu propre à chaque page
 * (`src/lib/murs-pages.tsx`) : Google ne doit pas y voir des pages copiées. Ouvertes à Google le 31/12/2026 (MAV).
 */
export type CarteDef = { picto: keyof typeof PICTOS_MURS; titre: string; texte: ReactNode };
export type SectionDef = {
  surtitre: string;
  titre: ReactNode;
  lead?: ReactNode;
  cartes: CarteDef[];
  colonnes: 2 | 3 | 4;
  /** Une phrase sous les cartes : un avertissement, une précision. */
  note?: ReactNode;
};
export type PageMursDef = {
  metaTitre: string;
  metaDesc: string;
  surtitre: string;
  h1: ReactNode;
  lead: ReactNode;
  /** Le type déjà choisi dans le formulaire. */
  type: string;
  sections: SectionDef[];
  /** Le type d'actif dans les recherches de nos investisseurs (bloc « Ce que recherchent nos investisseurs »). */
  demande?: { type: TypeMurs; titre: ReactNode };
  /** Les conseils pour attirer plus d'acquéreurs, juste après les recherches. */
  conseils?: { titre: ReactNode; lead?: ReactNode; cartes: ConseilMurs[]; colonnes: 2 | 3 | 4; exemple?: ReactNode };
  /** Pages Vendre : « Comment nous vendons », avec nos ventes de murs. */
  vente?: { titre: ReactNode; texte: string };
  formTitre: ReactNode;
  formTexte: string;
  faqTitre: ReactNode;
  faq: QR[];
};

const FONDS = ["section--noir-2", "section--creme", "section--noir-2", "section--creme"];

export async function PageTypeMurs({ p }: { p: PageMursDef }) {
  const [toutes, ch] = await Promise.all([p.vente ? lesVentes() : Promise.resolve([]), lesChiffres()]);
  const ventesMurs = toutes.filter(estUneVenteDeMurs).slice(0, 3);
  /* Les fonds alternent d'une section à l'autre, que le bloc des recherches soit affiché ou non. */
  const autre = (f: string) => (f === "section--creme" ? "section--noir-2" : "section--creme");
  const fondDerniere = FONDS[(p.sections.length - 1) % FONDS.length];
  const avecDemande = !!p.demande && demandeVisible(ch, [p.demande.type]);
  const fondDemande = autre(fondDerniere);
  const fondConseils = autre(avecDemande ? fondDemande : fondDerniere);
  return (
    <>
      <HeroMurs surtitre={p.surtitre} chiffres={ch} lead={p.lead} photo={p.type as PhotoMurs}>{p.h1}</HeroMurs>

      {p.sections.map((s, i) => (
        <section key={i} className={`section ${FONDS[i % FONDS.length]}`}>
          <div className="container">
            <Reveal className="section__head tete-2col">
              <Eyebrow>{s.surtitre}</Eyebrow>
              <h2>{s.titre}</h2>
              {s.lead && <p className="lead">{s.lead}</p>}
            </Reveal>
            <div className={`grid grid--${s.colonnes} grid--ligne-mob`}>
              {s.cartes.map((c) => (
                <CarteMurs key={c.titre} picto={PICTOS_MURS[c.picto]} titre={c.titre}>{c.texte}</CarteMurs>
              ))}
            </div>
            {s.note && <p className="murs-note">{s.note}</p>}
            <RelanceMurs />
          </div>
        </section>
      ))}

      {p.demande && (
        <SectionDemandeMurs
          chiffres={ch}
          types={[p.demande.type]}
          titre={p.demande.titre}
          fond={fondDemande}
        />
      )}

      {p.conseils && (
        <SectionConseilsMurs
          titre={p.conseils.titre}
          lead={p.conseils.lead}
          colonnes={p.conseils.colonnes}
          exemple={p.conseils.exemple}
          cartes={p.demande ? ordonnerConseils(p.conseils.cartes, ch, [p.demande.type]) : p.conseils.cartes}
          fond={fondConseils}
        />
      )}

      {p.vente && <SectionVenteMurs ventes={ventesMurs} titre={p.vente.titre} texte={p.vente.texte} />}

      <SectionEstimationMurs titre={p.formTitre} texte={p.formTexte} typeInitial={p.type} />

      <SectionFaq items={p.faq} titre={p.faqTitre} />

      <BoutonFixeMobile href="#estimer" libelle="Estimer mes murs" cible="estimer" />
    </>
  );
}
