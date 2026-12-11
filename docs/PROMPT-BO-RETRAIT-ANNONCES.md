# Demande au BO : retirer tout de suite du site les annonces vendues, archivées ou au mandat expiré

> Site France Immeuble, 11/12/2026. À la demande de MAV : « l'immeuble de Montereau à 274 680 € était encore
> en ligne alors qu'on l'a archivé sur le BO en disant qu'il était vendu. C'est la même chose pour Melun. […]
> qu'il t'envoie l'info quand les immeubles sont archivés ou dont le mandat est expiré pour qu'on puisse
> retirer immédiatement les annonces. »

## 1. Ce qui se passe

Le site affiche ce que le BO dépose dans `biens_a_vendre` (base du site), et rien d'autre. Le site ne lit
jamais le BO (contrat §2). Une annonce reste donc en ligne tant que sa ligne existe.

Relevé de la base du site le 11/12/2026 à 10 h (heure de Paris) :

| Annonce | `id` | `statut` | Dernière mise à jour par le BO |
|---|---|---|---|
| Montereau-Fault-Yonne (77), 4 lots, 274 680 € | `1783344963821x607741039245000700` | `en_vente` | 03/11/2026 03:00 |
| Melun (77), 4 lots, 430 000 € | `1780924022033x589096018851921900` | `en_vente` | 03/11/2026 03:00 |

Le BO dépose pourtant toujours : dernier dépôt le 11/12/2026 à 10 h 47 (Argenteuil, 66 lots). Il met à jour
les annonces qui changent, mais il ne supprime pas celles qui sortent de la vente.

Le contrat prévoit déjà ce retrait (`PROMPT-BO-DIFFUSION-ET-LEADS.md`) :

- §2 : « 11 - VENDU : supprimer de `biens_a_vendre` », « 0 - RETIRé, archivé, ou case décochée : supprimer
  de `biens_a_vendre` » ;
- §7 : « Rapprochement complet une fois par nuit : supprimer de `biens_a_vendre` toute ligne dont l'`id`
  n'est plus dans l'ensemble publié. »

Ni l'un ni l'autre ne s'applique aujourd'hui.

## 2. Ce que nous vous demandons

### 2.1 Supprimer tout de suite les deux annonces

Supprimez de `biens_a_vendre` les deux `id` ci-dessus. Les lots (`biens_lots`) partent avec, la clé
étrangère est en `ON DELETE CASCADE`. Supprimez aussi leurs photos du coffre.

Le site ne les supprime pas lui-même (MAV, 11/12/2026) : c'est votre retrait qui doit fonctionner, et
nous le vérifierons sur ces deux annonces.

### 2.2 Retirer au moment même où le statut change

Dès qu'un immeuble publié passe dans l'un des cas suivants, supprimez sa ligne de `biens_a_vendre` dans la
même action, sans attendre le dépôt de la nuit :

| Cas | Déjà au contrat |
|---|---|
| 11 - VENDU | oui (§2) |
| Archivé, quel que soit le motif (vendu, abandon, autre) | oui (§2) |
| 0 - RETIRé | oui (§2) |
| Case « Site France Immeuble » décochée | oui (§2) |
| 5 - Commercialisé (A/B), off-market | oui (§2) |
| **Mandat expiré et non renouvelé** | **non, nouveau** |

Pour le mandat expiré : dites-nous quel champ du BO porte la date de fin du mandat et comment un
renouvellement y est noté. Le retrait doit partir le jour où la date est dépassée, sans renouvellement
enregistré.

### 2.3 Faire enfin le rapprochement de la nuit (§7)

Chaque nuit, après le dépôt :

1. calculez l'ensemble des `id` qui doivent être en ligne (statuts 6 à 10, case du site cochée, mandat en
   cours) ;
2. supprimez de `biens_a_vendre` toute ligne dont l'`id` n'y est pas ;
3. écrivez dans la table `chiffres` deux lignes :
   - `annonces_rapprochees_le` : l'heure de fin du rapprochement, en secondes depuis le 01/01/1970 (UTC) ;
   - `annonces_en_ligne` : le nombre d'annonces qui restent dans `biens_a_vendre`.

Ces deux chiffres servent de témoin. S'ils ne bougent plus pendant plus de 36 heures, le site saura que le
rapprochement ne tourne plus et pourra prévenir MAV. La table `chiffres` accepte déjà ces clés (lettres
minuscules, chiffres, `_` ; valeur positive).

### 2.4 Les autres annonces

MAV confirme que les 12 autres annonces en ligne le 11/12/2026 sont toujours en vente, y compris les sept qui
n'ont pas changé depuis début novembre (Sarcelles, Cannes-Écluse, Antibes, Sens, Livry-Gargan, Nanterre,
Isbergues). Le rapprochement de la nuit ne doit donc retirer que Montereau et Melun.

## 3. Ce que le site fait de son côté

- Le site relit `biens_a_vendre` toutes les 10 minutes. Une ligne supprimée disparaît donc du site au plus
  tard 10 minutes après : liste des immeubles à vendre, recherche et sitemap.
- Sa fiche répond alors 404.

## 4. Votre réponse

Merci de nous répondre, point par point :

1. les deux annonces sont-elles supprimées ?
2. le retrait au changement de statut est-il en place, avec la liste des statuts couverts ?
3. quel champ porte la fin du mandat, et le retrait au mandat expiré est-il en place ?
4. le rapprochement de la nuit tourne-t-il, avec les deux chiffres témoins ?
5. à partir de quelle nuit le rapprochement tourne-t-il, pour que nous vérifiions les témoins ?

## 5. Réponse du BO (11/12/2026)

1. Montereau et Melun : suppression au plus tard au passage de 17 h le 11/12/2026, avec leurs lots et leurs
   photos ; le BO confirmera après vérification.
2. Retrait au changement de statut, dans l'action qui le provoque, rattrapé par le passage horaire. Statuts
   couverts : « 11 – Vendu », archivé quel que soit le motif, « 0 – Retiré », case « Site France Immeuble »
   décochée, « 5 – Commercialisé (A/B) », mandat annulé ou échu.
3. Fin du mandat : champ `date_fin` du mandat de vente. Un renouvellement est un nouveau mandat signé, qui
   devient le mandat en vigueur. Retrait dans l'heure où la date est dépassée.
4. Rapprochement de nuit en place, avec `annonces_rapprochees_le` et `annonces_en_ligne`.
5. Première nuit : du 11 au 12/12/2026, à 3 h (heure de Paris).

Vérifications du site (lecture seule) : le 11/12 après 17 h pour les deux annonces, le 12/12 au matin pour les
témoins.
