import { renderToReadableStream } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Story 9.4 — rendu serveur de /acceptations refondue : fil d'étapes (étape
// 2 courante, retour possible vers l'inscription), légende portant
// « obligatoire » en texte, horodatage des versions déjà acceptées.
// Isolée par mocks (calque espace-coureur/page.test.tsx).

const sessionMock = vi.hoisted(() => ({
  requireRolePage: vi.fn(),
}));

vi.mock(
  '@/modules/iam/session',
  () => sessionMock as unknown as typeof import('@/modules/iam/session'),
);

const inscriptionsServiceMock = vi.hoisted(() => ({
  getAcceptancesState: vi.fn(),
}));

vi.mock(
  '@/modules/inscriptions/service',
  () =>
    inscriptionsServiceMock as unknown as typeof import('@/modules/inscriptions/service'),
);

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: () => undefined, push: () => undefined, refresh: () => undefined }),
  redirect: () => undefined,
}));

import AcceptancesPage from './page';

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
  registrationClosesAt: '2027-03-16T22:59:59.000Z',
  registrationOpen: true,
};

const DOCUMENTS = [
  {
    slug: 'decharge',
    titre: 'Décharge de bonne santé',
    version: 'v1',
    content: '[TEXTE PROVISOIRE — à remplacer par l’organisateur.]',
  },
  {
    slug: 'reglement',
    titre: 'Règlement intérieur',
    version: 'v1',
    content: '[TEXTE PROVISOIRE — à remplacer par l’organisateur.]',
  },
];

const ACCEPTANCES_VIERGES = { decharge: null, reglement: null };

async function rendu(): Promise<string> {
  const flux = await renderToReadableStream(<AcceptancesPage />);
  return await new Response(flux).text();
}

beforeEach(() => {
  sessionMock.requireRolePage.mockReset();
  inscriptionsServiceMock.getAcceptancesState.mockReset();
  sessionMock.requireRolePage.mockResolvedValue({
    status: 'authenticated',
    session: SESSION_COUREUR,
  });
});

describe('/acceptations — encart d’échéance de la preuve', () => {
  const etat = (coureurStatus: string, preuveDueAt: string | null) => ({
    edition: EDITION,
    coureurStatus,
    preuveDueAt,
    documents: DOCUMENTS,
    acceptances: ACCEPTANCES_VIERGES,
  });

  it('en constitution avec échéance : encart visible, conséquence dite, heure d’Alger', async () => {
    inscriptionsServiceMock.getAcceptancesState.mockResolvedValue(
      etat('en constitution', '2026-10-23T22:59:59.999Z'),
    );
    const html = await rendu();
    expect(html).toContain('Ta place est réservée jusqu’au');
    expect(html).toContain('ton inscription expire et ta place est libérée');
    expect(html.replaceAll('<!-- -->', '')).toMatch(/23\s?:\s?59|23h59/);
  });

  it('sans échéance : aucun encart', async () => {
    inscriptionsServiceMock.getAcceptancesState.mockResolvedValue(etat('en constitution', null));
    const html = await rendu();
    expect(html).not.toContain('Ta place est réservée');
  });

  it('hors constitution (page figée) : aucun encart', async () => {
    inscriptionsServiceMock.getAcceptancesState.mockResolvedValue(
      etat('en validation', '2026-10-23T22:59:59.999Z'),
    );
    const html = await rendu();
    expect(html).not.toContain('Ta place est réservée');
  });
});

describe('/acceptations — formulaire refondu (story 9.4)', () => {
  it('fil d’étapes : étape 2 courante, Inscription « Fait » avec lien de retour, rien vers l’avant', async () => {
    inscriptionsServiceMock.getAcceptancesState.mockResolvedValue({
      edition: EDITION,
      coureurStatus: 'en constitution',
      documents: DOCUMENTS,
      acceptances: ACCEPTANCES_VIERGES,
    });
    const html = await rendu();
    expect(html).toContain('Étape 2 sur 4 — en cours');
    expect(html).toContain('aria-current="step"');
    expect(html).toContain('href="/inscription"');
    expect(html).toContain('Fait');
    expect(html).not.toContain('href="/preuve"');
    expect(html).not.toContain('À venir');
  });

  it('légende et libellés : les deux cases obligatoires annoncées en texte', async () => {
    inscriptionsServiceMock.getAcceptancesState.mockResolvedValue({
      edition: EDITION,
      coureurStatus: 'en constitution',
      documents: DOCUMENTS,
      acceptances: ACCEPTANCES_VIERGES,
    });
    const html = await rendu();
    expect(html).toContain('Acceptations — les deux cases sont obligatoires');
    // Le titre vient de la base : le citer entre guillemets reste correct quel
    // que soit son libellé, là où « j’accepte décharge de bonne santé »
    // manquait son article.
    expect(html).toContain('J’ai lu et j’accepte « Décharge de bonne santé »');
    expect(html).toContain('J’ai lu et j’accepte « Règlement intérieur »');
  });

  it('horodatage des versions : déjà acceptées → date + versions décharge/règlement affichées', async () => {
    inscriptionsServiceMock.getAcceptancesState.mockResolvedValue({
      edition: EDITION,
      coureurStatus: 'en constitution',
      documents: DOCUMENTS,
      acceptances: {
        decharge: { acceptedAt: '2026-10-21T09:30:00.000Z', version: 'v1' },
        reglement: { acceptedAt: '2026-10-21T09:30:00.000Z', version: 'v2' },
      },
    });
    const html = (await rendu()).replaceAll('<!-- -->', '');
    expect(html).toContain('Déjà acceptés le');
    // Le rappel porte les versions ACCEPTÉES (v2 côté règlement ci-dessous),
    // les documents publiés affichent eux leur version courante.
    expect(html).toContain('décharge v1 · règlement v2');
    // La version n'est plus affichée sur les documents : le chevron de
    // déroulement a pris sa place. Elle reste enregistrée à l'acceptation et
    // rappelée ci-dessus (« décharge v1 · règlement v2 »).
    expect(html).not.toContain('Version v1');
    expect((html.match(/document-chevron/g) ?? []).length).toBe(2);
  });

  it('cases verrouillées tant que les documents n’ont pas été déroulés', async () => {
    inscriptionsServiceMock.getAcceptancesState.mockResolvedValue({
      edition: EDITION,
      coureurStatus: 'en constitution',
      documents: DOCUMENTS,
      acceptances: ACCEPTANCES_VIERGES,
    });
    const html = (await rendu()).replaceAll('<!-- -->', '');
    // Rendu serveur : aucun document n'a encore été ouvert, les deux cases
    // sont donc désactivées.
    expect((html.match(/disabled=""/g) ?? []).length).toBeGreaterThanOrEqual(2);
    expect((html.match(/option--verrouillee/g) ?? []).length).toBe(2);
  });

  it('le motif du verrou est ÉCRIT, pas seulement signalé par l’atténuation', async () => {
    inscriptionsServiceMock.getAcceptancesState.mockResolvedValue({
      edition: EDITION,
      coureurStatus: 'en constitution',
      documents: DOCUMENTS,
      acceptances: ACCEPTANCES_VIERGES,
    });
    const html = (await rendu()).replaceAll('<!-- -->', '');
    expect((html.match(/Déroule le document ci-dessus pour pouvoir l’accepter\./g) ?? []).length).toBe(2);
  });

  it('chaque case est reliée à son motif par aria-describedby', async () => {
    inscriptionsServiceMock.getAcceptancesState.mockResolvedValue({
      edition: EDITION,
      coureurStatus: 'en constitution',
      documents: DOCUMENTS,
      acceptances: ACCEPTANCES_VIERGES,
    });
    // Sans ce lien, un lecteur d'écran annonce « case non cochée, désactivée »
    // et rien d'autre : l'utilisateur reste bloqué sans savoir pourquoi.
    const html = await rendu();
    expect(html).toContain('acceptations-deroule-decharge');
    expect(html).toContain('acceptations-deroule-reglement');
  });

  it('pas encore inscrit : « Inscris-toi d’abord », sans fil ni cases', async () => {
    inscriptionsServiceMock.getAcceptancesState.mockResolvedValue({
      edition: EDITION,
      coureurStatus: null,
      documents: DOCUMENTS,
      acceptances: ACCEPTANCES_VIERGES,
    });
    const html = await rendu();
    expect(html).toContain('Inscris-toi d’abord');
    expect(html).not.toContain('Étapes du dossier');
    expect(html).not.toContain('type="checkbox"');
  });

  it('en validation, acceptations complètes : « Dossier en cours de validation », pas « déjà validé »', async () => {
    inscriptionsServiceMock.getAcceptancesState.mockResolvedValue({
      edition: EDITION,
      coureurStatus: 'en validation',
      documents: DOCUMENTS,
      acceptances: {
        decharge: { acceptedAt: '2026-10-21T09:30:00.000Z', version: 'v1' },
        reglement: { acceptedAt: '2026-10-21T09:30:00.000Z', version: 'v1' },
      },
    });
    const html = await rendu();
    expect(html).toContain('Dossier en cours de validation');
    expect(html).not.toContain('Dossier déjà validé');
    expect(html).not.toContain('type="checkbox"');
  });

  it('en validation, même sans acceptations : figé, aucune case (acceptations avant la preuve)', async () => {
    inscriptionsServiceMock.getAcceptancesState.mockResolvedValue({
      edition: EDITION,
      coureurStatus: 'en validation',
      documents: DOCUMENTS,
      acceptances: ACCEPTANCES_VIERGES,
    });
    const html = await rendu();
    expect(html).toContain('Dossier en cours de validation');
    expect(html).not.toContain('type="checkbox"');
  });

  it('liste d’attente : titre dédié, jamais « Dossier déjà validé », aucune case', async () => {
    inscriptionsServiceMock.getAcceptancesState.mockResolvedValue({
      edition: EDITION,
      coureurStatus: 'liste d’attente',
      documents: DOCUMENTS,
      acceptances: ACCEPTANCES_VIERGES,
    });
    const html = await rendu();
    expect(html).toContain('Inscription en liste d’attente');
    expect(html).not.toContain('Dossier déjà validé');
    expect(html).not.toContain('type="checkbox"');
  });

  it('expirée : « Inscription expirée », renvoi vers « Modifier mon inscription »', async () => {
    inscriptionsServiceMock.getAcceptancesState.mockResolvedValue({
      edition: EDITION,
      coureurStatus: 'expirée',
      documents: DOCUMENTS,
      acceptances: ACCEPTANCES_VIERGES,
    });
    const html = await rendu();
    expect(html).toContain('Inscription expirée');
    expect(html).not.toContain('Dossier déjà validé');
    expect(html).toContain('href="/inscription"');
    expect(html).not.toContain('type="checkbox"');
  });

  it('refusé : « Dossier refusé », renvoi vers « Modifier mon inscription »', async () => {
    inscriptionsServiceMock.getAcceptancesState.mockResolvedValue({
      edition: EDITION,
      coureurStatus: 'refusé',
      documents: DOCUMENTS,
      acceptances: ACCEPTANCES_VIERGES,
    });
    const html = await rendu();
    expect(html).toContain('Dossier refusé');
    expect(html).not.toContain('Dossier déjà validé');
    expect(html).toContain('href="/inscription"');
    expect(html).not.toContain('type="checkbox"');
  });

  it('inscriptions fermées : écran dédié avec la date de clôture', async () => {
    inscriptionsServiceMock.getAcceptancesState.mockResolvedValue({
      edition: { ...EDITION, registrationOpen: false },
      coureurStatus: 'en constitution',
      documents: DOCUMENTS,
      acceptances: ACCEPTANCES_VIERGES,
    });
    const html = await rendu();
    expect(html).toContain('Les inscriptions sont fermées');
    expect(html).not.toContain('type="checkbox"');
  });
});
