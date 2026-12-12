// Serveur uniquement.
import { configSitePublique } from "./supabase-site";

/**
 * Le contrôle de nuit des annonces par le BO (MAV, 12/12/2026 : « prépare l'alerte des 36 heures »).
 *
 * Chaque nuit à 3 h, le BO retire de `biens_a_vendre` toute annonce sortie de la vente, puis écrit
 * deux témoins dans `chiffres` (`docs/PROMPT-BO-RETRAIT-ANNONCES.md`, réponse du BO du 11/12/2026) :
 * `annonces_rapprochees_le` (heure de fin, en secondes depuis 1970) et `annonces_en_ligne`.
 *
 * Le site ne lit pas le BO : il ne voit que ces témoins. S'ils n'avancent plus, une annonce vendue,
 * archivée ou au mandat expiré peut rester en ligne sans que personne le sache. Ce fichier dit si
 * le dernier contrôle est trop vieux ; la route `/api/annonces/temoin/` prévient alors l'équipe.
 */

/** Au-delà, le contrôle est en retard (MAV, 11/12/2026). Vérifié chaque soir : une nuit manquée suffit. */
export const SEUIL_HEURES = 36;

export type EtatTemoin =
  | { etat: "a_jour"; dernier: Date; heures: number; enLigneBo: number | null; enBase: number | null }
  | { etat: "en_retard"; dernier: Date; heures: number; enLigneBo: number | null; enBase: number | null }
  | { etat: "absent"; enBase: number | null }
  | { etat: "illisible"; raison: string };

const CLES = ["annonces_rapprochees_le", "annonces_en_ligne"] as const;

/** Lit les deux témoins et compte les annonces en base, sans cache. Ne lève jamais. */
export async function lireTemoin(maintenant = new Date()): Promise<EtatTemoin> {
  const cfg = configSitePublique();
  if (!cfg) return { etat: "illisible", raison: "base du site non configurée" };
  const entetes = { apikey: cfg.cle, Authorization: `Bearer ${cfg.cle}` };
  try {
    const [rc, rb] = await Promise.all([
      fetch(`${cfg.url}/rest/v1/chiffres?select=cle,valeur&cle=in.(${CLES.join(",")})`, {
        headers: entetes,
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      }),
      fetch(`${cfg.url}/rest/v1/biens_a_vendre?select=id`, {
        method: "HEAD",
        headers: { ...entetes, Prefer: "count=exact" },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      }),
    ]);
    if (!rc.ok) return { etat: "illisible", raison: `chiffres : réponse ${rc.status}` };
    const lignes = (await rc.json()) as { cle: string; valeur: number | string }[];
    const v = new Map(lignes.map((l) => [l.cle, Number(l.valeur)]));
    const total = Number(rb.headers.get("content-range")?.split("/")[1]);
    const enBase = rb.ok && Number.isFinite(total) ? total : null;
    const secondes = v.get("annonces_rapprochees_le");
    if (secondes == null || !Number.isFinite(secondes) || secondes <= 0) return { etat: "absent", enBase };
    const dernier = new Date(secondes * 1000);
    const heures = (maintenant.getTime() - dernier.getTime()) / 3_600_000;
    const enLigne = v.get("annonces_en_ligne");
    const enLigneBo = enLigne != null && Number.isFinite(enLigne) ? enLigne : null;
    return { etat: heures > SEUIL_HEURES ? "en_retard" : "a_jour", dernier, heures, enLigneBo, enBase };
  } catch (e) {
    return { etat: "illisible", raison: e instanceof Error ? e.message : String(e) };
  }
}

/** « samedi 12 décembre à 3 h 00 », heure de Paris. */
export function dateParis(d: Date): string {
  const jour = d.toLocaleDateString("fr-FR", { timeZone: "Europe/Paris", weekday: "long", day: "numeric", month: "long" });
  const [h, m] = d
    .toLocaleTimeString("fr-FR", { timeZone: "Europe/Paris", hour: "2-digit", minute: "2-digit" })
    .split(":");
  return `${jour} à ${Number(h)} h ${m}`;
}

/** L'e-mail d'alerte, au gabarit des e-mails du site. `null` quand il n'y a rien à dire. */
export async function courrielTemoin(t: EtatTemoin): Promise<{ sujet: string; html: string; text: string } | null> {
  if (t.etat === "a_jour") return null;
  const { gabarit, liste, echap, piedTexte } = await import("./courriel");
  const heures = t.etat === "en_retard" ? Math.floor(t.heures) : null;
  const sujet =
    t.etat === "en_retard"
      ? `Annonces : le contrôle de nuit du BO n'a pas tourné depuis ${heures} heures`
      : t.etat === "absent"
        ? "Annonces : le témoin du contrôle de nuit du BO a disparu"
        : "Annonces : le site ne peut pas lire le contrôle de nuit du BO";
  const constat =
    t.etat === "en_retard"
      ? `Son dernier contrôle date du ${dateParis(t.dernier)}, il y a ${heures} heures. Il devrait tourner chaque nuit à 3 h.`
      : t.etat === "absent"
        ? "Le témoin que le BO écrit à la fin de son contrôle (annonces_rapprochees_le) n'est plus dans la base du site."
        : `La base du site n'a pas répondu à la lecture du témoin (${t.raison}).`;
  const comptes: string[] = [];
  if ("enBase" in t && t.enBase != null) comptes.push(`Annonces en ligne sur le site : ${t.enBase}.`);
  if (t.etat === "en_retard" && t.enLigneBo != null)
    comptes.push(`Le BO en comptait ${t.enLigneBo} lors de son dernier contrôle.`);
  const aFaire = [
    "Demander au BO de relancer son contrôle de nuit des annonces (demande du 11/12/2026, docs/PROMPT-BO-RETRAIT-ANNONCES.md).",
    "Vérifier sur le site qu'aucune annonce vendue, archivée ou au mandat expiré n'est encore en ligne.",
  ];
  const reste = sujet.replace(/^Annonces : /, "");
  const titre = reste.charAt(0).toUpperCase() + reste.slice(1);
  const p = (x: string) => `<p style="margin:0 0 14px">${echap(x)}</p>`;
  const html = gabarit({
    apercu: constat,
    corps: [
      `<p style="margin:0 0 14px;font-size:18px;font-weight:bold">${echap(titre)}</p>`,
      p("Chaque nuit, le BO retire du site les annonces sorties de la vente (vendues, archivées, retirées, mandat échu)."),
      p(constat),
      p("Tant qu'il ne tourne pas, une annonce qui n'est plus en vente peut rester en ligne."),
      ...comptes.map(p),
      `<p style="margin:18px 0 8px;font-weight:bold">À faire</p>`,
      liste(aFaire.map(echap)),
      `<p style="margin:14px 0 0;font-size:13px">Cet e-mail repart chaque soir tant que le contrôle ne reprend pas.</p>`,
    ].join("\n"),
  });
  const text = [
    sujet,
    "",
    "Chaque nuit, le BO retire du site les annonces sorties de la vente (vendues, archivées, retirées, mandat échu).",
    constat,
    "Tant qu'il ne tourne pas, une annonce qui n'est plus en vente peut rester en ligne.",
    ...comptes,
    "",
    "À faire :",
    ...aFaire.map((x) => `- ${x}`),
    "",
    "Cet e-mail repart chaque soir tant que le contrôle ne reprend pas.",
    "",
    piedTexte(),
  ].join("\n");
  return { sujet, html, text };
}
