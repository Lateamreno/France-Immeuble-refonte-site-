import { NextResponse } from "next/server";
import { courrielTemoin, lireTemoin } from "@/lib/temoin-annonces";
import { alerterEquipe } from "@/lib/notifications";

/**
 * Contrôle du contrôle (MAV, 12/12/2026 : « prépare l'alerte des 36 heures »). Appelée chaque soir
 * par la tâche planifiée de Vercel (vercel.json), elle lit le témoin du contrôle de nuit du BO et
 * prévient l'équipe par e-mail s'il date de plus de 36 heures, s'il a disparu ou s'il est illisible.
 * Le soir, un contrôle normal date d'environ 16 heures : une seule nuit manquée déclenche l'alerte.
 *
 * Protégée par `CRON_SECRET` comme les autres tâches. Elle ne renvoie que l'état, jamais d'adresse.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const t = await lireTemoin();
  const courriel = await courrielTemoin(t);
  const envoye = courriel ? await alerterEquipe(courriel) : false;
  if (t.etat !== "a_jour") console.error(`[témoin annonces] ${t.etat}${"heures" in t ? ` (${Math.floor(t.heures)} h)` : ""}`);
  return NextResponse.json({
    ok: true,
    etat: t.etat,
    heures: "heures" in t ? Math.round(t.heures * 10) / 10 : null,
    alerte: envoye,
  });
}
