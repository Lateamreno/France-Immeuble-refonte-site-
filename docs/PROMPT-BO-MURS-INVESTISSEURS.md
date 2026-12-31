# Demande à la session BO : ce que cherchent et refusent nos investisseurs en murs (30/12/2026)

MAV, 30/12/2026 : « je veux qu'on axe nos pages sur le fait qu'on est spécialisés en biens loués car ce
sont nos investisseurs. En termes de chiffres perso on a les recherches de beaucoup d'invest et leurs
retours. On sait ce qui leur plaît ou pas […] on en a pas mal qui cherchent des commerces, bureaux et
entrepôts, boutiques, retail […]. Tu peux demander au BO si t'as des questions (recherches, retours sur
les propositions etc.). »

Les pages des murs commerciaux du site (section `/murs-commerciaux/`) ont un bloc « Ce que cherchent
nos investisseurs », par type de murs. Il reste invisible tant que le BO n'a rien déposé. Deux choses
sont demandées : des agrégats déposés chaque jour (partie 1), et un export ponctuel pour écrire des
textes à partir des retours des acquéreurs (partie 2).

## 1. Agrégats dans la table `chiffres` du site

Même table, même format et même heure que `investisseurs` ou `acheteurs_murs` (`cle`, `valeur`,
`maj_le`, dépôt à 9 h et 19 h). Une valeur numérique, positive, rien d'autre : ni nom, ni adresse, ni
liste. Une clé que le BO ne sait pas calculer : ne pas la déposer (le site n'affiche rien).

Quatre types de murs, écrits dans les clés ainsi :

| Dans la clé | Ce que c'est dans le BO |
|---|---|
| `commerce` | recherches qui visent un commerce ou une boutique en pied d'immeuble (destination Commerce), hors retail park |
| `retail` | recherches qui visent un local en retail park ou en ensemble commercial |
| `activite` | recherches qui visent un local d'activité ou un entrepôt (destination Logistique ou activité) |
| `bureaux` | recherches qui visent des bureaux (destination Bureau) |

Si le BO ne distingue pas `retail` de `commerce`, déposer seulement `commerce` et le dire.

| Clé | Valeur |
|---|---|
| `acheteurs_murs_<type>` | nombre d'acquéreurs distincts qui ont au moins une recherche active visant ce type |
| `murs_<type>_budget_min` | le plus petit budget de ces recherches, en € : le 1er décile des budgets maximum (un dixième des recherches sont en dessous), pour écarter les saisies aberrantes |
| `murs_<type>_budget_max` | le plus gros budget de ces recherches, en € : le 9e décile des budgets maximum ; les recherches « sans limite » ne comptent pas |
| `murs_<type>_budget_median` | budget maximum de ces recherches, en médiane, en € (affiché en plus de la fourchette) |
| `murs_<type>_rendement_min` | le rendement minimum le plus bas demandé dans ces recherches, en % (ex. `5.5`) : le 1er décile des rendements minimum, parmi les recherches qui en indiquent un au-dessus de zéro |

MAV, 31/12/2026 : « tu mets min et max prix et juste min rendement pas médiane. Ou alors médiane en plus
des min/max ». Le site écrit « Budgets : de X à Y, Z en médiane » et « Rendement : à partir de R % ».
Les déciles évitent qu'une seule recherche à 0 € ou à 100 M€ fasse la fourchette ; si le BO préfère le
vrai minimum et le vrai maximum, le dire.
| `murs_<type>_refus_total` | nombre de propositions de murs de ce type refusées par un acquéreur sur les douze derniers mois, avec un motif connu |
| `murs_<type>_refus_<motif>` | part de ces refus dont c'est le motif principal, en % (de 0 à 100) |

Motifs, dans la clé : `prix`, `rendement`, `emplacement`, `locataire`, `bail` (durée ou loyer),
`travaux`, `taille` (surface ou montant). Un refus sans motif ou d'un autre motif ne compte pas dans
`refus_total`. Si les motifs du BO sont du texte libre, merci de nous dire comment vous pouvez les
ranger dans ces catégories, ou lesquelles vous avez vraiment.

Le site n'affiche un type qu'à partir de 10 acheteurs. Les motifs de refus ne sont jamais affichés
(MAV, 31/12/2026 : « c'est trop négatif ») : à partir de 30 refus, ils rangent seulement les conseils
qui suivent (« Bien préparer la vente de vos murs »), le plus fréquent en premier.

## 2. Export ponctuel des retours des acquéreurs sur les murs

Pour écrire, avec MAV, ce qui plaît ou non à nos investisseurs (pages, articles, dossier de presse).
Même règles que la demande du dossier de presse (`docs/PROMPT-BO-DOSSIER-PRESSE.md`) : **un fichier CSV
dans un Google Drive privé partagé avec MAV, jamais dans la base du site**, sans nom, contact, rue ni
numéro, identifiants opaques.

`propositions_murs.csv`, une ligne par dossier de murs envoyé à un acquéreur depuis 2018 :

| Colonne | Contenu |
|---|---|
| `dossier`, `acquereur` | identifiants opaques |
| `type` | commerce, retail, activite, bureaux |
| `commune`, `departement` | sans rue |
| `locataire` | grande enseigne ou grande société, indépendant ou PME, libre |
| `bail_ferme_restant` | années fermes restantes à la date de l'envoi, si connues |
| `loyer_hc_an`, `prix_affiche` | en € |
| `envoye_le` | date |
| `reponse` | intéressé, visite, offre, refus, sans réponse |
| `motif_refus` | catégorie, comme ci-dessus |
| `retour` | le retour écrit de l'acquéreur, sans nom ni adresse |

Et `recherches_murs.csv`, une ligne par recherche de murs : `acquereur`, `deposee_le`, `active`,
`type`, `budget_min`, `budget_max`, `rendement_min`, `departements`, `locataire_souhaite` si le BO le
connaît.

## Réponse attendue

1. Les clés de la partie 1 que le BO peut déposer, et à partir de quand.
2. Comment le BO distingue aujourd'hui commerce, retail park, activité et bureaux dans les recherches
   et les biens.
3. Si les motifs de refus sont saisis en catégories ou en texte libre.
4. Le lien du dossier Drive une fois l'export de la partie 2 déposé.
