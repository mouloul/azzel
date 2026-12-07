import { NextResponse, type NextRequest } from 'next/server';

import { langueDuCorps } from '@/lib/langue-requete';
import { EmailInvalidError, toApiError } from '@/modules/iam/errors';
import { readTrustedClientIp } from '@/modules/iam/client-ip';
import { requestLoginCode } from '@/modules/iam/service';

export async function POST(request: NextRequest) {
  let email: unknown = null;
  let langue: ReturnType<typeof langueDuCorps>;
  try {
    const body: unknown = await request.json();
    email = (body as { email?: unknown } | null)?.email ?? null;
    langue = langueDuCorps(body);
  } catch {
    email = null;
  }
  if (typeof email !== 'string') {
    const apiError = toApiError(new EmailInvalidError());
    return NextResponse.json(apiError.envelope, { status: apiError.status });
  }
  try {
    await requestLoginCode(
      email,
      {},
      { clientIp: readTrustedClientIp(request.headers), ...(langue ? { langue } : {}) },
    );
    return NextResponse.json({ sent: true });
  } catch (error) {
    const apiError = toApiError(error);
    const response = NextResponse.json(apiError.envelope, { status: apiError.status });
    if (apiError.retryAfterSec !== undefined) {
      response.headers.set('Retry-After', String(apiError.retryAfterSec));
    }
    return response;
  }
}
