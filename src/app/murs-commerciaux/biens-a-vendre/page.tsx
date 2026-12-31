import type { Metadata } from "next";
import { Eyebrow } from "@/components/Eyebrow";
import { Reveal } from "@/components/Reveal";
import { CarteBien } from "@/components/CarteBien";
import { BoutonFixeMobile } from "@/components/BoutonFixeMobile";
import { CarteOffMarket, MURS_DESTINATIONS } from "@/components/biens/CarteOffMarket";
import { MesureImpressions } from "@/components/biens/MesureAnnonces";
import { RechercheForm } from "@/components/RechercheForm";
import { HeroMurs, RelanceMurs, estDesMurs } from "@/components/murs/communs";
import { biensAVendre } from "@/lib/biens";
import { chiffres as lesChiffres } from "@/lib/chiffres";

/**
 * /murs-commerciaux/biens-a-vendre/ : les annonces du BO qui sont des murs (MAV, 01/12/2026), les mêmes
 * fiches que dans /immeubles-a-vendre/, filtrées sur leur type. La vignette off-market d'abord, sans
 * chiffre : le BO ne compte pas l'off-market par type de bien. Hors index tant qu'elle est vide.
 */
/** Ouverte à Google seulement quand au moins un bien y est en vente : vide, la page n'apprend rien à personne. */
export async function generateMetadata(): Promise<Metadata> {
  const vide = (await biensAVendre()).filter((b) => estDesMurs(b.type)).length === 0;
  return {
    title: "Murs commerciaux à vendre",
    description: "Locaux commerciaux, entrepôts et bureaux loués à vendre, et nos murs off-market réservés aux investisseurs qui ont déposé leur recherche.",
    alternates: { canonical: "https://www.france-immeuble.fr/murs-commerciaux/biens-a-vendre/" },
    ...(vide ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function MursAVendre() {
  const [biens, ch] = await Promise.all([biensAVendre(), lesChiffres()]);
  const murs = biens.filter((b) => estDesMurs(b.type)).sort((a, b) => b.prixHai - a.prixHai);
  return (
    <>
      <HeroMurs
        surtitre="Nos biens · murs à vendre"
        chiffres={ch}
        bouton={{ href: "#deposer", libelle: "Déposer ma recherche" }}
        lead={<>Locaux commerciaux, entrepôts et bureaux loués, à vendre en ce moment. La plupart de nos murs sont présentés hors annonce, aux investisseurs qui ont déposé leur recherche.</>}
      >
        Nos <span className="accent">murs commerciaux</span> à vendre
      </HeroMurs>

      <section className="section section--noir-2">
        <div className="container">
          <Reveal className="section__head tete-2col">
            <Eyebrow>En vente en ce moment</Eyebrow>
            <h2>{murs.length > 0 ? <>{murs.length} {murs.length > 1 ? "biens" : "bien"} en annonce, <span className="accent">le reste hors annonce</span></> : <>Nos murs sont <span className="accent">hors annonce</span> en ce moment</>}</h2>
            <p className="lead">
              {murs.length > 0
                ? "Les autres sont réservés aux investisseurs qui ont déposé leur recherche : ils reçoivent le dossier complet avant toute diffusion."
                : "Aucun de nos murs n’est en annonce aujourd’hui. Déposez votre recherche pour recevoir ceux qui vous correspondent, dès qu’ils arrivent."}
            </p>
          </Reveal>
          <ul className="biens-liste biens-liste--resultats">
            <li className="li-offmarket"><CarteOffMarket nombre={0} murs /></li>
            {murs.map((b, i) => <li key={b.id}><CarteBien b={b} rang={i} /></li>)}
          </ul>
          <MesureImpressions biens={murs.map((b) => b.id)} />
          <RelanceMurs href="#deposer" libelle="Déposer ma recherche" />
        </div>
      </section>

      <section id="deposer" className="section section--noir-3 recherche-sec">
        <div className="container split">
          <Reveal className="split__aside">
            <Eyebrow>Recevez nos murs en exclusivité</Eyebrow>
            <h2>Déposer ma <span className="accent">recherche</span></h2>
            <p className="lead" style={{ marginTop: "var(--space-s)" }}>
              Ville, budget, type de murs et rendement visé : vous recevez les dossiers qui vous
              correspondent avant leur diffusion.
            </p>
          </Reveal>
          <Reveal>
            <RechercheForm destinations={MURS_DESTINATIONS} />
          </Reveal>
        </div>
      </section>

      <BoutonFixeMobile href="#deposer" libelle="Déposer ma recherche" cible="deposer" />
    </>
  );
}
