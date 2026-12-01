import { dictionnaire } from '@azzel/shared';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { AssistanceButton } from './assistance-button';

describe('AssistanceButton', () => {
  it('sans prop de libellé : français d’avant, aucune mention (écrans volontaires inchangés)', () => {
    expect(renderToStaticMarkup(<AssistanceButton phone="+213 555 010 200" />)).toBe(
      '<a class="btn-contour" href="tel:+213555010200">Appeler l’équipe</a>',
    );
  });

  it.each(['ar', 'en'] as const)('%s : libellé du dictionnaire et mention trilingue', (langue) => {
    const { assistance } = dictionnaire(langue);
    const html = renderToStaticMarkup(
      <AssistanceButton
        phone="+213 555 010 200"
        libelle={assistance.appelerEquipe}
        mention={assistance.mentionLangues}
      />,
    );
    expect(html).toContain(`>${assistance.appelerEquipe}</a>`);
    expect(html).toContain('href="tel:+213555010200"');
    expect(html).toContain(`<p class="assistance-mention">${assistance.mentionLangues}</p>`);
  });
});
