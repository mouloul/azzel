import { NextResponse, type NextRequest } from 'next/server';

import { toContenusApiError } from '@/modules/contenus/errors';
import {
  deleteContenuTraduction,
  updateContenuTraduction,
} from '@/modules/contenus/service';

import { guardAdmin } from '../../../../guard';
import { errorResponse, readJsonBody } from '../../../body';

// Traductions d'un bloc de contenu (story 13.7) : PUT écrit la traduction
// { titre, corps, updatedAt? } de la langue `ar` ou `en` (créée si absente ;
// existante, `updatedAt` = version lue sinon 409 admin.contenus.conflit) ;
// DELETE la supprime (la page publique retombe sur le français) et exige la
// même version, en corps JSON ou en paramètre `?updatedAt=`. Le français n'a
// pas de traduction : toute langue hors ar/en → 400. Même garde de rôle et
// même enveloppe d'erreur que la route française.

type Contexte = { params: Promise<{ slug: string; locale: string }> };

export async function PUT(request: NextRequest, context: Contexte) {
  const guarded = await guardAdmin(request);
  if ('response' in guarded) {
    return guarded.response;
  }
  const lu = await readJsonBody(request);
  if ('response' in lu) {
    return lu.response;
  }
  const { slug, locale } = await context.params;
  try {
    const traduction = await updateContenuTraduction(guarded.session, slug, locale, lu.body);
    return NextResponse.json(
      { ok: true, traduction },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    return errorResponse(toContenusApiError(error));
  }
}

export async function DELETE(request: NextRequest, context: Contexte) {
  const guarded = await guardAdmin(request);
  if ('response' in guarded) {
    return guarded.response;
  }
  // Version lue : corps JSON si fourni, sinon paramètre d'URL.
  let corps: Record<string, unknown> = {};
  const longueur = request.headers.get('content-length');
  if (longueur !== null && longueur !== '0') {
    const lu = await readJsonBody(request);
    if ('response' in lu) {
      return lu.response;
    }
    corps = lu.body;
  }
  const versionUrl = request.nextUrl.searchParams.get('updatedAt');
  if (!('updatedAt' in corps) && versionUrl !== null) {
    corps = { ...corps, updatedAt: versionUrl };
  }
  const { slug, locale } = await context.params;
  try {
    await deleteContenuTraduction(guarded.session, slug, locale, corps);
    return NextResponse.json(
      { ok: true },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    return errorResponse(toContenusApiError(error));
  }
}
