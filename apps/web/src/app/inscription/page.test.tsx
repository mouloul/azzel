import { renderToReadableStream } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Story 9.4 — rendu serveur de /inscription refondue : fil d'étapes (étape
// courante par la forme et le texte, pas de promesse vers l'avant), champs
// au gabarit du socle avec « (obligatoire) » EN TEXTE, aides associées par
// aria-describedby, récapitulatif APRÈS le formulaire (téléphone : une
// colonne, il passe dessous). Clôture J-10 verbatim. Isolée par mocks
// (calque espace-coureur/page.test.tsx) : session, service, navigation.

const sessionMock = vi.hoisted(() => ({
  requireRolePage: vi.fn(),
}));

vi.mock(
  '@/modules/iam/session',
  () => sessionMock as unknown as typeof import('@/modules/iam/session'),
);

const inscriptionsServiceMock = vi.hoisted(() => ({
  getInscriptionState: vi.fn(),
  // Compteur de places : muet par defaut, les tests de cette suite portent sur
  // le formulaire. Les cas du compteur vivent dans places.test.ts.
  getPlacesState: vi.fn().mockResolvedValue({
    capacite: 600,
    restantes: 600,
    afficher: false,
    complet: false,
  }),
  getHebergementState: vi.fn().mockResolvedValue({
    restantes: 200,
    capacite: 200,
    complet: false,
    prixDa: 1500,
  }),
  PLACES_MUETTES: { capacite: 0, restantes: 0, afficher: false, complet: false },
  HEBERGEMENT_INDISPONIBLE: { restantes: 0, capacite: 0, complet: true, prixDa: 0 },
}));

vi.mock(
  '@/modules/inscriptions/service',
  () =>
    inscriptionsServiceMock as unknown as typeof import('@/modules/inscriptions/service'),
);

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: () => undefined, push: () => undefined }),
  redirect: () => undefined,
}));

import InscriptionPage from './page';

const SESSION_COUREUR = {
  accountId: 'account-coureur',
  organisationId: 'org-1',
  email: 'yani@exemple.dz',
  role: 'coureur',
  createdAt: new Date('2026-10-01T10:00:00.000Z'),
};

const EDITION = {
  id: 'edition-1',
  slug: '2027',
  nom: 'Édition 2027',
  dateCourse: '2027-03-26',
  dateCourseLibelle: 'printemps 2027',
  dateCoursePhrase: 'au printemps 2027',
  registrationClosesAt: '2027-03-16T22:59:59.000Z',
  registrationOpen: true,
};

const EPREUVES = [
  { id: 'ep-1', slug: 'longue', nom: 'Le 28 km — 35 km', distanceKm: 35 },
  { id: 'ep-2', slug: 'moyenne', nom: 'Le 13 km — 12 km', distanceKm: 12 },
];

/** Dossier en constitution, modifiable : le formulaire est pré-rempli avec. */
function coureurModifiable(partial: Record<string, unknown> = {}) {
  return {
    id: 'coureur-1',
    epreuve: 'longue',
    epreuveNom: 'Le 28 km — 35 km',
    distanceKm: 35,
    prenom: 'Yani',
    nom: 'Ulahianne',
    telephone: '+213555010203',
    contactUrgenceNom: 'Lounis Ulahianne',
    contactUrgenceTelephone: '0555010204',
    dateNaissance: '1990-05-12',
    tailleTshirt: 'M',
    genre: 'H',
    wilaya: '16',
    pays: null,
    preuveDueAt: null,
    hebergement: false,
    age: 36,
    categorie: 'Senior',
    status: 'en constitution',
    dossard: null,
    refusalReason: null,
    dechargeAccepte: null,
    reglementAccepte: null,
    createdAt: '2026-10-21T08:00:00.000Z',
    updatedAt: '2026-10-21T08:00:00.000Z',
    ...partial,
  };
}

async function rendu(): Promise<string> {
  const flux = await renderToReadableStream(<InscriptionPage />);
  return await new Response(flux).text();
}

beforeEach(() => {
  sessionMock.requireRolePage.mockReset();
  inscriptionsServiceMock.getInscriptionState.mockReset();
  sessionMock.requireRolePage.mockResolvedValue({
    status: 'authenticated',
    session: SESSION_COUREUR,
  });
});

describe('/inscription — formulaire refondu (story 9.4)', () => {
  it('fil d’étapes : « Étape 1 sur 4 — en cours » avec aria-current, au-dessus du formulaire', async () => {
    inscriptionsServiceMock.getInscriptionState.mockResolvedValue({
      edition: EDITION,
      epreuves: EPREUVES,
      coureur: null,
    });
    const html = await rendu();
    expect(html).toContain('Étape 1 sur 4 — en cours');
    expect(html).toContain('aria-current="step"');
    expect(html.indexOf('Étapes du dossier')).toBeLessThan(html.indexOf('<form'));
  });

  it('aucune promesse vers l’avant : ni lien ni mention d’état sur Documents/Paiement/Validation', async () => {
    inscriptionsServiceMock.getInscriptionState.mockResolvedValue({
      edition: EDITION,
      epreuves: EPREUVES,
      coureur: null,
    });
    const html = await rendu();
    expect(html).not.toContain('href="/acceptations"');
    expect(html).not.toContain('href="/preuve"');
    expect(html).not.toContain('À venir');
  });

  it('la date exacte de la course n’est JAMAIS écrite : la saison seulement', async () => {
    inscriptionsServiceMock.getInscriptionState.mockResolvedValue({
      edition: EDITION,
      epreuves: EPREUVES,
      coureur: null,
    });
    const html = (await rendu()).replaceAll('<!-- -->', '');
    expect(html).toContain('course au printemps 2027');
    expect(html).not.toContain('26 mars');
  });

  it('une fois publiée par l’organisation, la date exacte s’écrit', async () => {
    inscriptionsServiceMock.getInscriptionState.mockResolvedValue({
      edition: { ...EDITION, dateCourseLibelle: '26 mars 2027', dateCoursePhrase: 'le 26 mars 2027' },
      epreuves: EPREUVES,
      coureur: null,
    });
    const html = (await rendu()).replaceAll('<!-- -->', '');
    expect(html).toContain('course le 26 mars 2027');
  });

  it('champs obligatoires annoncés EN TEXTE : dix mentions « (obligatoire) », zéro astérisque', async () => {
    inscriptionsServiceMock.getInscriptionState.mockResolvedValue({
      edition: EDITION,
      epreuves: EPREUVES,
      coureur: null,
    });
    const html = await rendu();
    // Édition nationale : jamais de pays demandé.
    expect((html.match(/\(obligatoire\)/g) ?? []).length).toBe(10);
    // Revue 9 (M9) : assertion ciblée sur les LABELS — l’obligation se lit
    // en texte dans l’étiquette, jamais par un astérisque (où qu’il soit
    // dans le label, y compris dans son span de mention).
    const etiquettes = html.match(/<label class="socle-etiquette"[^>]*>[\s\S]*?<\/label>/g) ?? [];
    expect(etiquettes.length).toBeGreaterThan(0);
    expect(etiquettes.every((etiquette) => !etiquette.includes('*'))).toBe(true);
  });

  it('gabarit du socle : étiquettes associées par htmlFor/id, aides liées par aria-describedby', async () => {
    inscriptionsServiceMock.getInscriptionState.mockResolvedValue({
      edition: EDITION,
      epreuves: EPREUVES,
      coureur: null,
    });
    const html = await rendu();
    expect(html).toContain('class="socle-etiquette" for="inscription-prenom"');
    expect(html).toContain('id="inscription-prenom"');
    expect(html).toContain('for="inscription-tailleTshirt"');
    expect(html).toContain('id="inscription-tailleTshirt"');
    expect(html).toContain('id="inscription-aide-dateNaissance"');
    expect(html).toContain('aria-describedby="inscription-aide-dateNaissance"');
    expect(html).toContain('socle-champ-aide');
  });

  it('une colonne téléphone : le récapitulatif est rendu APRÈS le formulaire', async () => {
    inscriptionsServiceMock.getInscriptionState.mockResolvedValue({
      edition: EDITION,
      epreuves: EPREUVES,
      coureur: null,
    });
    const html = await rendu();
    const finFormulaire = html.indexOf('</form>');
    const recap = html.indexOf('dossier-recap');
    expect(finFormulaire).toBeGreaterThan(-1);
    expect(recap).toBeGreaterThan(finFormulaire);
  });

  it('wilaya : liste obligatoire après le téléphone, 69 wilayas sans « Étranger », sans pays', async () => {
    inscriptionsServiceMock.getInscriptionState.mockResolvedValue({
      edition: EDITION,
      epreuves: EPREUVES,
      coureur: null,
    });
    const html = await rendu();
    expect(html).toContain('for="inscription-wilaya"');
    expect(html.indexOf('id="inscription-telephone"')).toBeLessThan(
      html.indexOf('id="inscription-wilaya"'),
    );
    const select = html.match(/<select[^>]*id="inscription-wilaya"[\s\S]*?<\/select>/)?.[0] ?? '';
    expect((select.match(/<option/g) ?? []).length).toBe(1 + 69);
    expect(select).toContain('15 — Tizi Ouzou');
    expect(select).toContain('69 — Messaad');
    expect(select).not.toContain('value="ETR"');
    expect(select).not.toContain('Étranger');
    expect(html).not.toContain('id="inscription-pays"');
  });

  it('Tizi Ouzou : case hébergement désactivée, décochée, et l’aide explique pourquoi', async () => {
    inscriptionsServiceMock.getInscriptionState.mockResolvedValue({
      edition: EDITION,
      epreuves: EPREUVES,
      coureur: coureurModifiable({ wilaya: '15', hebergement: false }),
    });
    const html = await rendu();
    const caseHebergement = html.match(/<input[^>]*id="inscription-hebergement"[^>]*>/)?.[0] ?? '';
    expect(caseHebergement).toContain('disabled');
    expect(caseHebergement).not.toContain('checked');
    expect(html).toContain(
      'L’hébergement est réservé aux participants venant d’une autre wilaya que Tizi Ouzou.',
    );
  });

  it('autre wilaya : case hébergement active, la réserve est annoncée', async () => {
    inscriptionsServiceMock.getInscriptionState.mockResolvedValue({
      edition: EDITION,
      epreuves: EPREUVES,
      coureur: coureurModifiable({ wilaya: '06', hebergement: true }),
    });
    const html = await rendu();
    const caseHebergement = html.match(/<input[^>]*id="inscription-hebergement"[^>]*>/)?.[0] ?? '';
    expect(caseHebergement).not.toContain('disabled');
    expect(caseHebergement).toContain('checked');
    expect(html).toContain('Réservé aux participants venant d’une autre wilaya que Tizi Ouzou.');
  });

  it('dossier « Étranger » antérieur : pas de liste des pays, wilaya à choisir avant le récapitulatif', async () => {
    inscriptionsServiceMock.getInscriptionState.mockResolvedValue({
      edition: EDITION,
      epreuves: EPREUVES,
      coureur: coureurModifiable({ wilaya: 'ETR', pays: 'FR' }),
    });
    const html = (await rendu()).replaceAll('<!-- -->', '');
    expect(html).not.toContain('id="inscription-pays"');
    expect((html.match(/\(obligatoire\)/g) ?? []).length).toBe(10);
    // Édition nationale : « Étranger » n'est plus une réponse — le dossier
    // reste incomplet tant qu'une wilaya n'est pas choisie.
    expect(html).not.toContain('Provenance :');
    expect(html).toContain('Le récapitulatif apparaît quand tous les champs obligatoires sont remplis.');
  });

  it('dossier antérieur sans wilaya : liste vide, pas de récapitulatif tant qu’elle n’est pas choisie', async () => {
    inscriptionsServiceMock.getInscriptionState.mockResolvedValue({
      edition: EDITION,
      epreuves: EPREUVES,
      coureur: coureurModifiable({ wilaya: null, pays: null, hebergement: true }),
    });
    const html = await rendu();
    expect(html).toContain('Le récapitulatif apparaît quand tous les champs obligatoires sont remplis.');
    const caseHebergement = html.match(/<input[^>]*id="inscription-hebergement"[^>]*>/)?.[0] ?? '';
    expect(caseHebergement).toContain('checked');
  });

  it('clôture J-10 : écran dédié avec la date, SANS fil d’étapes ni formulaire', async () => {
    inscriptionsServiceMock.getInscriptionState.mockResolvedValue({
      edition: { ...EDITION, registrationOpen: false },
      epreuves: EPREUVES,
      coureur: null,
    });
    const html = await rendu();
    expect(html).toContain('Les inscriptions sont fermées');
    expect(html).toContain('16 mars 2027');
    expect(html).not.toContain('<form');
    expect(html).not.toContain('Étapes du dossier');
  });

  it('dossier déjà validé : écran dédié, aucune modification proposée', async () => {
    inscriptionsServiceMock.getInscriptionState.mockResolvedValue({
      edition: EDITION,
      epreuves: EPREUVES,
      coureur: {
        status: 'validé',
        dechargeAccepte: null,
        reglementAccepte: null,
      },
    });
    const html = await rendu();
    expect(html).toContain('Dossier déjà validé');
    expect(html).not.toContain('<form');
  });
});
