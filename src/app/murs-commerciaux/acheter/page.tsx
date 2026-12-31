import type { Metadata } from "next";
import { Eyebrow } from "@/components/Eyebrow";
import { Reveal } from "@/components/Reveal";
import { CarteBien } from "@/components/CarteBien";
import { LigneDefilante } from "@/components/LigneDefilante";
import { BoutonFixeMobile } from "@/components/BoutonFixeMobile";
import { SectionFaq, type QR } from "@/components/SectionFaq";
import { RechercheForm } from "@/components/RechercheForm";
import { CarteOffMarket, MURS_DESTINATIONS } from "@/components/biens/CarteOffMarket";
import { MesureImpressions } from "@/components/biens/MesureAnnonces";
import { CarteMurs, HeroMurs, PICTOS_MURS, RelanceMurs, estDesMurs } from "@/components/murs/communs";
import { biensAVendre } from "@/lib/biens";
import { chiffres as lesChiffres } from "@/lib/chiffres";

/**
 * /murs-commerciaux/acheter/ : acheter des murs commerciaux loués (MAV, 01/12/2026 : « acheter des
 * commerces loués ou murs de boutique […] un texte un peu comme la page acheter avec les off-market que
 * nous avons actuellement cachés, le lien pour créer une recherche »). Le dépôt de recherche arrive avec
 * Commerce, Bureau et Logistique déjà cochés, les destinations du BO. Ouverte à Google le 31/12/2026 (MAV).
 */
export const metadata: Metadata = {
  title: "Acheter des murs commerciaux loués",
  description: "Murs de boutique, locaux en retail park, entrepôts et bureaux loués : déposez votre recherche et recevez nos dossiers avant leur diffusion.",
  alternates: { canonical: "https://www.france-immeuble.fr/murs-commerciaux/acheter/" },
};

const FAQ: QR[] = [
  {
    question: "Pourquoi acheter des murs commerciaux loués ?",
    texte: "Pour un loyer souvent plus élevé qu’en habitation, payé par une entreprise, sur un bail long. Le bail commercial laisse en général au locataire une partie des charges et, souvent, la taxe foncière. Le risque tient au locataire et à l’emplacement : c’est ce que nous regardons d’abord pour vous.",
  },
  {
    question: "Quel rendement attendre de murs commerciaux ?",
    texte: "Il dépend de la ville, de la rue, du locataire et de la durée du bail. Une boutique dans une très bonne rue se vend sur un rendement bas, un local loué à un commerçant indépendant dans une rue moyenne sur un rendement plus haut. Chaque dossier que nous envoyons donne le loyer, les charges refacturées et le rendement.",
  },
  {
    question: "Comment recevoir les murs vendus hors annonce ?",
    texte: "Déposez votre recherche : villes, budget, type de murs et rendement visé. Quand des murs y correspondent, vous recevez le dossier complet parmi les premiers : bail, loyers, taxe foncière, diagnostics et état du local.",
  },
];

export default async function AcheterDesMurs() {
  const [biens, ch] = await Promise.all([biensAVendre(), lesChiffres()]);
  const murs = biens.filter((b) => estDesMurs(b.type)).sort((a, b) => b.prixHai - a.prixHai).slice(0, 8);
  return (
    <>
      <HeroMurs
        surtitre="Acheter des murs commerciaux"
        chiffres={ch}
        bouton={{ href: "#deposer", libelle: "Déposer ma recherche" }}
        lead={<>Murs de boutique, locaux en retail park, entrepôts et immeubles de bureaux loués : déposez votre recherche et recevez nos dossiers avant leur diffusion, y compris ceux qui ne sont jamais publiés.</>}
      >
        Acheter des <span className="accent">murs commerciaux loués</span>
      </HeroMurs>

      <section className="section section--noir-2">
        <div className="container">
          <Reveal className="section__head tete-2col">
            <Eyebrow>Ce que nous vendons</Eyebrow>
            <h2>Quatre types de murs, <span className="accent">loués ou à louer</span></h2>
            <p className="lead">Nos vendeurs nous confient des murs que nous présentons d’abord aux investisseurs de notre fichier.</p>
          </Reveal>
          <div className="grid grid--4 grid--ligne-mob">
            <CarteMurs picto={PICTOS_MURS.boutique} titre="Murs de boutique">
              En centre-ville et dans les rues commerçantes, loués à des enseignes ou à des commerçants indépendants.
            </CarteMurs>
            <CarteMurs picto={PICTOS_MURS.retail} titre="Locaux en retail park">
              Une moyenne surface louée à une enseigne, plusieurs lots, parfois un parc entier.
            </CarteMurs>
            <CarteMurs picto={PICTOS_MURS.entrepot} titre="Entrepôts et locaux d’activité">
              De petits locaux loués à des artisans, ou de grands bâtiments loués à des sociétés industrielles et logistiques.
            </CarteMurs>
            <CarteMurs picto={PICTOS_MURS.bureaux} titre="Immeubles de bureaux">
              À Paris surtout, et ailleurs loués à de grandes sociétés, idéalement sur des baux fermes.
            </CarteMurs>
          </div>
          <RelanceMurs href="#deposer" libelle="Déposer ma recherche" />
        </div>
      </section>

      <section className="section section--creme">
        <div className="container">
          <Reveal className="section__head tete-2col">
            <Eyebrow>Comment ça marche</Eyebrow>
            <h2>Vous ne recevez que <span className="accent">ce qui vous correspond</span></h2>
          </Reveal>
          <div className="grid grid--3 grid--ligne-mob">
            <CarteMurs picto={PICTOS_MURS.rue} titre="Vous déposez vos critères">
              Villes, budget, type de murs, rendement visé. Plus c’est précis, moins vous recevez de dossiers inutiles.
            </CarteMurs>
            <CarteMurs picto={PICTOS_MURS.locataire} titre="Nous filtrons pour vous">
              Quand des murs nous sont confiés, nous regardons s’ils correspondent à votre recherche. Si oui, vous les recevez parmi les premiers.
            </CarteMurs>
            <CarteMurs picto={PICTOS_MURS.bail} titre="Vous recevez le dossier complet">
              Bail et avenants, loyers, charges et taxe foncière refacturées, diagnostics, état du local : de quoi décider vite.
            </CarteMurs>
          </div>
          <RelanceMurs href="#deposer" libelle="Déposer ma recherche" />
        </div>
      </section>

      <section className="section section--noir est-sombre biens-ligne-sec">
        <div className="container">
          <div className="section__head">
            <Eyebrow>En vente en ce moment</Eyebrow>
            <h2>Nos murs commerciaux <span className="accent">à vendre</span></h2>
            <p className="lead">
              {murs.length > 0
                ? "Une partie de nos murs est en annonce. Les autres sont réservés aux investisseurs qui ont déposé leur recherche."
                : "Nos murs sont hors annonce en ce moment : ils sont réservés aux investisseurs qui ont déposé leur recherche."}
            </p>
          </div>
          <LigneDefilante className="biens-ligne" marches>
            <CarteOffMarket nombre={0} murs />
            {murs.map((b, i) => <CarteBien key={b.id} b={b} rang={i + 3} />)}
          </LigneDefilante>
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
              Être peu nombreux à voir des murs, c’est une vente discrète et courte. Le vendeur choisit
              vite parmi les offres reçues : les premiers à recevoir le dossier ont l’avantage.
            </p>
          </Reveal>
          <Reveal>
            <RechercheForm destinations={MURS_DESTINATIONS} />
          </Reveal>
        </div>
      </section>

      <SectionFaq items={FAQ} titre={<>Acheter des murs commerciaux : <span className="accent">vos questions</span></>} />

      <BoutonFixeMobile href="#deposer" libelle="Déposer ma recherche" cible="deposer" />
    </>
  );
}
