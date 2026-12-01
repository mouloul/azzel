import { NextResponse } from 'next/server';

import { gpxEpreuve, nomFichierGpx } from '@/modules/contenus/parcours/gpx-export';
import { getParcoursDoc } from '@/modules/contenus/parcours/lecture';

/**
 * Téléchargement du tracé d'une épreuve au format GPX, à importer dans une
 * montre ou une application GPS. Public, sans session : mêmes données que la
 * carte. Cache court : un nouveau tracé publié doit remplacer l'ancien vite.
 */
const SLUG_VALIDE = /^[a-z0-9-]{1,40}$/;

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const gpx = SLUG_VALIDE.test(slug) ? gpxEpreuve(getParcoursDoc(), slug) : null;
  if (gpx === null) {
    return NextResponse.json(
      { error: 'Tracé introuvable.' },
      { status: 404, headers: { 'Cache-Control': 'no-store' } },
    );
  }
  return new NextResponse(gpx, {
    headers: {
      'Content-Type': 'application/gpx+xml; charset=utf-8',
      'Content-Disposition': `attachment; filename="${nomFichierGpx(slug)}"`,
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
