import type { PageMursDef } from "@/components/murs/PageTypeMurs";

/**
 * Les pages filles des murs commerciaux (MAV, 01/12/2026). Vendre : local commercial, retail park,
 * entrepôt, immeuble de bureaux. Estimer : local commercial, entrepôt, immeuble de bureaux ; le retail
 * park n'a pas de page Estimer (la page Vendre porte la requête, une seconde page se la disputerait),
 * son menu mène au formulaire avec « Local commercial ».
 *
 * Ce qu'a dit MAV, repris ici : un local commercial se juge sur l'emplacement, le locataire, le local
 * et le bail ; loué, il se vend au rendement, libre, à son potentiel de rendement ; l'offre d'un
 * investisseur sert de base face au locataire qui a un droit de préférence, honoraires à la charge du
 * vendeur réduits de 20 % si le locataire achète ; un lot ou le retail park entier, des acquéreurs du
 * petit porteur aux investisseurs de plusieurs centaines de millions ; deux familles de locaux
 * d'activité, et la réversibilité du bâtiment.
 */

/** MAV, 01/12/2026, au mot près. */
const BUREAUX_HORS_PARIS = "Hors de Paris, nous ne vendons les immeubles de bureaux que s’ils sont loués à de grandes sociétés avec idéalement des baux fermes. Nous pouvons tout de même étudier votre dossier s’il sort de ce cadre et revenir vers vous.";

const PIECES_MURS = [
  { picto: "bail", titre: "Le bail", texte: "Le bail commercial et ses avenants, avec la date de fin et les clauses de révision du loyer." },
  { picto: "rendement", titre: "Le loyer", texte: "Le dernier avis d’échéance ou la dernière quittance, et ce qui est refacturé au locataire." },
  { picto: "local", titre: "Le local", texte: "Le titre de propriété, la surface, et le règlement de copropriété s’il y en a un." },
  { picto: "loi", titre: "Les diagnostics", texte: "L’amiante, le DPE, et l’attestation ERP si le local reçoit du public." },
] as const;

/** Un title trop long perd le nom de l'agence : au-delà de 65 signes avec lui, la page garde ses seuls mots-clés. */
export const titreMurs = (t: string) => (t.length + " | France Immeuble".length > 65 ? { absolute: t } : t);

export const PAGES_VENDRE_MURS: Record<string, PageMursDef> = {
  "local-commercial": {
    metaTitre: "Vendre un local commercial loué ou occupé à un investisseur",
    metaDesc: "Boutique, restaurant ou agence en pied d’immeuble, loué à un commerçant ou à une grande enseigne : nous le vendons à l’investisseur qui en offre le plus.",
    surtitre: "Vendre un local commercial loué",
    h1: <>Vendre un <span className="accent">local commercial loué</span> à un investisseur</>,
    lead: <>Boutique, restaurant ou agence en pied d’immeuble, loué à un commerçant ou à une grande enseigne. Spécialisés dans l’investissement, nous savons l’estimer, le présenter et le vendre au meilleur prix à notre réseau d’investisseurs. Nous vendons aussi les locaux libres.</>,
    type: "local-commercial",
    demande: { type: "commerce", titre: <>Ce que nos investisseurs recherchent <span className="accent">en local commercial</span></> },
    conseils: {
      titre: <>Bien préparer la vente <span className="accent">de votre local commercial</span></>,
      lead: "Ce que vous décidez avec votre locataire avant de vendre fait une partie du prix. Quelques conseils pour anticiper.",
      colonnes: 4,
      exemple: "Un exemple : à Orsay, en renégociant le loyer et en signant un bail ferme avec l’école locataire avant de vendre, une de nos clientes a vendu son immeuble 300\u00a0000\u00a0€ plus cher.",
      cartes: [
        { picto: "rendement", motif: "rendement", titre: "Remettre le loyer au marché", texte: "Un loyer resté bas se rediscute avec votre locataire avant de vendre, par exemple contre une durée ferme. Le prix de vos murs suit le loyer." },
        { picto: "calendrier", motif: "bail", titre: "Négocier une durée ferme", texte: "Un commerçant ou une enseigne engagés pour plusieurs années : c’est ce qui rassure le plus un acquéreur." },
        { picto: "pourcent", titre: "Refacturer la taxe foncière", texte: "Si le bail ne la met pas à la charge du locataire, un avenant peut le prévoir. Le loyer net monte, et le prix avec lui." },
        { picto: "reversible", motif: "locataire", titre: "Ne pas trop spécialiser le local", texte: "Des aménagements faits pour un seul commerce peuvent gêner si le locataire part. Préférez le réversible, ou une clause de remise en état." },
      ],
    },
    sections: [
      {
        surtitre: "Ce que cherchent nos investisseurs",
        titre: <>Quatre choses font le prix <span className="accent">d’un local commercial</span></>,
        lead: "Nos acheteurs achètent un loyer, et la confiance qu’ils peuvent avoir dans ce loyer.",
        colonnes: 2,
        cartes: [
          { picto: "rue", titre: "L’emplacement", texte: "La ville, la rue et son passage, les enseignes voisines. C’est lui qui permet de relouer vite si le locataire s’en va." },
          { picto: "locataire", titre: "La qualité du locataire", texte: "Son activité, son ancienneté dans les lieux, sa solidité. Une enseigne nationale et un commerçant indépendant n’attirent pas les mêmes acheteurs." },
          { picto: "local", titre: "La qualité du local", texte: "Le linéaire de vitrine, la surface en rez-de-chaussée, le sous-sol et la réserve, l’extraction pour un restaurant, l’accès pour les livraisons." },
          { picto: "bail", titre: "La qualité du bail", texte: "La durée restante, le loyer face au marché, la destination prévue, les charges et la taxe foncière refacturées ou non." },
        ],
      },
      {
        surtitre: "Le bail commercial",
        titre: <>Que regardent les investisseurs <span className="accent">dans un bail commercial ?</span></>,
        lead: "Signé par une grande enseigne ou par un commerçant installé depuis des années, le bail fait varier le rendement que l’investisseur demande, donc votre prix.",
        colonnes: 4,
        cartes: [
          { picto: "locataire", titre: "Qui signe le bail", texte: "Société mère, filiale ou commerçant en nom propre : l’investisseur regarde la solidité de celui qui paie le loyer et la garantie donnée, pas le nom sur la vitrine." },
          { picto: "calendrier", titre: "La durée du bail", texte: "Fermeté, prochaine échéance, tacite prolongation : selon le niveau du loyer et la qualité du locataire, les acquéreurs sont très attentifs à la durée. Elle détermine le risque, donc le prix." },
          { picto: "rendement", titre: "Le loyer face au marché", texte: "Au niveau du marché ou en dessous, il rassure. Au-dessus, il inquiète pour la suite. Les franchises et les travaux offerts à l’entrée comptent aussi." },
          { picto: "pourcent", titre: "Ce qui est refacturé", texte: "Taxe foncière, charges, assurance : ce que le bail fait payer au locataire. L’investisseur achète le loyer net de ces frais." },
        ],
        note: "Vous allez signer un nouveau bail, avec une enseigne ou un commerçant ? La durée, les mesures d’accompagnement, les travaux et l’indexation décidés à la signature feront votre prix de revente. Parlez-nous-en avant de signer.",
      },
      {
        surtitre: "Loué ou libre",
        titre: <>Loué, il se vend <span className="accent">au rendement</span>. Libre, sur son potentiel</>,
        colonnes: 2,
        cartes: [
          { picto: "rendement", titre: "Un local loué", texte: "Le prix part du loyer et du rendement que les investisseurs acceptent pour ce locataire, ce bail et cette rue. Un loyer au niveau du marché, payé depuis des années, rassure et se paie." },
          { picto: "boutique", titre: "Un local libre", texte: "Il se vend sur le loyer qu’un commerçant accepterait de payer. Nous estimons donc son attrait pour un preneur : la rue, le linéaire de vitrine, l’extraction, le sous-sol, la hauteur sous plafond." },
        ],
      },
      {
        surtitre: "Le droit de préférence du locataire",
        titre: <>Le droit de préférence, <span className="accent">un atout pour négocier</span></>,
        lead: "Quand vous vendez le local seul, votre locataire commerçant doit recevoir l’offre en premier, au prix et aux conditions de la vente. Il a un mois pour répondre.",
        colonnes: 3,
        cartes: [
          { picto: "locataire", titre: "Un prix concret", texte: "Plutôt que de proposer le local au locataire sur un prix de départ, il est souvent plus efficace de trouver d’abord un investisseur. Son offre donne un prix réel." },
          { picto: "loi", titre: "Le locataire décide", texte: "Cette offre est notifiée au locataire, comme la loi le prévoit. S’il veut acheter, il achète à ce prix. Sinon, l’investisseur achète." },
          { picto: "pourcent", titre: "Nos honoraires dans ce cas", texte: "Ils sont à la charge du vendeur, et nous les réduisons de 20 % si c’est le locataire qui achète." },
        ],
      },
    ],
    vente: {
      titre: <>Le bon dossier, <span className="accent">aux bons investisseurs</span></>,
      texte: "Nous préparons un dossier d’investissement complet (bail, loyers, charges refacturées, diagnostics) et nous l’envoyons aux acquéreurs dont la recherche correspond : ville, montant, type de locataire. Nous comparons les offres avec vous et vérifions chacune.",
    },
    formTitre: <>Faites estimer votre <span className="accent">local commercial</span></>,
    formTexte: "L’adresse et quelques mots sur le loyer et le bail suffisent. L’estimation est gratuite et confidentielle.",
    faqTitre: <>Vendre un local commercial : <span className="accent">vos questions</span></>,
    faq: [
      { question: "Combien vaut mon local commercial ?", texte: "S’il est loué, son prix part du loyer annuel, hors charges et hors taxes, et du rendement que les investisseurs demandent pour ce locataire, ce bail et cet emplacement. Par exemple, 36 000 € de loyer par an sur un rendement de 6 % donnent 600 000 €, hors frais d’acquisition. S’il est libre, nous partons du loyer qu’un commerçant paierait aujourd’hui pour ce local." },
      { question: "Comment valoriser un local loué à une grande enseigne ?", texte: "En présentant ce que l’investisseur achète : qui signe le bail et quelle garantie le couvre, la durée du bail et sa part ferme, le loyer face à ceux de la rue, ce qui est refacturé au locataire. Un dossier complet dès le premier envoi (bail, avenants, dernières quittances, taxe foncière) évite qu’un acheteur baisse son offre faute de réponse. Et si le bail n’est pas encore signé, ses conditions se préparent en pensant à la revente." },
      { question: "Mon locataire peut-il acheter les murs ?", texte: "Oui, si le local est à usage commercial ou artisanal. Quand il est vendu seul, le locataire a un droit de préférence : il reçoit l’offre en premier et a un mois pour l’accepter. Il y a des exceptions, par exemple la vente de l’immeuble entier ou de plusieurs locaux d’un ensemble commercial en une fois. Votre notaire vérifie votre cas." },
      { question: "Faut-il prévenir le locataire avant de chercher un acheteur ?", texte: "Non. Nous cherchons d’abord un investisseur. Son offre est ensuite notifiée au locataire, qui peut acheter au même prix et aux mêmes conditions." },
      { question: "Vendez-vous les locaux en retail park ?", texte: "Oui, un local seul, plusieurs lots du même ensemble ou le retail park entier. Nos acquéreurs vont de l’investisseur privé aux sociétés capables d’acheter un ensemble entier." },
    ],
  },

  "retail-park": {
    metaTitre: "Vendre un local en retail park, ou le parc entier",
    metaDesc: "Un local loué à une enseigne, plusieurs lots ou le retail park entier : nous le vendons aux investisseurs privés et professionnels qui en offrent le plus.",
    surtitre: "Vendre en retail park",
    h1: <>Vendre un local en <span className="accent">retail park</span>, ou le parc entier</>,
    lead: <>Une moyenne surface louée à une enseigne, plusieurs lots loués ou l’ensemble : nos acquéreurs vont du particulier qui achète un local aux investisseurs capables de plusieurs dizaines, voire centaines de millions d’euros.</>,
    type: "retail-park",
    demande: { type: "retail", titre: <>Ce que nos investisseurs recherchent <span className="accent">en retail park</span></> },
    conseils: {
      titre: <>Bien préparer la vente <span className="accent">de vos murs en retail park</span></>,
      lead: "Ce que vous décidez avec l’enseigne locataire avant de vendre fait une partie du prix. Quelques conseils pour anticiper.",
      colonnes: 4,
      cartes: [
        { picto: "rendement", motif: "rendement", titre: "Aligner le loyer sur le marché", texte: "Un loyer sous celui de locaux comparables se renégocie avec l’enseigne avant de vendre. Le prix part du loyer." },
        { picto: "calendrier", motif: "bail", titre: "Allonger la durée ferme", texte: "Une enseigne engagée pour plusieurs années rassure l’acquéreur sur son loyer. Cela se négocie souvent en même temps que le loyer." },
        { picto: "pourcent", titre: "Faire refacturer taxe foncière et charges", texte: "Ce que l’enseigne prend à sa charge augmente le loyer net, celui que l’acquéreur achète." },
        { picto: "reversible", motif: "locataire", titre: "Garder un local facile à relouer", texte: "Un local aménagé au seul concept de l’enseigne peut gêner si elle part. Une clause de remise en état dans le bail protège la valeur de vos murs." },
      ],
    },
    sections: [
      {
        surtitre: "Un lot ou l’ensemble",
        titre: <>Du local seul <span className="accent">au parc entier</span></>,
        lead: "Nous vendons ce que vous possédez, et nous comparons les façons de le vendre quand il y a plusieurs lots.",
        colonnes: 3,
        cartes: [
          { picto: "boutique", titre: "Un local", texte: "Une moyenne surface louée à une enseigne : le cas le plus courant, recherché par des investisseurs privés comme par des sociétés." },
          { picto: "lots", titre: "Plusieurs lots", texte: "Plusieurs locaux du même ensemble, vendus ensemble ou séparément, selon ce qui en tire le meilleur prix." },
          { picto: "parc", titre: "Le retail park entier", texte: "Un ensemble complet, présenté aux investisseurs et aux sociétés foncières qui achètent ces actifs en une fois." },
        ],
      },
      {
        surtitre: "Ce que regardent nos investisseurs",
        titre: <>L’enseigne, le bail, <span className="accent">et le parc autour</span></>,
        colonnes: 2,
        cartes: [
          { picto: "locataire", titre: "Le locataire", texte: "L’enseigne, sa solidité, sa place dans le parc. Une enseigne connue sur un bail long rassure et se paie." },
          { picto: "bail", titre: "Le bail", texte: "La durée ferme restante, le loyer face au marché, les charges et la taxe foncière refacturées, les travaux à la charge de chacun." },
          { picto: "parc", titre: "Le parc", texte: "Les enseignes qui attirent les clients, la zone de chalandise, l’accès et le parking, les cellules vides." },
          { picto: "reversible", titre: "Le local", texte: "La surface, la façade sur le parking, l’accès des livraisons, et la facilité de le relouer à une autre enseigne." },
        ],
      },
    ],
    vente: {
      titre: <>Des acquéreurs <span className="accent">à chaque taille</span> de dossier</>,
      texte: "Un local de quelques centaines de milliers d’euros et un parc entier n’intéressent pas les mêmes acheteurs : particuliers, investisseurs professionnels, foncières. Nous proposons votre dossier à ceux dont la recherche correspond.",
    },
    formTitre: <>Faites estimer vos <span className="accent">murs en retail park</span></>,
    formTexte: "Indiquez l’adresse, le nombre de lots et quelques mots sur les baux. L’estimation est gratuite et confidentielle.",
    faqTitre: <>Vendre en retail park : <span className="accent">vos questions</span></>,
    faq: [
      { question: "Le locataire a-t-il un droit de préférence en retail park ?", texte: "Oui pour la vente d’un local seul : il reçoit l’offre en premier. La loi l’écarte quand plusieurs locaux d’un ensemble commercial sont vendus en une fois, et pour la vente de l’ensemble entier. Votre notaire vérifie votre cas." },
      { question: "Comment se calcule le prix d’un local en retail park ?", texte: "Il part du loyer annuel, hors charges et hors taxes, et du rendement que les investisseurs demandent pour cette enseigne, ce bail et ce parc. La durée ferme restante du bail compte beaucoup : plus elle est longue, plus le rendement demandé baisse et plus le prix monte." },
      { question: "Qu’est-ce qui fait le prix d’un local loué à une enseigne en retail park ?", texte: "La durée ferme qui reste au bail, la solidité de la société qui le signe, le loyer face à ceux du parc, et ce que le bail refacture au locataire. Le parc compte aussi : les enseignes qui attirent les clients, le parking, les cellules vides autour." },
      { question: "Faut-il vendre le parc entier ou lot par lot ?", texte: "Cela dépend des baux, des enseignes et de la taille du parc. Lot par lot, on touche plus d’acheteurs ; en une fois, on vend plus vite à un acheteur qui veut l’ensemble. Nous comparons les deux avec vous." },
    ],
  },

  entrepot: {
    metaTitre: "Vendre un local d’activité ou un entrepôt loué",
    metaDesc: "Local d’activité loué à des artisans ou entrepôt loué à une société : nous le vendons aux investisseurs qui achètent ces biens loués, au meilleur prix.",
    surtitre: "Vendre un local d’activité",
    h1: <>Vendre un <span className="accent">local d’activité</span> ou un entrepôt loué</>,
    lead: <>Petit local loué à des artisans, ou grand bâtiment loué à une société industrielle ou logistique : nous le présentons aux investisseurs qui achètent ce type de bien.</>,
    type: "entrepot",
    demande: { type: "activite", titre: <>Ce que nos investisseurs recherchent <span className="accent">en locaux d’activité</span></> },
    conseils: {
      titre: <>Bien préparer la vente <span className="accent">de votre local d’activité</span></>,
      lead: "Un acquéreur regarde le bail en place et la facilité de relouer. Les deux se travaillent avant la vente. Quelques conseils pour anticiper.",
      colonnes: 4,
      cartes: [
        { picto: "rendement", motif: "rendement", titre: "Revoir un loyer resté bas", texte: "Il se renégocie avec le locataire avant de vendre : le prix du bâtiment suit le loyer." },
        { picto: "calendrier", motif: "bail", titre: "Sécuriser le locataire en place", texte: "Une durée ferme signée avant la vente donne à l’acquéreur de la visibilité sur son loyer." },
        { picto: "pourcent", titre: "Refacturer charges et taxe foncière", texte: "Taxe foncière, charges, entretien : ce que le bail met à la charge du locataire augmente le loyer net, celui que l’acquéreur achète." },
        { picto: "reversible", motif: "locataire", titre: "Garder un bâtiment facile à relouer", texte: "Éviter les aménagements propres à un seul métier, ou prévoir leur remise en état dans le bail : un bâtiment polyvalent attire plus d’acquéreurs." },
      ],
    },
    sections: [
      {
        surtitre: "Deux familles de locaux",
        titre: <>Petits ou grands, <span className="accent">pas les mêmes acheteurs</span></>,
        colonnes: 2,
        cartes: [
          { picto: "entrepot", titre: "Les petits locaux d’activité", texte: "Loués à des artisans et à de petites entreprises. Ils intéressent les investisseurs privés comme les professionnels." },
          { picto: "camion", titre: "Les grands entrepôts", texte: "Loués à une société industrielle ou logistique. Ils n’intéressent que les investisseurs professionnels et les sociétés foncières." },
        ],
      },
      {
        surtitre: "Ce qui fait le prix",
        titre: <>Le locataire, le bail, <span className="accent">et la possibilité de relouer</span></>,
        lead: "Un acheteur paie le loyer d’aujourd’hui, mais il regarde aussi ce qu’il ferait du bâtiment si le locataire partait.",
        colonnes: 2,
        cartes: [
          { picto: "locataire", titre: "Le locataire et le bail", texte: "La solidité du locataire, la durée restante, le loyer face au marché, ce qui est refacturé." },
          { picto: "entrepot", titre: "Le bâtiment", texte: "L’accès des poids lourds, les quais, la hauteur libre, la dalle, la toiture, les bureaux. Un bâtiment en bon état technique se reloue mieux." },
          { picto: "rue", titre: "L’emplacement", texte: "L’accès aux grands axes, le bassin d’emploi, la demande de locaux dans le secteur." },
          { picto: "reversible", titre: "La réversibilité", texte: "Un local brut se reloue plus facilement qu’un bâtiment aménagé pour un seul métier. Un bien très spécifique demande plus de travaux au départ du locataire, et se vend moins cher." },
        ],
      },
    ],
    vente: {
      titre: <>Proposé <span className="accent">au bon type d’acheteur</span></>,
      texte: "Nous présentons votre bien aux investisseurs dont la recherche correspond : privés pour un petit local, professionnels pour un grand entrepôt. Le dossier part complet, bail et diagnostics compris.",
    },
    formTitre: <>Faites estimer votre <span className="accent">entrepôt</span></>,
    formTexte: "L’adresse et quelques mots sur le locataire et le bail suffisent. L’estimation est gratuite et confidentielle.",
    faqTitre: <>Vendre un entrepôt : <span className="accent">vos questions</span></>,
    faq: [
      { question: "Combien vaut un entrepôt loué ?", texte: "Son prix part du loyer annuel, hors charges et hors taxes, et du rendement que les investisseurs demandent pour ce locataire, ce bail et ce bâtiment. L’emplacement et la possibilité de relouer comptent autant que le loyer : un bâtiment facile à relouer se vend sur un rendement plus bas, donc plus cher." },
      { question: "Peut-on vendre un entrepôt vide ?", texte: "Oui. Il se vend sur le loyer qu’un nouveau locataire paierait, moins le temps et les travaux pour le louer. Un bâtiment brut, bien desservi, trouve plus facilement preneur qu’un local aménagé pour un seul métier." },
      { question: "Mon locataire a-t-il un droit de préférence ?", texte: "Seulement si le local est à usage commercial ou artisanal, par exemple loué à un artisan. La loi ne le prévoit pas pour un local industriel ou un entrepôt, ni pour la vente d’un ensemble entier. Votre bail et votre notaire le confirment pour votre cas." },
      { question: "Quelles différences entre un petit et un grand local d’activité ?", texte: "Un petit local loué à des artisans intéresse les investisseurs privés comme les professionnels. Un grand entrepôt loué à une société industrielle ou logistique n’intéresse que les professionnels. Les deux se vendent, mais pas aux mêmes acheteurs." },
    ],
  },

  "immeuble-de-bureaux": {
    metaTitre: "Vendre un immeuble de bureaux à Paris",
    metaDesc: "Immeuble de bureaux à Paris, à garder en bureaux ou à transformer en hôtel ou en logements : nous le vendons aux investisseurs qui en offrent le plus.",
    surtitre: "Vendre un immeuble de bureaux",
    h1: <>Vendre un <span className="accent">immeuble de bureaux</span> à Paris</>,
    lead: <>Immeuble entier à garder en bureaux ou à transformer en hôtel ou en logements. Hors de Paris, nous vendons les immeubles de bureaux loués à de grandes sociétés, idéalement sur des baux fermes.</>,
    type: "bureaux",
    sections: [
      {
        surtitre: "Ce que nous vendons",
        titre: <>Trois cas, <span className="accent">Paris d’abord</span></>,
        colonnes: 3,
        note: BUREAUX_HORS_PARIS,
        cartes: [
          { picto: "bureaux", titre: "Un immeuble de bureaux à Paris", texte: "Loué ou vide, présenté aux investisseurs qui achètent des bureaux parisiens." },
          { picto: "transformation", titre: "Un immeuble à transformer", texte: "Vendu pour devenir un hôtel ou des logements, à des acheteurs qui savent chiffrer ce que permettent le PLU et les travaux." },
          { picto: "locataire", titre: "Hors de Paris, des bureaux loués", texte: "Loués à une grande société, de préférence sur un bail ferme : c’est ce que cherchent nos investisseurs hors de Paris." },
        ],
      },
      {
        surtitre: "Ce que regardent les acheteurs",
        titre: <>L’adresse, le bail, <span className="accent">et ce que l’immeuble peut devenir</span></>,
        colonnes: 2,
        cartes: [
          { picto: "rue", titre: "L’adresse", texte: "Le quartier, les transports, l’image de la rue. À Paris, elle pèse plus que tout le reste." },
          { picto: "bail", titre: "Le locataire et le bail", texte: "La solidité du locataire, la durée du bail, le loyer face au marché." },
          { picto: "bureaux", titre: "L’immeuble", texte: "L’état, les plateaux et leur division, la performance énergétique, et les obligations de baisse de consommation des bureaux de plus de 1 000 m²." },
          { picto: "transformation", titre: "La transformation", texte: "Ce que le PLU permet, la lumière et la profondeur des plateaux, le coût des travaux pour en faire des logements ou un hôtel." },
        ],
      },
    ],
    vente: {
      titre: <>Proposé <span className="accent">aux bons acheteurs</span></>,
      texte: "Investisseurs en bureaux, hôteliers, promoteurs de logements : nous présentons votre immeuble à ceux dont la recherche correspond, avec un dossier complet.",
    },
    formTitre: <>Faites estimer votre <span className="accent">immeuble de bureaux</span></>,
    formTexte: "L’adresse et quelques mots sur l’immeuble et ses baux suffisent. L’estimation est gratuite et confidentielle.",
    faqTitre: <>Vendre un immeuble de bureaux : <span className="accent">vos questions</span></>,
    faq: [
      { question: "Vendez-vous des immeubles de bureaux hors de Paris ?", texte: BUREAUX_HORS_PARIS },
      { question: "Un immeuble de bureaux vide peut-il se vendre à Paris ?", texte: "Oui. Il se vend sur ce qu’un acheteur peut en faire : des bureaux à relouer, des logements ou un hôtel. Le prix tient compte des travaux et de ce que permet le PLU." },
      { question: "Comment se calcule le prix d’un immeuble de bureaux loué ?", texte: "Il part du loyer annuel, hors charges et hors taxes, et du rendement que les investisseurs demandent pour cette adresse, ce locataire et ce bail. Un bail ferme long et un locataire solide font baisser le rendement demandé, donc monter le prix." },
    ],
  },
};

export const PAGES_ESTIMER_MURS: Record<string, PageMursDef> = {
  "local-commercial": {
    metaTitre: "Estimer un local commercial loué ou libre, gratuitement",
    metaDesc: "Estimation gratuite d’un local commercial loué ou libre : loyer, bail, emplacement et rendement attendu par les investisseurs. Confidentielle.",
    surtitre: "Estimer un local commercial",
    h1: <>Estimer un <span className="accent">local commercial</span>, loué ou libre</>,
    lead: <>Loué, votre local s’estime sur son loyer et sur le rendement auquel ces murs se vendent aujourd’hui. Libre, sur le loyer qu’il pourrait obtenir. L’estimation est gratuite et confidentielle.</>,
    type: "local-commercial",
    sections: [
      {
        surtitre: "Comment nous estimons",
        titre: <>Un loyer, et <span className="accent">le rendement qu’il mérite</span></>,
        colonnes: 2,
        cartes: [
          { picto: "bail", titre: "Le loyer et le bail", texte: "Le loyer hors charges et hors taxes, la durée restante, ce qui est refacturé au locataire. Un loyer trop haut pour la rue est ramené au marché." },
          { picto: "rue", titre: "L’emplacement", texte: "La rue, son passage, les enseignes voisines. Il fixe le rendement que les investisseurs acceptent." },
          { picto: "locataire", titre: "Le locataire", texte: "Son activité, son ancienneté, sa solidité. Plus il rassure, plus le rendement demandé baisse." },
          { picto: "boutique", titre: "S’il est libre", texte: "Nous estimons le loyer qu’un commerçant paierait : linéaire de vitrine, extraction, sous-sol, surface en rez-de-chaussée." },
        ],
      },
      {
        surtitre: "Un exemple",
        titre: <>De votre loyer <span className="accent">au prix de vos murs</span></>,
        colonnes: 3,
        note: "Chiffres d’exemple. Le rendement dépend de votre local, de votre locataire et de votre bail.",
        cartes: [
          { picto: "bail", titre: "48 000 € par an", texte: "de loyer, hors charges et hors taxes, payé par un commerçant installé depuis dix ans." },
          { picto: "rendement", titre: "6 % de rendement", texte: "demandé par les investisseurs pour cette rue, ce locataire et ce bail." },
          { picto: "pourcent", titre: "800 000 €", texte: "soit le loyer divisé par le rendement, hors frais d’acquisition." },
        ],
      },
      {
        surtitre: "Ce qu’il nous faut",
        titre: <>Quatre documents <span className="accent">pour affiner</span></>,
        lead: "L’adresse et le loyer suffisent pour commencer. Votre agent vous demandera ensuite :",
        colonnes: 4,
        cartes: [...PIECES_MURS],
      },
    ],
    formTitre: <>Lancez l’estimation de votre <span className="accent">local commercial</span></>,
    formTexte: "L’adresse et quelques mots sur le loyer et le bail suffisent. Un agent vous rappelle pour l’affiner.",
    faqTitre: <>Estimer un local commercial : <span className="accent">vos questions</span></>,
    faq: [
      { question: "Un local loué vaut-il plus qu’un local libre ?", texte: "Souvent, quand le locataire est solide et le loyer au niveau du marché : l’investisseur achète un revenu immédiat. Un loyer trop haut pour la rue, un bail qui finit bientôt ou une activité fragile font baisser le prix. Un local libre se vend sur le loyer qu’il pourrait obtenir, en tenant compte du temps pour le louer." },
      { question: "Quel rendement pour un local commercial ?", texte: "Il dépend de la ville, de la rue, du locataire et du bail. Une très bonne rue de grande ville se vend sur un rendement bas, donc un prix élevé ; une rue de passage moyen ou un locataire fragile demandent un rendement plus haut. Nous le fixons à partir des recherches de nos acheteurs." },
      { question: "L’estimation est-elle gratuite ?", texte: "Oui. Elle est gratuite, confidentielle et ne vous engage pas à vendre. Votre locataire n’en est pas informé." },
    ],
  },

  entrepot: {
    metaTitre: "Estimer un entrepôt ou un local d’activité",
    metaDesc: "Estimation gratuite d’un entrepôt ou d’un local d’activité : locataire, bail, bâtiment, emplacement et possibilité de relouer. Confidentielle.",
    surtitre: "Estimer un entrepôt",
    h1: <>Estimer un <span className="accent">entrepôt</span> ou un local d’activité</>,
    lead: <>Nous estimons votre bâtiment sur son loyer, et sur la facilité de le relouer si le locataire partait : c’est ce que regarde un acheteur. L’estimation est gratuite et confidentielle.</>,
    type: "entrepot",
    sections: [
      {
        surtitre: "Comment nous estimons",
        titre: <>Le loyer d’aujourd’hui, <span className="accent">et celui de demain</span></>,
        colonnes: 2,
        cartes: [
          { picto: "locataire", titre: "Le locataire et le bail", texte: "Sa solidité, la durée restante du bail, le loyer face au marché." },
          { picto: "entrepot", titre: "La technique du bâtiment", texte: "Accès des poids lourds, quais, hauteur libre, dalle, toiture : ce qui rend le bâtiment utile à d’autres." },
          { picto: "rue", titre: "L’emplacement", texte: "Les grands axes, le bassin d’emploi, la demande de locaux dans le secteur." },
          { picto: "reversible", titre: "La réversibilité", texte: "Un local brut se reloue vite. Des aménagements propres à un seul métier coûtent des travaux au prochain locataire, et l’acheteur les déduit." },
        ],
      },
      {
        surtitre: "Petits et grands locaux",
        titre: <>Deux marchés, <span className="accent">deux façons d’estimer</span></>,
        colonnes: 2,
        cartes: [
          { picto: "entrepot", titre: "Un petit local d’activité", texte: "Loué à des artisans ou à de petites entreprises, il intéresse aussi les investisseurs privés : le nombre d’acheteurs soutient le prix." },
          { picto: "camion", titre: "Un grand entrepôt", texte: "Loué à une société industrielle ou logistique, il se compare aux ventes de bâtiments du même type, achetés par des professionnels." },
        ],
      },
      {
        surtitre: "Ce qu’il nous faut",
        titre: <>Quatre documents <span className="accent">pour affiner</span></>,
        lead: "L’adresse et le loyer suffisent pour commencer. Votre agent vous demandera ensuite :",
        colonnes: 4,
        cartes: [...PIECES_MURS],
      },
    ],
    formTitre: <>Lancez l’estimation de votre <span className="accent">entrepôt</span></>,
    formTexte: "L’adresse et quelques mots sur le locataire et le bail suffisent. Un agent vous rappelle pour l’affiner.",
    faqTitre: <>Estimer un entrepôt : <span className="accent">vos questions</span></>,
    faq: [
      { question: "Comment se calcule le prix d’un entrepôt loué ?", texte: "Il part du loyer annuel, hors charges et hors taxes, et du rendement que les investisseurs demandent pour ce locataire, ce bail, ce bâtiment et cet emplacement. Un bâtiment facile à relouer se vend sur un rendement plus bas, donc plus cher." },
      { question: "Et s’il est vide ?", texte: "Il s’estime sur le loyer qu’un nouveau locataire paierait, moins le temps et les travaux pour le louer." },
      { question: "L’estimation est-elle gratuite ?", texte: "Oui. Elle est gratuite, confidentielle et ne vous engage pas à vendre." },
    ],
  },

  "immeuble-de-bureaux": {
    metaTitre: "Valorisation et estimation d’un immeuble de bureaux à Paris",
    metaDesc: "Estimation gratuite d’un immeuble de bureaux à Paris, loué ou vide, en bureaux ou à transformer en hôtel ou en logements. Confidentielle.",
    surtitre: "Estimer un immeuble de bureaux",
    h1: <>Valorisation d’un <span className="accent">immeuble de bureaux</span> à Paris</>,
    lead: <>Loué, il s’estime sur son loyer et son bail. Vide, sur ce qu’un acheteur peut en faire : des bureaux à relouer, des logements ou un hôtel. L’estimation est gratuite et confidentielle.</>,
    type: "bureaux",
    sections: [
      {
        surtitre: "Comment nous estimons",
        titre: <>Quatre lectures <span className="accent">d’un même immeuble</span></>,
        colonnes: 2,
        note: BUREAUX_HORS_PARIS,
        cartes: [
          { picto: "bail", titre: "En bureaux loués", texte: "Le loyer, la durée ferme du bail, la solidité du locataire, et le rendement que les investisseurs demandent à cette adresse." },
          { picto: "bureaux", titre: "En bureaux à relouer", texte: "Le loyer de marché du quartier, le temps et les travaux pour trouver un locataire." },
          { picto: "transformation", titre: "À transformer", texte: "Ce que vaudraient des logements ou un hôtel, ce que permet le PLU, et le coût des travaux." },
          { picto: "rendement", titre: "Hors de Paris", texte: "Le prix dépend surtout de la durée du bail, des valeurs du secteur et de la qualité du locataire. Les rendements que nous voyons sont plutôt de l’ordre de 8 à 10 % : c’est une bonne base pour se faire une idée." },
        ],
      },
      {
        surtitre: "Ce qu’il nous faut",
        titre: <>Quatre documents <span className="accent">pour affiner</span></>,
        lead: "L’adresse et quelques mots sur l’immeuble suffisent pour commencer. Votre agent vous demandera ensuite :",
        colonnes: 4,
        cartes: [...PIECES_MURS],
      },
    ],
    formTitre: <>Lancez l’estimation de votre <span className="accent">immeuble de bureaux</span></>,
    formTexte: "L’adresse et quelques mots sur l’immeuble et ses baux suffisent. Un agent vous rappelle pour l’affiner.",
    faqTitre: <>Estimer un immeuble de bureaux : <span className="accent">vos questions</span></>,
    faq: [
      { question: "Mon immeuble vaut-il plus en bureaux ou en logements ?", texte: "Cela dépend de l’adresse, des plateaux, du PLU et du coût des travaux. Nous comparons les deux lectures et vous présentons celle qui tire le meilleur prix des acheteurs." },
      { question: "Estimez-vous des bureaux hors de Paris ?", texte: "Oui. Le prix dépend surtout de la durée du bail, des valeurs du secteur et de la qualité du locataire. Les rendements que nous voyons hors de Paris sont plutôt de l’ordre de 8 à 10 % : c’est une bonne base pour se faire une idée. Nous ne vendons les immeubles de bureaux hors de Paris que s’ils sont loués à de grandes sociétés avec idéalement des baux fermes, mais nous pouvons étudier votre dossier s’il sort de ce cadre." },
      { question: "L’estimation est-elle gratuite ?", texte: "Oui. Elle est gratuite, confidentielle et ne vous engage pas à vendre." },
    ],
  },
};
