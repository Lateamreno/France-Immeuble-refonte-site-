import type { Metadata } from "next";
import { Eyebrow } from "@/components/Eyebrow";
import { Reveal } from "@/components/Reveal";
import { SectionFaq, type QR } from "@/components/SectionFaq";
import { BoutonFixeMobile } from "@/components/BoutonFixeMobile";
import { CarteMurs, HeroMurs, PICTOS_MURS, SectionDemandeMurs, SectionEstimationMurs, SectionVenteMurs, estUneVenteDeMurs } from "@/components/murs/communs";
import { ventes as lesVentes } from "@/lib/biens";
import { chiffres as lesChiffres } from "@/lib/chiffres";

/**
 * /murs-commerciaux/ : la page mère de la section (MAV, 20 et 22/11/2026). Elle vise « murs
 * commerciaux » et « vendre des murs commerciaux » ; « local commercial » aura sa propre page.
 * Sur l'aperçu seulement (MAV, 23/11/2026 : « pour l'instant juste en preview ») : hors index et
 * hors sitemap jusqu'à son accord.
 */
export const metadata: Metadata = {
  /* Audit GEO de Referencia (11/12/2026) : ni ChatGPT ni Gemini ne citaient l'agence sur « murs
     commerciaux loués en Île-de-France ». La zone entre dans le title et la description. */
  title: { absolute: "Vendre des murs commerciaux loués à Paris et en Île-de-France" },
  description:
    "Local commercial en pied d’immeuble, en retail park ou local d’activité, loué : nous vendons vos murs sans annonce aux investisseurs qui les recherchent.",
  robots: { index: false, follow: false },
};

const FAQ: QR[] = [
  {
    question: "Pourquoi êtes-vous spécialisés dans les murs loués ?",
    texte:
      "Parce que nos acheteurs sont des investisseurs. Ils achètent un loyer : celui que paie votre locataire, et la confiance qu’ils peuvent avoir dans ce loyer. Nous connaissons leurs recherches (villes, montants, types de locataires, rendements demandés) et ce qu’ils ont répondu aux dossiers que nous leur avons envoyés. C’est ce qui nous permet d’estimer vos murs comme eux et de les présenter d’emblée à ceux qui les achèteront.",
  },
  {
    question: "Quelle agence pour vendre des murs commerciaux loués en Île-de-France ?",
    texte:
      "Une agence qui connaît les investisseurs en murs. France Immeuble vend des immeubles et des murs commerciaux à Paris et en Île-de-France depuis 2018. Nous estimons vos murs comme un investisseur le fait : le loyer, le bail, le locataire et l’emplacement. Puis nous les présentons sans annonce aux investisseurs de notre base qui cherchent des commerces, des bureaux ou des entrepôts loués. Votre locataire n’apprend pas la vente par une annonce : il reçoit l’offre au moment prévu par la loi. L’estimation est gratuite et confidentielle.",
  },
  {
    question: "Faut-il proposer les murs à son locataire avant de les vendre ?",
    texte:
      "Le plus souvent, oui. Le locataire d’un local commercial a un droit de préférence quand le propriétaire vend le local seul : il doit recevoir l’offre en premier, au prix et aux conditions de la vente. Il y a des exceptions, par exemple la vente de l’immeuble entier. Nous préparons cette étape avec votre notaire.",
  },
  {
    question: "Comment se calcule le prix de murs commerciaux ?",
    texte:
      "Le prix part du loyer annuel, hors charges et hors taxes, et du rendement que les investisseurs demandent pour ce local. Ce rendement dépend de la ville et de la rue, du locataire, du bail (durée restante, loyer face au marché, taxe foncière refacturée ou non) et du local lui-même. Par exemple, un loyer de 60 000 € par an vendu sur un rendement de 5 % donne un prix de 1,2 M€, hors frais de notaire.",
  },
  {
    question: "Vendez-vous aussi des murs libres ?",
    texte:
      "Oui. Un local libre s’estime sur sa valeur locative, c’est-à-dire le loyer qu’il obtiendrait aujourd’hui dans sa rue. Nous le vendons libre à des investisseurs qui le loueront eux-mêmes. Le prix tient compte du temps et du coût de la mise en location.",
  },
];

export default async function MursCommerciaux() {
  const [toutes, ch] = await Promise.all([lesVentes(), lesChiffres()]);
  const ventesMurs = toutes.filter(estUneVenteDeMurs).slice(0, 3);
  return (
    <>
      <HeroMurs
        surtitre="Murs commerciaux"
        chiffres={ch}
        lead={
          <>
            Notre spécialité : les murs loués. Local commercial en pied d’immeuble, local en retail park ou local
            d’activité : nos acheteurs sont des investisseurs, nous savons ce qu’ils cherchent et ce qui les fait
            renoncer. Nous vendons vos murs sans annonce, au rendement qu’ils acceptent.
          </>
        }
      >
        Vendre vos <span className="accent">murs commerciaux loués</span> au bon investisseur
      </HeroMurs>

      <section className="section section--noir-2">
        <div className="container">
          <Reveal className="section__head tete-2col">
            <Eyebrow>Ce que nous vendons</Eyebrow>
            <h2>Quatre types de murs, <span className="accent">chacun ses investisseurs</span></h2>
            <p className="lead">
              Nos acheteurs achètent un loyer. Ils regardent l’emplacement, le locataire et la durée du bail
              avant la surface.
            </p>
          </Reveal>
          {/* MAV, 24/11/2026 : bureaux ajoutés et centrés sur Paris ; le retail park est un ensemble, on y vend un local. */}
          <div className="grid grid--4 grid--ligne-mob">
            <CarteMurs picto={PICTOS_MURS.boutique} titre="Local commercial"
              lien={{ href: "/murs-commerciaux/local-commercial/", libelle: "Vendre un local commercial" }}>
              Boutique, restaurant ou agence en pied d’immeuble, louée à un commerçant ou à une grande
              enseigne, à Paris, en Île-de-France et dans les grandes villes.
            </CarteMurs>
            <CarteMurs picto={PICTOS_MURS.retail} titre="Local en retail park"
              lien={{ href: "/murs-commerciaux/retail-park/", libelle: "Vendre un local en retail park" }}>
              Une moyenne surface dans un ensemble commercial, louée de préférence à une grande
              enseigne.
            </CarteMurs>
            <CarteMurs picto={PICTOS_MURS.entrepot} titre="Local d’activité et entrepôt"
              lien={{ href: "/murs-commerciaux/entrepot/", libelle: "Vendre un local d’activité" }}>
              Loué à des artisans et des PME, ou à une grande société industrielle : chacun a ses
              acheteurs.
            </CarteMurs>
            <CarteMurs picto={PICTOS_MURS.bureaux} titre="Immeuble de bureaux"
              lien={{ href: "/murs-commerciaux/immeuble-de-bureaux/", libelle: "Vendre un immeuble de bureaux" }}>
              Entier à Paris, ou à transformer en hôtel ou en logements. Ailleurs, loué à une grande
              société sur un bail ferme.
            </CarteMurs>
          </div>
        </div>
      </section>

      <SectionDemandeMurs
        chiffres={ch}
        types={["commerce", "retail", "activite"]}
        fond="section--noir"
        titre={<>Ce qu’ils recherchent, <span className="accent">et ce qui les fait renoncer</span></>}
      />

      <section className="section section--creme">
        <div className="container">
          <Reveal className="section__head tete-2col">
            <Eyebrow>Comment nous estimons</Eyebrow>
            <h2>La valeur de vos murs, <span className="accent">lue comme un investisseur</span></h2>
            <p className="lead">
              Un local commercial se vend sur son loyer et sur la confiance qu’on a dans ce loyer. Nous
              regardons quatre choses.
            </p>
          </Reveal>
          <div className="grid grid--2 grid--ligne-mob">
            <CarteMurs picto={PICTOS_MURS.rue} titre="L’emplacement">
              La rue, son passage, les enseignes voisines et la commercialité du quartier.
            </CarteMurs>
            <CarteMurs picto={PICTOS_MURS.bail} titre="Le locataire et le bail">
              L’activité, l’ancienneté, la durée restante, le loyer face au marché, la taxe foncière
              refacturée ou non.
            </CarteMurs>
            <CarteMurs picto={PICTOS_MURS.local} titre="Le local">
              Le linéaire de vitrine, le rez-de-chaussée et le sous-sol, l’extraction, la réserve, le
              classement ERP.
            </CarteMurs>
            <CarteMurs picto={PICTOS_MURS.rendement} titre="Le rendement attendu">
              Celui que les investisseurs demandent dans votre ville, pour ce locataire et ce bail. Un local
              libre s’estime sur sa valeur locative.
            </CarteMurs>
          </div>
        </div>
      </section>

      <SectionVenteMurs
        ventes={ventesMurs}
        titre={<>Vendus <span className="accent">sans annonce</span>, à des investisseurs</>}
        texte="Votre local n’est pas mis en ligne. Nous l’envoyons aux acheteurs dont la recherche correspond, avec un dossier complet : bail, loyers, taxe foncière, diagnostics. Votre locataire n’apprend pas la vente par une annonce."
      />

      <SectionEstimationMurs
        titre={<>Obtenez votre <span className="accent">estimation gratuite</span></>}
        texte="L’adresse, le loyer et le bail suffisent pour lancer l’estimation de vos murs. Elle est gratuite et confidentielle."
      />

      <SectionFaq items={FAQ} titre={<>Vendre des murs commerciaux : <span className="accent">vos questions</span></>} />

      <BoutonFixeMobile href="#estimer" libelle="Estimer mes murs" cible="estimer" />
    </>
  );
}
