import { dictionnaire } from '@azzel/shared';
import { renderToReadableStream } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { fragmentsFrancaisPresents } from '@/test/textes-interface';

import { FilEtapes, etapesAcceptations, etapesInscription, etapesPreuve } from './fil-etapes';

// Story 13.4.3 — fil d'étapes localisé ; défaut français inchangé.

async function rendu(etapes: ReturnType<typeof etapesPreuve>, langue?: 'fr' | 'ar' | 'en'): Promise<string> {
  const flux = await renderToReadableStream(<FilEtapes etapes={etapes} langue={langue} />);
  return await new Response(flux).text();
}

describe('FilEtapes — langue (story 13.4.3)', () => {
  it('ar : libellés, états et aria-label arabes, liens /ar/…, aucun fragment français', async () => {
    const html = await rendu(etapesPreuve('en constitution', false, 'ar'), 'ar');
    const t = dictionnaire('ar').filEtapes;
    expect(html).toContain(`aria-label="${t.aria}"`);
    expect(html).toContain(t.etapes.paiement);
    expect(html).toContain(t.aFaire);
    expect(html).toContain('الخطوة 3 من 4 — قيد التنفيذ');
    expect(html).toContain('href="/ar/inscription"');
    expect(html).toContain('href="/ar/acceptations"');
    expect(fragmentsFrancaisPresents(html, dictionnaire('fr').filEtapes)).toEqual([]);
    // Garde non vide : la version française contient bien ces fragments.
    const fr = await rendu(etapesPreuve('en constitution', false));
    expect(fragmentsFrancaisPresents(fr, dictionnaire('fr').filEtapes).length).toBeGreaterThan(3);
  });

  it('fr par défaut : identique à avant', async () => {
    const html = await rendu(etapesAcceptations('en constitution'));
    expect(html).toContain('aria-label="Étapes du dossier"');
    expect(html).toContain('Étape 2 sur 4 — en cours');
    expect(html).toContain('href="/inscription"');
    expect(etapesInscription(null)[0]?.libelle).toBe('Inscription');
  });

  it('en validation sous ar : libellés arabes, aucun lien', async () => {
    const html = await rendu(etapesPreuve('en validation', true, 'ar'), 'ar');
    expect(html).not.toContain('href=');
    expect(html).toContain(dictionnaire('ar').filEtapes.etapes.validation);
  });
});
