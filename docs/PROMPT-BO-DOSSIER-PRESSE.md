# Demande à la session BO : données brutes pour le dossier de presse (21/12/2026)

MAV, 21/12/2026 : « Pour le dossier presse faudrait que tu demandes au BO toutes les infos pour
voir l'évolution. Je pense que c'est l'évolution des prix le plus important. […] L'évolution des
rendements attendus, des offres, des estimations, des ventes, du nombre de ventes, du nombre de
casse. L'idée c'est de lui demander toutes les infos en brut, de mesurer et d'établir des
corrélations (exemple de l'immeuble de Nanterre), retours des acquéreurs lors des propositions. »

Le but : un dossier de presse annuel tiré de nos propres données (2018 à 2026), que les journalistes
et les IA reprennent en citant France Immeuble. Le site ne publiera que des agrégats, chacun validé
par MAV.

## Livraison : des fichiers, pas la base du site

Ces données sont brutes, ligne par ligne. **Elles ne doivent pas être déposées dans la base du site**
(projet Supabase « SITE ») : tout ce qui y entre est lisible avec la clé publique, et la règle reste
« le site ne détient rien qu'un visiteur ne puisse déjà lire » (CLAUDE.md du site, §2).

Merci de produire un export ponctuel, en fichiers CSV (UTF-8, séparateur `;`, virgule décimale,
dates `AAAA-MM-JJ`, une ligne d'en-tête), déposés dans un dossier Google Drive privé partagé avec MAV.
Un fichier par tableau ci-dessous, plus un `LISEZMOI` qui donne pour chaque colonne sa définition et
ses valeurs possibles. Une colonne que le BO ne connaît pas : la laisser vide, et le dire dans le
`LISEZMOI` (ne rien reconstituer).

## Anonymisation, sans exception

- Aucun nom, prénom, e-mail, téléphone, société ni signature : ni vendeur, ni acquéreur, ni locataire, ni notaire.
- Aucune adresse : ni numéro, ni rue. La commune, son code INSEE et le département suffisent.
- Chaque dossier, acquéreur et agent remplacé par un identifiant stable et opaque (empreinte),
  le même d'un fichier à l'autre, pour pouvoir relier les tableaux sans savoir de qui il s'agit.
- Textes libres (retours d'acquéreurs, motifs de casse) : retirer tout nom et toute adresse avant
  l'export. Si ce n'est pas faisable proprement, ne donner que la catégorie.

## Les tableaux attendus

### 1. `dossiers.csv` : un immeuble étudié par ligne, depuis 2018

| Colonne | Contenu |
|---|---|
| `dossier` | identifiant opaque |
| `cree_le` | date d'entrée du dossier |
| `origine` | formulaire du site, appel, recommandation, apporteur, autre |
| `commune`, `code_insee`, `departement` | localisation, sans rue |
| `type` | habitation, mixte, bureaux, commerce, logistique, autre |
| `lots_habitation`, `lots_commerce`, `lots_bureaux`, `lots_activite` | nombre de lots par type |
| `surface_totale` | m² |
| `loyer_hc_an`, `loyer_hc_an_potentiel` | loyers hors charges, en € |
| `taux_occupation` | % de la surface louée |
| `dpe_meilleur`, `dpe_moins_bon` | classes de la meilleure et de la moins bonne étiquette |
| `annee_construction` | si connue |
| `estime_le` | date de l'estimation |
| `estimation_basse`, `estimation_haute`, `estimation_retenue` | en € |
| `prix_affiche` | prix de mise en vente, en € |
| `mandat_type` | simple, exclusif, exclusivité temporaire |
| `mandat_debut`, `mandat_fin` | dates |
| `mode_vente` | bloc, découpe |
| `diffusion` | off-market seul, off-market puis annonce |
| `statut` | vendu, sous promesse, en vente, retiré, mandat expiré, non mandaté |
| `prix_vente` | prix net vendeur de l'acte, en € (si vendu) |
| `acte_le` | date de l'acte (si vendu) |

### 2. `offres.csv` : une offre par ligne

| Colonne | Contenu |
|---|---|
| `dossier` | identifiant du dossier |
| `acquereur` | identifiant opaque |
| `profil` | investisseur, marchand de biens, patrimonial, institutionnel, promoteur, autre |
| `recue_le` | date |
| `montant` | en € |
| `financement` | comptant, prêt, mixte, inconnu |
| `condition_pret` | oui, non |
| `autres_conditions` | catégories : urbanisme, diagnostics, locatif, aucune |
| `issue` | acceptée, refusée, contre-offre, retirée, sans suite |

### 3. `ventes_etapes.csv` : le parcours après l'offre acceptée, une ligne par offre acceptée

| Colonne | Contenu |
|---|---|
| `dossier`, `acquereur` | identifiants |
| `acceptee_le`, `promesse_le`, `acte_le` | dates (vides si l'étape n'est pas atteinte) |
| `casse` | oui, non |
| `casse_le` | date |
| `casse_motif` | financement refusé, préemption exercée, diagnostics, état locatif, vendeur rétracté, acquéreur rétracté, urbanisme, autre |
| `casse_detail` | texte court, sans nom ni adresse |

### 4. `propositions.csv` : chaque dossier envoyé à un acquéreur et sa réponse

| Colonne | Contenu |
|---|---|
| `dossier`, `acquereur` | identifiants |
| `profil` | comme dans `offres.csv` |
| `envoye_le` | date de l'envoi |
| `ouvert` | oui, non, inconnu |
| `reponse` | intéressé, visite, offre, refus, sans réponse |
| `motif_refus` | prix, rendement, travaux, DPE, localisation, occupation, taille, financement, autre |
| `retour` | le retour de l'acquéreur en texte, sans nom ni adresse |

### 5. `recherches.csv` : chaque recherche d'acquéreur, avec ses changements

| Colonne | Contenu |
|---|---|
| `acquereur` | identifiant opaque |
| `deposee_le`, `modifiee_le` | dates |
| `profil` | comme dans `offres.csv` |
| `budget_min`, `budget_max` | en € |
| `rendement_min` | % |
| `departements` | liste séparée par des virgules |
| `types` | habitation, commerce, bureaux, logistique |
| `active` | oui, non |

### 6. `visites.csv` (si le BO les enregistre)

`dossier`, `acquereur`, `visite_le`, `suite` (offre, pas de suite).

## Ce que nous en tirerons (pour information)

Par semestre, de 2018 à 2026 : prix au m² et rendement des immeubles vendus ; rendement minimum
demandé par les acquéreurs ; écart entre le prix affiché, les offres et le prix de vente ; nombre
d'offres par dossier et délai avant la première ; part des ventes off-market ; profils des
acquéreurs ; taux de casse et ses motifs ; motifs de refus des acquéreurs. Puis les liens entre ces
mesures : DPE et décote, occupation et rendement, taille et nombre d'offres, bloc ou découpe (le cas de
Nanterre, 11 lots : 1,9 M€ en bloc à 7,71 %, bien plus à la découpe).

Rien de cela n'est publié sans l'accord de MAV, chiffre par chiffre.

## Réponse attendue

Merci de répondre ici avec :

1. les tableaux que le BO peut fournir, ceux qu'il ne peut pas, et pourquoi ;
2. la date depuis laquelle chaque information est fiable (certaines n'existent peut-être que depuis la mise en place du BO) ;
3. le lien du dossier Drive une fois l'export déposé.
