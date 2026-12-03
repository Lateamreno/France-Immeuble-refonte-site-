import { NextRequest, NextResponse } from "next/server";

/**
 * TEMPORAIRE (MAV, 03/12/2026, « option 2 ») : recherche de photos libres pour les pages des murs
 * commerciaux, par les API officielles d'Unsplash et de Pexels avec les clés du compte de l'agence.
 * Les clés restent sur le serveur. Fermée en production : ne répond que sur un aperçu Vercel, lui-même
 * protégé. À SUPPRIMER dans le commit qui ajoute les photos retenues.
 *
 *   ?q=storefront&source=unsplash|pexels   résultats de recherche (paysage)
 *   ?img=<url images.unsplash.com|images.pexels.com>   le fichier, servi tel quel
 *   ?telechargement=<download_location Unsplash>       signale le téléchargement (règle d'Unsplash)
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HOTES_IMAGES = new Set(["images.unsplash.com", "images.pexels.com"]);

export async function GET(req: NextRequest) {
  if (process.env.VERCEL_ENV === "production") return new NextResponse(null, { status: 404 });
  const p = req.nextUrl.searchParams;

  const img = p.get("img");
  if (img) {
    let u: URL;
    try { u = new URL(img); } catch { return new NextResponse(null, { status: 400 }); }
    if (u.protocol !== "https:" || !HOTES_IMAGES.has(u.hostname)) return new NextResponse(null, { status: 400 });
    const r = await fetch(u, { cache: "no-store" });
    return new NextResponse(r.body, { status: r.status, headers: { "content-type": r.headers.get("content-type") ?? "application/octet-stream" } });
  }

  const unsplash = process.env.UNSPLASH_ACCESS_KEY;
  const pexels = process.env.PEXELS_API_KEY;

  const telechargement = p.get("telechargement");
  if (telechargement) {
    let u: URL;
    try { u = new URL(telechargement); } catch { return new NextResponse(null, { status: 400 }); }
    if (u.hostname !== "api.unsplash.com" || !unsplash) return new NextResponse(null, { status: 400 });
    const r = await fetch(u, { headers: { Authorization: `Client-ID ${unsplash}` }, cache: "no-store" });
    return NextResponse.json({ statut: r.status });
  }

  const q = (p.get("q") ?? "").trim().slice(0, 100);
  if (!q) return NextResponse.json({ erreur: "q manquant" }, { status: 400 });
  const page = String(Math.max(1, Math.min(5, Number(p.get("page")) || 1)));

  if (p.get("source") === "pexels") {
    if (!pexels) return NextResponse.json({ erreur: "clé Pexels absente" }, { status: 500 });
    const r = await fetch(`https://api.pexels.com/v1/search?${new URLSearchParams({ query: q, orientation: "landscape", per_page: "30", page })}`, {
      headers: { Authorization: pexels }, cache: "no-store",
    });
    if (!r.ok) return NextResponse.json({ erreur: `Pexels ${r.status}` }, { status: 502 });
    const d = (await r.json()) as { photos?: { id: number; width: number; height: number; alt?: string; url: string; photographer: string; src: { original: string; large2x: string; medium: string } }[] };
    return NextResponse.json((d.photos ?? []).map((x) => ({
      source: "pexels", id: String(x.id), l: x.width, h: x.height, texte: x.alt ?? "", page: x.url,
      auteur: x.photographer, apercu: x.src.medium, grand: `${x.src.original}?auto=compress&cs=tinysrgb&w=2400`,
    })));
  }

  if (!unsplash) return NextResponse.json({ erreur: "clé Unsplash absente" }, { status: 500 });
  const r = await fetch(`https://api.unsplash.com/search/photos?${new URLSearchParams({ query: q, orientation: "landscape", per_page: "30", page, content_filter: "high" })}`, {
    headers: { Authorization: `Client-ID ${unsplash}`, "Accept-Version": "v1" }, cache: "no-store",
  });
  if (!r.ok) return NextResponse.json({ erreur: `Unsplash ${r.status}` }, { status: 502 });
  const d = (await r.json()) as { results?: { id: string; width: number; height: number; alt_description?: string; description?: string; links: { html: string; download_location: string }; user: { name: string }; urls: { raw: string; small: string } }[] };
  return NextResponse.json((d.results ?? []).map((x) => ({
    source: "unsplash", id: x.id, l: x.width, h: x.height, texte: x.description || x.alt_description || "", page: x.links.html,
    auteur: x.user.name, apercu: x.urls.small, grand: `${x.urls.raw}&w=2400&q=85&fm=jpg`, telechargement: x.links.download_location,
  })));
}
