import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HeroMedia } from "@/components/HeroMedia";
import { Eyebrow } from "@/components/Eyebrow";
import { Button } from "@/components/Button";
import { PHOTOS_MURS } from "@/components/murs/communs";
import { PageTypeMurs } from "@/components/murs/PageTypeMurs";
import { MURS_A_VENIR } from "@/lib/site";
import { PAGES_VENDRE_MURS, titreMurs } from "@/lib/murs-pages";

/**
 * Pages de la section des murs : les quatre pages Vendre (MAV, 01/12/2026), et une page d'attente
 * hors index pour celles qui ne sont pas encore écrites (Nos biens, Acheter), pour que le menu ne
 * mène pas à une erreur. Les pages Vendre sont ouvertes à Google depuis le 31/12/2026 (MAV).
 */
export const dynamicParams = false;
export function generateStaticParams() {
  return [...Object.keys(PAGES_VENDRE_MURS), ...Object.keys(MURS_A_VENIR)].map((page) => ({ page }));
}

export async function generateMetadata({ params }: { params: Promise<{ page: string }> }): Promise<Metadata> {
  const { page } = await params;
  const v = PAGES_VENDRE_MURS[page];
  if (v) return { title: titreMurs(v.metaTitre), description: v.metaDesc, alternates: { canonical: `https://www.france-immeuble.fr/murs-commerciaux/${page}/` } };
  return { title: MURS_A_VENIR[page]?.titre ?? "Murs commerciaux", robots: { index: false, follow: false } };
}

export default async function PageMurs({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const v = PAGES_VENDRE_MURS[page];
  if (v) return <PageTypeMurs p={v} />;
  const p = MURS_A_VENIR[page];
  if (!p) notFound();
  const [avant, apres] = p.titre.split(p.accent);
  return (
    <HeroMedia image={PHOTOS_MURS.mere.src} alt={PHOTOS_MURS.mere.alt} className="hero-murs">
      <>
        <Eyebrow>Murs commerciaux · page en préparation</Eyebrow>
        <h1>{avant}<span className="accent">{p.accent}</span>{apres}</h1>
        <p className="lead">{p.texte} Cette page arrive bientôt. En attendant, nous estimons vos murs gratuitement.</p>
        <div className="btn-row">
          <Button href="/murs-commerciaux/estimation/#estimer">Estimer mes murs</Button>
        </div>
      </>
    </HeroMedia>
  );
}
