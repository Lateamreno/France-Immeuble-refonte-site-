import { readFileSync } from "node:fs";
import path from "node:path";
import { SITE } from "@/lib/site";
import { articleParSlug } from "@/lib/contenu";
import { chiffres } from "@/lib/chiffres";
import { donneesPrixParis } from "@/lib/prix-paris";
import { faqParis, vivantsParis } from "@/lib/faq-paris";

/**
 * /llms-full.txt : la version longue de /llms.txt (audit GEO de Referencia, MAV, 11/12/2026 :
 * « Fais-moi tout le reste »). Les assistants qui lisent ce fichier y trouvent, en texte brut, le
 * résumé de /llms.txt, les questions des propriétaires parisiens avec leurs réponses (chiffres
 * vivants remplis) et les guides principaux. Rien qui ne soit déjà publié sur le site.
 */
export const revalidate = 86400;

/** Les guides repris en entier, dans cet ordre. */
const GUIDES = [
  "comment-vendre-un-immeuble-de-rapport",
  "comment-estimer-un-immeuble-de-rapport",
  "comment-vendre-un-immeuble-a-paris",
  "comment-choisir-agence-immobiliere-pour-vendre-immeuble",
  "immobilier-off-market-tout-ce-quil-faut-savoir",
  "droit-de-preemption-lors-de-la-vente-dun-immeuble-en-bloc",
  "vendre-un-immeuble-avec-un-mauvais-dpe",
];

const ENTITES: Record<string, string> = { "&nbsp;": " ", "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": "\"", "&#039;": "’", "&rsquo;": "’" };

/** Du HTML d'article au texte : intertitres en Markdown, liens gardés avec leur adresse, images et emplacements vides retirés. */
function texte(html: string): string {
  return html
    .replace(/<(script|style|figure)[\s\S]*?<\/\1>/gi, "")
    .replace(/<h([23])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, n: string, t: string) =>
      `\n\n${"#".repeat(Number(n))} ${t.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").trim()}\n\n`)
    .replace(/<li[^>]*>/gi, "\n- ")
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href: string, t: string) =>
      `${t} (${href.startsWith("/") ? SITE.url + href : href})`)
    .replace(/<\/(p|ul|ol|table|tr)>/gi, "\n\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z#0-9]+;/gi, (e) => ENTITES[e] ?? e)
    .replace(/[ \t]+/g, " ")
    .replace(/\n /g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function GET() {
  const resume = readFileSync(path.join(process.cwd(), "public", "llms.txt"), "utf8").trim();
  const [ch, prix] = await Promise.all([chiffres(), donneesPrixParis()]);
  const faq = faqParis(vivantsParis(prix, ch));

  const parties: string[] = [resume, "", "---", "", "# Vendre un immeuble à Paris : les questions des propriétaires", "", `Source : ${SITE.url}/vendre-un-immeuble/paris/`];
  let groupe = "";
  for (const q of faq) {
    if (q.groupe !== groupe) {
      groupe = q.groupe;
      parties.push("", `## ${groupe}`);
    }
    parties.push("", `### ${q.question}`, "", q.texte);
  }

  for (const slug of GUIDES) {
    const a = articleParSlug(slug);
    if (!a) continue;
    parties.push("", "---", "", `# ${a.h1}`, "", `Source : ${SITE.url}${a.chemin}`);
    if (a.enBref) parties.push("", `En bref : ${a.enBref}`);
    parties.push("", texte(a.contenuHtml));
  }

  return new Response(parties.join("\n") + "\n", {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
