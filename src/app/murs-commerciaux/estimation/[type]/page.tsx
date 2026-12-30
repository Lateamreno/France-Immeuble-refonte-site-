import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageTypeMurs } from "@/components/murs/PageTypeMurs";
import { PAGES_ESTIMER_MURS, titreMurs } from "@/lib/murs-pages";

/**
 * Estimer, une page par type de murs (MAV, 01/12/2026) : local commercial, entrepôt, immeuble de
 * bureaux. Le retail park n'a pas de page Estimer : sa page Vendre porte la requête. Hors index.
 */
export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(PAGES_ESTIMER_MURS).map((type) => ({ type }));
}

export async function generateMetadata({ params }: { params: Promise<{ type: string }> }): Promise<Metadata> {
  const p = PAGES_ESTIMER_MURS[(await params).type];
  return p ? { title: titreMurs(p.metaTitre), description: p.metaDesc, robots: { index: false, follow: false } } : {};
}

export default async function EstimerUnTypeDeMurs({ params }: { params: Promise<{ type: string }> }) {
  const p = PAGES_ESTIMER_MURS[(await params).type];
  if (!p) notFound();
  return <PageTypeMurs p={p} />;
}
