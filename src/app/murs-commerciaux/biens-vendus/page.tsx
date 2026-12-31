import type { Metadata } from "next";
import { Eyebrow } from "@/components/Eyebrow";
import { Reveal } from "@/components/Reveal";
import { CarteVente } from "@/components/CarteVente";
import { BoutonFixeMobile } from "@/components/BoutonFixeMobile";
import { HeroMurs, RelanceMurs, SectionEstimationMurs, estUneVenteDeMurs } from "@/components/murs/communs";
import { ventes as lesVentes } from "@/lib/biens";
import { chiffres as lesChiffres } from "@/lib/chiffres";

/**
 * /murs-commerciaux/biens-vendus/ : nos ventes de murs (MAV, 01/12/2026 : « les biens poussés par le BO
 * quitte à ce qu'ils soient en doublon et qui ne concernent que les biens commerciaux, entrepôts etc. »).
 * Les mêmes fiches que dans /immeubles-vendus/, filtrées : murs, local commercial ou d'activité,
 * entrepôt, bureaux. Ouverte à Google le 31/12/2026 (MAV).
 */
export const metadata: Metadata = {
  title: "Nos murs commerciaux vendus",
  description: "Murs commerciaux, locaux d’activité et immeubles de bureaux vendus par France Immeuble à des investisseurs, loués ou libres.",
  alternates: { canonical: "https://www.france-immeuble.fr/murs-commerciaux/biens-vendus/" },
};

export default async function MursVendus() {
  const [toutes, ch] = await Promise.all([lesVentes(), lesChiffres()]);
  const ventes = toutes.filter(estUneVenteDeMurs);
  return (
    <>
      <HeroMurs
        surtitre="Nos biens · murs vendus"
        chiffres={ch}
        lead={<>Boutiques, locaux d’activité et immeubles de bureaux que nous avons vendus à des investisseurs, loués ou libres.</>}
      >
        Nos <span className="accent">murs commerciaux</span> vendus
      </HeroMurs>

      <section className="section section--noir-2">
        <div className="container">
          <Reveal className="section__head tete-2col">
            <Eyebrow>Nos ventes</Eyebrow>
            <h2>{ventes.length > 1 ? `${ventes.length} ventes` : "Une vente"} de murs, <span className="accent">en détail</span></h2>
            <p className="lead">
              Le prix, la surface, le loyer et le rendement de chaque vente, avec la rue sans le numéro.
            </p>
          </Reveal>
          {ventes.length > 0 ? (
            <ul className="ventes">
              {ventes.map((v, i) => (
                <Reveal key={v.id} as="li" className="vente" delayIndex={i % 6}>
                  <CarteVente v={v} />
                </Reveal>
              ))}
            </ul>
          ) : (
            <p className="lead">Nos ventes de murs seront publiées ici.</p>
          )}
          <RelanceMurs />
        </div>
      </section>

      <SectionEstimationMurs
        titre={<>Et vos murs, <span className="accent">combien valent-ils ?</span></>}
        texte="L’adresse et quelques mots sur le loyer et le bail suffisent. L’estimation est gratuite et confidentielle."
      />

      <BoutonFixeMobile href="#estimer" libelle="Estimer mes murs" cible="estimer" />
    </>
  );
}
