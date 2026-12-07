import { estLangue } from '@azzel/shared';
import { NextResponse, type NextRequest } from 'next/server';

import { LangueInvalideError, toApiError as toIamApiError } from '@/modules/iam/errors';
import { setAccountLocale } from '@/modules/iam/service';
import { BodyTooLargeError, InvalidBodyError } from '@/modules/inscriptions/errors';

import { coureurErrorResponse, guardCoureur, toCoureurApiError } from '../guard';

// Story 13.4.4 — langue des e-mails du coureur (`account.locale`). Le réglage
// n'écrit QUE le compte de la session : le corps ne porte aucun identifiant de
// compte, et un champ en trop est ignoré. Il ne change pas la langue de
// navigation, et n'envoie rien (les e-mails suivent en 13.5).

export const dynamic = 'force-dynamic';

const MAX_BODY_BYTES = 1_024;

export async function POST(request: NextRequest) {
  const guarded = await guardCoureur(request);
  if ('response' in guarded) {
    return guarded.response;
  }
  const contentLength = request.headers.get('content-length');
  if (contentLength === null || !/^\d+$/.test(contentLength)) {
    return coureurErrorResponse(toCoureurApiError(new InvalidBodyError()));
  }
  if (Number(contentLength) > MAX_BODY_BYTES) {
    return coureurErrorResponse(toCoureurApiError(new BodyTooLargeError()));
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return coureurErrorResponse(toCoureurApiError(new InvalidBodyError()));
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return coureurErrorResponse(toCoureurApiError(new InvalidBodyError()));
  }
  const locale = (body as { locale?: unknown }).locale;
  if (!estLangue(locale)) {
    return coureurErrorResponse(toIamApiError(new LangueInvalideError()));
  }
  try {
    await setAccountLocale(guarded.session, locale);
  } catch (error) {
    return coureurErrorResponse(toCoureurApiError(error));
  }
  return NextResponse.json({ ok: true, locale }, { headers: { 'Cache-Control': 'no-store' } });
}
