import type { Metadata } from 'next';
import Link from 'next/link';

import { cheminLocalise, dictionnaire } from '@azzel/shared';

import { CorpsContenu } from '@/components/corps-contenu';
import { Crete, Frise } from '@/components/frise';
import { attributsContenuBase } from '@/lib/contenu-base';
import { lectureBornee } from '@/lib/lecture-bornee';
import { nomSite, partage } from '@/lib/seo';
import { getRegionPage, REGION_PAGE_VIDE } from '@/modules/contenus/service';

import '../../vitrine-textes.css';
import { langueDePage, metadonneesDePage, type PropsLangue } from '@/lib/alternates';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PropsLangue): Promise<Metadata> {
  const langue = await langueDePage(params);
  const { title, description } = dictionnaire(langue).region.metadata;
  return metadonneesDePage(params, '/region', {
    title,
    description,
    ...partage({ titre: `${title} — ${nomSite(langue)}`, description, chemin: '/region', langue }),
  });
}

export default async function RegionPage({ params }: PropsLangue) {
  const langue = await langueDePage(params);
  const { region, vitrine } = dictionnaire(langue);
  // Blocs saisis en base : un bloc traduit (13.7) s'affiche dans la langue de
  // la page, sans marque ; sans traduction c'est le français de repli, marqué
  // comme tel quand la page est servie dans une autre langue.
  const marqueBase = attributsContenuBase(langue);
  // Lecture bornée (lib/lecture-bornee) : une base muette rendait la page
  // jusqu'au timeout de 300 s de la fonction Vercel (504) au lieu du repli
  // déjà appliqué sur l'accueil pour cette même lecture.
  const { blocs } = await lectureBornee(getRegionPage({}, langue), REGION_PAGE_VIDE, 'région');

  return (
    <>
      <Frise />
      <section className="vitrine-bande" aria-labelledby="titre-region">
        <div className="aa-section">
          <p className="aa-eyebrow">{region.surtitre}</p>
          <h1 className="aa-h2" id="titre-region">
            {region.titre}
          </h1>
          <Crete />
          <p className="aa-lead">{region.chapeau}</p>
          {blocs.length === 0 ? <p className="aa-note">{region.sansBlocs}</p> : null}
          <div className="aa-region-sections">
            {blocs.map((bloc) => (
              <section
                className="aa-region-section"
                key={bloc.slug}
                aria-labelledby={`titre-${bloc.slug}`}
                {...(bloc.traduit ? {} : marqueBase)}
              >
                <h2 className="aa-h3" id={`titre-${bloc.slug}`}>
                  {bloc.titre}
                </h2>
                <CorpsContenu corps={bloc.corps} />
              </section>
            ))}
          </div>
          <p className="aa-liens-vitrine">
            <Link className="aa-lien-texte" href={cheminLocalise(langue, '/parcours')}>
              {region.lienParcours}
            </Link>
            <Link className="aa-lien-texte" href={cheminLocalise(langue, '/')}>
              {vitrine.revenirAccueil}
            </Link>
          </p>
        </div>
      </section>
      <Frise />
    </>
  );
}
