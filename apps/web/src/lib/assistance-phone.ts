import { lectureBornee } from '@/lib/lecture-bornee';
import { readEnv } from '@/modules/iam/env';
import { getInscriptionsStore } from '@/modules/inscriptions/store';

export const DEFAULT_ASSISTANCE_PHONE = '+213 555 010 200';

/**
 * Repli synchrone : variable d'environnement, sinon numéro par défaut. C'est
 * ce que lit tout chemin qui n'a pas (ou plus) accès à la base.
 */
export function readAssistancePhone(): string {
  return readEnv('ASSISTANCE_PHONE') ?? DEFAULT_ASSISTANCE_PHONE;
}

/**
 * Le numéro est un détail d'affichage : une base muette ne doit pas retenir une
 * page ni un email. Plus court que le délai des lectures de contenu.
 */
const DELAI_LECTURE_TELEPHONE_MS = 3_000;

function avertir(error: unknown): void {
  console.warn(
    '[assistance] numéro d’assistance indisponible, repli sur le numéro par défaut :',
    error instanceof Error ? error.message : error,
  );
}

/**
 * Numéro saisi par l'organisation pour l'édition courante, sinon repli. Ne
 * lève jamais : le bouton « Appeler l'équipe » et les emails ne doivent pas
 * tomber parce que la base est muette.
 */
export async function lireTelephoneAssistance(organisationId: string): Promise<string> {
  try {
    const edition = await lectureBornee(
      getInscriptionsStore().findCurrentEdition(organisationId),
      null,
      'téléphone d’assistance',
      DELAI_LECTURE_TELEPHONE_MS,
    );
    return edition?.telephoneAssistance ?? readAssistancePhone();
  } catch (error) {
    avertir(error);
    return readAssistancePhone();
  }
}

/** Même lecture pour les pages sans session : organisation par défaut. */
export async function lireTelephoneAssistancePublic(): Promise<string> {
  try {
    const saisi = await lectureBornee(
      getInscriptionsStore().readDefaultOrgTelephoneAssistance(),
      null,
      'téléphone d’assistance',
      DELAI_LECTURE_TELEPHONE_MS,
    );
    return saisi ?? readAssistancePhone();
  } catch (error) {
    avertir(error);
    return readAssistancePhone();
  }
}
