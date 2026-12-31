import type { Metadata } from "next";
import { Eyebrow } from "@/components/Eyebrow";
import { Reveal } from "@/components/Reveal";
import { SectionFaq, type QR } from "@/components/SectionFaq";
import { BoutonFixeMobile } from "@/components/BoutonFixeMobile";
import { CarteMurs, HeroMurs, PICTOS_MURS, RelanceMurs, SectionConseilsMurs, SectionDemandeMurs, SectionEstimationMurs, SectionVenteMurs, estUneVenteDeMurs, ordonnerConseils, type ConseilMurs } from "@/components/murs/communs";
import { ventes as lesVentes } from "@/lib/biens";
import { chiffres as lesChiffres, type TypeMurs } from "@/lib/chiffres";

/**
 * /murs-commerciaux/ : la page mère de la section (MAV, 20 et 22/11/2026). Elle vise « murs
 * commerciaux » et « vendre des murs commerciaux » ; « local commercial » aura sa propre page.
 * Ouverte à Google et au sitemap le 31/12/2026 (MAV : « enlève le no index sur les pages »).
 */
export const metadata: Metadata = {
  /* Audit GEO de Referencia (11/12/2026) : ni ChatGPT ni Gemini ne citaient l'agence sur « murs
     commerciaux loués en Île-de-France ». La zone entre dans le title et la description. */
  title: { absolute: "Vendre des murs commerciaux loués à Paris et en Île-de-France" },
  description:
    "Local commercial en pied d’immeuble, en retail park ou local d’activité, loué : spécialisés dans l’investissement, nous vendons vos murs au meilleur prix.",
  alternates: { canonical: "https://www.france-immeuble.fr/murs-commerciaux/" },
};

const FAQ: QR[] = [
  {
    question: "Pourquoi êtes-vous spécialisés dans les murs loués ?",
    texte:
      "Parce que nous sommes spécialisés dans l’immobilier d’investissement. Nous ne louons pas de locaux et nous ne cherchons pas d’utilisateurs : notre réseau ne compte que des investisseurs, du particulier aux institutionnels. Ils achètent un loyer, et la confiance qu’ils peuvent avoir dans ce loyer. Nous connaissons leurs recherches : villes, montants, types de locataires, rendements demandés. C’est ce qui nous permet d’estimer vos murs à leur juste valeur, de bien les présenter et de les vendre à celui qui fait la meilleure offre.",
  },
  {
    question: "Quelle agence pour vendre des murs commerciaux loués en Île-de-France ?",
    texte:
      "Une agence spécialisée dans l’investissement. France Immeuble vend des immeubles de rapport et des murs commerciaux loués à Paris et en Île-de-France depuis 2018. Cette spécialité veut dire trois choses : nous savons estimer vos murs (le loyer, le bail, le locataire, l’emplacement), nous savons présenter votre dossier, et nous avons le réseau pour le vendre : particuliers, semi-professionnels, professionnels, foncières et institutionnels. Les agences d’immobilier d’entreprise organisées par secteur louent surtout des locaux ou les vendent à des utilisateurs : ce n’est pas le même travail. L’estimation est gratuite et confidentielle.",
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

const TYPES_PAGE = ["commerce", "retail", "activite"] as const satisfies readonly TypeMurs[];

/** Conseils de la page mère (MAV, 31/12/2026) : rédigés autrement que ceux des pages filles. */
const CONSEILS: ConseilMurs[] = [
  { picto: "rendement", motif: "rendement", titre: "Remettre le loyer au niveau du marché", texte: "Un loyer resté bas se renégocie avec le locataire avant de vendre. Le prix de vos murs part du loyer : chaque euro de loyer compte." },
  { picto: "calendrier", motif: "bail", titre: "Conclure une durée ferme", texte: "Un locataire engagé pour plusieurs années rassure les acquéreurs. La durée ferme se négocie souvent en même temps que le loyer." },
  { picto: "pourcent", titre: "Refacturer la taxe foncière et les charges", texte: "Ce que le bail fait payer au locataire augmente le loyer net, celui que l’acquéreur achète. Un renouvellement est le bon moment pour le prévoir." },
  { picto: "reversible", motif: "locataire", titre: "Garder un local facile à relouer", texte: "Un local trop aménagé pour son occupant actuel peut gêner s’il part. Préférez des aménagements réversibles, ou une clause de remise en état." },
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
            Nous sommes spécialisés dans l’investissement. Nous savons estimer vos murs, les présenter et les vendre
            au meilleur prix, grâce à un réseau d’investisseurs qui va du particulier à l’institutionnel.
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
          <RelanceMurs />
        </div>
      </section>

      <section className="section section--creme">
        <div className="container">
          <Reveal className="section__head tete-2col">
            <Eyebrow>Nos acquéreurs</Eyebrow>
            <h2>Du particulier à l’institutionnel, <span className="accent">tous investisseurs</span></h2>
            <p className="lead">
              Les agences d’immobilier d’entreprise organisées par secteur louent des locaux ou les vendent à des
              utilisateurs. Nous sommes spécialisés dans l’investissement : notre réseau ne compte que des
              investisseurs.
            </p>
          </Reveal>
          <div className="grid grid--4 grid--ligne-mob">
            <CarteMurs picto={PICTOS_MURS.particuliers} titre="Les particuliers">
              Ils achètent un local loué pour son revenu, souvent une boutique en pied d’immeuble ou un petit
              local d’activité.
            </CarteMurs>
            <CarteMurs picto={PICTOS_MURS.mallette} titre="Les semi-professionnels">
              Chefs d’entreprise et familles qui investissent par leur société, plusieurs fois par an, et savent lire
              un bail.
            </CarteMurs>
            <CarteMurs picto={PICTOS_MURS.rendement} titre="Les professionnels">
              Sociétés d’investissement et marchands de biens, qui achètent vite quand le dossier est complet.
            </CarteMurs>
            <CarteMurs picto={PICTOS_MURS.institution} titre="Les foncières et institutionnels">
              Pour les montants importants : un local loué à une grande enseigne, un retail park entier, plusieurs
              murs en une fois.
            </CarteMurs>
          </div>
          <RelanceMurs />
        </div>
      </section>

      <section className="section section--noir-2">
        <div className="container">
          <Reveal className="section__head tete-2col">
            <Eyebrow>Notre méthode</Eyebrow>
            <h2>Comment obtenir <span className="accent">la meilleure offre</span> pour vos murs ?</h2>
            <p className="lead">
              Une méthode, des outils et un suivi, de l’estimation jusqu’à l’acte.
            </p>
          </Reveal>
          <div className="grid grid--4 grid--ligne-mob">
            <CarteMurs picto={PICTOS_MURS.pourcent} titre="Estimer à la juste valeur">
              Loyer, bail, locataire, emplacement, local : nous savons à quels rendements les murs comme les vôtres se
              vendent aujourd’hui, et ce qui fait monter leur prix.
            </CarteMurs>
            <CarteMurs picto={PICTOS_MURS.dossier} titre="Préparer le dossier">
              Bail et avenants, loyers, charges et taxe foncière refacturées, diagnostics, plans : les atouts de vos
              murs mis en avant, les questions des acheteurs déjà réglées.
            </CarteMurs>
            <CarteMurs picto={PICTOS_MURS.cible} titre="Le proposer aux bons acquéreurs">
              Les recherches de notre base, par ville, montant, type de bien, locataire et rendement : votre dossier
              part à ceux qui cherchent ce bien.
            </CarteMurs>
            <CarteMurs picto={PICTOS_MURS.offre} titre="Obtenir l’offre la plus haute">
              Les offres sont comparées et vérifiées, financement et conditions compris. Nous suivons la vente
              jusqu’à l’acte avec votre notaire.
            </CarteMurs>
          </div>
          <RelanceMurs />
        </div>
      </section>

      <SectionDemandeMurs
        chiffres={ch}
        types={[...TYPES_PAGE]}
        fond="section--noir"
        titre={<>Ce que recherchent <span className="accent">nos investisseurs</span></>}
      />

      <SectionConseilsMurs
        titre={<>Bien préparer <span className="accent">la vente de vos murs</span></>}
        lead="Une vente s’anticipe. Ce que vous décidez avant, avec votre locataire surtout, amène plus d’acquéreurs et de meilleures offres."
        exemple={"Un exemple : à Orsay, un immeuble d’environ 800\u00a0m², loué à une école 90\u00a0000\u00a0€ par an, valait 1\u00a0280\u00a0000\u00a0€. Nous avons conseillé à sa propriétaire de renégocier le loyer et de conclure un bail ferme avant de vendre. L’immeuble s’est vendu 1\u00a0580\u00a0000\u00a0€, soit 300\u00a0000\u00a0€ de plus."}
        colonnes={4}
        cartes={ordonnerConseils(CONSEILS, ch, [...TYPES_PAGE])}
        fond="section--creme"
      />

      <SectionVenteMurs
        ventes={ventesMurs}
        titre={<>Des murs vendus <span className="accent">à des investisseurs</span></>}
        texte="Boutiques, locaux d’activité, bureaux : chacune de ces ventes est partie d’un dossier préparé pour l’investisseur et proposé aux acquéreurs dont la recherche correspondait."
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
