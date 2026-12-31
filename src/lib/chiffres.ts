import { configSitePublique } from "./supabase-site";
import { PREUVES } from "./site";

/**
 * Les chiffres affichés sur le site, déposés par le BO dans la table
 * `chiffres` à 9 h et 19 h (MAV, 22/10/2026 : « tous les chiffres viennent du
 * BO »). Le site ne calcule ni ne saisit rien ici ; il garde les dernières
 * valeurs publiées tant que le BO n'a rien déposé, ou si la base ne répond pas.
 *
 * Les chiffres tirés des ventes (communes, volume…) se calculent déjà à partir
 * de la table `ventes`, elle aussi déposée par le BO : voir `lib/biens.ts`.
 */
export type Chiffres = {
  investisseurs: number;
  /** Immeubles traités depuis la création de l'agence (MAV, 27/10/2026), déposé par le BO. */
  immeublesTraites: number;
  recherchesPatrimonial: number;
  recherchesInvestisseur: number;
  recherchesMarchand: number;
  recherchesPromoteur: number | null;
  /**
   * Immeubles étudiés par zone, déposés par le BO sous `immeubles_traites_<zone>` :
   * un département (`immeubles_traites_75`) ou une commune par son code INSEE
   * (`immeubles_traites_92012`). Agrégat anonyme (CLAUDE.md §2, décision du 04/11/2026).
   */
  traitesPar: Record<string, number>;
  /**
   * Acquéreurs d'immeubles parisiens (lot 110, MAV, 13/11/2026, retours #299, #300 et #331) :
   * acquéreurs distincts dont au moins une recherche active couvre Paris (Paris, un arrondissement,
   * le département 75 ou toute l'Île-de-France), déposés par le BO sous `acheteurs_paris`, puis par
   * profil sous `acheteurs_paris_investisseur`, `_marchand` et `_patrimonial`. Le site ne peut pas
   * les compter lui-même (CLAUDE.md §2) : `null` tant que le BO n'a pas déposé la clé, sans chiffre
   * de repli. Demande au BO : `docs/PROMPT-BO-ACHETEURS-PARIS.md`.
   */
  acheteursParis: number | null;
  acheteursParisPar: { investisseur: number | null; marchand: number | null; patrimonial: number | null };
  /**
   * Acquéreurs de murs commerciaux (section murs, MAV, 20/11/2026), déposés par le BO sous
   * `acheteurs_murs` : `null` tant que la clé n'est pas déposée, sans chiffre de repli.
   */
  acheteursMurs: number | null;
  /**
   * Ce que cherchent et refusent nos investisseurs en murs, par type (MAV, 30/12/2026 : « on a les
   * recherches de beaucoup d'invest et leurs retours. On sait ce qui leur plaît ou pas »). Agrégats
   * anonymes déposés par le BO (`docs/PROMPT-BO-MURS-INVESTISSEURS.md`) ; rien d'affiché tant qu'ils
   * manquent.
   */
  demandeMurs: Record<TypeMurs, DemandeMurs>;
  majLe: string | null;
};

export const TYPES_MURS = ["commerce", "retail", "activite", "bureaux"] as const;
export type TypeMurs = (typeof TYPES_MURS)[number];
export const MOTIFS_REFUS_MURS = ["prix", "rendement", "emplacement", "locataire", "bail", "travaux", "taille"] as const;
export type MotifRefusMurs = (typeof MOTIFS_REFUS_MURS)[number];
export type DemandeMurs = {
  /** `acheteurs_murs_<type>` : acquéreurs distincts dont une recherche active vise ce type. */
  acheteurs: number | null;
  /** `murs_<type>_rendement_min` : le rendement minimum le plus bas demandé dans ces recherches, en %. */
  rendementMin: number | null;
  /** `murs_<type>_budget_min` et `_max` : du plus petit au plus gros budget de ces recherches, en €. */
  budgetMin: number | null;
  budgetMax: number | null;
  /** `murs_<type>_budget_median` : budget maximum médian de ces recherches, en € (affiché en plus, s'il est déposé). */
  budgetMedian: number | null;
  /** `murs_<type>_refus_total` : propositions refusées sur douze mois, avec un motif. */
  refusTotal: number | null;
  /** `murs_<type>_refus_<motif>` : part de ces refus, en %, du plus fréquent au moins fréquent. */
  refus: { motif: MotifRefusMurs; part: number }[];
};
const DEMANDE_VIDE: DemandeMurs = { acheteurs: null, rendementMin: null, budgetMin: null, budgetMax: null, budgetMedian: null, refusTotal: null, refus: [] };

/** Dernières valeurs publiées sur le site, avant le premier dépôt du BO. */
const REPLI: Chiffres = {
  investisseurs: PREUVES.investisseurs,
  // 1 170 immeubles traités depuis 2018, validé par MAV le 31/10/2026 (§10). L'ancien repli, 365,
  // était le « 365 immeubles vendus » de l'ancien site : à ne plus afficher si le BO ne répond pas.
  immeublesTraites: 1170,
  recherchesPatrimonial: 365,
  recherchesInvestisseur: 1372,
  recherchesMarchand: 359,
  recherchesPromoteur: null,
  traitesPar: {},
  acheteursParis: null,
  acheteursParisPar: { investisseur: null, marchand: null, patrimonial: null },
  acheteursMurs: null,
  demandeMurs: { commerce: DEMANDE_VIDE, retail: DEMANDE_VIDE, activite: DEMANDE_VIDE, bureaux: DEMANDE_VIDE },
  majLe: null,
};

export async function chiffres(): Promise<Chiffres> {
  const cfg = configSitePublique();
  if (!cfg) return REPLI;
  try {
    const r = await fetch(`${cfg.url}/rest/v1/chiffres?select=cle,valeur,maj_le`, {
      headers: { apikey: cfg.cle, Authorization: `Bearer ${cfg.cle}` },
      next: { revalidate: 600, tags: ["chiffres"] },
    });
    if (!r.ok) return REPLI;
    const lignes = (await r.json()) as { cle: string; valeur: number | string; maj_le: string }[];
    if (lignes.length === 0) return REPLI;
    const v = new Map(lignes.map((l) => [l.cle, Number(l.valeur)]));
    const n = (cle: string, defaut: number) => (Number.isFinite(v.get(cle)) ? (v.get(cle) as number) : defaut);
    // Une clé absente, vide ou à zéro ne s'affiche pas : aucun chiffre inventé à sa place.
    const depose = (cle: string) => {
      const x = v.get(cle);
      return x != null && Number.isFinite(x) && x > 0 ? x : null;
    };
    return {
      investisseurs: n("investisseurs", REPLI.investisseurs),
      immeublesTraites: n("immeubles_traites", REPLI.immeublesTraites),
      recherchesPatrimonial: n("recherches_patrimonial", REPLI.recherchesPatrimonial),
      recherchesInvestisseur: n("recherches_investisseur", REPLI.recherchesInvestisseur),
      recherchesMarchand: n("recherches_marchand", REPLI.recherchesMarchand),
      recherchesPromoteur: v.has("recherches_promoteur") ? n("recherches_promoteur", 0) : null,
      traitesPar: Object.fromEntries(
        [...v]
          .filter(([cle, x]) => /^immeubles_traites_\w+$/.test(cle) && Number.isFinite(x) && x > 0)
          .map(([cle, x]) => [cle.slice("immeubles_traites_".length), x]),
      ),
      acheteursParis: depose("acheteurs_paris"),
      acheteursParisPar: {
        investisseur: depose("acheteurs_paris_investisseur"),
        marchand: depose("acheteurs_paris_marchand"),
        patrimonial: depose("acheteurs_paris_patrimonial"),
      },
      acheteursMurs: depose("acheteurs_murs"),
      demandeMurs: Object.fromEntries(
        TYPES_MURS.map((t) => [
          t,
          {
            acheteurs: depose(`acheteurs_murs_${t}`),
            rendementMin: depose(`murs_${t}_rendement_min`),
            budgetMin: depose(`murs_${t}_budget_min`),
            budgetMax: depose(`murs_${t}_budget_max`),
            budgetMedian: depose(`murs_${t}_budget_median`),
            refusTotal: depose(`murs_${t}_refus_total`),
            refus: MOTIFS_REFUS_MURS.map((m) => ({ motif: m, part: depose(`murs_${t}_refus_${m}`) ?? 0 }))
              .filter((x) => x.part > 0)
              .sort((a, b) => b.part - a.part),
          },
        ]),
      ) as Record<TypeMurs, DemandeMurs>,
      majLe: lignes.reduce((m, l) => (l.maj_le > m ? l.maj_le : m), ""),
    };
  } catch {
    return REPLI;
  }
}
