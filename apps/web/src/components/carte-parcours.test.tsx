import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { CarteParcours } from './carte-parcours';

describe('carte du parcours — sens de lecture (story 13.2)', () => {
  it('le cadre de la carte est de gauche à droite (dir="ltr"), même sous /ar', () => {
    const html = renderToStaticMarkup(
      <CarteParcours nomEpreuve="La Grande Boucle" slug="longue" version={1} />,
    );
    expect(html).toMatch(/<div[^>]*class="aa-carte__cadre"[^>]*dir="ltr"/);
  });
});
