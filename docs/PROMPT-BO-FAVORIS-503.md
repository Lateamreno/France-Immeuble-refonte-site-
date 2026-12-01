# Demande au BO : les favoris refusés en 503 (01/12/2026)

Bonjour,

Depuis le 05/11/2026, le site garde dans sa file d'attente (`leads_outbox`) quatre dépôts de type
`favori` que votre endpoint de leads refuse à chaque essai avec une **réponse 503**. Le site les
renvoie chaque jour : 35 à 39 essais chacun, toujours 503.

## Les quatre dépôts

| `ref` | Créé le (UTC) | `action` | `bien` (id de `biens_a_vendre`) |
|---|---|---|---|
| 7454e6b3-b130-5069-8e71-e9cb97f3c04f | 05/11/2026 00:04 | ajouter | 1780924022033x589096018851921900 (Melun, 4 lots) |
| 6ed0475c-25a3-5c13-83ec-211317b7f918 | 05/11/2026 00:04 | ajouter | 1774363636355x101980758645145600 (Épinay-sur-Seine, 75 lots) |
| 109fc61f-1841-5872-88c8-ca8299b81c5f | 05/11/2026 01:02 | ajouter | 1688111916771x101983729207214080 (Nanterre, 29 lots) |
| 796f3e49-b180-56c0-8b9a-2788a4b786bd | 05/11/2026 08:29 | retirer | 1688111916771x101983729207214080 (Nanterre, 29 lots) |

Les trois immeubles sont toujours dans `biens_a_vendre`. Les quatre viennent du même compte client.

## Le format envoyé

Celui du §2 quater de `PROMPT-BO-COMPTE-V2.md` (31/10/2026), sans changement :

```json
{ "type": "favori", "ref": "<uuid>", "compte": "<id du compte sur le site>",
  "bien": "<id de biens_a_vendre>", "action": "ajouter" | "retirer",
  "bienTitre": "Immeuble de rapport de 4 lots à Melun (Melun)" }
```

Avec les mêmes coordonnées du client que les autres dépôts du compte.

## Ce que le site constate

- Les autres formulaires (estimations, contacts, recherches) passent : seuls les favoris restent bloqués.
- Aucun favori n'a jamais été accepté : ces quatre sont les seuls du site à ce jour.
- Le contrat disait « 503 tant que vous ne le lisez pas ». Le site ne sait pas si le type `favori` a
  été branché depuis, ou si le 503 vient d'autre chose (compte inconnu après l'incident du 05/11 où
  le compte avait été vidé, bien introuvable, erreur interne).

## Nos questions

1. Pourquoi ces quatre dépôts reçoivent-ils 503 ? Merci de nous donner la cause exacte.
2. Le type `favori` est-il lu par le BO aujourd'hui ? Sinon, est-il prévu, et quand ?
3. Si le 503 vient du compte ou du bien, quelle réponse voulez-vous renvoyer à la place ?
   Le site attend **200** une fois enregistré et garde tout le reste en file. Pour une offre sur
   une annonce sortie de la vente, il lit déjà **422** comme un refus définitif (§14) ; il peut
   faire de même pour les favoris si vous répondez 422 à un favori qui ne passera jamais. Une
   erreur 5xx devrait rester réservée à une panne passagère.
4. Une fois la cause réglée, le site renverra les quatre dépôts tels quels (même `ref`) : merci de
   nous dire si vous préférez qu'il les abandonne (le favori de Nanterre a été ajouté puis retiré).

Merci.
