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

Si MAV le demande avant vous, le site peut les supprimer lui-même. Dans ce cas, le BO ne doit pas les
redéposer.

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

### 2.4 Vérifier les autres annonces

Le site compte 14 annonces le 11/12/2026. Comparez-les à votre liste des immeubles publiés et supprimez
celles qui n'y sont plus :

| Ville | Lots | Prix | `statut` | Dernière mise à jour |
|---|---|---|---|---|
| Argenteuil (95) | 66 | 2 384 000 € | en_vente | 11/12/2026 |
| Épinay-sur-Seine (93) | 75 | 3 400 000 € | en_vente | 05/12/2026 |
| Argenteuil (95) | 73 | 2 392 000 € | sous_offre | 02/12/2026 |
| Paris (75) | 3 | 1 030 000 € | en_vente | 16/11/2026 |
| Sin-le-Noble (59) | 7 | 550 000 € | en_vente | 13/11/2026 |
| Nanterre (92) | 29 | 2 912 590 € | en_vente | 06/11/2026 |
| Isbergues (62) | 48 | 2 320 000 € | en_vente | 06/11/2026 |
| Montereau-Fault-Yonne (77) | 4 | 274 680 € | en_vente | 03/11/2026 |
| Melun (77) | 4 | 430 000 € | en_vente | 03/11/2026 |
| Sarcelles (95) | 10 | 1 218 000 € | en_vente | 03/11/2026 |
| Cannes-Écluse (77) | 7 | 490 000 € | en_vente | 03/11/2026 |
| Antibes (06) | 9 | 1 790 000 € | en_vente | 03/11/2026 |
| Sens (89) | 10 | 840 000 € | en_vente | 03/11/2026 |
| Livry-Gargan (93) | 6 | 1 500 000 € | en_vente | 03/11/2026 |

Une annonce qui n'a pas changé depuis le 03/11 n'est pas forcément fausse. C'est la comparaison avec votre
liste qui le dit.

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
5. quelles autres annonces de la liste du §2.4 avez-vous supprimées ?
