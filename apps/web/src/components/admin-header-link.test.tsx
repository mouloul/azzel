import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { dictionnaire } from '@azzel/shared';

// Le lien n'apparaît qu'après la lecture du rôle (effet, client) : on force
// l'état « visible » pour rendre son libellé et son href.
vi.mock('react', async (importOriginal) => {
  const reel = await importOriginal<typeof import('react')>();
  return { ...reel, useState: (() => [true, () => undefined]) as unknown as typeof reel.useState };
});

import { ADMIN_HOME_PATH } from '@/modules/iam/constants';

import { AdminHeaderLink } from './admin-header-link';

describe('AdminHeaderLink — libellé en prop (13.3.1)', () => {
  it('fr : « Administration » vers ADMIN_HOME_PATH', () => {
    const html = renderToStaticMarkup(
      <AdminHeaderLink libelle={dictionnaire('fr').chrome.administration} />,
    );
    expect(html).toContain(`href="${ADMIN_HOME_PATH}"`);
    expect(html).toContain('>Administration</a>');
  });

  it('ar : libellé arabe, href jamais préfixé par la langue', () => {
    const libelle = dictionnaire('ar').chrome.administration;
    const html = renderToStaticMarkup(<AdminHeaderLink libelle={libelle} />);
    expect(html).toContain(`>${libelle}</a>`);
    expect(html).toContain(`href="${ADMIN_HOME_PATH}"`);
    expect(html).not.toContain('/ar/');
    expect(html).not.toContain('Administration');
  });
});
