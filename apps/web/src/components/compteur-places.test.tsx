import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { CompteurPlaces } from './compteur-places';
import type { PlacesState } from '@/modules/inscriptions/service';

function etat(overrides: Partial<PlacesState> = {}): PlacesState {
  return { capacite: 600, restantes: 150, afficher: true, complet: false, ...overrides };
}

describe('CompteurPlaces', () => {
  it('au-dessus du seuil : rien du tout, pas même une balise vide', () => {
    expect(renderToStaticMarkup(<CompteurPlaces places={etat({ afficher: false })} />)).toBe('');
  });

  it('sous le seuil : le nombre exact et la capacité', () => {
    const html = renderToStaticMarkup(<CompteurPlaces places={etat()} />);
    expect(html).toContain('150');
    expect(html).toContain('600');
  });

  it('une seule place : accord au singulier', () => {
    const html = renderToStaticMarkup(<CompteurPlaces places={etat({ restantes: 1 })} />);
    expect(html).toContain('1 place<');
    expect(html).toContain('disponible sur 600.');
  });

  it('plusieurs places : accord au pluriel', () => {
    const html = renderToStaticMarkup(<CompteurPlaces places={etat({ restantes: 2 })} />);
    expect(html).toContain('2 places<');
    expect(html).toContain('disponibles sur 600.');
  });

  it('complet : dit que les inscriptions continuent — sinon le visiteur repart', () => {
    const html = renderToStaticMarkup(
      <CompteurPlaces places={etat({ restantes: 0, complet: true })} />,
    );
    expect(html).toContain('Complet');
    expect(html).toContain('liste d’attente');
  });
});

describe('CompteurPlaces — langues (13.3.2)', () => {
  it('ar : phrase neutre, valable pour tout nombre, chiffres occidentaux', () => {
    for (const restantes of [1, 2, 7, 150]) {
      const html = renderToStaticMarkup(
        <CompteurPlaces places={etat({ restantes })} langue="ar" />,
      );
      expect(html).toContain(`<strong>المقاعد المتاحة: ${restantes}</strong> من أصل 600.`);
    }
  });

  it('ar : complet, avec la liste d’attente', () => {
    const html = renderToStaticMarkup(
      <CompteurPlaces places={etat({ restantes: 0, complet: true })} langue="ar" />,
    );
    expect(html).toContain('<strong>مكتمل</strong>');
    expect(html).toContain('قائمة الانتظار');
    expect(html).not.toContain('Complet');
  });

  it('en : accord au singulier et au pluriel', () => {
    expect(renderToStaticMarkup(<CompteurPlaces places={etat({ restantes: 1 })} langue="en" />)).toContain(
      '<strong>1 place</strong> available out of 600.',
    );
    expect(renderToStaticMarkup(<CompteurPlaces places={etat({ restantes: 2 })} langue="en" />)).toContain(
      '<strong>2 places</strong> available out of 600.',
    );
  });

  it('sans langue : français, comme avant', () => {
    expect(renderToStaticMarkup(<CompteurPlaces places={etat({ restantes: 2 })} />)).toBe(
      renderToStaticMarkup(<CompteurPlaces places={etat({ restantes: 2 })} langue="fr" />),
    );
  });
});

