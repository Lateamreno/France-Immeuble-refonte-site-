# CLAUDE.md — Refonte site France Immeuble

> **Version du 27 août 2026 (rév. 4 — sortie de WordPress, Next.js sur Vercel, frontière de sécurité site/BO.)**
> Spec de référence, à la racine du repo.
>
> **Cette révision remplace intégralement la rév. 3.** Trois décisions l'ont rendue caduque :
> on quitte WordPress, le site devient une application Next.js, et les données sensibles
> restent derrière une frontière étanche. L'ancienne numérotation des milestones est annulée.
> Ce qui reste inchangé : les design tokens (§3), la typographie (§4) et les boutons (§5),
> validés et verrouillés.

---

## 1. Contexte

Refonte de **france-immeuble.fr** — agence de vente d'immeubles de rapport, 66 avenue des
Champs-Élysées, Paris 8e. Le site actuel tourne sur WordPress (OVH) + Elementor + thème
custom `hono-theme`, design daté de 2021.

L'objectif dépasse la refonte visuelle : construire un site **piloté depuis les sessions
Claude Code**, sans intervention manuelle dans un back-office WordPress, capable de porter
des landing pages SEO, un blog alimenté par un outil externe, des données dynamiques, et
à terme un espace client.

### Architecture cible

```
                    france-immeuble.fr  (www = canonique)
                              │
                    ┌─────────▼─────────┐
                    │  Next.js / Vercel │   ce repo
                    └─────────┬─────────┘
                              │ lit
                    ┌─────────▼─────────┐
                    │ Supabase « SITE » │   articles publiés, références
                    │                   │   anonymisées, compteurs, leads
                    └─────────▲─────────┘
                              │ DÉPOSE (sens unique)
                    ┌─────────┴─────────┐
                    │  Supabase « BO »  │   CRM : acquéreurs, vendeurs,
                    │  (autre domaine)  │   mandats, transactions
                    └───────────────────┘
```

- **Stack** : Next.js (App Router) déployé sur Vercel, contenu et données dans Supabase.
- **Le domaine reste `france-immeuble.fr`.** Aucun changement de nom de domaine, aucune
  redirection 301 de migration. Le `.fr` est un exact-match de la marque sur le TLD du
  pays des clients : c'est un actif, pas une contrainte.
- **Le canonique est `https://www.france-immeuble.fr/`** — ne jamais inverser vers l'apex.
- Le domaine reste enregistré chez OVH ; seuls les enregistrements DNS pointent vers Vercel.
- **Développement en sessions cloud** (claude.ai/code), y compris depuis mobile. Le déploiement
  se fait par `git push` → preview Vercel → validation → production.

### Ce qui disparaît de la rév. 3

- ❌ La contrainte « HTML/CSS/JS pur statique, interdiction absolue de framework ». Elle
  n'existait que pour permettre le collage dans un bloc Gutenberg. Sans WordPress, elle
  n'a plus d'objet.
- ❌ Le script `push-to-wp.js` et l'API REST WordPress.
- ❌ Le copier-coller dans un bloc « HTML personnalisé ».

---

## 2. Frontière de sécurité site ↔ BO

**Section prioritaire. Aucune décision de développement ne doit l'affaiblir.**

Le CRM contient les coordonnées de **1 372 investisseurs** et de vendeurs particuliers. Le
site est public et exposé. Les deux ne doivent jamais partager une base.

### Le principe

> **Le site ne peut rien demander au BO. Le BO dépose ce qu'il accepte de rendre public.**

### Pourquoi deux projets Supabase et pas deux schémas

La RLS protège contre une requête mal écrite avec la clé publique. Elle ne protège en rien
contre le **vol d'une variable d'environnement** — clé `service_role` fuitée dans un log,
dépendance npm compromise, projet Vercel piraté. Cette clé contourne la RLS et donne la
base entière.

Dès que l'environnement du site détient une clé capable d'atteindre le CRM, compromettre le
site revient à compromettre le CRM. **Un schéma est une cloison logique, pas un mur.**

D'où : **deux projets Supabase distincts**. Le site ne détient **aucune** clé vers la base
du BO — pas même en lecture seule. Il n'y a rien à voler et aucun chemin réseau à emprunter.

### Ce qui traverse la frontière (BO → site)

Le BO pousse une **copie appauvrie**, jamais une vue sur la donnée réelle :

| Projection | Contenu | Ce qu'elle ne contient jamais |
|---|---|---|
| `web.stats` | 3 entiers : acquéreurs, vendus, en vente | tout le reste |
| `web.references` | arrondissement, nb de lots, fourchette de surface, année | adresse, nom, prix exact |
| `web.stats_villes` | agrégats par commune pour les pages géo | toute donnée nominative |
| `content.articles` | articles publiés | — |

**Test de validation de l'architecture** : si un attaquant aspire intégralement la base du
site, il obtient des articles déjà publics, des compteurs déjà affichés en page d'accueil et
des références déjà anonymisées. **Rien qu'il ne pouvait lire en visitant le site.**

L'objectif n'est pas « c'est bien protégé », c'est **« il n'y a rien à voler »**.

### Anonymisation des références

Publier « immeuble vendu, 12 rue X, 8 lots, 2,4 M€ » identifie le vendeur et l'acheteur.
Ce n'est pas qu'un sujet RGPD : on ne peut pas promettre la discrétion off-market en page
Vendre et publier le détail en page Références.

**Règle** : arrondissement et non rue, fourchettes et non montants exacts, jamais de nom.

> **Décision MAV du 21/10/2026 (contrat BO, `docs/CONTRAT-SITE.md` du dépôt BO)** : pour les
> ventes réalisées, la **rue sans numéro** est affichée (« rue des Bas-Fossés »), dans son
> propre champ `ventes.rue`, jamais dans un texte. La base refuse une rue qui contient un
> chiffre. Le numéro, les noms et l'adresse dans les récits restent interdits.
> Même jour : la **surface exacte** remplace la fourchette pour les ventes (`ventes.surface`).

> **Décisions MAV du 04/11/2026 (audit SEO)** : le **prix de vente exact** reste publié sur les
> ventes réalisées (fiches et cartes), avec la rue sans numéro et la surface exacte : c'est assumé.
> Le BO peut déposer des **agrégats anonymes par département** (nombre de ventes, rendements,
> délais, nombre d'acquéreurs qui cherchent) pour de futures pages départements. Rien de nouveau
> (page, contenu, gabarit) n'est créé sans l'accord de MAV.

### Le sens difficile : les leads (site → BO)

C'est le seul flux où de la donnée personnelle circule vers le BO.

- Le formulaire poste vers **un endpoint du BO qui ne sait faire qu'une chose : enregistrer
  un lead.** Pas de lecture, jamais. Une fente de boîte aux lettres, pas une porte.
- Conséquence assumée : un jeton volé permet de créer de faux leads. C'est du bruit, pas une
  fuite. **Rate limiting obligatoire** sur cet endpoint.
- Si le BO ne répond pas, le lead part dans une file d'attente côté site (`web.leads_outbox`),
  avec alerte et réessai, purgée dès transmission. **On ne perd jamais un lead** — c'est le
  canal d'acquisition n°1.

### Espace client (plus tard)

Un acquéreur connecté veut voir « les immeubles qu'on m'a envoyés ». Cette donnée vit dans le
CRM : c'est la vraie mise à l'épreuve de l'architecture.

**La règle ne change pas** : le site ne lit pas le CRM. Le BO **projette, acquéreur par
acquéreur**, uniquement ce que cet acquéreur a déjà le droit de voir. La RLS garantit qu'il
ne voit que ses lignes. Toujours du dépôt, jamais de la lecture.

### Espace client v2 — décisions de MAV du 30/10/2026

- Le menu du site reste en haut ; l'espace s'ouvre dessous comme une application, sans hero.
  Organisation : option B (voir plus bas).
- **Messagerie** : plusieurs conversations nommées par client, rattachables à un immeuble (achat
  ou vente) par le client ou par l'agence. Chaque message part aussi par e-mail, à l'agence et au
  client, avec l'historique.
- **Rendez-vous** : une demande sur calendrier, confirmée par l'agent. E-mail immédiat au
  commercial attitré (sinon contact@) et à ma.voci@.
- **Vendeur** : offres reçues en détail, document d'offre compris (nom inclus) ; retours de visite
  **anonymisés**. Estimation détaillée avec curseur de prix et données du secteur. Frise :
  estimation, mandat, commercialisation, visites, offres, compromis, acte. Mandat signé dans
  DocuSign, le compte montre son état et le PDF.
- **Acheteur** : documents d'un bien ouverts dès l'envoi du dossier ; offre en ligne avec curseur
  de prix (comme Plein Bail), envoyée à l'agent qui confirme ; profil investisseur facultatif
  joint aux offres.
- **Agent attitré** attribué après le premier appel. L'appel ouvre l'envoi des dossiers en
  priorité et l'off-market. Sans appel, l'acquéreur est en **D** dans le BO : ne jamais l'afficher
  au client.
  Avant cet appel, l'accueil de l'acheteur porte une carte : un appel de quelques minutes avec un
  agent ouvre les biens off-market et l'envoi des dossiers en priorité, avec un bouton pour
  demander l'appel (MAV, 30/10/2026 : « quelques minutes », pas de durée chiffrée).
- Organisation retenue : **option B** (un seul compte, rubriques selon le profil, une page par
  immeuble à vendre avec ses onglets ; cinq onglets en bas au téléphone).
- Notifications par e-mail (nouveau bien, offre, message), désactivables, gabarit blanc.
- **Tout ce que le client saisit doit remplir le BO**, pas seulement partir par e-mail. Le BO ne
  répond 200 qu'une fois l'envoi enregistré ; sinon le site le garde en file et réessaie.
- **Livré le 30/10/2026** : cadre `src/components/compte/Coquille.tsx` (menu à gauche, cinq
  onglets en bas au téléphone, pied de page du site masqué), écrans `/mon-compte/` (accueil
  « À faire »), `immeubles/[cle]/?onglet=` (vue d'ensemble, estimation au curseur et données du
  département tirées des ventes publiées, offres avec PDF servi par `/api/compte/offre-document/`,
  documents, état locatif, mandat), `biens/[cle]/` (offre au curseur), `recherches/`,
  `messages/[conversation]/`, `rendez-vous/` (calendrier), `profil/` (profil investisseur,
  notifications, mot de passe). Envois : `src/lib/compte/envois.ts` (lead au BO, agent attitré en
  copie de l'alerte, copie gardée dans `compte_saisies` jusqu'au retour du BO). E-mails au client :
  `src/lib/compte/avis.ts` (une fois par ligne, table `compte_avis`), préférences dans
  `app_metadata.notifications`. Demande au BO : `docs/PROMPT-BO-COMPTE-V2.md`.
- **Décisions de MAV du 30/10 au soir et du 31/10** : alerte de rendez-vous à l'agent attitré et
  ma.voci@ sans contact@, et sans agent attitré à contact@ seulement (option `regleRendezVous`) ; photo de l'agent copiée une fois dans le seau
  privé `photos-agents` (migration 0013) et servie par `/api/compte/photo-agent/`
  (`src/lib/compte/photo-agent.ts`) ; le BO appelle `/api/compte/avis/` avec `AVIS_SECRET`, un
  secret à part de `CRON_SECRET` ; pièces jointes aux messages (cinq, 25 Mo, même seau que les
  pièces du §10, contrôle du contenu réel, `.doc`/`.xls` refusés, macros et PDF à code refusés :
  `contenuSuspect` dans `src/lib/compte/pieces.ts`) ; le client change lui-même ses coordonnées,
  l'e-mail avec un code envoyé à la nouvelle adresse, l'ancienne prévenue (type `coordonnees`).
- **Immeubles à vendre avec le compte** (MAV, 31/10/2026, « comme Plein Bail ») : recherche dans
  l'adresse de la page (`src/lib/recherche-biens.ts` : localisation, type, prix, rendement, surface,
  lots, sans offre, tris ; page filtrée en `noindex`), cœur des favoris sur les cartes et la fiche
  (table `compte_favoris`, migration 0014, type `favori` au BO sans e-mail), « Enregistrer la
  recherche » vers `recherche_compte`, fiche avec panneau d'offre au curseur et simulation de crédit
  (`offre_acquereur` avec `annonce`), état financier et
  comparaison avec nos ventes du département. Pages en cache ; l'état du visiteur est lu par
  `/api/compte/etat-biens/`. Sans compte, favori et offre mènent à la connexion puis reviennent
  sur la page. Rubrique « Mes favoris » dans le compte.
- **Moteur et fiche « comme Plein Bail »** (MAV, 31/10/2026, spec Plein Bail du 30/10, lot 59) :
  l'adresse est l'état de la recherche (`ou=d:78&ou=v:Lyon`, `dest`, `pmin`, `pmax`, `rdt`, `tri`).
  **Les critères sont ceux d'une recherche du BO, et rien d'autre** (MAV, 02/11/2026 : « il faut
  que les critères d'affichage soient les mêmes que ceux de notre BO de telle façon qu'ils puissent
  enregistrer leur recherche ») : départements et villes (une région ajoute ses départements),
  quatre types d'immeuble (MAV, 02/11 : Habitation, Commerces, Bureaux, Entrepôts ; envoyés au BO
  comme destinations Logement, Commerce, Bureau, Logistique ; ni hôtel ni parking ; lus dans `biens_lots`),
  prix, rendement ; à l'enregistrement, un ou plusieurs profils (une recherche par profil, le reste
  à l'identique) et un commentaire. Pas de type de ville, de surface, de DPE ni d'occupation
  dans la barre. Fond sombre (la page sur son image) et barre empilée au téléphone, comme Plein Bail
  (MAV, 02/11). La vignette off-market est toujours la première, quels que soient les critères
  et le tri. Une seule
  traduction filtres → résultats (`filtrer` dans `src/lib/recherche-biens.ts`), une seule puce pour
  les localisations, « En dehors de votre recherche » sous six résultats, rangées compactes au
  téléphone. Calculs partagés dans `src/lib/annonce.ts` (frais de notaire réels, rendements brut,
  net et acte en main, libellés d'occupation et de DPE). Fiche : galerie en carrousel, tuiles avec
  leur formule, état locatif (`biens_lots`, migration 0015), état financier, mentions
  réglementaires, biens similaires ; carte d'action collante dès 900 px de large et 660 px de haut
  (`src/components/biens/CarteAction.tsx`), barre « Voir le n° · Contacter · Faire une offre » en
  bas au téléphone, offre en feuille. Adapté à la charte : bronze seul, DPE en dégradé bronze,
  pas de carte de quartier (aucune tuile tierce), pas de carte vendeur (l'agence vend), l'écart
  au marché se mesure à nos ventes du département. Demande au BO : `docs/PROMPT-BO-ANNONCES.md`, livrée par le BO le 02/11
  (contrat §14 ; pas de GES, `charges_copro` libellé « Charges » ; 422 sur une annonce sortie de
  la vente : pas de file, le client est prévenu). Première vignette de la liste : l'off-market (retour #74, MAV, 02/11/2026).
  Retour #94 (MAV, 02/11) : la localisation propose toute la France, pas seulement là où un
  bien est en vente ; « Plus de critères » ajoute l'occupation (double curseur, filtre la
  liste) et le type d'opération (devient le profil enregistré ; ne filtre pas, le BO ne
  qualifie pas encore ses biens) ; une liste vide invite à enregistrer la recherche.
  Occupation et société partent aussi en clair dans le commentaire en attendant le BO.
  Retours #107 à #115 (MAV, 02/11) : tout bouton qui demande un compte (favori, offre,
  enregistrer, fin du dépôt de recherche) ouvre la **fenêtre de compte** (`ModaleCompte`, montée
  dans la mise en page, `ouvrirCompte()` de `src/components/biens/etat.ts`) : connecté, la page se
  recharge sur place (« #offre » rouvre l'offre) ; compte créé, le lien de vérification ramène sur
  la page (cookie `fi_retour`). Fiche : la référence du secteur est **Plein Bail** (#110, MAV, 03/11/2026 : « Pleinbail c'est
  mieux ») : prix au m² contre la médiane DVF des appartements, rentabilité contre celle de la ville,
  mêmes règles que `src/lib/benchmarks.ts` de Plein Bail, lues avec sa clé publiable (`src/lib/marche.ts`),
  bloc « Le marché à … » ; écart en or quand il est favorable à l'acquéreur, en noir sinon (MAV,
  03/11/2026) ; nos ventes restent en fin de fiche, sans comparaison ; « Nos ventes »
  en fin de fiche ; état financier en blocs à picto ; sous 1150 px de haut (retour #180), la simulation passe
  dans la feuille d'offre et la colonne tient sans défiler. DPE : fourchette des lots, de la
  meilleure classe à la moins bonne, quand le BO dépose les lots.
- **Lot 82, « Mes immeubles » dès le formulaire** (retours #261 à #278, MAV, 05/11/2026) :
  une estimation envoyée connecté (ou dont le compte s'ouvre avec le code du dossier) est
  copiée dans `compte_saisies` (type `estimation`, migration 0017 ; **rue sans numéro**,
  `rueSansNumero` de `src/lib/compte/immeubles.ts`) et s'affiche tout de suite dans Mes
  immeubles, avec sa page : vue d'ensemble, estimation en cours et marché du département,
  état locatif à remplir sur place (`DossierForm` avec `cible`, route `/api/compte/immeuble/`)
  et documents (`refEstimation` au BO). La copie s'efface devant la fiche du BO quand
  `compte_biens.ref` vaut sa `ref`. Plus de bouton « Mon dossier en ligne ». Connecté, les
  formulaires ne redemandent ni nom, ni e-mail, ni téléphone (une ligne « Modifier ») ; une
  connexion par la fenêtre ne recharge plus une page où un formulaire est en cours
  (`fi:connecte`, `useGarderALaConnexion`) ; l'écran de fin montre l'état locatif tout de
  suite ; lots au − et + ; bail « Nu » ; recherches en pictos, renommées au crayon
  (`recherche_nom`), budget au curseur avec espaces des milliers, liste relue seule après
  un ajout. Demande au BO : `docs/PROMPT-BO-MES-IMMEUBLES.md` (dont l'incident du 05/11 :
  le compte de MAV vidé d'un coup par le BO).
  Même jour : la pilule fixe du téléphone s'efface dès qu'un autre bouton de la page est à
  l'écran, et revient après (« sinon des boutons peuvent se superposer »).
  Vitesse (PageSpeed de MAV, 05/11/2026) : le 10,5 s de LCP mobile est une simulation ; en
  ralenti réel le titre du hero s'affiche à 2,5 s. Chargés à l'usage seulement (`next/dynamic`) :
  l'outil de recette, la fenêtre de connexion, les formulaires des fenêtres et la suite du
  message de contact ; carnet de l'accueil en priorité basse ; `/media/…?dpl=` un an en cache.
  Écartés après mesure : `inlineCss` (page de 22 à 167 Ko compressés) et ne précharger
  qu'Archivo (premier affichage de 1,8 à 3,2 s). Le plus gros poids restant est le conteneur
  GTM (Universal Analytics éteint et deux GA4, 528 Ko), à nettoyer dans GTM par MAV.
  Même jour (MAV) : nombre de lots avec deux petites flèches haut et bas à droite dans la case ;
  « Surface habitable (m²) » et « Loyer annuel HC (€) » sur une ligne, cases alignées.
  **Première fourchette dans le compte** (`src/lib/compte/fourchette.ts`), une fois l'état
  locatif terminé (« J'ai terminé ») avec ses surfaces Carrez. **Règle de MAV (05/11/2026)** :
  loyer annuel HC ÷ rendement brut de la ville (Plein Bail, `marche.ts`), à ±15 % ; **jamais
  au-dessus** de Carrez × prix médian DVF des appartements (souvent 10 à 15 % en dessous) ;
  **plus de 25 % de décote au m²** (ou aucun loyer) : pas de chiffre, une alerte « votre
  immeuble demande le passage d'un agent » avec un bouton de rendez-vous. Avertissement : données
  secteur automatiques et non vérifiées, l'agent adapte à l'immeuble et au rendement attendu
  des investisseurs ; son estimation fait foi.
- **Lot 85** (MAV, 05/11/2026). **L'état locatif part au BO pendant la saisie** (#266, « même si
  le client ne veut pas créer son compte, on a quand même les infos ») : même dépôt que l'envoi
  final avec `enCours: true`, sans e-mail à l'agence, toutes les 45 s au plus, tout de suite quand
  la page se ferme (`pagehide`, `fetch keepalive`) ou sur « Enregistrer » ; la tâche de la nuit
  rattrape un brouillon modifié et non transmis (empreinte, migration 0018) ; en file, la dernière
  version remplace la précédente. Mention « Enregistré à HH:MM et transmis à votre agent. Vous
  pouvez quitter la page ». Le compte devient facultatif ; dans le compte, « J'ai terminé »
  prévient l'agent et ouvre la fourchette. Onglets du bas au téléphone : Accueil, Vendre (immeubles
  et estimations), Acheter (biens proposés et recherches, deux sous-onglets en pilule), Favoris,
  Profil. Boutons centrés partout, ordinateur et téléphone (#270). Recherches : occupation « de 0
  à 100 % », rendement minimum au curseur de 0 à 12 %, la partie retenue va du point vers la
  droite (#272). Estimer, Analyses : retour à la mise en page d'avant le lot 82 (#268), resserrée
  seulement sous 760 px de haut. Pilule du téléphone : cachée dès qu'on entre dans une section
  qui a ses propres boutons, et revient après.
- **Lot 86** (MAV, 05/11/2026). Fourchette : **réglette** (`FourchetteAuCurseur`) du bas de la
  fourchette jusqu'au prix au m² du secteur, avec prix au m² et rendement brut face au secteur
  et net vendeur ; « J'ai terminé » annonce « un premier jet d'estimation » et mène à l'onglet
  Estimation. **Alerte aussi quand bureaux, commerces et locaux d'activité font plus d'un tiers
  de la surface** (le rendement de la ville est celui des appartements). Issue d'une recherche
  connecté : ni « Voir mes recherches » ni demande d'appel, un seul bouton « Appeler le 01 72 87
  52 22 » tant que l'agent n'a pas appelé. Curseurs des recherches resserrés (bornes collées,
  18 à 22 px entre deux réglettes au lieu de 44).
- **Lot 87** (MAV, 05/11/2026). Plus de bouton « Enregistrer » (l'état locatif s'enregistre
  seul) ; « J'ai terminé » devient **« Voir l'estimation provisoire »** (« Estimation
  provisoire » au téléphone) et mène droit à l'onglet Estimation ; le panneau s'appelle
  « Estimation provisoire ». **Décote de plus de 25 % ou plus d'un tiers de bureaux et commerces :
  le prix reste affiché, l'alerte en grand au-dessus** (« laisse-leur le prix affiché mais mets
  quand même l'alerte en gros ») ; sans loyer, l'alerte seule. La réglette va de 20 % sous le bas
  de la fourchette à 20 % au-dessus du haut (ou au prix au m² du secteur), la fourchette repérée
  sous la piste. Seuils confirmés par MAV : 25 % de décote, un tiers de surface.
- **Lots 82 à 87 en production le 05/11/2026** (« go production », MAV). **Lots 88 à 90 en production le même jour** (« Go pour prod »).
- **Lot 88** (MAV, 05/11/2026). Blog : les articles l'un sous l'autre sur ordinateur aussi
  (`.articles-liste`). Articles : La Team Reno (www.lateamreno.fr) là où l'on parle de chiffrer
  des travaux (DPE, hausse des taux, vendre plus cher, insalubrité, estimer, acheter en bloc),
  Plein Bail (www.pleinbail.fr) là où l'on parle de vendre un bien loué (préemption, habitation ou
  bureaux, vendre un immeuble de rapport), liens vers Vendre à la découpe, Immeubles à vendre,
  Off-market, Immeubles vendus et Acheter. Search Console : `/contactez-nous/` indexable et dans
  le sitemap ; `/contact/` et l'ancienne URL « decouvrez-tout-le-potentiel… » redirigées ; anciens
  PDF de `/wp-content/` vers leur page (tarifs → Vendre, CGU → mentions légales), tout autre
  fichier de `/wp-content/` sans équivalent en 410.
- **Lot 89** (un client de MAV, 05/11/2026 : le texte d'aide restait quand il cliquait dans une
  case) : sur tous les formulaires, le texte d'aide d'une case disparaît dès qu'on clique dedans ;
  les exemples de saisie commencent par « Ex. : » (surface, loyer, rue, code postal, ville,
  adresse, taxe foncière, TEOM, prix), sauf dans les cases trop étroites (téléphone, numéro).
- **Lot 90** (MAV, 05/11/2026, fiche de Sin-le-Noble : « les mêmes chiffres mais pas le même
  résultat ») : quand les totaux du BO (`loyer_hc_an`, `loyer_hc_an_potentiel`) ne tombent pas sur
  la somme des lots, l'écart a sa ligne dans « Revenus annuels » (« Hausse de loyers prévue, non
  détaillée par lot » ou « Autres loyers ») ; demande au BO, point 8 de
  `docs/PROMPT-BO-MES-IMMEUBLES.md`.
- **Lot 91** (MAV, 05/11/2026). Page Acheter : une ligne qui glisse « Nos immeubles de rapport
  à vendre » juste avant le dépôt de recherche (`BiensEnVenteLigne`) : la vignette off-market
  d'abord, huit immeubles au plus du plus cher au moins cher, puis « Voir tous nos immeubles ».
  Liste des immeubles à vendre au téléphone : la vignette off-market n'est plus collée au premier
  immeuble (12 px, le filet, 12 px, comme entre deux immeubles). Espace client : « Me déconnecter »
  en bas du menu de gauche sur ordinateur, en bas de l'accueil au téléphone (en haut, « ça tue
  la lecture », MAV) et toujours dans Mon profil. Sous offre gardés dans la ligne (« c'est stylé »).
  **Lot 91 en production le 05/11/2026** (« Passe en prod direct »).
- **Lot 92** (retours #279 à #296, MAV, 05/11/2026). Mots en or : « estimation gratuite » (accueil,
  Vendre, Estimer), titre du formulaire d'estimation, « acheteurs d'immeubles », « Immeubles
  vendus », « estimons » et « meilleur acheteur ». Découpe, deux acheteurs : sur ordinateur les
  deux cartes l'une sous l'autre, dessin à gauche dont la hauteur suit l'écran : la section tient
  sur un écran (#287). Propositions en attente de MAV : titres de la Découpe (#288 à #290), FAQ
  (#291 à #294, #296), menu déroulant (#283), pied de page (#295).
- **Lot 93** (vidéo de MAV dans Messenger, 06/11/2026 : « des bugs au défilement »). Dans les
  navigateurs intégrés (Messenger, Instagram…), la fenêtre change de taille quand leur barre se
  replie : `svh` suivait, chaque section calée sur l'écran changeait de hauteur et la page sautait
  (jusqu'à 449 px sur Vendre). **La hauteur d'écran est figée au chargement** : le script de la
  mise en page pose `--h-ecran` en pixels (et `--u-svh`, 1 % de cette hauteur) et ne le change
  qu'avec la largeur (rotation) ou à la souris (ordinateur). Plus aucun `svh` ni
  `@media (max-height)` sur le téléphone dans `globals.css` : les règles « écran bas » passent
  par les classes `h-600` à `h-820` posées par le même script. Ne pas en réintroduire.
- **Lot 94** (MAV, 09/11/2026). Mots en or : « Estimez » et « immeuble » dans le titre du
  formulaire d'estimation (pas la phrase entière), « immeuble » en plus sur Vendre. Découpe :
  les deux acheteurs **côte à côte**, la hauteur des dessins suit l'écran (`--h-dessin`), la
  section tient sur un écran. Titres de la Découpe : « Même immeuble, 844 000 € de plus à la
  découpe », « La marge du marchand de biens, le travail en moins », « Ce que la loi exige, et
  que nous gérons à votre place ». Pied de page « C » (colonne Nos biens, mentions sur la
  dernière ligne). **Barème en page** `/nos-honoraires/` (chiffres du PDF 2022 et de la
  découpe) ; les PDF Tarifs 2020 et 2022 redirigent vers elle. **FAQ partout** (« pour le SEO
  on peut en mettre partout ») : Vendre et Estimer aussi, repliées après le formulaire, ce qui
  lève la règle du 04/11 pour la FAQ seulement ; Nos ventes, Biens à vendre, Off-market.
  Réponses dans `src/lib/faq.tsx`, chiffres tirés des ventes publiées ; `SectionFaq` pose les
  données FAQPage. À ne pas écrire : le nombre de ventes (« moins de 50, pas exceptionnel »),
  l'adresse non publiée, « visites organisées avec vous ».
- **Lot 95** (MAV, 09/11/2026). Barème : plus de tableau des services selon le mandat (« on s'en
  fout ») ; découpe : seuls 5 000 € TTC exigibles à la signature, le reste des frais de
  structuration à la première vente, les autres intervenants réglés directement par le mandant.
  **Menu déroulant « F »** sur ordinateur (#283) : sans cadre ni fond, filet or à gauche, ombre
  portée sous le texte. **Lots 92 à 95 en production le 09/11/2026** (« Go production pour tout »).
- **Lot 96** (MAV, 09/11/2026). Les 5 000 € TTC de la découpe ne sont pas un frais en plus : c'est
  l'acompte des forfaits de structuration, le reste à la première vente d'un lot (« sur un immeuble
  de 10 lots à 2 000 € par lot on leur prend pas 20 k€ de suite »). Barème et Découpe le disent avec
  l'exemple de dix lots occupés : 20 000 € TTC, 5 000 € à la signature, 15 000 € à la première vente.
  Barème 2022 confirmé à jour par MAV.
  Même jour (accord de MAV) : la FAQ de la Découpe porte ses données FAQPage (texte tiré du JSX par
  `texteFaq`, `src/lib/texte-react.ts`) ; `/contactez-nous/` reçoit une description, qu'elle n'avait
  pas sur WordPress. **Lot 96 en production le 09/11/2026** (« Go », MAV).
- **Priorités SEO et SEA** (MAV, 10/11/2026) : **Paris d'abord**, une page de conversion pour les annonces
  Google (« formulaire de transformation ++++ », « du SEA à mort ») et une page pour Google sur les
  questions des propriétaires parisiens (meublés de tourisme, DPE, encadrement des loyers…), enrichie des
  arrondissements et des types d'architecture. Puis les communes chères : Boulogne-Billancourt, Saint-Mandé,
  Levallois-Perret, Ivry-sur-Seine, Neuilly-sur-Seine, **chaque page construite différemment** (ce qui lève
  la règle « pas de page Boulogne ni Neuilly » du 04/11). Puis indivision et succession : vendre l'immeuble
  entier, la vente des parts seulement dans un encadré de fin (décote selon le pourcentage détenu).
- **Lot 97** (MAV, 10/11/2026). **Les articles en landing** : formulaire d'estimation dans la page (dépôt
  de recherche pour « Pourquoi acheter un immeuble en bloc » et l'article off-market, `src/lib/article-landing.ts`),
  collé à droite dès 1180 px et tenant dans l'écran, en fin d'article au téléphone ; encart au milieu du
  texte (`porte-action`) ; trois repères tirés des ventes publiées en tête ; boutons d'estimation repris du
  WordPress, bouton du hero et pilule vers `#estimer`. Texte, titre, description, H1 et adresse inchangés.
  **Chiffres et règles datés mis à jour** dans dix articles (DPE G/F/E 2025-2028-2034, taux Banque de France,
  réforme de l'habitat indigne de 2021, pénalités L511-22 CCH, loi Aurillac « au moins 6 logements »,
  commissaire de justice, 1 170 immeubles traités, rendements de nos ventes), date « mis à jour le » sous
  l'article (`revuLe`). Nouveau titre et description pour l'article promoteur (4 557 impressions, 13 clics). **Lot 97 en production le
  10/11/2026** (« Go prod », MAV). Réponses de MAV le même jour : liens L511-22 et corrections « loi du
  6 juillet 1989 » et « tribunal » validés ; à Paris, rendement de 3 à 6 % aujourd'hui tous arrondissements
  confondus, nos ventes de 2020 (2,9 % et 3,4 %) comme exemples d'avant la hausse des taux, effet combiné
  à l'encadrement des loyers ; période de test des mandats « de 2 à 4 semaines, l'idéal 4 » ; budget des
  particuliers jusqu'à 2 M€ gardé ; ne pas parler du meublé résidence principale (« on parle aux bailleurs »). **Lot 98**
  (deuxième passe, sources 2026) : « 3 à 6 % » partout pour Paris ; nos ventes de 2020 présentées comme des
  immeubles sans qualité architecturale particulière, qui ne se vendraient sans doute plus à ces prix.
  Vérification du vote de l'encadrement des loyers programmée le 21/11/2026. **Lot 98 en production le
  10/11/2026** (« Go prod », MAV).
- **Lot 99** (MAV, 10/11/2026). **Paris.** Page des annonces Google `/estimation-immeuble-paris/` :
  formulaire d'estimation dans le premier écran (à droite sur ordinateur, sous le titre au téléphone),
  trois preuves et la note Google, nos ventes à Paris, avis, FAQ ; **hors index et hors sitemap**,
  absente des menus. L'événement GTM `form_submit_estimation` porte la page d'origine (`page`).
  Page pour Google `/vendre-un-immeuble/paris/` : repères (3 à 6 %, prix au m² du 19e au 6e, acheteurs),
  tableau des 20 arrondissements (prix des notaires du Grand Paris au 2e trimestre 2026, bâti, points
  à savoir), six types d'immeubles, nos ventes parisiennes, 15 questions de propriétaires avec données
  FAQPage, formulaire. Contenu relu dans `content/paris.json` (sources gardées), lu par `src/lib/paris.ts` ;
  la page renvoie une 404 tant que ce fichier est vide.
- **Lot 100** (retours de MAV, 10/11/2026). Page Paris pour Google : plus de cartes de ventes (« ils font
  un peu pitié », une boutique parmi elles) ; tableau des 20 arrondissements en toutes lettres (« 11e
  arrondissement »), sans évolution ni bâti : **prix au m² des appartements** (médiane DVF 12 mois) et
  **rendement brut des appartements en fourchette** (loyers ANIL des 3 pièces et plus, puis des 1-2 pièces,
  rapportés au prix), lus chez Plein Bail (`marchesDesCommunes` de `src/lib/marche.ts`), à jour seuls ;
  **ventes d'immeubles entiers** repérées dans DVF (plus de 5 logements, un acte, un prix ; parts et
  démembrements écartés ; prix médian au m² dès 3 ventes) : `src/lib/dvf-immeubles.ts`, table publique
  `marche_immeubles` (migration 0019, RLS lecture seule), recalcul mensuel `/api/marche/immeubles/`
  (vercel.json), lecture `src/lib/immeubles-dvf-lecture.ts`. Note : chiffres d'appartements, **prévoir
  environ 15 % de décote** pour un immeuble entier. Sections « Ce qui pèse sur le prix » (loi de 1948,
  locataires protégés, loyers sous-évalués, DPE, petites surfaces) et « À Paris, la découpe vaut souvent
  le coup ». Page des annonces : plus de cartes de ventes ; repères (3 à 6 %, immeubles vendus à Paris,
  délai médian), quatre étapes de la vente, encadré bloc ou découpe.
- **Lot 101** (MAV, 10/11/2026 : « ça manque peut-être un peu de texte », « laisse les photos des immeubles,
  jarte le local commercial »). Page Paris : « Nos dernières ventes à Paris » avec photos (immeubles de plus
  d'un lot seulement) ; trois textes de fond sourcés dans `content/paris.json` (`blocs` : marché depuis la
  hausse des taux, étapes et obligations, fiscalité) ; **immeubles étudiés par zone** déposés par le BO dans
  `chiffres` (`immeubles_traites_75`, `immeubles_traites_<code INSEE>`, lus dans `chiffres().traitesPar`),
  affichés seulement s'ils existent (`docs/PROMPT-BO-IMMEUBLES-ETUDIES.md`). Encadrement des loyers à revoir
  dans cette page aussi après le vote du 18/11/2026.
  Même jour : **le menu déroulant de l'ordinateur reprend son panneau à fond sombre** (MAV : « quand on
  est sur fond clair on voit rien ») ; la version « F » sans fond du lot 95 est retirée.
- **Lot 102** (MAV, 10/11/2026 : « trop descriptif, je veux qu'on se vende et qu'on dise pourquoi France
  Immeuble c'est bien. Comment on estime, comment on vend et à qui. Il faut des boutons réguliers. Pour
  l'instant seule la page des prix est vraiment superbe »). Page Paris refaite : preuves (acheteurs,
  immeubles étudiés, 4,9/5), tableau des 20 arrondissements enrichi des **immeubles entiers** (prix au m²
  médian DVF, **écart en % avec les appartements**, **rendement brut déduit** = loyer ANIL des appartements
  × 12 ÷ prix au m² des immeubles, ligne « Paris, en médiane »), « Comment nous estimons » (rendement,
  baux un par un, état et DPE, bloc et découpe), « Comment nous vendons » (off-market, envoi ciblé, offres
  vérifiées, jusqu'à l'acte), « À qui nous vendons » (recherches du BO par profil), dernières ventes,
  découpe, avis, FAQ, formulaire ; un bouton d'estimation en fin de chaque section (`Relance`,
  `.porte-action`). Retirés : textes de fond, « Ce qui pèse sur le prix », types d'architecture ; une
  question « diagnostics » rejoint la FAQ.
- **Lot 103** (MAV, 10 et 12/11/2026). Ventes d'immeubles DVF : **au moins 65 % de logements en nombre
  de lots** (caves et parkings exclus, `PART_HABITATION_MIN`), table recalculée. Tableau Paris : mention
  « chiffres DVF non vérifiés : ni l'état ni le niveau des loyers », **écart réel** et colonne **« Notre
  prudence »** (rendement avec 15 % de décote sur le prix des appartements, `DECOTE_PRUDENCE`), médiane
  Paris des trois. Marchands de biens : intéressés par les immeubles mal loués ou à gros travaux ; loués au
  marché, c'est en général un investisseur qui fait la meilleure offre (MAV). Recherches visant Paris : à
  demander au BO, affichage à proposer à MAV avant.
- **Lot 104** (MAV, 12/11/2026 : « l'URL pour vendre à la découpe il est nul, le mieux c'est vendre un
  immeuble à la découpe »). Page déplacée à **`/vendre-un-immeuble-a-la-decoupe/`**, l'ancienne adresse
  redirigée en 301 (`next.config.mjs`), liens du menu, du pied de page, des articles, du sitemap et du
  fil d'Ariane mis à jour. H1 « Vendre un immeuble à la découpe » (la phrase sur la marge du marchand
  ouvre le texte du hero), description ramenée à 149 caractères, balises Open Graph. Mêmes balises et
  descriptions de moins de 155 caractères sur la page Paris et le barème.
- **Lot 105** (MAV, 12/11/2026). Description de la découpe : « Nous mettons votre immeuble en copropriété et
  le vendons lot par lot pour vous : à la découpe, il se vend bien plus cher qu'en bloc. Chiffrage offert. »
  **Images de partage** (« fais quelque chose de beau ») : 13 images 1 200 × 630 dans `public/og/` (photo du
  site sous voile noir, filet or, logo, surtitre et titre de la page, « 1 500 acheteurs · 4,9/5 sur
  Google »), branchées par `imagesPartage()` de `src/lib/partage.ts` (pages WordPress, pages neuves, blog ;
  les articles gardent leur image) ; carte `summary_large_image` pour X. Les anciennes images WordPress de
  l'accueil, Vendre, Estimer et Contact sont remplacées ; title et meta de l'accueil inchangés.
  Même jour (MAV : « je trouvais le H1 plus percutant ») : la découpe garde son H1 « La marge du marchand
  de biens, sans lui vendre votre immeuble » ; « Vendre un immeuble à la découpe » passe dans le surtitre.
- **Menu déroulant** (MAV, 10/11/2026 : « quand on est sur fond clair on voit rien ») : sur ordinateur,
  les sous-menus reprennent leur panneau à fond sombre ; la version « F » sans fond du lot 95 est
  retirée. **En production le 10/11/2026** (« Met en prod le menu déroulant », MAV), seul.
- **Découpe et images de partage en production le 12/11/2026** (« Go prod pour la découpe et les
  images de partage », MAV) : adresse `/vendre-un-immeuble-a-la-decoupe/` (ancienne en 301), surtitre
  « Vendre un immeuble à la découpe », H1 « La marge du marchand de biens, sans lui vendre votre
  immeuble », description « Nous mettons votre immeuble en copropriété… », 13 images `public/og/`
  (`imagesPartage`), carte `summary_large_image`. Les pages Paris (lots 99 à 103) restent sur la branche.
- **Lot 106** (MAV, 12/11/2026 : « passer le surtitre en H1 en gardant sa taille… si et seulement si ça
  nous aide en référencement »). Découpe : le surtitre « Vendre un immeuble à la découpe » est le H1
  (`<Eyebrow as="h1">`, même taille et même police), « La marge du marchand de biens… » reste le grand
  titre visuel en paragraphe (`.hero-titre`). Rendu identique au pixel. **En production le 12/11/2026**
  (« Go prod », MAV). Audit des autres pages à valider
  par MAV avant toute modification.
- **Lot 107** (retours #301 à #312 de MAV sur la page Paris, 12/11/2026). Tableau : filets entre
  arrondissement, appartements et immeubles ; colonne « Notre prudence » retirée ; prix au m² des
  immeubles **bas, médian et haut** et les rendements qui vont avec (`prix_m2_min`, `prix_m2_max`,
  migration 0020) ; surtitre « Prix des immeubles par arrondissement », titre « Quel est le prix des
  immeubles dans les 20 arrondissements ? », « en pratique environ 15 % de décote » ; calcul et sources
  repliés sous le tableau, sans « se mettent à jour seuls ». Estimer : « Estimer votre immeuble à
  Paris », « Des spécialistes de l'immeuble parisien, du bail à la toiture » (marché, locatif, bâti et
  rénovation énergétique, bon acquéreur ; **ne pas dire qu'on estime seulement au rendement**). Vendre :
  « Vendre un immeuble à Paris », « 100 % off-market » (pas « d'abord »), meilleure offre de notre base,
  souvent sans condition de financement, **aucun délai affiché**, l'après-offre comme partie la plus
  difficile. **DVF : les ventes une par une ne doivent pas être indexées par les moteurs** (conditions
  de réutilisation) : une base publique d'immeubles vendus passe par des agrégats, le détail en compte.
- **Lot 108** (MAV, 12/11/2026 : « Le tableau c'est trop, gardons un seul ou une façon d'afficher mieux.
  Repense le texte et la page Paris […] pour maximiser SEO et conversion […]. Quand ils lisent ils doivent
  se dire France Immeuble c'est vraiment la boîte avec qui travailler »). Page Paris refaite dans l'ordre des
  questions d'un propriétaire : preuves, estimation, prix par arrondissement, vente 100 % off-market, après
  l'offre, honoraires et mandat, bloc ou découpe, exemples de ventes, avis, formulaire, FAQ. **Un seul
  tableau de quatre colonnes** : prix médian au m² des immeubles vendus en bloc (DVF), du moins cher au plus
  cher, rendement théorique (loyer de marché des appartements, charges comprises, sur le prix médian) ; les
  appartements, l'écart, le nombre de ventes par arrondissement et la ligne « Paris » en sortent ; une ancre
  par ligne (`#arr-11`) ; une ligne d'une autre année que la plus récente ne se publie pas. H1 porté par le
  surtitre du hero (« Vendre et faire estimer un immeuble de rapport à Paris »), grand titre « Un immeuble
  parisien ne se vend pas comme un appartement », title « Estimation gratuite et vente d'immeuble en bloc à
  Paris ». « Notre spécialité : l'immeuble de rapport » et non « nous ne vendons que » (une vente de murs
  commerciaux est publiée). « Après l'offre commence le plus difficile » : préemption de la Ville, droits
  des locataires, baux et diagnostics, et ce que le vendeur suit dans son espace client. Citations d'avis
  Google au mot près (`Citation`), la ligne d'avis s'ouvre sur trois autres vendeurs (`dabord` d'`Avis`).
  FAQ de 30 questions en cinq groupes titrés (`groupe`, `lien` et chiffres vivants entre accolades dans
  `content/paris.json` ; `groupes` de `SectionFaq`, une seule réponse ouverte grâce à `nom` de `Faq`), le
  formulaire avant la FAQ, titre « Une estimation confidentielle, sans engagement de vente », bouton
  d'envoi « Estimer mon immeuble » (`libelleEnvoi`). **`Relance` ne porte plus `.porte-action`** : au
  téléphone la pilule fixe remplace les boutons de fin de section (avec `.porte-action` partout elle ne
  s'affichait plus). Sur cette page, le bouton « Estimer mon immeuble » de la barre de menu (ordinateur)
  mène à son propre formulaire. Composants partagés : `insecable` protège aussi €, guillemets, milliers,
  M€, m² ; cartes de ventes sans délai (`sansDelai`), « Meilleure offre au prix estimé » quand l'écart
  est nul ; repli d'`immeubles_traites` à 1 170 ; **`derniereAnneeDvf` ne prend qu'une année entière**
  (avant juin, l'année passée n'a que son premier semestre dans DVF). **Pilule fixe du téléphone**
  (`BoutonFixeMobile`, tout le site) : elle s'efface aussi quand une flèche de ligne qui glisse passe
  dans sa bande, et le pied de page reçoit 106 px de marge basse pour que ses derniers liens restent
  touchables sous elle. Barre de menu resserrée de 981 à 1 109 px (son bouton tenait sur deux lignes).
  `AncreStable` garde la marge d'une ligne de tableau visée. Conçue par trois plans et trois maquettes
  jugés, relue sous six angles (vérité, règles, référencement, rendu, code, lecteur), puis contrôlée
  (corrections, régressions sur 13 autres pages, rendu aux huit largeurs).
- **Lot 109** (MAV, 13/11/2026 : « le détail de chaque immeuble analysé pour les prix », « exclure les 25 %
  les plus chers et les 25 % les moins chers », « exclure les échanges, la VEFA etc »). **Erreur corrigée
  dans le calcul DVF** (`src/lib/dvf-immeubles.ts`) : DVF ne diffuse pas l'identifiant du local, et deux
  appartements de même surface et de même nombre de pièces d'un immeuble sans numéros de lot donnent deux
  lignes identiques. Les lots 100 à 108 les comptaient pour un seul : surface sous-estimée, prix au m²
  gonflé (13 rue Clapeyron, 8e : 613 m² au lieu de 1 265 m²). `locauxDe` compte désormais les lignes
  identiques (sauf un même lot numéroté répété ; les répétitions par nature de culture ne s'additionnent
  pas). Paris 2025 : 147 ventes et 6 987 € le m² en médiane, au lieu de 129 ventes et 8 866 €. **Ne jamais
  revenir à un dédoublonnage par surface et nombre de pièces.** Autres règles : nature « Vente » seule
  (échanges, VEFA, adjudications, expropriations et terrains à bâtir exclus, déjà le cas), vente à cheval
  sur plusieurs communes suivies écartée, mêmes logements vendus plusieurs fois dans l'année écartés
  (comparés sans numéro de lot), deux actes du même jour sur une même parcelle comptés pour une vente.
  **Fourchette du tableau** : sans le quart des ventes le moins cher ni le quart le plus cher, soit du
  premier au troisième quartile (`PART_ECARTEE`, `quantile`, colonnes `prix_m2_bas` et `prix_m2_haut`,
  migration 0021), à partir de cinq ventes ; la médiane n'en bouge pas (on retire autant de ventes des
  deux côtés). Calcul contrôlé par deux
  recalculs indépendants et une tentative de réfutation. Le détail vente par vente n'est montré qu'à MAV
  (rapport privé) : rien sur le site (conditions de réutilisation de DVF, lot 107).
  **Audit des 147 ventes de 2025** (trois auditeurs, un vérificateur) : 106 immeubles entiers sans lots,
  15 copropriétés vendues entières, 20 parts de copropriété, 1 vente de deux immeubles, 5 incertaines ;
  21 ventes ne mesurent pas un immeuble entier, preuve dans les lignes de DVF.
  **En attente de MAV, rien n'est appliqué** : (1) écarter les parts de copropriété par la règle « un autre
  lot bâti de la même parcelle, absent de la vente, vendu par un autre acte la même année » (13 ventes,
  aucun immeuble entier touché ; Paris 6 987 → 7 031 €, le 5e 10 036 → 8 065 €) ; (2) passer de 2025 seul
  à trois années cumulées (364 ventes, vingt arrondissements publiés ; il faudrait d'abord auditer 2023 et
  2024) ; (3) « environ 15 % de décote »,
  quand DVF corrigé mesure 27 % en médiane ; (4) le rendement théorique, qui monte jusqu'à 7,6 % (18e)
  face à la note « 3 à 6 % » ; (5) le plancher de 3 000 € (dix immeubles entiers en dessous) et le même
  immeuble vendu deux fois dans l'année (les deux ventes sont écartées). Fichiers de travail hors dépôt.
- **Lot 110** (MAV, 13/11/2026, retours #297 à #300 et #313 à #357 sur la page Paris ; « une nouvelle façon
  d'afficher le tableau des prix qui sera plus simple », « inclure la décote en pourcentage par rapport aux
  ventes d'appartements »). **Tableau à cinq colonnes** : prix médian, **décote** face aux appartements
  vendus seuls (même fichier DVF, même année : `ventesAppartements`, un seul appartement, un seul prix,
  3 000 à 30 000 € le m², médiane dès 30 ventes ; colonnes `appart_nb_ventes` et `appart_prix_m2_median`,
  migration 0022), **note de fiabilité de 1 à 5** à la place de la fourchette (`noteFiabilite` : largeur de
  la fourchette ÷ prix médian ÷ √ventes ; jusqu'à 0,04 : 5 ; 0,07 : 4 ; 0,10 : 3 ; 0,15 : 2 ; au-delà ou
  sous cinq ventes : 1), rendement théorique. Plus de légende du prix médian, titre du tableau sur une
  ligne, source DVF et mois du relevé dans le détail replié (licence ouverte). Décotes de 2025 : de 9 %
  (8e) à 47 % (18e), 28 % pour Paris. Hero : le grand titre est le H1, « Vendre votre immeuble à Paris au
  meilleur prix », surtitre « Estimation et vente d'immeubles de rapport », « depuis 2018 » (pas « près de
  10 ans »). **Acheteurs d'immeubles parisiens** : le site ne peut pas les compter, le BO doit déposer
  `acheteurs_paris` et `acheteurs_paris_investisseur`, `_marchand`, `_patrimonial`
  (`docs/PROMPT-BO-ACHETEURS-PARIS.md`) ; d'ici là, le chiffre global avec son vrai libellé. Estimation :
  « Le marché », « Le locatif », « Le bâti », « La cible » ; on ne tient pas compte de l'avis de l'ABF, on
  compte une rénovation plus chère en secteur protégé. Vente : « Des acheteurs connus et reconnus », « La
  meilleure offre pour votre immeuble », trois profils d'acquéreurs à la place des compteurs. **Après
  l'offre : ni préemption, ni droits des locataires** (« c'est fait par les notaires et tous les acquéreurs
  prorogent les baux »), **ni espace client** (« parlons pas encore de l'espace client ») : quatre cartes
  sur le travail documentaire (locatif, diagnostics, technique, pièces complémentaires). Honoraires
  « TTC ». **Rangées de cartes alignées** (pictos, titres, débuts de texte sur les mêmes lignes) par
  sous-grille (`CarteArgument`, `.paris-ligne`) : « fais pareil à chaque fois qu'on a ce genre de
  dispositions ». Découpe : une option, chiffrée seulement si le client le souhaite ; bouton « Voir la vente
  à la découpe » dans un nouvel onglet (`nouvelOnglet` de `Button`), les deux boutons visibles au téléphone
  (`porte-action`). Ventes : toutes nos ventes d'immeubles à Paris, ligne qui glisse au-delà de trois ;
  cartes « Immeuble mixte rue Mouffetard », « Loyer », prix au m² sous le prix (`avecType`,
  `libelleLoyer`, `prixAuM2` de `CarteVente`, page Paris seulement). FAQ : 15 réponses réécrites, droit
  des baux relu aux sources (loi Aurillac : c'est l'acquéreur qui s'engage à proroger les baux, rien
  d'office ; congé pour vendre à l'échéance ; plus d'accord collectif ; découpe chiffrée à la demande).
  Page des annonces Google mise en accord (sans annonce, « prix réaliste », découpe à la demande,
  acheteurs « à Paris » seulement avec le chiffre du BO) ; FAQ de Vendre : honoraires « TTC », découpe
  chiffrée à la demande. **Migration 0023** : la table `chiffres` admet les clés qui portent des
  chiffres ; `immeubles_traites_75`, demandée au BO au lot 101, était refusée par la base. Relu sous six
  angles (droit, règles, retours un par un, rendu de 320 à 2 560 px, code, alignement des autres pages) :
  chaque section tient à 836 px de 1 100 à 2 560 px de large. Hero : « Forts de notre expérience de la
  vente d'immeubles à Paris depuis 2018 et d'un réseau de N acheteurs… » (pas « nous sommes les
  meilleurs »). **En attente de MAV** : « comptez plutôt 15 % » face à une décote mesurée de 9 à 47 % ; la
  règle de la note (écart et nombre de ventes, ou écart seul) ; la colonne du rendement théorique (jusqu'à
  7,6 %) face à « 3 à 6 % » ; « en 24 heures » dans la carte de la vente ; carte de la rue Mouffetard
  (loyer affiché 247 544 €, soit 3,9 %, pour 3,4 % brut affiché) ; mêmes cartes de ventes sur les autres
  pages ; les points du lot 109.
  **Même alignement sur les autres pages** (13/11/2026, inventaire de 119 rangées sur 8 pages) : atouts
  et méthode de Vendre (lignes réservées au titre), cartes numérotées d'Acheter, verres de l'Off-market
  et offres de l'accueil (sous-grille), libellés du réseau de l'accueil de 720 à 979 px. Écart de 0 px de
  320 à 1 920 px, hauteurs de section inchangées (sauf à 320 px de large). Une carte `.card--filigrane`
  est un conteneur de requête : pour en faire une sous-grille, lever `container-type`. Au téléphone,
  `.grid.grid--ligne-mob` pose `gap:12px` : une règle `row-gap:0` doit être plus précise qu'elle. Non
  faits, en attente de MAV : Découpe « Deux acheteurs » de 760 à 1 090 px (+9 px à 1 024 × 768), rangées
  d'avis (cinq pages), cartes de Nos ventes (+120 px de page).
- **Lot 111** (MAV, 13/11/2026 au soir, retours #358 à #373 et ses réponses aux points du lot 109).
  **Fiabilité en étoiles**, d'une à trois, pleines et vides (« C'est moche l'affichage de la fiabilité.
  Mets-nous soit une note sur 5 soit des étoiles 1 à 3 ») : `NoteFiabilite` vaut 1, 2 ou 3, trois étoiles
  jusqu'à 0,07 d'incertitude, deux jusqu'à 0,15, une au-delà ou sous cinq ventes. **Décote** : « le plus
  souvent de 10 à 30 % » (« on peut dire de 10 à 30 % »), plus d'« environ 15 % » sur la page ni dans sa
  FAQ. **Rendement** : « {X} en général » (« Si on a 3,5 on dit 3,5 à 6,5 en général »), tiré des
  rendements théoriques du tableau sans le plus bas ni le plus haut, arrondi au demi-point vers l'extérieur
  (`fourchetteRendement`, `libelleRendement`, repli `RENDEMENT_PARIS_REPLI` de 3,5 à 6,5 %, aussi sur la page
  des annonces) ; clé vivante `{rendementParis}` dans la FAQ. Les articles disent encore « 3 à 6 % » : à
  trancher par MAV. **Une année publiée, trois gardées** (« garde peut-être les 3 années pour qu'on puisse
  publier sur notre site sur une page à part au besoin ou pour faire un dossier presse ») : 2023 et 2024
  sont en base (98 et 119 ventes à Paris, non auditées vente par vente), la tâche mensuelle les recalcule
  après l'année publiée (`ANNEES_GARDEES`, `BUDGET_MS`), la page ne publie que la plus récente. **Parts de
  copropriété : on ne les écarte pas** (« si y a plus de 6 lots à la même adresse c'est éventuellement
  OK » : c'est déjà la règle, plus de cinq logements). **Plancher de 3 000 € le m² confirmé** (« en dessous
  c'est donné »). Cartes d'arguments **sans filet vertical** (#367, #369, #371 : « c'est moche »).
  **Citations** : un grand guillemet or dans la police des titres ouvre la citation, un guillemet or la
  ferme, même dessin pour les quatre (#368, #373). **Lignes qui glissent en `marches`**, comme les atouts
  de Vendre et les avis (#370, #372 : « on fait quoi qu'il arrive la même chose que sur le reste du
  site ») ; la sous-grille d'alignement traverse la case (`.ligne-cartes.paris-ligne > .ligne-case`).
  Au téléphone, chaque carte d'argument reçoit le cadre discret des cartes d'avis : sans lui, la voisine
  qui dépasse dans la marge était un bout de texte coupé. La pilule fixe s'efface aussi devant une
  citation posée sous une rangée (`BoutonFixeMobile`). Relu par trois relecteurs (code, rendu de 320 à
  2 560 px, fidélité aux retours) : une seule formule de rendement pour la page Paris et la page des
  annonces (`rendementsTheoriques`), tâche mensuelle bornée dans le temps, « de 10 à 30 % » aussi sur la
  page des annonces. Les trois preuves sous le hero gardent leur filet or (non visées par les retours).
  **FAQ** (#358 à #366), rédigée puis relue sous trois angles : 33 questions en six groupes ; nouveau
  groupe « Acheteurs d'immeubles à Paris et offres d'achat » (qui achète, à qui vendre, délai d'une offre
  sans promesse, offre sans condition de financement qui n'est pas un paiement comptant, indemnité
  d'immobilisation de 10 % dont souvent 5 % à la signature, délai de vente sans chiffre, core, core plus,
  value-add) ; mauvais DPE : « la baisse dépasse rarement de beaucoup le montant des travaux », plus rien
  sur les pièces de moins de 9 m² ; DPE collectif sans les copropriétés ; DPE et surface de chaque logement
  demandés par les acheteurs ; travaux souvent laissés à l'acquéreur (pas de frais de notaire dessus, prêt,
  différé, date de son choix), La Team Reno chiffre tout l'immeuble et s'engage sur ses prix ; questions
  sur le PLU bioclimatique et la taxe foncière retirées. À ne pas remettre dans la FAQ : la préemption dans
  le délai de vente (#351), une promesse de délai. **En attente de MAV** : « en 24 heures » (maintenant
  aussi dans la FAQ) ; la formule de La Team Reno ; relecture par un notaire des réponses sur l'offre sans
  condition et l'indemnité ; le lien de la FAQ vers l'article sur le mauvais DPE ; « 3 à 6 % » des
  articles. Réponses sur le DPE à revoir avec le rappel du 21/11/2026 (projet de loi sur les logements
  classés G).
- **Lot 112** (MAV, 14/11/2026 : « les mêmes titres sur PC que sur téléphone pour les prix au m², que ça
  tienne sur une ligne », « enlève les séparateurs or sur les 3 chiffres », « copie le style du reste du
  site pour les 3 chiffres et pour ceux où t'as enlevé les séparateurs verticaux »). Page Paris. Tableau :
  titres courts sur ordinateur aussi (« Prix médian », « Décote », « Fiabilité », « Rendement théorique »),
  sur une ligne dès 600 px ; le libellé long reste pour les lecteurs d'écran ; la première colonne garde
  « Arrondissement » sur ordinateur. **Les trois chiffres sous le hero sont des cartes du site**
  (`.card.card--filigrane`, picto en filigrane, `.stat-number` et `.stat-label` or, une ligne de texte),
  sans filet or (`.paris-preuves`). **Cartes d'arguments** (`.paris-carte`) : cadre des cartes du site à
  toutes les largeurs (filet `--color-ligne`, rayon `--radius-card`, fond `--color-noir-3` adouci, bord
  bronze au survol ; sur crème, filet noir à 14 %). Pour que chaque section tienne encore sur un écran de
  1 100 à 2 560 px : cartes à quatre resserrées (12 px entre elles, marges internes de 16 et 14 px),
  section « Après l'offre » resserrée ; de 1 100 à 1 199 px, texte des cartes à .86rem et citation sous
  « Après l'offre » masquée. La page des annonces garde ses repères à filet or (`.paris-reperes`) : non
  visée, à trancher. **Les trois années** (2023 à 2025 en base) : avis donné à MAV, un article baromètre à
  part plutôt que des onglets d'années sur la page Paris (par arrondissement et par an, trop peu de ventes
  pour comparer) ; rien n'est écrit sans son accord, et 2023 et 2024 restent à auditer vente par vente.
- **Pages Paris en production le 14/11/2026** (« Tout est top tu peux passer en prod », MAV) : lots 99 à
  112, soit `/vendre-un-immeuble/paris/` (dans le sitemap), `/estimation-immeuble-paris/` (hors index, hors
  sitemap), la table `marche_immeubles` et sa tâche mensuelle `/api/marche/immeubles/`.
- **Lot 113** (MAV, 14/11/2026 : « Go article 3 années et on continuera sur plusieurs années sans
  effacer les précédentes et on fera des tableaux d'évolution. Annonce google fait le même style que le
  reste du site. 24 h ok, la Team Reno j'aimais bien ta phrase, ok notaire, ok pour 3,5 6,5. La page
  Paris est dans le pied de page pour la retrouver ? »). **Baromètre** `/prix-immeuble-de-rapport-paris/` :
  un article du blog (`content/articles.json`, à la racine, dans le sitemap et le blog), dont trois
  emplacements (`data-barometre="paris"`, `"resume"`, `"arrondissements"`) sont remplis par
  `src/lib/barometre.ts` avec **toutes les années** de `marche_immeubles` : tout Paris par année (ventes,
  prix médian des immeubles et des appartements, décote, variation sur un an) et les vingt arrondissements
  par année (prix dès trois ventes, « * » de trois à quatre). Chaque nouvelle année ajoute une ligne et une
  colonne d'elle-même. **La tâche mensuelle n'efface jamais une année** (écriture par-dessus des trois
  dernières seulement) et écrit une ligne **tout Paris** sous le code `75056` (`CODE_PARIS`), calculée sur
  les ventes des vingt arrondissements réunies (une médiane de Paris ne se déduit pas des médianes des
  arrondissements) ; elle régénère l'article. Trois chiffres DVF en tête de l'article à la place des
  repères habituels. Le texte d'analyse est daté (2023 à 2025) et à relire à chaque nouvelle année.
  Liens vers le baromètre : article « Comment vendre un immeuble à Paris », article sur la hausse des
  taux, FAQ Paris (question du prix au m²), plan du site. **Page des annonces au style du site** :
  repères en cartes `.card--filigrane` (chiffre plus petit, cartes qui passent à la ligne sous 300 px),
  étapes en cartes sur crème alignées par sous-grille, encadré « bloc ou découpe » sans filet or ;
  `.paris-reperes` supprimé. **« Vendre à Paris »** dans le pied de page (colonne Vendre) et le plan du site :
  la page n'était liée de nulle part. Pas dans le menu (MAV, 14/11/2026 : « je le veux dans le pied de page »). **Décisions de MAV** : « en 24
  heures » gardé (carte de la vente et FAQ Paris) ; « La Team Reno chiffre tout l'immeuble et s'engage
  sur ses prix » gardé ; réponses sur l'offre sans condition et l'indemnité d'immobilisation validées ;
  **« 3,5 à 6,5 % » partout pour Paris**, articles compris (« Comment vendre un immeuble à Paris »,
  « Immeuble d'habitation ou immeuble de bureaux »).
  **Audit vente par vente de 2023 et 2024** (même méthode que 2025, deux auditeurs par année et un
  vérificateur, fichiers `v4-*` hors dépôt) : 2023, 98 ventes, aucune erreur de calcul ; 2024, 119
  ventes, deux erreurs (un portefeuille de huit adresses en un prix, une vente en deux actes non
  réunie), médiane 7 791 → 7 817 € une fois corrigée. Les trois années se comparent pour tout Paris
  (baisse de 2023 à 2025 réelle, aussi sur les seuls immeubles entiers : 8 375, 7 867, 7 067 €) ;
  2023-2024 est stable (−2 %, dans la marge d'erreur) ; par arrondissement, aucune comparaison d'une
  année à l'autre n'est fiable (0 à 22 ventes). **En attente de MAV, rien n'est appliqué** : quatre
  corrections du calcul détectables par programme (portefeuille mixte, vente en deux actes élargie,
  acte sans prix, garder le dernier acte d'un même immeuble vendu deux fois), à appliquer aux trois
  années à la fois ; effet sur la médiane de Paris inférieur à 1,5 %.
- **Lot 114** (MAV, 15/11/2026 : « Pour l'immeuble en double en 2023 tu prends le dernier. […] Oui on
  écarte quand ça prend des lots d'autres copro. Oui pour deux actes. Oui pas compter un acte sans prix
  comme une deuxième vente, oui garder le deuxième acte. Le lien c'est un nouvel onglet. Pour le calcul
  du rendement 2023 et 2024 il faudra prendre en base les loyers moyens de l'époque »). **Quatre
  corrections du calcul DVF** (`ventesImmeubles`), pour toutes les années : une vente qui mêle un
  immeuble sans numéros de lot et des lots numérotés d'une autre parcelle au-delà de 10 % de la surface
  est écartée (`prendDesLotsDAutresCopros`, `PART_AUTRE_COPRO_MAX`) ; une vente d'un seul acte et un autre
  acte du même jour sur la même parcelle, à lots différents, sont réunis quand aucun prix n'est rond et
  que leur somme l'est (multiple de 10 000 €) ; un acte sans prix ne compte pas dans les séries ; une
  série vendue exactement deux fois, à deux dates, sans numéros de lot, garde son dernier acte (reprises
  du même jour et parts d'indivision toujours écartées). Paris : 2023 101 ventes, 8 043 € ; 2024 121,
  7 791 € ; 2025 150, 7 009 €. **Les prix corrigés ne sont écrits en base qu'à la mise en production**
  (la page Paris en ligne les lit) : `maj-prix-114.sql` hors dépôt, ou la tâche mensuelle. **Loyers de
  chaque année** : colonnes `loyer_m2` et `loyer_millesime` (migration 0024, appliquée), carte des
  loyers de l'État (ANIL, « Indicateurs de loyer appartement », édition de l'année des ventes, trouvée
  par l'API de data.gouv.fr : `src/lib/loyers-anil.ts`) ; tout Paris = moyenne des vingt
  arrondissements pondérée par le nombre d'annonces ; la tâche mensuelle les écrit avec chaque année
  (sans loyer si l'édition n'est pas encore parue, rien n'est effacé) ; loyers 2023 à 2025 déjà en base.
  Paris : 29,12, 31,34 puis 32,13 € le m² par mois. **Baromètre** : troisième tableau, rendement
  théorique par arrondissement et par année (loyer de l'année × 12 ÷ prix médian de l'année,
  emplacement `data-barometre="rendements"`), phrase du rendement de Paris dans le résumé (4,3 % en
  2023, 5,5 % en 2025), section « Le rendement théorique, année par année ». **FAQ Paris** : tous les
  liens s'ouvrent dans un nouvel onglet ; le lien vers le baromètre s'affiche enfin (son titre manquait
  dans la réponse). **« Vendre à Paris » au menu Vendre** et dans le pied de page (MAV, 15/11/2026 :
  « oui », après l'avis donné). **Six tableaux au baromètre** (MAV, 15/11/2026 : « il manque les
  rendements […], l'évolution vs les années précédentes, la décote vs le prix des apparts de l'époque.
  Faudra […] mettre plusieurs tableaux qui expliquent différentes choses ») : tout Paris, prix des
  immeubles et des appartements avec leur évolution sur un an et la décote (`paris`) ; tout Paris,
  loyer de l'année, prix et rendement avec leur évolution (`paris-rendement`) ; par arrondissement, prix
  (`arrondissements`), évolution d'une année à l'autre et sur toute la période (`evolutions`), décote
  face aux appartements de la même année (`decotes`), rendement avec les loyers de l'année
  (`rendements`), chacun sous son intertitre (H2 ou H3). Garde-fous de la relecture, sans effet de 2023
  à 2025 : l'acte ajouté à une vente en deux actes porte cinq logements ou moins, un seul candidat, un
  prix au moins qui n'est pas un compte rond de milliers ; le dernier acte d'un immeuble vendu deux fois
  n'est gardé que s'il vaut au moins 80 % du premier. Recalcul indépendant en Python : 504 valeurs
  identiques. Cas discutable gardé par la règle de MAV : le 2e en 2024 (deux actes à 13 jours, 1,3 puis
  1,7 M€).
- **Lot 115** (MAV, 15/11/2026 : « sur chaque cellule l'évolution en % par rapport à l'an passé. Ça nous
  fait un seul tableau pour deux données »). Baromètre : le prix par arrondissement et son évolution sur un
  an sont dans la même case (prix, puis nombre de ventes et évolution, l'évolution sous le nombre de ventes
  au téléphone), dernière colonne « 2023 à 2025 » ; le tableau des évolutions (`evolutions`) est retiré,
  cinq tableaux. Prix jamais coupés (`.barometre__val`), tableau resserré sous 420 px (`.barometre--serre`).
  Reventes à quelques jours gardées par la règle du dernier acte (MAV : « garde les reventes »).
  **Lots 113, 114 et 115 en production le 15/11/2026** (« Go prod », MAV), prix corrigés écrits en base
  au même moment.
- **Lot 116** (MAV, 15/11/2026 : « Pas besoin de 2023 à 2025 et pas besoin non plus du nombre de
  ventes »). Baromètre, tableau des prix par arrondissement : le prix et, dessous, « −12 % sur un an »,
  rien d'autre ; colonne de la période et nombre de ventes retirés, `.barometre--serre` supprimé. Sur la
  branche, en attente de l'accord de MAV.
- **Lot 117** (MAV, 15/11/2026 : « quand je dis 2023 2025 c'est la variation entre deux ans vu qu'on a une
  courbe normalement sur l'article »). **Courbe des prix à Paris** en tête du baromètre
  (`data-barometre="courbe"`, `courbeParis` de `src/lib/barometre.ts`) : prix médian au m² des immeubles
  vendus en bloc (trait bronze profond) et des appartements vendus seuls (tirets), un point par année,
  valeurs de la première et de la dernière année, une seule échelle ; SVG calculé au serveur, 560 px au
  plus. Valeurs des tableaux jamais coupées (« −21 / % » au téléphone).
  **Lots 116 et 117 en production le 15/11/2026** (« Go prod », MAV).
- **Lot 118** (MAV, 15/11/2026 : « deuxième courbe ok, enlève sur un an, rajoute la colonne fiabilité (et
  au survol le nombre de ventes […]) sinon propose comment faire pour montrer la fiabilité de chaque
  année »). Baromètre : **courbe du rendement théorique** de Paris sous « Loyers et rendement »
  (`courbeRendement`, `data-barometre="courbe-rendement"`, même fonction `courbe` que les prix) ; tableau
  des prix par arrondissement : le prix, puis l'évolution (« −12 % », sans « sur un an ») et **trois
  étoiles de fiabilité par année** (`noteFiabilite`, mêmes seuils et même dessin que la page Paris ;
  `prix_m2_bas` et `prix_m2_haut` lus par `historiqueParis`), le **nombre de ventes au survol ou au
  toucher** des étoiles (`.barometre__fiab`, `data-ventes`) ; l'astérisque des prix de trois ou quatre
  ventes disparaît de ce tableau (une étoile le dit). Une seule colonne de fiabilité ne convient pas :
  chaque année a la sienne. Sur la branche, en attente.
- **Lot 119** (MAV, 15/11/2026 : « Y a trop d'étoiles, on peut pas les mettre juste à côté de
  l'arrondissement en moyenne des 3 années et au survol on met juste les ventes pour les 3 années »).
  Tableau des prix par arrondissement : **une seule note par arrondissement**, à côté de son nom (sous le
  nom au-dessous de 420 px), moyenne des notes `noteFiabilite` des années qui ont un prix publié, arrondie
  vers le bas à la demie (`etoilesArrondissement`) ; au survol ou au toucher, « Ventes : 5 en 2023, 10 en
  2024 et 22 en 2025 » ; les cases ne gardent que le prix et l'évolution. L'infobulle passe à la ligne
  (210 px au plus) : d'une ligne, elle élargissait le tableau à 320 px. Arrondi vers le bas validé par MAV.
  **Lots 118 et 119 en production le 15/11/2026** (« 1 et 2 OK », MAV).
- **Lot 120** (MAV, 15/11/2026 : « Vérifie ton article, il fait un peu IA », « un bouton sur la page
  c'est top. On peut pas en mettre un sur tous les articles de blog »). Baromètre réécrit en phrases
  simples : plus de « Les années précédentes restent : les tableaux s'allongent… », moins de deux-points
  de mise en scène, plus de formule (« Un prix médian ne dit pas… », « Lisez ces chiffres comme… ») ;
  intertitre « Faire estimer votre immeuble à Paris ». **Un bouton dans le texte de chaque article**
  (`boutonDansLeTexte` de `src/lib/article-landing.ts`) : « Estimer mon immeuble » ou « Déposer ma
  recherche » vers `#estimer`, avant le dernier intertitre (quatre ou plus), avant le deuxième (trois),
  en fin de texte sinon ; un article qui en a déjà un ne change pas. Au téléphone, la pilule fixe le
  remplace (`double-fixe`), comme les autres boutons qui mènent au formulaire.
  **Lot 120 en production le 15/11/2026** (« Go prod », MAV).
- **Lot 121** (MAV, 15/11/2026 : « très IA », « y a pas les titres sur le formulaire », « la décote face
  aux appartements c'est bizarre de mettre ça seul », « baromètre ok pied de page », « un hero plus
  fourni »). **Titres des formulaires au téléphone** : sur crème, `.section--creme .field label` les
  mettait en noir, y compris dans la carte noire du formulaire (articles : noir sur noir, invisibles) ;
  `.section--creme .form-shell .field label` les garde clairs. Baromètre : « De 2023 à 2024, le prix a peu
  changé. C'est en 2025 qu'il a vraiment baissé. » ; plus d'intertitre H3 pour la décote, le tableau suit
  le paragraphe sur la décote ; **hero** avec « immeubles de rapport » en or, surtitre « Blog · Baromètre
  des prix », chapeau (`chapeauBarometre`) et second bouton « Les prix par arrondissement » vers
  `#prix-arrondissements`. **« Prix des immeubles à Paris »** dans le pied de page (colonne Vendre).
  **Lot 121 en production le 15/11/2026** (« Go », MAV).
- **Lot 122** (MAV, 15/11/2026 : « c'est bien d'avoir des boutons et de beaux heros »). **Hero de chaque
  article** comme celui des pages : mots du titre en or (`h1Accent`, le texte du H1 ne change pas), une
  phrase sous le titre (`chapeau`, écrite pour chaque article : les descriptions Google sont trop
  télégraphiques pour être lues), **un seul bouton** vers le formulaire (MAV, 15/11/2026 : « pas de second
  bouton » ; le baromètre garde « Les prix par arrondissement », déjà validé au lot 121). Sous 700 px de
  haut, le chapeau s'efface ; sous 600 px, la date aussi : le hero tient sur un écran de 320 × 568.
  **Lot 122 en production le 15/11/2026** (« Go prod », MAV).
- **Lot 123** (MAV, 15/11/2026 : « Ils ont pas besoin de savoir tout ça »). Baromètre, « Notre méthode » en trois
  paragraphes (355 mots → 136) : source DVF et licence, immeubles de plus de cinq logements, ventes qui
  faussent le prix écartées (échanges, enchères), vérification une à une, médiane, appartements et loyers
  de la même année. Plus de liste des règles de calcul dans l'article ; le détail replié de la page Paris
  ne change pas. Sur la branche, en attente.
- **Lot 124** (MAV, 15/11/2026 : « comment on optimise le geo claude et chatgpt », puis « Fais tout mais montre
  moi ce qui modifie visuellement et textuellement le site avant de produire »). **Réponse en bref** en tête de
  chaque article (`enBref` de `content/articles.json`, bloc `.article-bref` à filet bronze sous les repères) :
  deux ou trois phrases tirées du seul texte de l'article ; celle du baromètre est calculée
  (`enBrefBarometre`). **Données structurées** : l'accueil, qui n'en avait aucune, décrit l'agence
  (`organisation()` enrichie : description, logo, e-mail, fiche Google en `sameAs`) et le site (`siteWeb()`) ;
  l'auteur des articles renvoie à la même agence (`@id`). **Baromètre en jeu de données** : `Dataset`
  (`datasetBarometre`) et fichier `/donnees/prix-immeubles-paris.csv` (agrégats seulement, « ; » et virgule
  décimale), lien en fin de méthode. **`/llms.txt`** (résumé du site pour les assistants). **IndexNow** : clé
  publique `public/4786be7e6c8d4f720cf80414e4de03fb.txt`, `node scripts/indexnow.mjs` après chaque mise en
  production (Bing, dont se sert ChatGPT). Page Paris : le détail replié du calcul raccourci comme la méthode
  du baromètre (lot 123). Restent à MAV : Bing Webmaster Tools, avis Google, citations dans la presse.
  Décisions de MAV (15/11/2026) : « Merci de citer France Immeuble » gardé (« les IA […] seront obligées de
  nous citer »), nombre de ventes gardé dans le CSV, réponses préemption et promoteur validées ; estimation
  sans « l'occupation réelle des dernières années » ; **l'off-market se vend plus vite, pas moins vite**
  (« on attend pas le client, on envoie à tous les investisseurs potentiellement intéressés ») : réponse en
  bref et phrase de l'article corrigées. Aucun profil public (LinkedIn, Pages Jaunes…) trouvé avec certitude :
  `sameAs` n'a que la fiche Google. Fin de l'article off-market (MAV, 15/11/2026 : « c'est plus facile de vendre en
  off market que attendre que l'acquéreur arrive ») : « Ils se vendent aussi plus facilement qu'avec une
  annonce… ». **Lots 123 et 124 en production le 15/11/2026** (« Go prod », MAV).
  Même jour : profils publics de l'agence donnés par MAV (LinkedIn, Facebook, Pages Jaunes, MeilleursAgents,
  agenceimmo-france, Tracxn) ajoutés au `sameAs` de `organisation()`. **En production le 15/11/2026** (« Go prod », MAV).
- **Lot 125** (MAV, 15/11/2026 : l'historique des ventes par arrondissement d'un concurrent, « nous en texte »,
  « toutes les ventes d'immeubles de DVF je veux qu'elles soient indexées donc je veux qu'on trouve une
  solution »). Page **`/ventes-immeubles-paris/`** (sitemap) : hero, trois repères, sommaire des vingt
  arrondissements, une section par arrondissement avec une phrase d'agrégats (ventes, avec un commerce,
  logements en général, prix médian de la dernière année), puis la liste vente par vente : rue sans numéro
  (nom officiel de la BAN), mois, habitation ou mixte, prix, prix au m², surface, rendement théorique (loyer
  ANIL de l'année), lots (type, pièces, surface ; pas de loyer, DVF ne le connaît pas), photo. **Le détail
  ne passe jamais dans le HTML** : `VentesDvf` le charge depuis `/api/ventes-dvf/` (robots.txt l'interdit,
  `X-Robots-Tag: noindex`, `data-nosnippet`) ; Google indexe le texte et les agrégats. Contrôlé par script :
  aucun prix ni aucune rue de vente dans le HTML servi. Même sélection que les médianes
  (`detailVentesImmeubles`, `retenues` partagée avec `ventesImmeubles`, chiffres inchangés : 101, 121, 150).
  Table `ventes_immeubles_dvf` (migration 0025, RLS lecture seule), tâche mensuelle `/api/marche/ventes/`
  (vercel.json) qui garde rue et photo déjà cherchées. **Photos** : Panoramax seulement (licence libre,
  auteur cité, « photo recadrée ») ; Google Street View et Apple Plans refusés (leurs conditions interdisent
  la reprise, même recadrée ou floutée) ; 360° recadrés vers l'immeuble, photo ordinaire gardée seulement si
  elle le vise (25°), **rez-de-chaussée flouté en fondu** (numéro, enseignes, passants) par
  `/api/ventes-dvf/photo/[id]/` (un an en cache). 167 photos pour 372 ventes. **En production le 16/11/2026** (« GO », MAV) : migration 0025 appliquée, 372 ventes écrites en base (enrichies), la tâche mensuelle prend la suite.
- **Lot 126** (MAV, 16/11/2026 : « Yes » aux liens, « Oui ou sinon pas besoin par arrondissement » pour le
  titre). Page des ventes : H1 « Les immeubles de rapport vendus à Paris ». Liens vers `/ventes-immeubles-paris/` :
  pied de page (colonne Vendre), plan du site, baromètre (phrase sous le tableau des arrondissements) et page
  Paris (second bouton noir « Voir les ventes une par une », « Voir les ventes » au téléphone, sous le tableau des
  prix, `porte-action`). Les 205 ventes sans photo sont listées pour MAV dans un tableau Drive avec liens Street
  View (pas de captures : les conditions de Google l'interdisent).
- **Lot 127** (MAV, 16/11/2026 : « j'aurais préféré sous forme de liste », « la carte interactive avec toutes les
  ventes […] une légende avec des couleurs selon les prix au m² et/ou rendements […] quand on survole un lieu on a
  la carte »). Page des ventes : **carte des ventes** (`VentesCarte`, `src/components/ventes-dvf/`) après
  l'introduction, points en bronze du profond (bas) au clair (haut) par quintiles, prix au m² ou rendement, filtre
  par année, fiche au survol (au toucher, sous la carte), clic sur un arrondissement pour le rapprocher, zoom aux
  boutons, Ctrl + molette, deux doigts. **Fond de carte dessiné par nous** : BD TOPO de l'IGN (Licence ouverte),
  `public/carte/paris.json` (237 Ko compressé, chargé à l'approche), refait par `scripts/carte-paris-telecharger.mjs`
  puis `scripts/carte-paris-construire.mjs` ; **aucune tuile tierce**. Ventes **en liste** (`VentesDvf`) : une
  ligne par vente, tri, ligne qui se déplie (photo, lots). Toutes les ventes chargées une fois par
  `/api/ventes-dvf/?code=paris` (avec `lat`, `lon`), toujours hors HTML. **Scan de Bing** (16/11/2026) : descriptions
  du plan du site, des mentions légales et du compte ; texte alternatif sur toutes les images (`altImage` de
  `src/lib/visuels.ts` pour les photos de fond) ; title d'une annonce de plus de 65 caractères sans le nombre de
  lots (`titreCourt`). **Lots 126 et 127 en production le 16/11/2026** (« Go prod », MAV).
- **Lot 128** (MAV, 16/11/2026 : « réunit pas les apparts dans l'état loc des immeubles »). Liste des ventes, détail
  d'une vente : les lots en tableau, un lot par ligne (« T2 », « Maison T4 », « Local commercial », puis la
  surface ; MAV : « un tableau directement et T2/T3 »), deux appartements identiques font deux lignes
  (`LotsVente`, `typeDeLot`) ; **loyer théorique par lot** (loyer de marché des appartements de l'année ×
  surface × 12, commerces compris, arrondi à 10 € ; `loyerM2` rendu par `/api/ventes-dvf/`) et **ligne de total**
  (surface et loyer de tous les lots, même repliés), note sous le tableau (MAV : « loyer théorique c'est bien et
  un total aussi ») ; deux colonnes côte à côte dès 1 200 px et au-delà de dix lots, un seul
  tableau en dessous ; **toutes les listes se remplissent ensemble** (`surVentes`) et la page se recale sur
  l'arrondissement choisi dans le sommaire (en production, « 13e » menait au 7e : les listes du dessus
  grandissaient une à une) ; au-delà de 22 lots, « Voir les N autres lots » (70 % des ventes en ont 22 ou moins ; seuil validé par MAV),
  remplacé au lot 129. Sur la branche, en attente.
- **Lot 129** (MAV, 16/11/2026 : « à chaque arrondissement je veux que tu mettes la carte comme pour les immeubles
  vendus », « au lieu de décembre 2025 tu mets 12/2025 », « un surtitre vente d'immeuble dans le x arrondissement et
  juste en dessous un gros titre en or avec écrit juste l'arrondissement », « un défilement contenu à l'intérieur d'un
  conteneur […] un seul tableau […] toujours la même hauteur max […] le titre de la première ligne fixe »). En-tête de
  chaque arrondissement : surtitre en H2 « Ventes d'immeubles dans le 11e arrondissement » (texte complet pour
  Google), grand titre en or « 11e arrondissement » (visuel, `aria-hidden`), « N ventes de 2023 à 2025 », petite carte
  de Paris, l'arrondissement en bronze (`CarteArrondissement`, mêmes contours IGN que la carte des ventes, dessinée au
  serveur) ; au téléphone, la carte à côté du surtitre et le titre sur toute la largeur. Dates en chiffres partout sur
  la page (« 12/2025 », `moisAnnee`). Lots : **un seul tableau dans un cadre de 320 px de haut au plus qui défile**, ligne
  de titres et total collés en haut et en bas (`position: sticky`), plus de bouton ni de deux colonnes.
- **Lot 130** (MAV, 16/11/2026 : « à la place d'une photo mets juste un picto d'immeuble avec commerce quand c'est
  mixte et avec juste de l'habitation quand ça ne l'est pas », « une astérisque sur loyer par an […] pas mettre un
  loyer par mois pour que ce soit plus lisible ? »). Vente sans photo : un immeuble dessiné au trait (`FacadeDessin`),
  vitrine sous un store rayé pour un immeuble mixte, porte cochère pour un immeuble d'habitation, libellé dessous ;
  les photos Panoramax existantes restent. Tableau des lots : **« Loyer / mois* »** (loyer de marché × surface,
  arrondi à 10 €), total par mois et « soit N € par an » calculé sur les loyers exacts (il redonne le rendement
  théorique), note « * Loyer théorique : … ». Pour les photos que MAV fera chercher : CSV privé hors dépôt
  (identifiant = `id` de la vente, nom de photo `<id>.jpg`, adresse avec numéro tirée de DVF, coordonnées) ;
  ne pas publier ces adresses avec numéro. **Lots 128, 129 et 130 en production le 16/11/2026** (« Go prod », MAV).
- **Lot 131** (MAV, 16/11/2026 : « tu me mets les pictos c'est mieux »). L'immeuble dessiné pour **toutes** les
  ventes, photos Panoramax comprises (`PHOTOS_AFFICHEES = false` dans `src/components/ventes-dvf/commun.tsx` ; les
  photos restent en base, à rallumer quand MAV fournira les siennes) ; plus de crédit photo ; textes de la page sans
  « photo de la façade » (description, hero, introduction), paragraphe sur Panoramax retiré. Question de MAV sur le
  texte par immeuble : le détail d'une vente n'est jamais indexé (conditions DVF) ; proposition d'un paragraphe
  d'agrégats par arrondissement, accepté (lot 132). **En production le 16/11/2026** (« Go prod pour les pictos », MAV).
- **Lot 132** (MAV, 16/11/2026 : « oui pour les paragraphes et aussi un petit paragraphe par immeuble. On dit la date
  de la vente, son adresse avec deux trois indications […], le rendement théorique avec sa surface et son loyer
  théorique »). **Paragraphe par arrondissement** (HTML, indexé ; `paragrapheArrondissement` de la page) : compte et
  commerces, quartiers d'au moins deux ventes (trois au plus), logements et surface médians, appartements par nombre
  de pièces (dès 20 appartements, part de 10 % au moins), prix médian d'un immeuble et prix au m² de la dernière
  année, rendement théorique médian (loyer de l'année de chaque vente) ; complet dès 5 ventes, sinon compte,
  quartiers, logements et prix au m² (`VENTES_POUR_LE_DETAIL`). **Texte de chaque vente** (`texteVente` de
  `src/components/ventes-dvf/commun.tsx`, dans le détail, servi par l'API fermée aux robots, donc non indexé) : date
  en chiffres, rue sans numéro, quartier, métro le plus proche et sa distance (50 m près), logements et commerces,
  surface, loyer théorique par mois et par an (`loyersTheoriques`, mêmes totaux que le tableau), rendement théorique ;
  il remplace les deux lignes de chiffres du détail. Quartiers = IRIS de l'INSEE sans leur numéro, stations = BD TOPO,
  tous deux de l'IGN sous Licence ouverte : `src/lib/situation-paris.json` (263 Ko, serveur seulement), `situer()` de
  `src/lib/situation-paris.ts`, refaits par `scripts/situation-paris-telecharger.mjs` puis `-construire.mjs` (noms
  affichés « de la Roquette », « Saint-Ambroise » dans `NOMS`). Ni angle de rue ni rue voisine : rien qui désigne
  l'immeuble plus que sa rue. **En production le 16/11/2026** (« Parfait go prod », MAV).
- **Lot 133** (MAV, 16/11/2026 : « Crée une section pour ces deux liens, ça n'a rien à faire dans Vendre », « vente
  d'immeuble à Paris ça prête à confusion, plutôt immeubles vendus à Paris »). Pied de page : colonne « Le marché à
  Paris » (Prix des immeubles à Paris, Immeubles vendus à Paris), cinq colonnes dès 760 px ; « Immeubles vendus à
  Paris » aussi dans le plan du site et le fil d'Ariane de la page. **En production le 16/11/2026** (« Mise en prod
  ok », MAV).
- **Lot 134** (MAV, 16/11/2026 : « tu peux ajouter le nombre d'étages dans la description si on l'a quelque part »).
  **Niveaux de l'immeuble** : parcelles cadastrales de l'acte DVF (`parcelles` de `detailVentesImmeubles`), puis
  bâtiments de la BD TOPO de l'IGN dont le centre tombe dans ces parcelles, le plus haut (`nombre_d_etages`) ;
  `niveauxDesParcelles` de `src/lib/niveaux-batiment.ts` (Parcellaire Express et BD TOPO, Licence ouverte). Gardé
  à partir de 3 niveaux (en dessous, rapprochement douteux). Colonne `niveaux` (migration 0026, appliquée ;
  358 ventes sur 372 remplies le 16/11/2026), écrite par la tâche mensuelle pour les ventes nouvelles et une fois
  pour les anciennes sans niveaux. Texte de chaque vente : « … et un local commercial sur 7 niveaux, pour 973 m² » ;
  paragraphe d'arrondissement : « 16 logements sur 7 niveaux », médiane dès 5 immeubles où les niveaux sont connus.
  Le site écrit « niveaux » : la BD TOPO compte le rez-de-chaussée selon l'usage des fichiers fonciers, sans que
  sa documentation (déplacée) ait pu être relue. **En production le 16/11/2026** (« Ok pour étages […] Mise en prod
  ok », MAV).
- **Lot 135** (MAV, 16/11/2026 : « Paris en chiffres. Ok pour étages et années de construction »). Colonne du pied
  de page renommée **« Paris en chiffres »**. **Année de construction** du bâtiment retenu pour les niveaux (le plus
  haut ; à hauteur égale, le plus ancien), attribut `date_d_apparition` de la BD TOPO (`batimentDesParcelles` de
  `src/lib/niveaux-batiment.ts`), colonne `annee_construction` (migration 0027, appliquée ; 338 ventes remplies),
  gardée seulement avec des niveaux d'au moins 3. Texte d'une vente : « Construit vers 1890, il compte… » (année
  ronde, souvent une estimation de l'IGN) ou « Construit en 1917 » ; paragraphe d'arrondissement, dès 5 années
  connues : « La moitié d'entre eux datent de 1880 ou d'avant » (médiane arrondie à la décennie au-dessus). La
  tâche mensuelle cherche niveaux et année des ventes nouvelles, et une fois par mois celles qui n'en ont pas.
  Le nom « Paris en chiffres » est abandonné au lot 136.
- **Lot 136** (MAV, 17/11/2026 : « Si c'est 7 niveaux tu écris R+6 », « L'année de construction OK », « Le marché à
  Paris » gardé, « Les prix au m2 des immeubles à Paris » et « Les prix des immeubles vendus à Paris »). **Hauteur en
  R+N** (`rPlus` de `src/components/ventes-dvf/commun.tsx` : niveaux de l'IGN moins un). Vente : « Construit vers
  1890, en R+4, il compte 19 logements… » ; arrondissement : « En général en R+6, ils comptaient 16 logements pour
  910 m² environ. » Plus aucun « niveaux » dans les textes. Pied de page : colonne « Le marché à Paris », liens
  « Les prix au m² des immeubles à Paris » (baromètre) et « Les prix des immeubles vendus à Paris » (ventes),
  remplacés au lot 137.
- **Lot 137** (MAV, 17/11/2026 : « Prix au m² à Paris et Prix des immeubles vendus », après des propositions
  mesurées à six largeurs). Liens de la colonne « Le marché à Paris » : **« Prix au m² à Paris »** (baromètre) et
  **« Prix des immeubles vendus »** (ventes). Une ligne et deux lignes à 320, 390 et dès 900 px ; le second passe
  sur trois lignes de 760 à 899 px (correction à proposer). Le nom d'un lien de pied de page pèse peu pour Google
  (signal faible, navigation répétée) ; l'important est que les deux libellés disent deux choses différentes.
  **Lots 135, 136 et 137 en production le 17/11/2026** (« gO PROD », MAV).
- **Lot 138, refusé** (MAV, 17/11/2026 : « non pour l'instant je préfère comme avant ») : le pied de page de 760 à
  899 px avec le logo sur sa rangée a été retiré de la branche ; « Prix des immeubles vendus » y reste sur trois
  lignes. Le plan du site garde « Immeubles vendus à Paris ».
- **Lot 139** (MAV, 17/11/2026 : « Oui pour le fil d'Ariane »). Fil d'Ariane de `/ventes-immeubles-paris/` (données
  BreadcrumbList seulement, rien à l'écran) : « Accueil > Vendre à Paris > Prix des immeubles vendus », comme le lien
  du pied de page. **En production le 17/11/2026** (« GO », MAV).
- **Lot 140** (MAV, 17/11/2026 : « Montre-moi quatre pages que tu utiliserais pour les ads et dis-moi pourquoi :
  entre conversion et ux/ui, faut quand même réussir à les convaincre », et le budget pour « au moins un ou deux
  immeubles par an »). **Sur la branche, en attente de l'accord de MAV, page par page.** Quatre pages des annonces
  Google sur Paris, hors index, hors sitemap, hors menus (`PAGES_ANNONCES` de `src/lib/site.ts`), une par question
  du propriétaire : **A** `/estimation-immeuble-paris/` refaite (la méthode : citation, « Ce qu'il nous faut, et ce
  qui reste confidentiel », quatre lectures) ; **B** `/vendre-immeuble-paris/` (la page Paris en version annonces :
  acheteurs d'abord, vente sans annonce, après l'offre, honoraires, trois avis) ; **C** `/prix-immeuble-paris/` et
  `/prix-immeuble-paris/16e/` (vingt adresses, canonique sur la première : prix médian DVF de l'arrondissement,
  « Et le vôtre ? », le tableau de la page Paris ; `OutilPrix` change d'arrondissement sur place pour ne pas
  effacer le formulaire) ; **D** `/confier-son-immeuble-paris/` (cinq questions à poser à toute agence, « Qui nous
  sommes », formulaire en fin de page ; sans mot-clé : lien annexe des annonces et lien envoyé par l'agent).
  Premier écran commun `HeroAnnonce` (`src/components/annonces/`, styles `src/app/annonces.css`, préfixe `lp-`) :
  formulaire dans l'écran sur A et B à toutes les tailles, « Confidentiel et sans engagement de vente. » sous son
  titre (prop `chapeau` d'`EstimationForm`), note Google sans lien. **Sur une page d'annonces : aucun délai (« en
  24 heures » retiré de la carte de la vente, `VENTE_ANNONCES`), aucune carte de vente, aucun lien de sortie hors
  FAQ** (un seul vers les avis Google, sur D). Briques de la page Paris sorties dans des fichiers partagés, son
  HTML inchangé : `arguments.tsx`, `TableauPrixParis.tsx`, `src/lib/arguments-paris.ts`, `prix-paris.ts`
  (`donneesPrixParis`, avec tout Paris), `faq-paris.tsx` (`faqParis(vivants, intitules)`). **Défaut corrigé** : le
  bouton « Estimer mon immeuble » de la barre de menu faisait quitter la page des annonces ; il mène au formulaire
  de la page (`formulaireSurPlace`), menu du téléphone compris. **Mesure** : `form_submit_estimation` porte `zone`
  (`paris`, `idf`, `autre`, d'après le code postal), `form_debut_estimation` au premier champ touché,
  `choix_arrondissement` sur C. `next dev` double les effets (page qui défile seule au téléphone, pilule) : mesurer
  sur la construction de production, et par `localhost`, pas `127.0.0.1` (sinon la page n'est pas hydratée).
  **Budget** (hypothèses, aucun chiffre réel du compte vu) : une vente coûte environ 16 000 € de publicité au
  scénario central (5 € le clic, 2,5 % de contacts, un sur deux un immeuble entier, 40 contacts qualifiés par
  vente), de 2 700 à 96 000 € selon le scénario ; plafond de ventes par an au central : 0,15 à Paris seul, 1,1 sur
  Paris et Île-de-France ; proposition : 600 € par mois jusqu'à 2 400 € dépensés, puis 1 000 à 1 400 € si le
  contact qualifié coûte 400 € ou moins. **À trancher par MAV** : les quatre pages ; « rien à payer tant que la
  vente n'est pas signée » face au barème (« à la charge de l'acquéreur ») ; le titre de B ; les retraits de A ;
  la photo et « Notre histoire » sur D ; les coupes d'avis ; la quatrième page (réassurance ou succession) ; le
  budget et l'accès au compte ; le consentement (pas de bandeau). Non fait : réglages du compte Google Ads, page
  d'origine dans l'e-mail d'alerte et le BO, images de partage propres.
- **Lot 141** (demande du BO, contrat §19 du 19/11/2026 : « Les statistiques d'une annonce », pour le rapport
  de commercialisation envoyé au propriétaire). **Table `annonce_stats_jour`** (migration 0028, **appliquée** le
  19/11/2026, vide tant que le code n'est pas en production) : par annonce (`bien_id` = `biens_a_vendre.id`) et par
  jour de Paris, `impressions` (une par chargement de liste, avec `positions_somme` pour la position moyenne),
  `vues` (une par visiteur et par heure), `visiteurs` (distincts dans la journée), `clics_telephone` (« Voir le
  n° » et tout lien `tel:` de la fiche), `clics_dossier` (« Contacter »), `partages`. **Le site écrit, le BO lit**
  avec la clé de service ; RLS sans règle. Écriture par une seule fonction, `noter_stat_annonce` (service
  seulement), appelée par `/api/stats/annonce/` (`src/lib/stats-annonces.ts`), qui écarte robots et aperçus de
  liens (agent utilisateur), navigateurs pilotés, aperçus Vercel, préchargements, annonces inconnues et l'équipe
  (cookie `fi_equipe`, posé par `/api/stats/equipe/`, `?retirer=1`). **Sans donnée personnelle** : dédoublonnage
  par une empreinte HMAC du jour, de l'IP et du navigateur (secret `STATS_SECRET`, à défaut la clé secrète de la
  base), rangée dans `annonce_stats_empreintes` et effacée chaque matin par `/api/lead/relance/`
  (`purger_stats_annonces`) ; l'IP n'est jamais écrite ; le navigateur ne garde rien. Côté page : `MesureImpressions`
  et `MesureFiche` (`src/components/biens/MesureAnnonces.tsx`), boutons marqués `data-stat`, envoi par
  `sendBeacon` (`mesure.ts`). Les pages sont en cache : les impressions partent du navigateur. Réponse au BO :
  `docs/REPONSE-BO-STATS-ANNONCES.md` (à reporter dans son contrat). Le navigateur de test Playwright se déclare
  « HeadlessChrome » et `navigator.webdriver` : il est écarté, pour tester il faut un autre agent utilisateur et
  effacer `webdriver`. Aucun changement à l'écran. **En production le 19/11/2026** (« Go prod pour le lot 141 », MAV).
- **Lot 142** (MAV, 19/11/2026 : « il faut qu'on créé une page lexique. D'ailleurs j'avais déjà un lexique mais tu peux
  rajouter toi même »). Page **`/lexique/`** (sitemap, plan du site, `llms.txt` ; ni menu ni pied de page) : 87 mots,
  les 56 du lexique de MAV réécrits et 31 ajoutés (`src/lib/lexique.ts`, `origine`), tirés de ce que le site dit déjà
  (FAQ Paris, barème, baromètre). Corrigés en réécrivant : trêve hivernale du 1er novembre au 31 mars ; taxe sur les
  bureaux exonérée sous 100 m² de bureaux (et non 80), 2 500 m² de commerces, 5 000 m² de stockage, parkings à part ;
  THLV à deux ans de vacance (et non un) ; TLV et THLV remplacées le 1er janvier 2027 par la taxe sur la vacance des
  locaux d'habitation (loi de finances pour 2026) ; délai de rétractation réservé à l'acquéreur non professionnel d'un
  bien d'habitation ; honoraires payés par le vendeur ou l'acquéreur selon le mandat ; « charges non récupérables »
  dans les formules de rentabilité (« non déductibles » gardé comme autre nom). Index des lettres collé sous la barre
  de menu dès 900 px, filtre qui ne fait que cacher (`FiltreLexique`), une ancre par mot (`/lexique/#indivision`,
  `data-marge-ancre` pour `AncreStable`), « Voir aussi » entre mots, « Lire aussi » vers un article ou une page,
  données `DefinedTermSet`, formulaire d'estimation et pilule en fin de page.
  Retours de MAV (19/11/2026) : **« Lexique » dans le pied de page**, colonne Vendre, sous « Nos honoraires » ;
  **mandat semi-exclusif = exclusivité temporaire** (« Exclusivité temporaire »), deux à quatre semaines (durée
  confirmée par MAV le 20/11/2026 : « 2 à 4 semaines c'est bon »), puis mandat simple ; honoraires « à la charge de l'acquéreur » chez France Immeuble ; **liens « Lire aussi » gardés
  et chaque mot mène aussi à une page qui convertit** (« faut qu'il tombe sur des pages qui convertissent ») :
  Vendre, Estimer, Acheter, Découpe, Vendre à Paris ou le barème (`lire` est une liste). **En production le
  19/11/2026** (« Go prod », MAV).
- **Encadrement des loyers prolongé** (rappel du 21/11/2026) : l'Assemblée nationale a adopté le 19/11/2026, sans
  modification, la prolongation de deux ans votée par le Sénat le 21/10 (dossier législatif, T.A. n° 368) ; pas encore
  promulguée, aucune date de fin écrite tant qu'un texte officiel ne la donne pas. Article « Comment vendre un immeuble
  à Paris » (`revuLe` 21/11) et FAQ Paris mis à jour. **En production le 21/11/2026** (« Go prod pour l'encadrement
  des loyers », MAV). **Logements classés G** : le projet de loi relance et décentralisation du logement n'est pas
  adopté (vote solennel de l'Assemblée le 24/11/2026, puis CMP) ; la règle actuelle tient, FAQ DPE inchangée, à
  revoir après la CMP.
- **Search Console** (MAV, 20/11/2026) : compte de service en lecture seule, clé `GSC_CLE` dans Vercel (production,
  aperçus, développement). Tâche quotidienne `/api/search-console/` (`src/lib/search-console.ts`), tables `gsc_pages` et
  `gsc_requetes` (migration 0029, appliquée, RLS sans règle). Sur la branche, en attente de mise en production.
- **Murs commerciaux, décisions de MAV (20/11/2026)** : section `/murs-commerciaux/` vendue aux seuls investisseurs
  (valeur locative estimée, les locaux libres vendus libres). Menu de la section : Vendre (local commercial, entrepôt,
  retail park, immeuble), Estimer (mêmes lignes), Nos biens (vendus, à vendre), Acheter (déposer une recherche) ; pas
  de bureaux au menu ; bouton « Estimer mes murs » ; `local-commercial` plutôt que `pied-d-immeuble`. Rien ne passe
  par Plein Bail. Les trois anciennes fiches (Paris 11e, Soisy, Hagondange) restent où elles sont pour l'instant
  (Hagondange est une monopropriété, côté immeubles) ; les murs seuls sont encore dans `/immeubles-vendus/`, la liste,
  les fiches et le sitemap. Blog des murs : sujets retenus, droit de préférence du locataire, murs loués ou libres,
  rendement (ville, emplacement, locataire, bail, local : extraction, sous-sol, linéaire de vitrine, ERP), bail
  commercial et prix (dont la taxe foncière refacturée) ; écartés : fonds de commerce, plus-value et TVA (« trop
  complexe »), vente au locataire (« pas rentable pour nous »).
  Aperçu avant code (22/11/2026, https://claude.ai/artifact/U6VHPJEVqgvx2UzwdMeonT, fait sur les feuilles de style
  du site en ligne) puis décisions de MAV : le logo mène à l'accueil de sa partie (immeubles → `/`, murs →
  `/murs-commerciaux/`) ; « Contact » au menu des murs ; les trois badges « Nouveau » côté immeubles restent (découpe
  compris) ; Hagondange dans les ventes des immeubles **et** des murs. Proposés, en attente : H1 de la page mère
  « Vendre vos murs commerciaux au bon investisseur » (« murs commerciaux » sur la page mère, « local commercial » sur
  sa page) ; photo du haut tirée de Wikimedia Commons, sans marque connue, crédit en bas du hero (A : boulangerie rue
  d'Alésia, CC BY-SA 3.0 ; B : vitrine 5 rue Jean-Jacques-Rousseau, CC BY 2.0) ; menu du téléphone en accordéon pour
  les murs (sept lignes), celui des immeubles inchangé (#214).
  Décisions de MAV (23/11/2026) : photo A pour avancer, dix autres à proposer ; « murs commerciaux » sur la page
  mère et « local commercial » sur sa page ; accordéon du téléphone pour les murs seulement ; code sur la branche,
  aperçu seulement. **Codé sur la branche** : en-tête de section (`estMurs`, `NAV_MURS` de `src/lib/site.ts`,
  `Header`), entrées « Vendre des murs commerciaux » et Estimer déroulant côté immeubles, page mère
  `/murs-commerciaux/`, `/murs-commerciaux/estimation/` (`?type=` choisit le type), pages d'attente pour les autres
  entrées du menu (`MURS_A_VENIR`), tout en `noindex` et hors sitemap. Formulaire : `EstimationForm murs` envoie
  au BO les champs d'une estimation d'immeuble (type de bien = un lot du bon type, écrit en tête de la
  description) ; le repère `murs` est retiré par `/api/lead/`, jamais de Plein Bail, pas de compte ni d'état
  locatif. Chiffre `acheteurs_murs` du BO affiché seulement s'il est déposé.
- **Honoraires reformulés, sur la branche** (MAV, 23/11/2026 : « Ah tu veux dire qu'il paye jamais rien ? On peut
  reformuler ») : « rien à payer tant que la vente n'est pas signée » devient « Honoraires à la charge de l'acquéreur,
  dus à la signature » (page Paris, page B des annonces) et « en général à la charge de l'acquéreur » dans la carte,
  les FAQ de Paris et de Vendre et le barème (exception du monolocataire). Touche des pages en ligne : en attente du
  « go prod ». Google Ads : 600 € par mois validés ; pas de bandeau de cookies pour l'instant (MAV).
- **Nos chiffres dans les articles, sur la branche** (MAV, 23/11/2026 : « oui tu peux me préparer cela ») : clics hors
  accueil d'octobre 611 (2025) → 113 (2026), impressions −38 %. `src/lib/donnees-articles.ts` insère avant le dernier
  intertitre d'« estimer » et de « vendre un immeuble de rapport » une section de chiffres sourcés et datés (DVF Paris
  du baromètre, médianes de nos ventes par zone dès cinq ventes, recherches par profil), sans nombre de ventes.
  Rapport : https://claude.ai/artifact/Nn9cni91QxdPfzz7xHWcGC.
  Retours de MAV (23/11/2026) : **pas d'écart entre l'offre et notre estimation** dans les articles (« ça nous fait
  passer pour des méchants sur les estimations ») ; **ni « la seule agence », ni « l'estimation la plus précise du
  marché », ni « n°1 »** (« un peu prétentieux/mensonger ») : fins d'« estimer » et de « vendre un immeuble de
  rapport » réécrites, « agence spécialisée ». **Menu du téléphone en accordéon pour les immeubles aussi** (« c'est un
  peu trop là »), même règle que les murs. Sur la branche, rapport : https://claude.ai/artifact/LV7bWCbAsij23ru8cj2qhW.
  **En production le 23/11/2026** (« GO prod », puis « Tout, murs compris », MAV) : section murs (hors index, hors
  sitemap) et ses lignes au menu des immeubles, menu du téléphone en accordéon, honoraires reformulés, nos chiffres
  dans les deux articles et leurs fins corrigées. **Les quatre pages des annonces (lot 140) restent sur la branche** ;
  en production, `formulaireSurPlace` ne compte pas `PAGES_ANNONCES`. « Agence n°1 » gardé dans la meta de
  l'accueil (MAV). Sur la branche, en attente du go : le menu du téléphone s'ouvre sur le groupe de la page
  (`groupeDeLaPage` de `Header`, MAV : « pas idiot ») ; « Comment vendre un immeuble à Paris » sans « Seul un
  intermédiaire ». Rapport : https://claude.ai/artifact/82b4pbiuVC6FxV5bp7ouyL.
  **En production le 23/11/2026** (« Go prod pour le reste », MAV). **Mandats à Paris** (MAV, 23/11/2026 : « les
  mandats sur Paris ne sont pas courts. Ce sont des mandats traditionnels de 12 mois et c'est l'exclusivité qui est
  courte. On fait parfois des mandats courts ») : ne jamais écrire que nos mandats parisiens durent 2 à 4 semaines ;
  mandat de 12 mois résiliable à tout moment, idéalement une exclusivité de deux à quatre semaines. Paragraphe de
  « Comment vendre un immeuble à Paris » écrit par MAV (23/11/2026), sur la branche.
- **Paris, 1er semestre 2026 et prix par arrondissement, sur la branche** (MAV, 23/11/2026 : « vois si t'as pas les
  données du premier semestre 2026 », le tableau de la page Paris sur « Prix au m² à Paris » et « dans les biens vendus
  avec un lien à chaque arrondissement […] avec écrit le nombre de vente », « le résumé de l'étude était top »). Le
  S1 2026 n'existe que dans le fichier brut de l'État (`valeursfoncieres-2026-s1`, paru le 12/10/2026), pas dans
  geo-dvf : conversion hors dépôt (mutation = lignes consécutives de même date, nature et prix ; position = centre de la
  parcelle du cadastre Etalab), contrôlée sur 2025 (147 ventes sur 150 identiques, écarts dus au fichier plus récent).
  **Tables à part** `marche_immeubles_semestre` et `ventes_immeubles_dvf_semestre` (migration 0031, appliquée, RLS
  lecture) : le site en ligne ne les lit pas ; 64 ventes, Paris 6 706 € le m² (S1 2025 : 54 ventes, 6 852 €).
  `ventesDvf` réunit les deux tables (`mois`, `libellePeriode`), la tâche mensuelle des ventes efface le semestre d'une
  année qu'elle écrit entière ; loyer des ventes 2026 = dernière carte parue (`loyerAnnee`). Page des ventes : le
  tableau de la page Paris (`TableauPrixParis` avec `ventes`) remplace les pastilles, liens `#arr-N` et colonne
  « Ventes ». Baromètre : outil « votre arrondissement » (`OutilPrix` sans titre ni changement d'adresse) et tableau
  avant le texte, ligne « 2026, 1er semestre, provisoire » dans le tableau de tout Paris, phrase au résumé et en bref.
  Prix par arrondissement d'un semestre jamais publiés (0 à 11 ventes). Rapport :
  https://claude.ai/artifact/UqApeYUw9qzz3aAnWhp1tJ. **Audit des 64 ventes** (deux relecteurs) : aucune erreur de calcul ;
  retirées de la base sur décision de MAV (24/11/2026 : « On enlève les 7 cas ») 10 ventes : portefeuille de la rue de la
  Harpe, rue de Crussol doublée d'un échange le même jour, et sept cas (identifiants de mutation 2026-B15200, B5346,
  B13412, B3076, B4412, B8980, B17217, B19426, B19427). **S1 2026 : 54 ventes, Paris 6 615 € le m²** (S1 2025 : 54 ventes,
  6 852 €, sans retraits à la main). Ces cas (portefeuille, échange le même jour, plus de la moitié de commerces) ne sont
  pas encore des règles du calcul : à proposer avec leur effet sur 2023 à 2025. Partout « 2026 » sans « 1er semestre »
  (MAV) ; colonne « Ventes » de la page des ventes = ventes de 2025, l'année des prix. Baromètre : **solution A** (outil
  et tableau avant le texte, MAV, 24/11/2026). **En production le 24/11/2026** (« Go prod », MAV), sans les pages des
  annonces (lot 140) ; résumé : https://claude.ai/artifact/VFxQrwpw4q1xyJs66wwAQL. Sur la branche, en attente du go :
  « provisoire » qui ne se coupe plus au téléphone.
- **Murs, retours de MAV (24/11/2026), sur la branche** : bureaux au menu (Vendre et Estimer : local commercial, local en
  retail park, entrepôt, immeuble de bureaux) ; **le retail park n'est plus un type** (« un ensemble, pas un lot ») :
  « Local commercial » ouvre « Où se trouve le local ? En rue ou en centre-ville · Dans un retail park » ; « Bureaux »
  ouvre « Vous vendez : Un immeuble entier · Un ou plusieurs étages » ; deuxième partie : « Le locataire » (enseigne ou
  grande société, indépendant ou PME, libre) et pour les bureaux « Le bail » (ferme, 3-6-9) ; tout part au BO dans la
  description (« Murs commerciaux · Bureaux · Un immeuble entier », « Locataire : … »). **Bureaux centrés sur Paris** :
  immeuble entier ou à transformer en hôtel ou en logements ; hors Paris, seulement loué à une grande société sur un bail
  ferme ; le lead hors Paris part quand même, l'écran de fin le dit. Page mère : quatre cartes « chacun ses
  investisseurs ». Page d'attente `/murs-commerciaux/bureaux-paris/`. Proposition des quatre pages filles :
  https://claude.ai/artifact/XkKTboSSXTYMeLQscTzAsU (à trancher : étages de bureaux, enseignes citées, adresse de la
  page bureaux, types de recherche au BO).
- **Murs, pages filles, sur la branche** (MAV, 01/12/2026 : « Tu peux construire les pages je modifierai au besoin »).
  Quatre pages Vendre (`/murs-commerciaux/local-commercial/`, `retail-park/`, `entrepot/`, **`immeuble-de-bureaux/`**,
  qui remplace `bureaux-paris/`) et trois pages Estimer (`/murs-commerciaux/estimation/local-commercial/`, `entrepot/`,
  `immeuble-de-bureaux/`) ; **pas de page Estimer pour le retail park** (sa page Vendre porte la requête). Gabarit
  `PageTypeMurs` (`src/components/murs/`), textes dans `src/lib/murs-pages.tsx` : local commercial jugé sur
  l'emplacement, le locataire, le local et le bail ; loué au rendement, libre sur son potentiel ; **droit de
  préférence** : l'offre d'un investisseur notifiée au locataire, honoraires à la charge du vendeur **réduits de
  20 % si le locataire achète** ; retail park : un lot ou le parc entier, du petit porteur aux investisseurs de
  plusieurs centaines de millions ; entrepôts : petits (privés et pros) et grands (pros seulement), réversibilité ;
  bureaux : pas d'étages, un avertissement. Aucune enseigne citée. **Logo en deux liens** : « France Immeuble » vers
  `/`, « Commerces » vers `/murs-commerciaux/`. **Formulaire** : ni « en rue ou en retail park » ni « immeuble entier
  ou étages » ; avertissement sous « Bureaux » ; deuxième partie : lots concernés à cette adresse (dans le champ du
  type), locataire, bail pour tous (sauf libre) ; fin des bureaux hors Paris : « Nous étudions votre demande »,
  sans « sous 48 h ». **BO** : rien à demander, local commercial, entrepôt et bureaux existent déjà (MAV).
  **Bouton du menu du téléphone** : 16 → 54 px de haut, toute la largeur (immeubles compris). Section toujours hors
  index. Rapport : https://claude.ai/artifact/TvreZvEW5uFEP5CeRDX1mv.
- **Murs, retours de MAV (01/12/2026, suite), sur la branche** : plusieurs lots à l'adresse → « Le(s) locataire(s) » et
  « Les baux » à choix multiples (`ChoixPlusieurs`), « Bail précaire » ajouté ; le BO reçoit « Locataires : … » et
  « Baux : … ». **Phrases des bureaux au mot près** (`BUREAUX_AVANT`, `BUREAUX_APRES`, `BUREAUX_HORS_PARIS`) ; Estimer un
  immeuble de bureaux : hors de Paris, « rendements plutôt de l'ordre de 8 à 10 % ». **Nos biens** : `biens-vendus/`
  (ventes du BO filtrées par `estDesMurs` : murs, local commercial ou d'activité, entrepôt, bureaux, sans mixte ni
  immeuble de rapport ; 4 ventes) et `biens-a-vendre/` (annonces du BO filtrées pareil ; aucune aujourd'hui), vignette
  off-market sans chiffre (`CarteOffMarket murs`). **Acheter** `/murs-commerciaux/acheter/` : quatre types, comment ça
  marche, ligne des murs à vendre, dépôt de recherche avec Commerce, Bureau et Logistique cochés (`destinations` de
  `RechercheForm`, `MURS_DESTINATIONS`). Retail park : pas de page Estimer (MAV ok) ; aucune enseigne citée (MAV ok).
  **Photos** : une par type, libres **sans crédit à afficher** (MAV : « ça fait pas sérieux ») ; depuis le
  03/12/2026, cinq photos Unsplash et Pexels (`PHOTOS_MURS` de `src/components/murs/communs.tsx`, `public/media/murs/`,
  prop `photo` de `HeroMurs`) : page mère, local commercial, retail park, entrepôt, bureaux ; Acheter, Nos biens et
  Estimer prennent celle de la page mère. Trouvées par les API officielles avec les clés du compte (rangées en
  « sensible » dans Vercel, illisibles ailleurs que sur le serveur) : adresse temporaire `/api/photos-temp/` sur
  l'aperçu seulement, retirée au commit suivant (MAV : « option 2 »). Les pages publiques d'Unsplash et de Pexels
  refusent les robots : ne pas tenter de passer leur protection. Boulangerie CC BY-SA et crédit retirés. Pas
  dans Google tant que les textes ne sont pas relus par MAV dans l'aperçu. **Audit SEO** (01/12/2026, Search Console,
  autocomplétion, concurrents ; aucun volume public) : bureaux = seule demande mesurée (« vendre un immeuble de
  bureaux », position 8,2) ; Estimer des bureaux se cherche « valorisation » ; local commercial « loué / occupé » ;
  entrepôt : viser « local d'activité » (« vente entrepôt » = déstockage). Titles proposés, en attente de MAV. Rapport :
  https://claude.ai/artifact/R7d8DXumQE8i9jc9gBJzJW.
  Même jour : « Le bail (les baux) » avec plusieurs lots (MAV). **Volumes de recherche** : 14 outils gratuits essayés,
  aucun ne donne la France sans compte ni captcha ; à obtenir par le Planificateur de mots-clés de Google Ads de MAV
  (liste de 74 formulations) ou Google Trends. Rapport : https://claude.ai/artifact/TtZrVXonysEvZUhwPC2yGo.
- **Pages des annonces, point du 24/11/2026** : https://claude.ai/artifact/VECUTTfriftn1fjP95kYhz. Conseil donné pour
  600 € par mois : A (estimer) et B (vendre), D en lien annexe, C plus tard. En attente du choix de MAV, puis mise en
  production des pages choisies, puis document des liens pour la campagne.
- **Search Console en production le 22/11/2026** (« Oui pour quotidien », MAV) : tâche chaque matin à 7 h 37 ; 16 mois
  déjà relevés (23/07/2025 au 18/11/2026). Rapport chaque lundi à 7 h 47 (tâche planifiée de la session, mise à jour de
  https://claude.ai/artifact/SV1PFZcJe2dSPfM1AvJXK4). Le taux de clic de l'accueil se suit **sans la requête
  « immeuble »** (Google montre l'accueil sur ce mot seul, presque sans clic). Redirection 301 de
  `/droit-de-preemption-lors-de-vente-dun-immeuble-en-bloc/` (sans « la ») vers l'article, en production le même jour.
  **Position d'une requête = notre meilleure page** (26/11/2026, un « 11 → 24 » avait inquiété MAV à tort) : comme
  l'onglet Requêtes de Google, pour chaque jour la plus petite position parmi nos pages. Ne jamais faire la moyenne de
  toutes nos pages qui sortent sur une requête : une page à nous montrée en 40e la fait monter sans que rien ne bouge.
  « Vendre immeuble de rapport » : l'article est 1er ou 2e chaque jour (1,3 à 1,6). La position d'un article se lit sans
  le mot seul « immeuble » (jusqu'à 940 impressions par semaine sans clic, presque plus montrées depuis le 16/11).
  À suivre : l'article « Comment vendre un immeuble de rapport » sans ce mot, 7 à 9 en octobre, 11,5 du 16 au 22/11.
  Vérification : https://claude.ai/artifact/2TQ8xQwJ6Y1VshkHrqvgPH. Le rapport du lundi applique cette méthode.
- **Plan SEO du 26/11, go de MAV le 30/11/2026** (« GO 1,2,3 et le titre de la page d'accueil »), sur la branche :
  article « Quelle agence choisir pour vendre un immeuble » réécrit (adresse, title et H1 gardés : agence de vente
  d'immeubles contre agence de quartier, cinq questions à lui poser, ce qu'elle doit demander pour estimer) ; intertitres
  « L'estimation du prix d'un immeuble » (article « estimer ») et « Comment se préparer à la vente d'un immeuble de
  rapport ? » (article « vendre ») ; liens entre articles. **Title de l'accueil changé** (le gel est levé par MAV) :
  « Agence de vente d'immeubles de rapport, Paris et France | France Immeuble », meta et H1 inchangés. **Page
  d'origine dans l'e-mail d'alerte** (MAV : « tu peux voir de quelle page il venait ») : `/api/lead/` lit l'en-tête
  Referer (`pageOrigine`), seulement dans l'alerte, rien de plus au BO. Avant cela, la page d'un formulaire ne se
  lisait que dans Google Analytics. Page Île-de-France à faire avec les pages des communes (MAV). Liens externes : pas
  encore. Quatre favoris du 05/11 bloqués dans `leads_outbox` (BO 503), à trancher. Rapport :
  https://claude.ai/artifact/CBiSV9oH2DK63PNgXgt14i. **En production le 01/12/2026** (« Go prod », MAV) : article agence,
  intertitres et liens, title de l'accueil, page d'origine dans l'alerte ; IndexNow envoyé. Les quatre favoris en file :
  question au BO dans `docs/PROMPT-BO-FAVORIS-503.md` (le contrat du 31/10 disait « 503 tant que vous ne le lisez pas » ;
  aucun favori n'a jamais été accepté, les autres dépôts passent).
- **Alerte « Bien concerné » pour les envois du compte, sur la branche** (MAV, 09/12/2026 : un « Prix proposé par un
  propriétaire » arrivait sans dire de quel immeuble). `immeubleEnClair` de `src/lib/compte/immeubles.ts` (type, rue
  sans numéro, ville, lots ; « Estimation en cours · … » avant le dépôt du BO) passe par `Contexte.immeuble` dans la
  ligne « Bien concerné » de l'alerte : prix proposé, pièce déposée, rendez-vous et message liés à un immeuble. Rien de
  plus au BO. En attente du go. Rapport : https://claude.ai/artifact/Mg3BPTigcQaLfxMnAZM9zt.
- **Annonces vendues ou archivées encore en ligne** (MAV, 11/12/2026 : Montereau 274 680 € et Melun archivés au BO,
  toujours sur le site). Le site n'affiche que `biens_a_vendre`, déposée par le BO ; les deux lignes n'avaient plus
  bougé depuis le 03/11 alors que le BO dépose encore : il ne supprime pas ce qui sort de la vente (contrat
  `PROMPT-BO-DIFFUSION-ET-LEADS.md` §2 et §7 non appliqués). Demande au BO : `docs/PROMPT-BO-RETRAIT-ANNONCES.md`
  (retrait au changement de statut, mandat expiré en plus, rapprochement de la nuit, témoins `annonces_rapprochees_le`
  et `annonces_en_ligne` dans `chiffres`, contrôle des 14 annonces). Le site relit la table toutes les 10 minutes.
  MAV : le site ne retire rien lui-même, les 12 autres annonces sont en vente. **Réponse du BO (11/12/2026)** :
  Montereau et Melun supprimés au plus tard à 17 h ; retrait dans l'action qui change le statut (vendu,
  archivé, retiré, case décochée, « 5 – Commercialisé (A/B) », mandat annulé ou échu), rattrapé chaque heure ;
  fin de mandat = `date_fin` du mandat de vente, retrait dans l'heure ; rapprochement chaque nuit à 3 h avec
  les deux témoins, première nuit du 11 au 12/12.
  **Vérifié le 12/12/2026** : Montereau et Melun retirés avec leurs lots, 12 annonces en ligne, témoins écrits à 3 h 00
  (`annonces_en_ligne` = 12). **Alerte des 36 heures, sur la branche** (MAV, 12/12/2026 : « prépare l'alerte des 36
  heures ») : `/api/annonces/temoin/` chaque soir à 17 h 47 UTC (vercel.json), `lireTemoin` et `courrielTemoin` de
  `src/lib/temoin-annonces.ts` (seuil `SEUIL_HEURES` = 36 ; le soir un contrôle normal a ~16 h, une nuit manquée
  ~40 h), e-mail par `alerterEquipe` de `src/lib/notifications.ts` (destinataires habituels sauf contact@, donc
  ma.voci@) ; témoin en retard, disparu ou illisible ; l'e-mail repart chaque soir tant que rien ne bouge.
  `dev.france-immeuble.fr` : plus aucun enregistrement DNS (réponse NXDOMAIN d'OVH), 47 impressions Google jusqu'au
  15/04/2026 : rien à rediriger.
- **GEO, audit de Referencia (11/12/2026)** (MAV : « Fais-moi tout le reste et refais un point GEO ») : France Immeuble
  cité 11 fois sur 14 par ChatGPT et Gemini, absent sur « vendre en bloc à Paris, à qui m'adresser », la découpe sur
  Gemini et les murs commerciaux loués en Île-de-France. **Sur la branche, en attente du go** : question « À qui
  s'adresser pour vendre un immeuble en bloc à Paris ? » dans la FAQ Paris (`content/paris.json`) et en intertitre de
  l'article « Quelle agence choisir » (notaire, agence de quartier, grands réseaux, agence spécialisée, sans nommer de
  concurrent) ; title de la découpe « Vendre un immeuble à la découpe à Paris et en Île-de-France » et question « Quels
  professionnels… » ; murs : title « loués à Paris et en Île-de-France » et question « Quelle agence… » (section
  toujours en `noindex`, MAV n'a pas relu les textes) ; `hasOfferCatalog` de cinq services dans `organisation()` ;
  `/llms.txt` avec des réponses courtes ; **`/llms-full.txt`** (route, FAQ Paris et sept guides en texte brut).
  Clés d'API OpenAI refusées par MAV : pas de mesure par API. Point GEO refait avec la recherche web de la session
  (famille de Claude) : site indexé, mais aucune des sept questions ne le fait sortir ; sortent Vaneau,
  Immeuble.paris, Montclair, Trackstone et des blogs tiers qui les citent. Bing Webmaster Tools fait par MAV
  (à confirmer), Bing Places à faire. L'ancien sous-domaine `vente.france-immeuble.fr` (Bubble) est encore indexé.
  **Go prod de MAV le 11/12/2026** (« Go prod, redirige vente et oui pour chaque lundi »), **en production le même
  jour** (vérifié en ligne, IndexNow envoyé) : commit de production à
  part (`e8f1110`, sans la page murs, qui reste celle de la production, avec `src/lib/faq-paris.tsx` repris pour
  `/llms-full.txt`). **Redirection de `vente.france-immeuble.fr`** vers `/immeubles-a-vendre/` (règle `has: host`
  de `next.config.mjs`, 301 ; sous-domaine ajouté au projet Vercel le 11/12) : il reste à MAV à remplacer chez OVH
  le CNAME `vente` → `app.bubble.io.` par `cname.vercel-dns.com.`. **Point GEO chaque lundi** dans le rapport Search
  Console (sept questions de l'audit par WebSearch). **Brouillons Gmail** de MAV pour obtenir des citations (8) :
  ynspir.com, paris-friendly.fr, finance-heros.fr, investissement-locatif.com (presse@), cpim.fr, homeselect.paris,
  et deux sans destinataire (rédaction de SeLoger, presse de PAP : adresses non lisibles par robot), chiffres du
  baromètre 2025 libres de reprise avec la source.
- **Dossier de presse, données brutes du BO** (MAV, 21/12/2026 : « demander au BO toutes les infos […] l'évolution
  des prix […] des rendements attendus, des offres, des estimations, des ventes, du nombre de casse […] établir des
  corrélations »). Demande : `docs/PROMPT-BO-DOSSIER-PRESSE.md` (six tableaux anonymisés : dossiers, offres, étapes et
  casses, propositions et retours d'acquéreurs, recherches, visites). **Export en fichiers dans un Drive privé, jamais
  dans la base du site** (§2). Seuls des agrégats validés par MAV sont publiés. Plan GEO du même jour :
  https://claude.ai/artifact/SGhgHWkKBrc8TjAN4rHvnv.
- **Murs : l'axe « murs loués », sur la branche** (MAV, 30/12/2026, après l'audit SEO
  https://claude.ai/artifact/7E432X4XXC1SkaTYEpprP6 : « pour les titres OK, on publie rien pour l'instant, on se préoccupe
  pas des bureaux c'est mort en ce moment, on veut des murs loués pieds d'immeubles et retail. Locaux d'activité aussi […].
  On met l'accent aussi sur la partie local loué à une grande enseigne […]. Je veux qu'on axe nos pages sur le fait qu'on
  est spécialisés en biens loués car ce sont nos investisseurs »). **Rien en production, section toujours en `noindex`.**
  Titles validés : « Vendre un local commercial loué ou occupé à un investisseur », « Estimer un local commercial loué ou
  libre, gratuitement », « Vendre un local d'activité ou un entrepôt loué », « Valorisation et estimation d'un immeuble de
  bureaux à Paris » ; au-delà de 65 signes avec « | France Immeuble », le title perd ce suffixe (`titreMurs`). Page mère :
  H1 « Vendre vos murs commerciaux loués au bon investisseur », « Notre spécialité : les murs loués », question « Pourquoi
  êtes-vous spécialisés dans les murs loués ? ». Local commercial : H1 « … loué … », section **« Loué à une grande
  enseigne »** (qui signe, durée ferme, loyer face au marché, ce qui est refacturé ; note « vous allez signer avec une
  enseigne ? parlez-nous-en avant »). Entrepôt : « local d'activité » devant. Droit de préférence relu : locaux à usage
  commercial ou artisanal seulement, ni local industriel ou entrepôt, ni vente d'un ensemble entier. Bureaux : rien de plus
  (MAV). **Bloc « Ce que cherchent nos investisseurs »** (`SectionDemandeMurs`, `demandeMurs` de `src/lib/chiffres.ts`) :
  par type (`commerce`, `retail`, `activite`, `bureaux`), acheteurs, rendement minimum et budget médians, trois premiers
  motifs de refus ; un type à partir de 10 acheteurs, ses refus à partir de 30 ; invisible tant que le BO n'a rien déposé.
  Demande au BO : `docs/PROMPT-BO-MURS-INVESTISSEURS.md` (agrégats dans `chiffres`, export des retours sur les propositions
  de murs dans un Drive privé). Article à venir (MAV, « probablement ») : optimiser le bail à la signature (mesures
  d'accompagnement, travaux, révisions, durée).
  **Retours de MAV (31/12/2026), sur la branche** : **ne plus écrire « sans annonce »** dans les murs ; le ton de toute la
  section est l'investissement (« c'est notre métier ») : estimer comme l'investisseur, présenter le dossier sous son
  meilleur jour, le proposer aux bons acquéreurs, obtenir l'offre la plus haute ; nos acquéreurs vont du particulier aux
  semi-professionnels, professionnels, foncières et institutionnels ; **100 % investissement**, à la différence des agences
  sectorisées qui louent ou vendent à des utilisateurs. Page mère : sections « Nos acquéreurs » et « Notre méthode »
  (« Comment obtenir la meilleure offre pour vos murs ? »), « Comment nous estimons » retirée. Le bail d'enseigne devient
  **« Que regardent les investisseurs dans un bail commercial ? »** (mêmes sous-titres, enseigne ou commerçant). **Plus aucun
  motif de refus à l'écran** (« trop négatif ») : « Ce que recherchent nos investisseurs », puis une section de **conseils**
  pour attirer plus d'acquéreurs (`SectionConseilsMurs`, `conseils` de `PageMursDef`), quatre cartes par page, rédigées
  différemment sur chaque page ; les refus du BO, dès 30, rangent seulement ces cartes (`ordonnerConseils`).
  **Suite (MAV, 31/12/2026)** : ne pas écrire « l'investissement, c'est notre métier » (« il fait pitié ») ni « estimer
  comme un investisseur » (« on montre qu'on est côté acquéreur pas vendeur », « ça peut faire fuir le vendeur ») : dire
  que nous sommes **spécialisés dans l'investissement**, donc que nous savons estimer, présenter et vendre, grâce à notre
  réseau ; carte « Estimer à la juste valeur ». Bail : **« La durée du bail »**, et non « la durée ferme restante » : la
  part ferme, le temps avant l'échéance quand le loyer est bas, et la tacite prolongation (au-delà de douze ans, loyer
  déplafonné au renouvellement, L145-34). Conseils : surtitre « Nos conseils », titre **« Bien préparer la vente de… »**,
  textes positifs. Recherches : **budgets « de X à Y », médiane en plus, et rendement « à partir de »** (clés
  `murs_<type>_budget_min`, `_budget_max`, `_budget_median`, `_rendement_min` ; déciles demandés au BO).
  **Troisième passe (MAV, 31/12/2026)** : les marchands de biens sont bien des professionnels (carte gardée). Carte de la
  durée, au ton de MAV : « Fermeté, prochaine échéance, tacite prolongation : selon le niveau du loyer et la qualité du
  locataire, les acquéreurs sont très attentifs à la durée. Elle détermine le risque, donc le prix. » **« Bien préparer la
  vente », ce sont des conseils au propriétaire pour anticiper** (« le dossier c'est nous, préparer c'est eux ») :
  remettre le loyer au marché, conclure une durée ferme, refacturer taxe foncière et charges, faire chiffrer les travaux ;
  ne plus écrire « voici ce que nous préparons avec vous » ni parler de pièces à réunir dans ces sections. **Exemple du
  blog** sous les cartes (`exemple` de `SectionConseilsMurs`, tiré de « Comment vendre un immeuble plus cher ») : immeuble
  commercial d'environ 800 m² loué 90 000 € par an, loyer renégocié et bail ferme avant la vente, 1 280 000 € puis vendu
  1 580 000 € ; **Orsay et « une école » sont dits, le nom de l'école jamais** (MAV, 31/12/2026).
  **Quatrième passe (MAV, 31/12/2026)** : les mêmes quatre conseils sur les quatre pages, avec les mots de chaque type :
  remettre le loyer au marché, négocier une durée ferme, refacturer taxe foncière et charges, **ne pas trop spécialiser
  le local pour l'occupant actuel, ou prévoir une clause de remise en état**. À ne plus écrire dans les conseils : des
  travaux (« y a pas de travaux en général », « tout ce qui est travaux on oublie »), renouveler le bail avant
  l'échéance, choisir le prochain locataire (« on vend du loué »), mettre le local en règle (« c'est le locataire »),
  les baux ou cellules des voisins et « un lot ou l'ensemble » en retail park (« difficile si on a qu'un lot »).
  Pas de « Clarifier qui paie quoi » (MAV : « j'aime pas ») : « Refacturer charges et taxe foncière ». Les mots changent
  d'une page à l'autre pour que Google n'y voie pas un texte copié, pas le fond.
  **Gardés tels quels** (MAV, 31/12/2026 : « on garde ») : sur la page retail park, « Du local seul au parc entier », la
  carte « Le parc » et la question « Faut-il vendre le parc entier ou lot par lot ? » ; sur la page local d'activité, la
  section « Ce qui fait le prix » (toiture, état technique). **Demande au BO collée par MAV le 31/12/2026**
  (`docs/PROMPT-BO-MURS-INVESTISSEURS.md`, fourchette en déciles) : réponse attendue.
  **Murs en production et ouverts à Google le 31/12/2026** (MAV : « Publie tel quel […] Enlève le no index sur les pages
  pour qu'elles s'indexent ») : commit de production à part (`origin/main` plus les seuls fichiers des murs : pages,
  `src/components/murs/`, `murs-pages.tsx`, `chiffres.ts`, formulaire, en-tête, `site.ts`, styles, photos), sans les
  pages des annonces (lot 140), l'alerte des 36 heures, l'alerte « Bien concerné » ni « provisoire ». Plus de `noindex`,
  adresse canonique sur chaque page, onze pages au sitemap ; **« Murs à vendre » reste en `noindex` et hors sitemap tant
  qu'aucun bien n'y est en vente** (`generateMetadata`). Boutons vérifiés par script sur les douze pages, ordinateur et
  téléphone : bouton du hero, bouton de la barre de menu et pilule du téléphone mènent au formulaire de la même page
  (dépôt de recherche sur Acheter et Murs à vendre, où le bouton du menu « Estimer mes murs » mène à la page Estimer).
  **Article à écrire** : le bail commercial à la signature, plan chez MAV (https://claude.ai/artifact/3WGMaqHfPQGRepV9DytmK5).
  **Point de droit à trancher** : pour une boutique, une durée ferme n'est permise que si le bail dépasse neuf ans
  (L145-4 : bail de plus de neuf ans, bureaux, stockage, locaux monovalents) ; nos conseils disent « Conclure une durée
  ferme » sans cette précision.
  **Sur la branche, en attente du go** (MAV, 31/12/2026 : « Le prix de vos murs commerciaux, estimé à leur juste valeur.
  Oui bouton fin de section ») : titre de la page Estimer des murs ; **un bouton à la fin de chaque section** des douze
  pages (`RelanceMurs` de `src/components/murs/communs.tsx` : « Estimer mes murs » vers `#estimer`, « Déposer ma
  recherche » vers `#deposer` sur Acheter et Murs à vendre), 36 boutons ; au téléphone la pilule fixe les remplace
  (`double-fixe`), rien n'y change. Sur ordinateur dès 1 100 px, la section qui porte le bouton se resserre
  (`.section:has(.murs-relance)` : marges de 34 px, cartes à 24 px, texte des cartes à .94rem) : les sections de plus de
  900 px passent de 13 à 4 (formulaire des bureaux et son avertissement, liste des murs vendus).
- **Faux formulaires de robots** (MAV, 23/11/2026 : « je reçois des faux formulaires », puis « je veux pas que le
  formulaire devienne dur à remplir […] pas de code par email ») : **rien de visible pour le visiteur**, ni code, ni
  case à cocher, ni question. Trois couches (`src/lib/anti-robots.ts`, `src/components/antiRobots.tsx`) : champ piège
  hors de l'écran (`.champ-piege`), jeton signé demandé à l'ouverture du formulaire (`/api/lead/jeton/`, envoi refusé
  avant 3 s ou après 24 h, redemandé s'il manque), charabia (deux indices : deux champs en lettres au hasard, ou un
  champ et une adresse Gmail à quatre points ou plus). Un envoi douteux n'est **jamais jeté** : `leads_suspects`
  (migration 0030, appliquée, RLS sans règle), sans alerte ni dépôt au BO, effacé après 30 jours ; si la base ne le
  prend pas, il suit le chemin normal. Le robot reçoit la même réponse qu'un humain. Testé sur l'aperçu : envoi sans
  jeton et envoi en charabia mis à part. Côté BO (suppression qui ne retire pas la fiche, liste des motifs, trois faux
  contacts) : `docs/PROMPT-BO-SUPPRESSION-CONTACT.md`. Rapport avant/après :
  https://claude.ai/artifact/TECDHPgCTQMeSusCTJBEnk. **En production le 23/11/2026** (« Go prod pour l'antispam », MAV) :
  jeton servi et champ piège présent en ligne, vérifiés.

### Garde-fous non négociables

- **RLS activée sur toutes les tables**, sans exception. La clé `anon` est publique par
  conception : la RLS est la seule protection.
- **Jamais de clé `service_role` côté navigateur**, jamais dans une variable `NEXT_PUBLIC_*`.
  Les écritures passent par des route handlers serveur.
- Le site lit des **vues dédiées**, jamais des tables brutes.
- **Le BO est hébergé sur un domaine complètement distinct** — pas un sous-domaine de
  `france-immeuble.fr`. Sinon une faille XSS sur le site public peut atteindre ses cookies.
- **Projets Vercel séparés**, variables d'environnement qui ne se croisent jamais.
- **Un seul repo possède les migrations** de chaque base. Deux projets qui migrent la même
  base, c'est la panne garantie.

---

## 3. Design tokens (charte 2026 — inchangés, verrouillés)

À déclarer une seule fois, en feuille globale. Les noms de variables sont **identiques à ceux
de la marque travaux du groupe** : cohérence inter-projets, seul le réglage de largeur du
display diffère.

```css
:root{
  /* Fonds & structure */
  --color-noir:#0A0A0A;
  --color-noir-2:#121110;
  --color-noir-3:#1B1917;
  --color-creme:#EFE9DE;
  --color-gris:#8E8A84;
  --color-ligne:#282522;

  /* Accent bronze — couleur unique, relief par degrade monochrome */
  --color-bronze:#C19B6E;
  --color-bronze-clair:#E6D4BD;
  --color-bronze-clair-2:#D4B894;
  --color-bronze-hover:#9C7C54;
  --color-bronze-profond:#7A5C3E;

  /* Typographie — Archivo est une police VARIABLE.
     La famille et le reglage d'axe sont declares separement (voir bloc ci-dessous). */
  --font-display:"Archivo", ui-sans-serif, system-ui, sans-serif;
  --display-wdth:118;   /* axe de largeur — VERROUILLE 07/08/2026 */
  --display-wght:900;   /* graisse — VERROUILLE 26/08/2026 (option C) */
  --font-body:"Inter", ui-sans-serif, system-ui, sans-serif;
  --font-mono-site:"JetBrains Mono", ui-monospace, monospace;

  /* Boutons */
  --radius-pill:999px;
  --btn-padding:18px 36px;
  --btn-shadow:0 8px 24px rgba(0,0,0,0.15);
}

/* Tout element de titrage DOIT porter ce reglage.
   Sans font-variation-settings, Archivo s'affiche en largeur standard (wdth 100)
   et le titrage perd son caractere. */
h1, h2, h3, .h-display, .stat-number{
  font-family:var(--font-display);
  font-variation-settings:"wdth" var(--display-wdth), "wght" var(--display-wght);
  letter-spacing:-0.015em;
  line-height:1.04;
}
```

### Règles de couleur

- **Le bronze `#C19B6E` est la SEULE couleur d'accent.** Le relief s'obtient par dégradés
  monochromes clair → profond, ombres colorées et halos — **jamais par une seconde couleur vive**.
- Les 3 noirs empilent des sections sombres successives sans aplat plat.
- `--color-ligne` = bordures sur fond sombre. `--color-gris` = texte secondaire.
- Sur fond crème, le texte secondaire se dérive des tokens
  (`color-mix(in srgb, var(--color-noir) 62%, var(--color-creme))`), jamais par un gris inventé.
- **Le blanc pur n'est admis que comme couleur de texte sur bouton à fond sombre** (§5), et
  pour le papier des polaroïds de la vitrine d'accueil (token `--color-papier`, MAV, 22/10/2026) :
  c'est un objet photographié, pas une couleur d'interface. Les **e-mails** du site sont aussi
  sur fond blanc, texte noir, logo en image (MAV, 27/10/2026 : « moins l'impression que c'est
  une pub ») : gabarit unique `src/lib/courriel.ts`, logo `public/logo/logo-france-immeuble-email.png`.
- **Couleurs mortes** : `#D9BF7D`, `#D98F7D`, `#0C2432`, `#BD9091`, `#000000`, `#CCCCCC`,
  `#EFEFEF`, `#F8F8F8`.
- **Le site actuellement en ligne utilise l'ancienne charte** — ne jamais s'en inspirer.

### Signature visuelle groupe

- Filet vertical bronze 1-2 px à gauche des blocs importants.
- Surtitres en petites capitales espacées (`letter-spacing: 0.15em`), bronze, `--font-mono-site`.

---

## 4. Typographie — polices dans le repo

Les 4 woff2 variables sont dans **`/assets/fonts/`**, sous-ensemblées au **français et à
l'anglais** depuis le 05/11/2026 (accord de MAV, vitesse : 463 → 291 Ko pour les quatre ;
détail dans `assets/fonts/README.md`). **Ne rien remplacer d'autre, ne jamais découper par graisse.** Les fichiers ont perdu leurs crochets le
04/11/2026 (lot 77) : `Archivo[wdth,wght].woff2` était encodé `%5B…%5D` dans le préchargement et
pas dans le CSS, et chaque police était téléchargée deux fois. Même fichier, même contenu.

| Fichier | Rôle | Axes | Poids |
|---|---|---|---|
| `Archivo-wdth-wght.woff2` | Display — H1-H3, chiffres clés | `wght` 100-900 · `wdth` 62-125 | 89 Ko |
| `Inter-opsz-wght.woff2` | Body — texte, nav, boutons, formulaires | `wght` 100-900 · `opsz` 14-32 | 91 Ko |
| `JetBrainsMono-wght.woff2` | Data — chiffres, surtitres, labels | `wght` 100-800 | 39 Ko |
| `Caveat-wght.woff2` | Écriture des légendes de polaroïds (MAV, 22/10/2026) et des chiffres de la méthode de Vendre (MAV, 03/11/2026), rien d'autre. Non préchargée | `wght` 400-700 | 72 Ko |

```css
@font-face{font-family:"Archivo";src:url("/assets/fonts/Archivo-wdth-wght.woff2") format("woff2-variations");font-weight:100 900;font-stretch:62% 125%;font-display:swap}
@font-face{font-family:"Inter";src:url("/assets/fonts/Inter-opsz-wght.woff2") format("woff2-variations");font-weight:100 900;font-display:swap}
@font-face{font-family:"JetBrains Mono";src:url("/assets/fonts/JetBrainsMono-wght.woff2") format("woff2-variations");font-weight:100 800;font-display:swap}
```

**INTERDIT** : `<link>` vers `fonts.googleapis.com`, `@import` d'une CDN de polices,
`next/font/google`. Deux raisons : la maîtrise du chargement, et l'exposition d'IP
utilisateurs à un tiers (RGPD, déjà sanctionné en Europe). Utiliser `next/font/local`
sur les fichiers du repo.

**Décisions verrouillées :**
- Display = **Archivo variable à `wdth` 118 / `wght` 900** — substitut libre de GT America
  Extended (aucune licence Grilli Type détenue). La marque travaux du groupe utilise la même
  famille en `wdth` 100 : parenté de groupe, marques non jumelles.
- **Archivo Black est ÉCARTÉE** : famille statique, sans axe de largeur. L'utiliser ferait
  perdre l'extension `wdth` 118 qui justifie tout le choix typographique.
- Réversibilité : si une licence GT America est acquise, ne modifier que `--font-display`
  et le `@font-face` correspondant.

---

## 5. Boutons — règle groupe, sans exception

- **Forme** : pilule stricte, `border-radius: var(--radius-pill)` sur les 4 côtés. Jamais 8 px.
- **Texte centré** horizontalement, même avec icône. Icône à droite, `gap: 10px`.
- **Padding** : `var(--btn-padding)`.
- **Couleur — décision de MAV du 22/10/2026, remplace la règle fond clair / fond sombre** :
  les boutons sont **pleins `--color-bronze`, texte `--color-noir`**, sur tous les fonds,
  hover `--color-bronze-clair-2`. Plus de contour, plus de texte blanc.
- **Deux boutons côte à côte** (MAV, 22/10/2026) : seul le plus important est or. L'autre
  est **noir texte or** (`--color-noir` / `--color-bronze`) sur tous les fonds : il contraste
  avec le bouton or. Filet or de 1 px sur fond sombre pour dessiner sa forme. Un bouton seul
  est toujours or.
- **Jamais de flèche** dans un bouton.
- **Centrés** dans leur bloc, sauf dans le hero où ils suivent le texte aligné à gauche.
- Focus clavier visible obligatoire :
  `outline: 2px solid var(--color-bronze-clair); outline-offset: 3px`.

---

### Hero — modèle unique (MAV, 22/10/2026)

Chaque page, et toute page future, ouvre sur le hero de `/acheter-un-immeuble/` (composant
`HeroMedia`) : image pleine largeur et **pleine hauteur d'écran** (`100svh`), titre de 56 px
au plus (lisible d'un coup d'œil, deux à trois lignes), surtitre or clair,
titre blanc avec les **mots importants en or** (`<span className="accent">`), courte
description blanche, petite flèche or discrète vers le bas. La barre de menu, fixe, est
transparente au-dessus du hero et devient noire floutée au défilement.

**Exception : l'espace client** (`/mon-compte/…`, MAV, 30/10/2026) n'a pas de hero. C'est un
outil, il s'ouvre directement sur son contenu (« pas besoin de hero ni rien »).
**Page sur image** (`PageFond`, MAV, 02/11/2026) : pas de hero ; une seule image de fond court
sous **toute la page** (« pas juste sur la première partie où il y a le titre »), collée pendant
le défilement, voile sombre, le titre puis le contenu tout de suite. Les sections de la page n'ont
plus de fond propre. Pour `/immeubles-a-vendre/` (la recherche, cartes sur fond sombre) et
`/contactez-nous/` (le formulaire, retour #72 ; projet acheter, vendre ou autre, et « vendre »
ouvre le formulaire de vente habituel, retour #71). Références sur fond noir (retour #73).

Les **chiffres** affichés (bandeau de preuve) sont en or, chacun avec un picto or **sans
cercle** qui en dit l'intention, et viennent du BO (table `chiffres`, déposée à 9 h et 19 h).

**Vitrine des ventes de l'accueil** (MAV, 22/10/2026) : la vente du milieu en grand, les
voisines plus petites, inclinées et dans l'ombre, flèches et glisser. Cartes en **polaroïds**
(MAV, 25/10/2026) : cadre blanc, légende en Caveat, petit tampon « VENDU » or à l'encre
irrégulière en haut à droite de la photo. La version **vignettes** (photo pleine, ville en
blanc, département et prix de vente en or) est validée et gardée de côté :
`forme="vignettes"` sur `VitrineAccueil`.

**Sections d'un écran** (MAV, 26/10/2026) : chaque section, ordinateur et téléphone, remplit
au moins la hauteur de l'écran **sous la barre de menu** (`min-height:var(--ecran)`, soit
`100svh - --header-h`, MAV, 27/10/2026 ; contenu centré verticalement), comme le hero, pour que ce qui se lit ensemble arrive ensemble. Pas de défilement forcé par section :
on se cale sur la hauteur d'écran. Une section plus haute que l'écran est à resserrer (ligne
qui défile, contenu allégé) : `.section--ecran` la cale sur un écran, modèle sur les atouts
de la page Vendre. Outils (27/10/2026) : `grid--ligne-mob` (cartes en ligne au téléphone),
`media--fond-mob` (photo en fond fondu au téléphone), `tete-2col`, `steps--frise`,
LigneDefilante `marches` pour toute liste longue (références, articles, étapes).
Exceptions voulues : « Vendez votre immeuble » de l'accueil dépasse au téléphone, texte
entier, les deux boutons l'un au-dessus de l'autre collés en bas de l'écran pendant qu'il
défile (MAV : « Lire la suite », personne ne clique), puis le carnet entier et net sous le texte
(MAV, 02/11/2026 : la mise en page d'avant, mais l'image visible ; texte du carnet en noir,
`carnet-temoignage.webp`) ; l'échantillon des Références garde sur
ordinateur sa longue liste par région et département (MAV : « c'était pas mal comme
avant »), repliée en deux lignes qui glissent au téléphone. Suites courtes (méthode de
Vendre) : une étape par écran au téléphone, illustrations agrandies (retours #75 et #77,
02/11/2026). **Bouton fixe au téléphone sur toutes les pages qui vendent** (`BoutonFixeMobile`,
retour #77, puis MAV, 02/11/2026 : « partout », « pas tout en bas », « sous le pouce ») : une
pilule à 28 px au-dessus du bas de l'écran, sans bandeau. Cachée sur le hero, le formulaire
(`cible`), le pied de page et les rangées `.porte-action` ; elle remplace au téléphone les
boutons de section qui mènent au même endroit (`double-fixe`). **Estimer, « Analyses »** (MAV, 03/11/2026, dessin A) : un schéma d'immeuble haussmannien à
l'angle de deux rues (`src/lib/schema-immeuble.ts`, SVG calculé au serveur) dont chaque analyse
allume sa partie : rues en pointillés, abribus et commerce pour le secteur, contours pour la
technique, fenêtres pour le financier (la porte reste éteinte), mansarde en pointillés et vide
pour la constructibilité, un des trois personnages pour la cible (`AnalysesSchema`). Sur
ordinateur, allumage seul toutes les 3 s, arrêté au survol ; au téléphone, schéma collé en haut
et allumage au défilement. Légende A1 (MAV, 03/11/2026) : ni encadré ni rond autour du picto,
l'analyse allumée prend le filet or et son titre passe en or. Téléphone B1 : surtitre, titre et
immeuble collés en haut, une analyse par écran dessous, en grand, la suivante à peine visible ;
le titre se resserre sur un écran bas et se cache sous 600 px de haut (le surtitre et l'immeuble
restent). **Méthode de Vendre** (MAV, 03/11/2026) : le marbre noir de l'ancien site
(`marbre-noir.webp`) en fond et un grand chiffre or écrit en Caveat, décalé en haut à droite de chaque illustration qui n'en couvre que le bas
(`.methode-sec--marbre`, `.step__chiffre`) ; l'ancien site utilisait Quentin, licence inconnue.
**Estimer, analyses épinglées** (retour #127, MAV, 03/11/2026) : sur ordinateur, la section
reste à l'écran (immeuble, analyses et bouton) pendant que le défilement fait passer les cinq
analyses, puis la page reprend (`.sec-analyses--pin`). Au téléphone, on garde une analyse par
écran sous le titre et l'immeuble collés : la section bloquée y a été essayée et écartée (MAV,
04/11/2026). Six analyses depuis le retour #165 (MAV, 04/11/2026) : la sixième, « Découpe »,
allume une ligne de partage des lots sur la façade ; le chapeau est monté dans le hero (#168) ;
allumage net, sans fondu (#167). **Méthode de Vendre centrée** (#124,
#125) : sans petits numéros ni frise, le grand chiffre or dit l'ordre. **Découpe** (retours
#126 à #141) : la marge du marchand ; les deux acheteurs en dessin (`DeuxAcheteurs`) ;
honoraires de vente et de montage détaillés ; étapes avec picto, sans filet ni point ;
la Team Reno pour les travaux (lien vers www.lateamreno.fr) ; tous les boutons mènent au formulaire de vente en fin de
page. Lot 75 (retours #150 à #164, MAV, 04/11/2026) : les deux acheteurs dessinés devant le même
immeuble isométrique (`src/lib/dessin-acheteurs.ts`), l'investisseur seul entouré comme la cible
d'Estimer, les familles nombreuses ; lots occupés proposés sur Plein Bail, lots libres confiés à
des agences locales sans surcoût ; 5 000 € TTC à la signature de la structuration, le solde à la
première vente ; périmètre « Paris et Île-de-France » sur la carte de France, la région en or
(`CarteIdf`). **Acheter et le SEO** (MAV, 04/11/2026 : « le titre c'est même pas acheter un
immeuble de rapport ») : H1 « Acheter un immeuble de rapport avant qu'il soit annoncé », H2 et
meta sur « immeuble de rapport », FAQ repliée de cinq questions avec ses données FAQPage. La page
reste une page qui convertit (§6) : le texte SEO est dans la FAQ, fermée par défaut.
Lot 76 (MAV, 04/11/2026) : « Les offres » de l'accueil en option A (#149 : photo fondue en
fond, picto en tête de carte) ; **aucun bouton sur deux lignes au téléphone**, vérifié par script
à 390, 375, 360 et 320 px (`court` de `Button` : un libellé court sous 600 px) ; les deux acheteurs
de la Découpe sont l'immeuble d'Estimer (`schemaImmeuble("bloc" | "decoupe")`) : toutes les
fenêtres allumées et un investisseur à la calculette, ou quelques fenêtres et une famille (la mère
vers les commerces, le père vers l'immeuble, les enfants à la balançoire) ; la carte du périmètre
est la France au trait or, l'Île-de-France allumée d'un halo (retour #179 : la vue de nuit était « trop réaliste ») ;
fiche annonce : la barrette de prix reste dans la colonne (#171) ; Contact : le titre à gauche,
le formulaire titré « Échangeons sur votre projet » (#172, #173).
Lot 78 (retours #174 à #204, MAV, 04/11/2026) : sur crème, surtitre et accroche en noir ; les
formulaires de contact portent leur titre dans leur cadre (« Parlez-nous de votre projet »,
« Échangeons sur votre projet ») ; au téléphone, le titre et le sous-titre avant le formulaire,
pas de carnet sous « Vendez votre immeuble », les cartes du réseau l'une sous l'autre ; menu du
téléphone sur toute la hauteur, sous-menus dépliés d'office ; « Estimer mon immeuble » du menu
mène au formulaire (`#estimer`) ; le bouton fixe reste sur le pied de page et s'efface devant
tout formulaire visible ; Acheter : surtitre « Acheter un immeuble », « Déposer ma recherche »
sur l'accueil. Découpe : carte au trait or, Île-de-France en halo (`CarteIdf`, vectoriel) ;
seules la fenêtre que regarde le père et ses deux voisines sont allumées ; « Des honoraires
connus d'avance » avec un picto par ligne et les montants dans l'or des boutons ; tableau du cas
réel en libellés courts au téléphone, sans défilement. Fiche annonce : la colonne tient dans
l'écran (cœur à côté de « Voir le n° » et « Contacter », cadres plus bas, simulation dans la
feuille sous 1150 px de haut). Ventes au téléphone : une ligne qui glisse par département
d'Île-de-France puis par région, carte de la région en tête.
Lot 79 (retours #205 à #229, MAV, 04/11/2026) : **le menu fermé du téléphone n'existe plus pour le
doigt** (`visibility:hidden`) ; au lot 78, ses sous-menus invisibles couvraient la page et prenaient
les clics (« des liens partout », formulaires impossibles à remplir, défilements bloqués). Ne jamais
laisser un élément invisible recevoir le doigt. Aucun lien dans les textes des pages hors blog : le
maillage du blog reste. Au téléphone, le menu ne montre que les sous-menus (Vendre en bloc, Vendre à
la découpe, Biens vendus…), sans titre de groupe ; les articles du blog l'un sous l'autre ; texte
secondaire presque blanc ; champs à 16 px (l'iPhone zoomait). « Déposer ma recherche » de l'accueil
ouvre la fenêtre de recherche (`BoutonRecherche`). Nos ventes : « Vendez votre immeuble » en fin de
page, communes d'une seule vente classées par prix au m², « et X autres communes ».
Lot 80 (retours #230 à #260, MAV, 04/11/2026) : au téléphone, **le titre de chaque hero commence
au même niveau** (16 % de l'écran sous la barre) et les boutons tombent au niveau de ceux de
l'accueil, deux cales souples qui se tassent quand le texte est long (le hero tient sur un écran) ; flèches des lignes qui glissent sous les cartes, au centre ; une carte passe au
premier plan dès les trois quarts visibles ; flèche or des listes déroulantes ; menu ouvert jusqu'au
bas de l'écran, page bloquée derrière ; un lien vers une ancre (`#estimer`) se recale après le
chargement (`AncreStable`) ; sur Nos ventes et les fiches de vente, « Estimer mon immeuble » et la
pilule ouvrent le formulaire dans une fenêtre (`ModaleEstimation`) ; photo claire et conviviale
derrière le formulaire de Vendre une photo sérieuse, un dossier qu'on signe (`FondPhoto clair`,
Unsplash) ; picto détective au trait (chapeau mou, col relevé, cravate) pour l'off-market de
l'accueil ; sur Contact, le formulaire reste avant les coordonnées ; pictos téléphone, e-mail et adresse dans le pied de page. Textes : un
immeuble en bloc se valorise au rendement du secteur, et non au prix au m² (plus de
« capitaliser ») ; Acheter titré « avec France Immeuble », « 100 % de nos biens d'abord en
off-market ».
**Off-market, « Le principe »** (retour #105, MAV, 03/11/2026) : « Les meilleures offres sont
off-market », l'homme aux lunettes qui lit son dossier, fondu dans le noir
(`atouts/commercialisation-dossier.webp`, retour #147, MAV, 04/11/2026 : « c'est cette photo que
j'aime bien »), trois raisons en cartes de verre.
**Photos fondues** dans les
sections sombres sans image (`FondPhoto`, page Vendre : formulaire et contact, MAV, 02/11/2026). Lignes en `marches` : chaque carte dans une case de taille fixe, seule la
carte rétrécit (retour #76 : l'arrêt du défilement ne saute plus). Suites longues (mission de la Découpe) : grille 3 × 2 sur
ordinateur, ligne qui glisse au téléphone.

**Sections crème** (MAV, 22/10/2026) : une section crème ne reste pas un aplat de texte et de
cartes. Elle porte une image, photo d'immeuble ou de personnes, ou immeuble détouré
(composant `TeteMedia` à côté du titre).
Pas de photo dans toutes les sections (MAV, 27/10/2026) : chargé à l'œil et lourd à charger.
Une section porte au plus une couche d'image : photo fondue en fond **ou** photos dans les cartes.

## 6. Structure du site

**Contrainte client** : chaque lien du menu haut mène à une page qui **convertit**. Aucune
page du menu principal ne doit être bourrée de texte SEO.

```
Accueil                     /
Vendre ▾                    /vendre-un-immeuble/
    Vendre à Paris          /vendre-un-immeuble/paris/
    Vendre à Neuilly        /vendre-un-immeuble/neuilly-sur-seine/
    Vendre à Boulogne       /vendre-un-immeuble/boulogne-billancourt/
    Vendre à la découpe     /vendre-un-immeuble-a-la-decoupe/  (ex /vendre-a-la-decoupe/, 301)
Estimer ▾                   /estimer-un-immeuble/
Acheter ▾                   /acheter-un-immeuble/
    Déposer ma recherche    /acheter-un-immeuble/deposer-ma-recherche/
    Immeubles loués         /acheter-un-immeuble/immeuble-loue/
Références                  /immeubles-vendus/
Contact                     /contactez-nous/
```

**Trois arbitrages à retenir :**

- **La découpe reste sous Vendre.** C'est une façon de vendre. En top-level elle dilue un
  menu déjà chargé et crée deux chemins vers la même URL. À rouvrir si le volume de recherche
  sur « vente à la découpe » le justifie — argument recevable, pas a priori.
- **Références entre au menu.** 365 immeubles vendus, c'est la meilleure preuve du site, et
  aujourd'hui une iframe Bubble à zéro contenu indexable. C'est la principale réserve de
  contenu à données propriétaires.
- **Acheter ne montre aucun bien publiquement.** Tout le discours vendeur repose sur
  l'off-market : lister des immeubles en public démonterait l'argument devant le vendeur.
  La page vend l'accès ; les biens ne sont visibles qu'en compte connecté. C'est ce qui
  justifie l'espace client, et chaque compte créé enrichit le fichier qui fait la valeur de
  l'offre vendeur.

**Le survol doit être un tap sur mobile.** Pas de `:hover` au doigt — conception mobile d'abord.

---

## 7. Pages villes — deux niveaux

### Le partage des rôles

- **Page menu** (`/vendre-un-immeuble/`) : **transformation pure**. Elle a explicitement
  abandonné toute ambition SEO (voir §11 — les articles de blog rankent à sa place). Elle ne
  se dispute donc rien avec ses pages filles.
- **Pages villes** : **SEO + transformation**. Ce sont elles qui vont chercher les requêtes
  géolocalisées.

### Le principe de rédaction

Ce qui fait ranker n'est pas la longueur, c'est **la quantité d'information que personne
d'autre ne peut publier**. Une page de 400 mots avec de vraies transactions bat une
dissertation générique de 2 000 mots.

**Sur ces pages, SEO et transformation ne se disputent pas la place.** L'accroche affiche la
statistique locale — « 12 immeubles vendus à Boulogne-Billancourt » — et non le 365 global.
Ce chiffre est simultanément ce qui rend la page unique pour Google et ce qui rend la promesse
crédible pour le vendeur local. Le même bloc fait les deux métiers.

Composition type, dense en information et légère en prose :

- bloc de données : transactions dans la commune, rendements constatés, délais moyens ;
- FAQ réellement locale : le droit de préemption urbain diffère selon la commune, l'encadrement
  des loyers concerne Paris et pas Boulogne, les profils d'acquéreurs varient ;
- données structurées schema.org (`LocalBusiness`, `FAQPage`, `ItemList`).

### Le risque à ne jamais oublier

Trois pages identiques à un mot près, c'est la définition exacte des **doorway pages** —
politique anti-spam nommée explicitement par Google. Désindexation, voire préjudice au domaine.

### Règles opérationnelles

- **Pas de page ville sans données ville** : minimum 3 transactions dans la commune.
- **Gabarit + 3 champs rédigés à la main**, stockés en base et non en dur : accroche propre à
  la ville, note de marché local (2-3 phrases), 3-4 questions de FAQ spécifiques. Ajouter une
  ville = remplir trois champs.
- **Un seul axe d'abord : vendre × villes.** Ne pas construire la matrice complète sur pari :
  « vendre immeuble Boulogne » et « estimer immeuble Boulogne » auraient les mêmes données
  locales et le même argumentaire — profil type du duplicate qui se cannibalise. On rouvre
  l'axe estimation après 3 mois si les requêtes se comportent différemment.
- **Règle d'élagage** : une page sans **aucune impression après 3 mois** est une doorway page
  aux yeux de Google. On la retire. Sans cette règle on accumule du poids mort.
- **Croissance ensuite par arrondissement** (« vendre immeuble Paris 18e ») — troisième niveau,
  pas le point de départ, mais c'est là que se trouvent le volume et les données.

---

## 8. Contenu & pipeline Mindstardust

Le contenu vit dans **Supabase (projet SITE)**, pas en fichiers markdown versionnés. Mindstardust
écrit déjà dans Supabase : lui faire committer via l'API GitHub et déclencher un build serait
un détour. On perd le versioning git du contenu, on gagne la publication depuis l'outil,
l'édition depuis mobile et zéro build à attendre.

**Le SEO n'en souffre pas** : les pages restent servies en statique, un webhook Supabase
déclenche la revalidation à la demande de la page concernée.

```
Mindstardust → content.articles (statut: brouillon)
      ↓  relecture humaine — obligatoire
statut: publié → webhook Supabase → revalidation Next.js → en ligne
```

### La relecture n'est pas de la bureaucratie

**Publier de l'article généré en volume est exactement la cible du système « helpful content »
de Google.** Le même piège que les doorway pages, sous une autre forme.

Ce qui différencie France Immeuble, ce n'est pas le volume : c'est d'être seul à disposer de
365 transactions réelles. Un article nourri de ces chiffres est inattaquable ; dix articles
génériques tirent le domaine vers le bas. **Des données propriétaires, pas du volume.**

### Modèle de contenu

Chaque article porte, dès la première migration : `slug`, `seo_title`, `seo_desc`, `canonical`,
`h1`, `og_image`, `statut`, `published_at`, `updated_at`, `type`. Le schéma doit pouvoir
**reproduire à l'identique** les métadonnées des 22 URLs existantes (§10).

---

## 9. Formulaires & leads

Canal d'acquisition n°1 — à ne pas improviser.

- Formulaire d'estimation **multi-étapes** : une question par écran, barre de progression,
  validation par étape.
- Structure (MAV, 27/10/2026) : partie 1 (prénom, nom, e-mail vérifié, téléphone avec
  indicatif pays, +33 par défaut et 0 accepté, adresse suggérée par la Base Adresse Nationale
  via `/api/adresse/`, description) : **le lead part dès cette partie**. Le visiteur ne sait
  pas qu'il y a une suite. Partie 2 (lots habitation / bureaux / commerces / entrepôts,
  surface habitable totale, loyer HC total, travaux, « je veux vendre ») → écran final :
  un agent appelle sous 48 h, liste des pièces à préparer, envoi par e-mail ou dépôt dans
  l'espace client. Les entrepôts vont dans le champ `lotsActivite` du BO.
- ⚠️ **Bug à ne pas reproduire** : dans le formulaire actuel, les libellés « bureaux » et
  « commerces » sont **inversés** par rapport aux noms de champs. Vérifier la correspondance.
- Soumission via **route handler serveur** → endpoint du BO (§2). Jamais d'écriture directe
  depuis le navigateur.
- **Event GTM sur soumission réussie** (`form_submit_estimation`). Le tracking de conversion
  était défaillant : point à sécuriser.
- Formspree est **abandonné** — le BO reçoit directement.
- **Un seul formulaire par page de conversion** (MAV, 03/11/2026) : le bloc « Besoin d'un
  conseil ? » et son formulaire de contact restent sur l'accueil (public mélangé) et la page
  Contact. Vendre et Estimer finissent sur le formulaire d'estimation, avec le seul bouton
  téléphone à côté pour les indécis (l'e-mail y était moche, MAV) ; l'e-mail de contact est
  dans le pied de page de toutes les pages : un contact donne moins d'informations qu'une estimation.
- **Le message de contact se prolonge** (retour #120, MAV, 03/11/2026) : prénom, nom et
  e-mail sur tous les formulaires de contact ; le message parti, « acheter » enchaîne sur le
  dépôt de recherche et « vendre » sur l'estimation, coordonnées et message repris
  (`initial` de `EstimationForm`, `contact` de `RechercheForm`). Le message reste au BO même
  si le visiteur s'arrête là. La recherche ou l'estimation qui suit porte `refContact`, la
  référence du message : le BO regroupe les deux et garde, pour un acheteur, la vignette du
  message dans « Formulaires du site » pour pousser l'appel (MAV, 04/11/2026 ;
  `docs/PROMPT-BO-CONTACT-SUITE.md`).
- **Ventes publiées** (retour #144, MAV, 03 et 04/11/2026) : l'écart à l'estimation ne
  s'affiche qu'entre −8 % et +8 % (au-delà, dans les deux sens, l'estimation était loin du
  prix) ; un délai avant l'offre de plus de trois mois ne s'affiche pas (`ecartPublie`,
  `delaiPublie` de `CarteVente`).
- **Alerte de l'agence à chaque formulaire** (MAV, 22/10/2026) : le site envoie lui-même un
  e-mail à `contact@` et `ma.voci@` (SendGrid, depuis `contact@france-immeuble.fr`,
  Reply-To = le client), quel que soit le formulaire, même si le BO est en panne
  (`src/lib/notifications.ts`). Réglages : `docs/COMPTE-CONFIGURATION.md`.
- **E-mail au client après une estimation et compte créé pour lui** (MAV, 27/10/2026) :
  un agent appelle sous 48 h, liste des pièces, lien d'accès à l'espace client
  (`src/lib/compte/accueil.ts`, page `/mon-compte/activer/`). **Seulement quand la partie 2
  est remplie** (surface et loyer : de quoi estimer), hors PleinBail. Arrêté après la
  partie 1, le visiteur ne reçoit rien : l'agent l'appelle. Une adresse reçoit au plus un
  e-mail par 24 h (table `envois_client`, empreinte de l'adresse). Le seul autre e-mail vers un
  visiteur est le code de confirmation qu'il demande en validant son dossier (5 par 24 h au plus).
- **Comptes vendeurs jamais ouverts supprimés après 30 jours** (`src/lib/compte/purge.ts`,
  tâche quotidienne `/api/lead/relance/`). Les comptes créés par le visiteur lui-même
  (acquéreurs) ne sont jamais purgés (MAV, 27/10/2026).
- **Aucun prénom dans les messages des formulaires** (MAV, 27/10/2026 : « c'est insultant »).
  Pas de « Merci Claire » ; l'e-mail au client commence par « Bonjour, ».
- Dépôt de recherche acquéreur en trois étapes courtes : critères, budget, coordonnées.
  Retours #83 à #91 (MAV, 02/11/2026) : type d'opération Investissement et/ou Marchand de
  biens (deux choisis = deux recherches identiques, visibles comme telles au récapitulatif ;
  ni patrimonial ni promoteur) ; lieux comme au BO, régions, départements et toutes les
  communes de France, au clavier ou avec « + » (`ChoixLieux`, `/api/communes/`) ; budget
  minimum et maximum en euros avec un double curseur de 0 à 10 M€ et plus (sans limite au
  BO) ; précisions en zone de texte pleine largeur ; société facultative ; plus de
  financement. Fin : « Créer mon compte » en bouton, avec ce que le compte apporte, plus de
  « Être rappelé ». Demande au BO : `docs/PROMPT-BO-RECHERCHE.md`.
- **Le « sous 48 h » ne se dit qu'à la fin du formulaire** (retour #65, MAV, 27/10/2026) : avant,
  le visiteur doit pouvoir croire que l'estimation arrive en ligne. Aucune promesse de délai dans
  les accroches, les cartes ou les étapes du formulaire. Seule exception : la meta de l'accueil,
  gelée (§10).
- Adresse : la saisie à la main est une ligne de la liste des suggestions (retour #62), affichée
  aussi quand rien n'est trouvé ou que la recherche ne répond pas.
- **Écran de fin et dossier en ligne** (retour #66 : aperçu des premières lignes, bas flouté,
  « Voir tout et remplir » déplie le tableau sur place ; au téléphone une ligne courte par lot ;
  retours #64 et #67 à #70 : pas de hero, pas d’étage, une colonne état, un picto par type de lot, MAV, 27 et 30/10/2026) : « C'est noté. Un agent vous
  appelle sous 48 h », la liste des éléments à préparer (`ELEMENTS_ATTENDUS`), puis le bouton
  « Remplir mon dossier en ligne » → `/mon-compte/dossier/` : l'état locatif lot par lot,
  prérempli avec les lots de la partie 2, options des lots de Plein Bail (`src/lib/dossier/`).
  Brouillon enregistré sur le serveur (table `dossiers_vendeurs`, cookie httpOnly), vidé dès
  l'envoi. « Valider et créer mon compte » : le dossier part au BO (`etat: "dossier"`, même
  `ref`), puis mot de passe et **code reçu par e-mail** : le compte ne s'ouvre qu'avec la preuve
  de l'adresse (§2). Ne jamais écrire sur l'écran de fin qu'un lien a été envoyé.

---

## 10. Reprise de l'existant — objectif zéro perte

**Refaire un site ne fait pas perdre de trafic ; changer les URLs en fait perdre.** Les 22 URLs
existantes sont reprises **au caractère près**, avec leurs titles, metas et canonicals. Aucune
perte n'est budgétée : elle s'autoriserait à être moins rigoureuse.

### ⚠️ Les articles ne sont PAS sous `/blog/`

Les 14 articles sont **à la racine du site**. `/blog/` existe mais n'est que la page de listing.
Toute règle de routage par préfixe `/blog/*` est donc fausse.

### Inventaire complet (source : backup WordPress du 26/08/2026)

| Type | ID WP | URL |
|---|---|---|
| page | 6 | `/` |
| page | 9 | `/blog/` |
| page | 964 | `/contactez-nous/` |
| page | 997 | `/estimer-un-immeuble/` |
| page | 1428 | `/immeubles-vendus/` |
| page | 1232 | `/mentions-legales-2/` |
| page | 1461 | `/plan-du-site/` |
| page | 1081 | `/vendre-un-immeuble/` |
| post | 2095 | `/comment-choisir-agence-immobiliere-pour-vendre-immeuble/` |
| post | 1208 | `/comment-estimer-un-immeuble-de-rapport/` |
| post | 1195 | `/comment-vendre-plus-cher-a-un-promoteur/` |
| post | 2003 | `/comment-vendre-un-immeuble-a-paris/` |
| post | 1217 | `/comment-vendre-un-immeuble-de-rapport/` |
| post | 1976 | `/comment-vendre-un-immeuble-plus-cher/` |
| post | 1179 | `/delegation-de-mandat-pourquoi-y-recourir/` |
| post | 1211 | `/droit-de-preemption-lors-de-la-vente-dun-immeuble-en-bloc/` |
| post | 1171 | `/immeuble-dhabitation-ou-immeuble-de-bureaux/` |
| post | 1214 | `/immeuble-insalubre-ou-en-etat-de-peril-que-faire/` |
| post | 1183 | `/immobilier-off-market-tout-ce-quil-faut-savoir/` |
| post | 2013 | `/impact-de-la-hausse-des-taux-sur-les-immeubles-en-bloc/` |
| post | 1204 | `/pourquoi-acheter-un-immeuble-en-bloc/` |
| post | 2126 | `/vendre-un-immeuble-avec-un-mauvais-dpe/` |

### Homepage — title et meta à conserver À L'IDENTIQUE

```
Title : Vente Immeuble de Rapport Paris & France | France Immeuble
Meta  : Agence n°1 spécialisée dans la vente d'immeubles de rapport en France. Réseau de 1 500+ acheteurs. Estimation gratuite et confidentielle en 48h. Off-market.
H1    : L'agence dédiée aux immeubles
```

Le H1 et les textes clés sont préservés sémantiquement. Le design est libre.

### Baseline SEO

Search Console, 12 mois glissants au 6 août 2026 : **6 443 clics / 320 081 impressions**,
78 % de trafic hors marque.

| | Clics/an | Part |
|---|---|---|
| Homepage (110 226 impressions, CTR 0,92 %, position 8,67) | ~1 014 | 16 % |
| Blog + pages diverses | ~5 413 | ≤ 84 % |
| `/estimer-un-immeuble/` | 9 | ~0 % |
| `/vendre-un-immeuble/` | 7 | ~0 % |
| `/immeubles-vendus/` | ~0 | iframe, zéro contenu indexable |
| `/contactez-nous/` | 0 | noindex |

> **Correction rév. 3** : le §5 précédent annonçait « 92 % du trafic dans le blog ». Ce chiffre
> est incompatible avec les autres données du document (92 % + les 1 014 clics de la home
> dépassent le total réel de ~500 clics). Le plafond mathématique du blog est **84 %**, et
> c'est un plafond. L'écart ne change aucune décision, mais le chiffre juste est 84 %.

**Objectif de la refonte** : porter le CTR de la homepage de 0,92 % à 2 %, soit **+1 100
clics/an sans gagner une position**. ⚠️ Tension à arbitrer : le CTR se joue surtout sur le
title et la meta, or ils sont gelés. Les leviers restants sont les données structurées, les
rich results et les sitelinks. À rediscuter avant le lot Homepage.

**Décisions MAV du 04/11/2026** : seules `/vendre-un-immeuble/` et `/estimer-un-immeuble/` restent
des pages de conversion pour Google Ads (pas de texte SEO ajouté) ; les autres pages peuvent viser
le trafic. Le title et la meta de l'accueil restent gelés jusqu'à la bascule ; **quelques semaines
après, rappeler à MAV de tester un nouveau title/meta selon ce que montre la Search Console**.
Pas de page Boulogne ni Neuilly tant qu'aucune vente n'y est publiée. Audit complet :
https://claude.ai/artifact/1inya8hsQapWCuXT9QTWwZ.

### Cannibalisation

`/vendre-un-immeuble/` et `/estimer-un-immeuble/` se disputent leurs requêtes avec deux articles
qui, eux, performent — très probablement `/comment-vendre-un-immeuble-de-rapport/` et
`/comment-estimer-un-immeuble-de-rapport/`. **Ces deux pages perdent donc toute ambition SEO :
elles convertissent, les articles rankent.**

### Vocabulaire de marque

Expression dominante : **« immeuble de rapport »** (14 000+ impressions/an) — à privilégier
partout. Secondaire : « vente en bloc » (contexte juridique). À éviter : « immeuble entier »
(~600 imp/an), sauf contexte définitionnel.

Réassurance : 1 170 immeubles traités depuis 2018 (chiffre `immeubles_traites` déposé par le BO
dans `chiffres`, affiché en tête de l'accueil, MAV 27/10/2026 ; 1 170 validé par MAV le 31/10/2026) · 1 500 acheteurs en base (chiffre déposé par le BO) · 28 avis Google
à 4,9/5 · honoraires 5 % du prix net vendeur · modèle off-market · mandats semi-exclusifs avec
période de test interne 2-4 semaines.

Coordonnées : 01 72 87 52 22 · 66 avenue des Champs-Élysées, 75008 Paris.

### Style d'écriture — retour de MAV du 21/10/2026

Deux tics d'écriture automatique à proscrire dans tout texte visible du site :

- le **tiret cadratin « — » à la place d'une virgule** ou d'un deux-points ;
- les formules en **« jamais X, jamais Y »** (« jamais l'adresse, jamais un nom »).

Écrire des phrases simples, avec la ponctuation ordinaire. Préférer une phrase utile au
référencement (« Immeubles de rapport vendus en bloc à Paris, en Île-de-France et en
région ») à une formule.

---

## 11. Tracking

**`GTM-5KF68JV` est obligatoire sur CHAQUE page** — snippet `<head>` + `<noscript>` en début
de `<body>`. C'était absent de certaines pages du site actuel : ne jamais l'oublier.

---

## 12. Déploiement & environnements

- `git push` → preview Vercel automatique sur la branche → validation → merge → production.
- **Deployment Protection (Vercel Authentication) activée** sur les previews.
- Aucun secret commité. Variables d'environnement dans Vercel uniquement.
- Les clés `UNSPLASH_*` et `PEXELS_API_KEY` restent sur le projet Vercel du site (MAV,
  26/10/2026) : elles servent à chercher photos et vidéos libres de droits. Le site ne les
  lit pas ; les médias retenus sont téléchargés dans `/public/media/` (aucune image hors domaine).
- **Projets Vercel séparés** pour le site et le BO, variables cloisonnées (§2).
- Bascule DNS : créer d'abord l'enregistrement d'origine et vérifier qu'il répond, **avant**
  de basculer `www`. L'apex redirige vers `www`.

---

## 13. Workflow de validation

1. Développer → commit → preview Vercel automatique.
2. Validation visuelle sur l'URL de preview.
3. Itérer jusqu'à validation explicite.
4. Merge → production.
5. Vérification post-bascule : rendu desktop + mobile, formulaires fonctionnels, GTM qui fire,
   métadonnées conformes à l'inventaire §10.

**Jamais de mise en production sans validation humaine explicite.**

> **Depuis la bascule sur www.france-immeuble.fr (MAV, 05/11/2026)** : chaque lot est poussé
> **seulement sur la branche de travail** (preview Vercel). **Jamais de `git push origin HEAD:main`
> sans que MAV le demande explicitement, lot par lot** (« passe en prod »). Le site est en ligne :
> `main` = production.
>
> **Le rapport avant la production** (MAV, 15/11/2026 : « Je veux l'artefact avant que tu publies ou
> la page ») : quand un « go prod » arrive avec une nouvelle demande de modification, la modification
> est faite sur la branche, son rapport avant/après publié, et la production attend un nouvel accord.
> Le « go prod » ne couvre que ce que MAV a déjà vu.

### Rapport de fin de lot — OBLIGATOIRE, sans attendre qu'on le demande

Chaque lot livré se termine par un **artefact avant/après** publié (outil Artifact), lien donné
dans la réponse. MAV l'a rappelé le 21/10/2026 : « il faut que tu le fasses systématiquement ».

- **Avant/après réels** : les deux versions construites et servies côte à côte (worktree sur le
  commit d'avant), capturées aux mêmes formats. Jamais de maquette, jamais de souvenir.
- **Mesures, pas impressions** : hauteurs, contrastes, nombre de mots indexables, compteurs —
  relevés par script sur les pages servies.
- **Ce qui reste à trancher** en fin de document, explicitement.
- **Toujours la version mobile à côté de l'ordinateur** (MAV, 26/10/2026) : rapports, maquettes
  et propositions montrent les deux formats, sans attendre qu'on le demande.
- **Toute proposition a son rapport avant/après** (MAV, 23/11/2026 : « je veux l'artefact et que tu le
  fasses à chaque fois que tu me proposes quelque chose avec les avant après ») : même un changement
  invisible (protection, tâche, réglage) se présente avec ses captures avant/après, ordinateur et
  téléphone, et ses mesures, avant de demander le feu vert.
- Une page neuve n'a pas d'« avant » : le dire, et montrer l'état réel, y compris vide.
- **Un résumé visuel à la fin de chaque tâche, sans exception** (MAV, 24/11/2026 : « à chaque fois que t'as fini des
  tâches un résumé visuel comme pour les avant après […] tu le fais plus depuis quelque temps c'est pénible ») : mise
  en production, audit, correction de données, réglage invisible compris. Un artefact publié avec captures avant/après
  (ordinateur et téléphone), mesures, ce qui est en ligne, ce qui est sur l'aperçu, ce qui reste à trancher. Jamais
  une fin de tâche en texte seul.

---

## 14. Milestones

> L'ancienne numérotation M1-M6 (WordPress) est annulée. Le design system livré reste acquis :
> le CSS devient la feuille globale du projet Next, les pages HTML deviennent des composants.

- **M1 — Socle** : projet Next.js, reprise du design system (tokens, `next/font/local`,
  composants boutons/sections), `/vendre-un-immeuble/` portée en composants.
- **M2 — Contrats de données** : les 4 projections du §2 définies et stubbées. **Débloque le
  travail en parallèle du site et du BO**, sans attendre que le BO soit fini.
- **M3 — Contenu** : `content.articles`, import des 14 articles avec métadonnées à l'identique,
  pipeline Mindstardust, revalidation.
- **M4 — Conversion** : `/estimer-un-immeuble/` + formulaire multi-étapes → endpoint BO.
- **M5 — Références** : `/immeubles-vendus/` alimentée par les projections anonymisées.
  Sortie de l'iframe Bubble.
- **M6 — Pages villes** : gabarit + premières communes (vendre × villes uniquement).
- **M7 — Homepage** + footer global, puis bascule DNS.
- **M8 — Espace client** (acheteurs), sur projection par acquéreur.

**Ordre de bascule : tout le reste avant la HOME.** La homepage porte 16 % du trafic et
l'essentiel de l'enjeu CTR : elle passe en dernier, quand le socle est éprouvé.

---

## 15. Dettes et bugs connus

- **Liens morts dans le footer livré** : `/mentions-legales/` n'existe pas (la vraie URL est
  `/mentions-legales-2/`, slug dupliqué à nettoyer) et `/politique-de-confidentialite/`
  n'existe pas du tout. `/plan-du-site/` est absent du footer alors qu'il a sa place.
- ~~**Incohérence de chiffre**~~ : tranché par MAV le 26/10/2026. **1 500** partout, comme
  la meta de l'accueil (gelée) : page Vendre, page Acheter, pied de page, page Découpe, lus
  dans `chiffres.investisseurs` déposé par le BO, valeur de secours `PREUVES.investisseurs`.
  Le BO dépose **1 500** et non son décompte réel (MAV, 26/10/2026 : « go pour 1500 tant pis »).
- **Libellés « bureaux » / « commerces » inversés** dans le formulaire actuel (§9).
- `/immeubles-vendus/` est une iframe Bubble : zéro contenu indexable, 365 transactions non
  exploitées.

---

## 16. Interdits récapitulatifs

**Sécurité — priorité absolue**
- ❌ Une clé du BO dans l'environnement du site, même en lecture seule
- ❌ Clé `service_role` côté navigateur ou dans une variable `NEXT_PUBLIC_*`
- ❌ Une table sans RLS
- ❌ Le site qui lit une table du CRM plutôt qu'une projection
- ❌ Le BO sur un sous-domaine de `france-immeuble.fr`
- ❌ Publier une référence non anonymisée (adresse exacte, numéro de rue, nom) ; le prix de vente exact est admis (MAV, 04/11/2026)

**SEO**
- ❌ Changer une URL existante, ou changer de nom de domaine
- ❌ Modifier le title/meta de la homepage
- ❌ Une page ville sans données ville (doorway page)
- ❌ Publier un article généré sans relecture humaine
- ❌ Oublier `GTM-5KF68JV` sur une page

**Design**
- ❌ Google Fonts en runtime, `next/font/google`, CDN de polices
- ❌ Remplacer les polices ou découper Archivo par graisse
- ❌ Utiliser Archivo Black (statique, sans axe de largeur)
- ❌ Oublier `font-variation-settings` sur un titre
- ❌ Une couleur hors des tokens du §3
- ❌ Introduire une seconde couleur d'accent
- ❌ Un bouton qui n'est pas une pilule stricte

**Divers**
- ❌ `localStorage`, `sessionStorage`
- ❌ Images hébergées hors du domaine
- ❌ Mise en production sans validation humaine explicite
