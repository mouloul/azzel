import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { dictionnaire } from '@azzel/shared';

import { TrailerBloc } from './trailer-bloc';

const PLAYER = { kind: 'iframe', url: 'https://www.youtube.com/embed/AbCdEf12345' } as const;

describe('TrailerBloc — libellés reçus en props (13.3.2)', () => {
  it('fr : textes historiques du poster et de la promesse de chargement', () => {
    const html = renderToStaticMarkup(
      <TrailerBloc player={PLAYER} libelles={dictionnaire('fr').vitrine.trailer} />,
    );
    expect(html).toContain('Voir la vidéo de l’édition 2026');
    expect(html).toContain(
      'La vidéo se charge uniquement quand vous cliquez : rien n’est téléchargé avant.',
    );
  });

  it('ar : poster et promesse en arabe, aucun français', () => {
    const libelles = dictionnaire('ar').vitrine.trailer;
    const html = renderToStaticMarkup(<TrailerBloc player={PLAYER} libelles={libelles} />);
    expect(html).toContain(libelles.voir);
    expect(html).toContain(libelles.chargementDiffere);
    expect(html).not.toContain('Voir la vidéo');
    expect(html).not.toContain('La vidéo se charge');
  });

  it('teaser automatique : pas de promesse sous le poster', () => {
    const libelles = dictionnaire('ar').vitrine.trailer;
    const html = renderToStaticMarkup(<TrailerBloc player={PLAYER} libelles={libelles} auto />);
    expect(html).not.toContain(libelles.chargementDiffere);
  });
});
