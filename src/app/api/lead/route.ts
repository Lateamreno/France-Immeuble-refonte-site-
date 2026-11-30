import { NextResponse, after } from "next/server";
import { router, type Dossier } from "@/lib/routage";
import { deposerLead, relancerFile } from "@/lib/leads";
import { sessionCourante } from "@/lib/compte/auth";
import { accueillirVendeur } from "@/lib/compte/accueil";
import { copieDepuisLead } from "@/lib/compte/immeubles";
import { fusionnerSaisie } from "@/lib/compte/saisies";
import { envoiSuspect, type Motif } from "@/lib/anti-robots";
import { configSite } from "@/lib/supabase-site";

/**
 * Garde un envoi douteux dans `leads_suspects` (migration 0030). Renvoie false si la base ne l'a pas
 * pris : l'envoi suit alors le chemin normal, pour ne jamais perdre un vrai visiteur mal classé.
 */
async function mettreEnQuarantaine(ref: string, type: string, motif: Motif, contenu: Record<string, unknown>): Promise<boolean> {
  const cfg = configSite();
  if (!cfg) return false;
  try {
    const r = await fetch(`${cfg.url}/rest/v1/leads_suspects?on_conflict=ref`, {
      method: "POST",
      headers: { apikey: cfg.cle, Authorization: `Bearer ${cfg.cle}`, "content-type": "application/json", Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ ref, type, motif, contenu }),
      signal: AbortSignal.timeout(8_000),
    });
    if (!r.ok) {
      console.error(`[lead] quarantaine refusée (${r.status}) pour ${ref}`);
      return false;
    }
    console.info(`[lead] envoi douteux gardé à part : ${motif}`);
    return true;
  } catch (e) {
    console.error("[lead] quarantaine impossible —", e);
    return false;
  }
}

/**
 * Réception des leads — CLAUDE.md §2 et §9, contrat BO du 21/10/2026.
 *
 * Le navigateur n'écrit jamais directement : il poste ici, et ce handler
 * serveur dépose au BO (`BO_LEAD_ENDPOINT`, qui ne sait qu'enregistrer). Si le
 * BO ne répond pas 200, le lead attend dans `leads_outbox` et il est réessayé :
 * on ne perd jamais un lead. Voir `src/lib/leads.ts`.
 *
 * Réponse au navigateur : 200 dès que le lead est quelque part (au BO ou en
 * file) ; 503 seulement s'il n'est nulle part — le formulaire invite alors à
 * appeler, plutôt que d'afficher un faux « c'est envoyé ».
 */

export const runtime = "nodejs";

type Payload = Record<string, unknown> & Partial<Dossier> & { type?: string };

/** Les formulaires publics. Les types du compte (§9.4) passent par /api/compte/. */
const TYPES = new Set(["estimation", "recherche_acquereur", "contact"]);

/**
 * La page où le formulaire a été rempli, pour l'alerte de l'agence (MAV, 30/11/2026). Le navigateur
 * l'envoie de lui-même dans l'en-tête Referer ; seules nos adresses sont gardées, sans paramètres.
 */
function pageOrigine(req: Request): string | undefined {
  const ref = req.headers.get("referer");
  if (!ref) return undefined;
  try {
    const u = new URL(ref);
    if (!/(^|\.)france-immeuble\.fr$|\.vercel\.app$|^localhost$/.test(u.hostname)) return undefined;
    return `https://www.france-immeuble.fr${u.pathname}`;
  } catch {
    return undefined;
  }
}

function nombreOuNull(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(String(v).replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : null;
}

export async function POST(req: Request) {
  let body: Payload;
  try {
    body = (await req.json()) as Payload;
  } catch {
    return NextResponse.json({ ok: false, erreur: "Requête illisible." }, { status: 400 });
  }
  if (!body || typeof body !== "object" || !TYPES.has(String(body.type))) {
    return NextResponse.json({ ok: false, erreur: "Type de formulaire inconnu." }, { status: 400 });
  }
  if (JSON.stringify(body).length > 20_000) {
    return NextResponse.json({ ok: false, erreur: "Requête trop volumineuse." }, { status: 413 });
  }

  const email = String(body.email ?? "").trim();
  const telephone = String(body.telephone ?? "").trim();
  if (!email && !telephone) {
    return NextResponse.json(
      { ok: false, erreur: "Un e-mail ou un téléphone est nécessaire pour vous répondre." },
      { status: 422 },
    );
  }

  // Le BO est idempotent sur `ref` : un lead sans ref en reçoit un ici.
  const ref = typeof body.ref === "string" && body.ref ? body.ref : crypto.randomUUID();

  // Robots (MAV, 23/11/2026) : un envoi douteux est gardé à part, sans e-mail ni dépôt au BO, et
  // le robot reçoit la même réponse qu'un vrai visiteur (il n'apprend rien). Jamais jeté.
  const motif = envoiSuspect(body);
  const { jeton: _jeton, site: _site, ...sansAntiRobots } = body;
  void _jeton; void _site;
  if (motif && (await mettreEnQuarantaine(ref, String(body.type), motif, sansAntiRobots))) {
    return NextResponse.json({ ok: true, piste: "prioritaire", stocke: "bo" });
  }
  body = sansAntiRobots as Payload;

  // Murs commerciaux (MAV, 20/11/2026) : le BO reçoit les mêmes champs qu'une estimation d'immeuble,
  // le type de bien en tête de la description. Le repère `murs` reste au site ; rien ne va à Plein Bail.
  const { murs: _murs, ...sansMurs } = body;
  const murs = typeof _murs === "string" && _murs.trim() !== "";
  body = sansMurs as Payload;

  const verdictCalcule = router({
    codePostal: String(body.codePostal ?? ""),
    valeurEstimee: nombreOuNull(body.valeurEstimee),
    loyerAnnuel: nombreOuNull(body.loyerAnnuel),
  });
  const verdict = murs && verdictCalcule.piste === "pleinbail" ? { ...verdictCalcule, piste: "prioritaire" as const } : verdictCalcule;

  // Le champ `compte` (§9.4) ne vient JAMAIS du navigateur : sinon n'importe
  // qui rattacherait un formulaire au compte d'un autre. Il est pris dans la
  // session vérifiée, et seulement si l'adresse du compte est vérifiée.
  const { compte: _ignore, ...propre } = body;
  void _ignore;
  const session = await sessionCourante();
  const compte = session?.utilisateur.email_confirmed_at ? session.utilisateur.id : undefined;

  const lead = { ...propre, ...(compte ? { compte } : {}), ref, verdict, recuLe: new Date().toISOString() };
  const u = compte ? session?.utilisateur : undefined;
  const issue = await deposerLead(lead, {
    contexte: {
      ...(u ? { email: u.email, prenom: u.user_metadata?.prenom, nom: u.user_metadata?.nom, telephone: u.user_metadata?.telephone } : {}),
      page: pageOrigine(req),
    },
  });

  // Connecté : l'immeuble apparaît tout de suite dans « Mes immeubles »
  // (retours #261 et #274, MAV, 05/11/2026), sans attendre le dépôt du BO.
  if (compte && !murs && body.type === "estimation" && issue !== "perdu" && /^[0-9a-f-]{36}$/i.test(ref)) {
    await fusionnerSaisie(compte, ref, "estimation", copieDepuisLead(body));
  }

  // Chaque lead qui arrive est l'occasion de vider la file : si le BO vient de
  // répondre, ceux qui attendaient partent aussi. Après la réponse, pour ne pas
  // faire attendre le visiteur.
  if (issue === "bo") {
    after(async () => {
      try {
        await relancerFile(10);
      } catch (e) {
        console.error("[lead] relance de la file impossible —", e);
      }
    });
  }

  // Après une estimation, le client reçoit la liste des pièces et l'accès à
  // son espace, ouvert pour lui (MAV, 27/10/2026). Seulement quand il a donné
  // de quoi estimer (la seconde partie : surface et loyer), hors compte
  // connecté, hors PleinBail, et après la réponse au navigateur. S'il s'arrête
  // après la première partie, rien ne part vers lui : l'agent l'appelle.
  const surface = nombreOuNull(body.surface);
  const loyer = nombreOuNull(body.loyerAnnuel);
  const estimable = surface !== null && surface > 0 && loyer !== null && loyer >= 0;
  if (
    body.type === "estimation" && body.etat === "complement" && estimable &&
    verdict.piste !== "pleinbail" && !compte && !murs && issue !== "perdu"
  ) {
    after(async () => {
      const r = await accueillirVendeur(lead);
      if (r === "echec") console.error("[lead] e-mail au client non parti");
    });
  }

  if (issue === "perdu") {
    return NextResponse.json({ ok: false, piste: verdict.piste, stocke: false }, { status: 503 });
  }
  return NextResponse.json({ ok: true, piste: verdict.piste, stocke: issue });
}
