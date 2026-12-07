import { LANGUE_PAR_DEFAUT, type Langue } from '@azzel/shared';

import type { SessionRecord } from '@/modules/iam/store';

import {
  CONTENU_SLUGS,
  PARCOURS_SLUGS,
  REGION_SLUGS,
  SLUGS_EPREUVES_PARCOURS,
  estBaliséÀConfirmer,
  hasContenuFieldErrors,
  isContenuSlug,
  isLocaleTraduite,
  normalizeContenuInput,
  ordonnerParSlugs,
  validateContenuInput,
  contenuTypeErrors,
  type ContenuFieldErrors,
  type ContenuSlug,
  type LocaleTraduite,
} from './domain';
import {
  ContenuConflitError,
  ContenuNotFoundError,
  InvalidContenuFieldsError,
  LocaleInvalideError,
} from './errors';
import { DbUnavailableError } from '@/modules/iam/errors';
import {
  getContenusStore,
  type ContenuRecord,
  type ContenuTraductionRecord,
  type ContenusStore,
  type EpreuveParcoursRecord,
} from './store';

export interface EpreuveView {
  slug: string;
  nom: string;
  distanceKm: number;
  gpxUrl: string | null;
}

/** Traduction d'un bloc, telle que l'admin la lit et la renvoie (story 13.7). */
export interface TraductionAdmin {
  titre: string;
  corps: string;
  updatedAt: string;
}

/** Une entrée par langue traduisible ; null = pas de traduction (repli français). */
export type TraductionsAdmin = Record<LocaleTraduite, TraductionAdmin | null>;

export interface TraductionBlocAdmin extends TraductionAdmin {
  slug: ContenuSlug;
  locale: LocaleTraduite;
}

export interface ContenuBlocAdmin {
  slug: ContenuSlug;
  titre: string;
  corps: string;
  updatedAt: string;
  aConfirmer: boolean;
  traductions: TraductionsAdmin;
  /** Renseigné pour les blocs parcours (URL GPX + distance de l'épreuve associée). */
  epreuve: EpreuveView | null;
}

export interface ContenusAdminState {
  blocs: ContenuBlocAdmin[];
}

export interface ParcoursBlocView {
  slug: ContenuSlug;
  titre: string;
  corps: string;
  /** true : titre et corps sont la traduction de la langue demandée ; false : français de repli. */
  traduit: boolean;
  epreuve: EpreuveView | null;
}

export interface ParcoursPageView {
  blocs: ParcoursBlocView[];
}

export interface RegionBlocView {
  slug: ContenuSlug;
  titre: string;
  corps: string;
  /** true : titre et corps sont la traduction de la langue demandée ; false : français de repli. */
  traduit: boolean;
}

export interface RegionPageView {
  blocs: RegionBlocView[];
}

export const PARCOURS_PAGE_VIDE: ParcoursPageView = { blocs: [] };
export const REGION_PAGE_VIDE: RegionPageView = { blocs: [] };

export interface ContenusServiceDeps {
  store?: ContenusStore;
}

function toEpreuveView(record: EpreuveParcoursRecord): EpreuveView {
  return {
    slug: record.slug,
    nom: record.nom,
    distanceKm: record.distanceKm,
    gpxUrl: record.gpxUrl,
  };
}

function toTraductionsAdmin(records: readonly ContenuTraductionRecord[]): TraductionsAdmin {
  const traductions: TraductionsAdmin = { ar: null, en: null, ta: null };
  for (const record of records) {
    traductions[record.locale] = {
      titre: record.titre,
      corps: record.corps,
      updatedAt: record.updatedAt.toISOString(),
    };
  }
  return traductions;
}

function toTraductionBloc(record: ContenuTraductionRecord): TraductionBlocAdmin {
  return {
    slug: record.slug as ContenuSlug,
    locale: record.locale,
    titre: record.titre,
    corps: record.corps,
    updatedAt: record.updatedAt.toISOString(),
  };
}

/**
 * Langue de lecture publique → langue de traduction à chercher. Le français
 * n'en a pas (il EST la source) ; toute autre langue connue en a une.
 */
function localeDeLecture(langue: Langue): LocaleTraduite | null {
  return langue !== LANGUE_PAR_DEFAUT && isLocaleTraduite(langue) ? langue : null;
}

function traduireBloc(
  record: ContenuRecord,
  traductions: readonly ContenuTraductionRecord[],
  locale: LocaleTraduite | null,
): { titre: string; corps: string; traduit: boolean } {
  const traduction =
    locale === null
      ? undefined
      : traductions.find((candidate) => candidate.slug === record.slug && candidate.locale === locale);
  return traduction
    ? { titre: traduction.titre, corps: traduction.corps, traduit: true }
    : { titre: record.titre, corps: record.corps, traduit: false };
}

function toBlocAdmin(
  record: ContenuRecord,
  epreuve: EpreuveParcoursRecord | null,
  traductions: readonly ContenuTraductionRecord[],
): ContenuBlocAdmin {
  return {
    slug: record.slug as ContenuSlug,
    titre: record.titre,
    corps: record.corps,
    updatedAt: record.updatedAt.toISOString(),
    aConfirmer: estBaliséÀConfirmer(record.corps),
    traductions: toTraductionsAdmin(
      traductions.filter((traduction) => traduction.slug === record.slug),
    ),
    epreuve: epreuve ? toEpreuveView(epreuve) : null,
  };
}

export async function getContenusAdminState(
  session: SessionRecord,
  deps: ContenusServiceDeps = {},
): Promise<ContenusAdminState> {
  const store = deps.store ?? getContenusStore();
  const [contenus, epreuves, traductions] = await Promise.all([
    store.listContenusBySlugs(session.organisationId, CONTENU_SLUGS),
    store.listEpreuvesParcours(session.organisationId),
    store.listTraductionsBySlugs(session.organisationId, CONTENU_SLUGS),
  ]);
  const epreuveParSlug = new Map(epreuves.map((epreuve) => [epreuve.slug, epreuve]));
  return {
    blocs: ordonnerParSlugs(contenus, CONTENU_SLUGS).map((record) => {
      const epreuveSlug = SLUGS_EPREUVES_PARCOURS[
        record.slug as keyof typeof SLUGS_EPREUVES_PARCOURS
      ];
      return toBlocAdmin(
        record,
        epreuveSlug ? (epreuveParSlug.get(epreuveSlug) ?? null) : null,
        traductions,
      );
    }),
  };
}

export async function getContenu(
  session: SessionRecord,
  slug: string,
  deps: ContenusServiceDeps = {},
): Promise<ContenuBlocAdmin> {
  const store = deps.store ?? getContenusStore();
  if (!isContenuSlug(slug)) {
    throw new ContenuNotFoundError();
  }
  const [record, epreuves, traductions] = await Promise.all([
    store.findContenuBySlug(session.organisationId, slug),
    store.listEpreuvesParcours(session.organisationId),
    store.listTraductionsBySlugs(session.organisationId, [slug]),
  ]);
  if (!record) {
    throw new ContenuNotFoundError();
  }
  const epreuveSlug = SLUGS_EPREUVES_PARCOURS[slug as keyof typeof SLUGS_EPREUVES_PARCOURS];
  const epreuve = epreuveSlug
    ? ((epreuves.find((candidate) => candidate.slug === epreuveSlug) ?? null))
    : null;
  return toBlocAdmin(record, epreuve, traductions);
}

/**
 * Écrit un bloc (titre, corps) et, pour les blocs parcours, l'URL GPX de
 * l'épreuve associée si le corps de requête la fournit (fusion : clé absente =
 * valeur conservée). Validation : titre ≤ 120, corps ≤ 20 000, gpx https
 * facultative ; gpxUrl sur un bloc sans tracé → erreur champ nommé.
 *
 * Verrou optimiste : un bloc EXISTANT exige `updatedAt` = version lue (ISO,
 * celle renvoyée par l'API) ; décalée ou absente → 409 conflit. Un bloc ABSENT
 * est créé (upsert — organisation non seedée). La course concurrente entre
 * lecture et écriture est rattrapée au store (0 ligne → 409).
 */
export async function updateContenu(
  session: SessionRecord,
  slug: string,
  rawInput: unknown,
  deps: ContenusServiceDeps = {},
): Promise<ContenuBlocAdmin> {
  const store = deps.store ?? getContenusStore();
  if (!isContenuSlug(slug)) {
    throw new ContenuNotFoundError();
  }
  const raw =
    typeof rawInput === 'object' && rawInput !== null ? (rawInput as Record<string, unknown>) : {};
  const existing = await store.findContenuBySlug(session.organisationId, slug);
  let ancienUpdatedAt: Date | null = null;
  if (existing) {
    ancienUpdatedAt = existing.updatedAt;
    if (raw.updatedAt !== existing.updatedAt.toISOString()) {
      throw new ContenuConflitError();
    }
  }
  const epreuveSlug =
    SLUGS_EPREUVES_PARCOURS[slug as keyof typeof SLUGS_EPREUVES_PARCOURS] ?? null;
  // gpxUrl absente du corps → null : jamais validée ni écrite (fusion au niveau
  // store, l'URL existante est conservée).
  const merged = normalizeContenuInput({
    titre: 'titre' in raw ? raw.titre : (existing?.titre ?? ''),
    corps: 'corps' in raw ? raw.corps : (existing?.corps ?? ''),
    gpxUrl: 'gpxUrl' in raw ? raw.gpxUrl : null,
  });
  const errors: ContenuFieldErrors = {
    ...validateContenuInput(merged),
    ...contenuTypeErrors(rawInput),
  };
  if ('gpxUrl' in raw && epreuveSlug === null) {
    errors.gpxUrl = 'Cette section n’a pas de tracé GPX.';
  }
  if (hasContenuFieldErrors(errors)) {
    throw new InvalidContenuFieldsError(errors);
  }
  const gpxFourni = 'gpxUrl' in raw && epreuveSlug !== null;
  const result = await store.saveContenu({
    organisationId: session.organisationId,
    slug,
    titre: merged.titre,
    corps: merged.corps,
    ancienUpdatedAt,
    gpx: gpxFourni && epreuveSlug !== null ? { epreuveSlug, url: merged.gpxUrl } : undefined,
  });
  if (!result) {
    // Version obsolète entre la lecture et l'écriture (course concurrente).
    throw new ContenuConflitError();
  }
  // Relecture de l'épreuve effective quand l'URL GPX n'était pas fournie
  // (l'épreuve retournée par le store est alors absente de la fusion).
  let epreuve = result.epreuve;
  if (epreuveSlug !== null && !gpxFourni) {
    const epreuves = await store.listEpreuvesParcours(session.organisationId);
    epreuve = epreuves.find((candidate) => candidate.slug === epreuveSlug) ?? null;
  }
  const traductions = await store.listTraductionsBySlugs(session.organisationId, [slug]);
  return toBlocAdmin(result.contenu, epreuve, traductions);
}

/**
 * Écrit la traduction d'un bloc (story 13.7). Titre et corps obligatoires,
 * mêmes bornes que le français. Même verrou optimiste que `updateContenu` :
 * une traduction EXISTANTE exige `updatedAt` = version lue (sinon 409) ; une
 * traduction absente est créée. Le bloc français doit exister, et la langue
 * être `ar` ou `en` (le français n'a pas de traduction → 400).
 */
export async function updateContenuTraduction(
  session: SessionRecord,
  slug: string,
  locale: string,
  rawInput: unknown,
  deps: ContenusServiceDeps = {},
): Promise<TraductionBlocAdmin> {
  const store = deps.store ?? getContenusStore();
  if (!isLocaleTraduite(locale)) {
    throw new LocaleInvalideError();
  }
  if (!isContenuSlug(slug)) {
    throw new ContenuNotFoundError();
  }
  const raw =
    typeof rawInput === 'object' && rawInput !== null ? (rawInput as Record<string, unknown>) : {};
  const [francais, existante] = await Promise.all([
    store.findContenuBySlug(session.organisationId, slug),
    store.findTraduction(session.organisationId, slug, locale),
  ]);
  if (!francais) {
    throw new ContenuNotFoundError();
  }
  let ancienUpdatedAt: Date | null = null;
  if (existante) {
    ancienUpdatedAt = existante.updatedAt;
    if (raw.updatedAt !== existante.updatedAt.toISOString()) {
      throw new ContenuConflitError();
    }
  }
  const saisie = normalizeContenuInput({ titre: raw.titre, corps: raw.corps });
  const errors: ContenuFieldErrors = {
    ...validateContenuInput(saisie),
    ...contenuTypeErrors({ titre: raw.titre, corps: raw.corps }),
  };
  if (hasContenuFieldErrors(errors)) {
    throw new InvalidContenuFieldsError(errors);
  }
  const record = await store.saveTraduction({
    organisationId: session.organisationId,
    slug,
    locale,
    titre: saisie.titre,
    corps: saisie.corps,
    ancienUpdatedAt,
  });
  if (!record) {
    // Version obsolète entre la lecture et l'écriture (course concurrente).
    throw new ContenuConflitError();
  }
  return toTraductionBloc(record);
}

/**
 * Supprime la traduction d'un bloc : la page publique retombe sur le français.
 * Verrou optimiste : `updatedAt` doit être la version lue (sinon 409) ;
 * traduction absente → 404.
 */
export async function deleteContenuTraduction(
  session: SessionRecord,
  slug: string,
  locale: string,
  rawInput: unknown,
  deps: ContenusServiceDeps = {},
): Promise<void> {
  const store = deps.store ?? getContenusStore();
  if (!isLocaleTraduite(locale)) {
    throw new LocaleInvalideError();
  }
  if (!isContenuSlug(slug)) {
    throw new ContenuNotFoundError();
  }
  const raw =
    typeof rawInput === 'object' && rawInput !== null ? (rawInput as Record<string, unknown>) : {};
  const existante = await store.findTraduction(session.organisationId, slug, locale);
  if (!existante) {
    throw new ContenuNotFoundError();
  }
  if (raw.updatedAt !== existante.updatedAt.toISOString()) {
    throw new ContenuConflitError();
  }
  const supprimee = await store.deleteTraduction({
    organisationId: session.organisationId,
    slug,
    locale,
    ancienUpdatedAt: existante.updatedAt,
  });
  if (!supprimee) {
    throw new ContenuConflitError();
  }
}

/**
 * Lecture dynamique de la page /parcours — chaque requête relit la base : les
 * modifications de l'organisateur sont visibles au rechargement, sans
 * redéploiement. Seule une PANNE DE BASE dégrade en blocs vides (warning, la
 * page rend sa coquille statique) ; toute autre erreur est repropagée — un bug
 * de code doit éclater (page d'erreur Next), pas se taire.
 */
export async function getParcoursPage(
  deps: ContenusServiceDeps = {},
  langue: Langue = LANGUE_PAR_DEFAUT,
): Promise<ParcoursPageView> {
  const store = deps.store ?? getContenusStore();
  try {
    const { contenus, epreuves, traductions = [] } = await store.readDefaultOrgPageParcours(langue);
    const locale = localeDeLecture(langue);
    const epreuveParSlug = new Map(epreuves.map((epreuve) => [epreuve.slug, epreuve]));
    return {
      blocs: ordonnerParSlugs(contenus, PARCOURS_SLUGS).map((record) => {
        const epreuveSlug =
          SLUGS_EPREUVES_PARCOURS[record.slug as keyof typeof SLUGS_EPREUVES_PARCOURS];
        return {
          slug: record.slug as ContenuSlug,
          ...traduireBloc(record, traductions, locale),
          epreuve: epreuveSlug ? ((epreuveParSlug.get(epreuveSlug) ?? null)) : null,
        };
      }),
    };
  } catch (error) {
    if (!(error instanceof DbUnavailableError)) {
      throw error;
    }
    console.warn(
      '[vitrine] page parcours sans contenu dynamique (base indisponible) :',
      error.message,
    );
    return PARCOURS_PAGE_VIDE;
  }
}

/**
 * Lecture dynamique de la page /region — mêmes garanties que getParcoursPage.
 * Sous une autre langue que le français, un bloc traduit sort dans cette
 * langue (`traduit: true`) ; sans traduction, c'est le français de repli.
 */
export async function getRegionPage(
  deps: ContenusServiceDeps = {},
  langue: Langue = LANGUE_PAR_DEFAUT,
): Promise<RegionPageView> {
  const store = deps.store ?? getContenusStore();
  try {
    const { contenus, traductions = [] } = await store.readDefaultOrgPageRegion(langue);
    const locale = localeDeLecture(langue);
    return {
      blocs: ordonnerParSlugs(contenus, REGION_SLUGS).map((record) => ({
        slug: record.slug as ContenuSlug,
        ...traduireBloc(record, traductions, locale),
      })),
    };
  } catch (error) {
    if (!(error instanceof DbUnavailableError)) {
      throw error;
    }
    console.warn(
      '[vitrine] page région sans contenu dynamique (base indisponible) :',
      error.message,
    );
    return REGION_PAGE_VIDE;
  }
}

export { PARCOURS_SLUGS, REGION_SLUGS };
