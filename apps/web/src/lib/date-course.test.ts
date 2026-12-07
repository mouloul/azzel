import { describe, expect, it } from 'vitest';

import { dateCourseAffichee } from '@/modules/inscriptions/domain';

import { dateCourseDansLaLangue } from './date-course';

describe('dateCourseDansLaLangue (13.3.2)', () => {
  it.each([
    ['2027-01-15', false],
    ['2027-03-26', false],
    ['2027-07-10', false],
    ['2027-10-10', false],
    ['2027-12-24', false],
    ['2027-03-26', true],
    ['2027-05-01', true],
    ['2027-12-31', true],
  ])('fr : identique au service pour %s (publique : %s)', (iso, publique) => {
    const date = dateCourseAffichee(iso, publique);
    expect(dateCourseDansLaLangue('fr', date)).toEqual({ libelle: date.libelle, phrase: date.phrase });
    // Le chemin « dictionnaire » redonne exactement le texte du service.
    // `iso` sert au JSON-LD de l'événement, pas à l'affichage.
    const { detail, iso: _iso, ...sansDetail } = date;
    expect(detail).toBeDefined();
    expect(dateCourseDansLaLangue('fr', date)).toEqual(sansDetail);
  });

  it('fr sans forme structurée : libellé et phrase du service tels quels', () => {
    expect(dateCourseDansLaLangue('fr', { libelle: 'x', phrase: 'y' })).toEqual({ libelle: 'x', phrase: 'y' });
  });

  it('ar, saison : libellé et phrase arabes', () => {
    expect(dateCourseDansLaLangue('ar', dateCourseAffichee('2027-04-10', false))).toEqual({
      libelle: 'ربيع 2027',
      phrase: 'في ربيع 2027',
    });
    expect(dateCourseDansLaLangue('ar', dateCourseAffichee('2027-07-10', false)).phrase).toBe('في صيف 2027');
    expect(dateCourseDansLaLangue('ar', dateCourseAffichee('2027-10-10', false)).phrase).toBe('في خريف 2027');
    expect(dateCourseDansLaLangue('ar', dateCourseAffichee('2027-01-15', false)).phrase).toBe('في شتاء 2027');
  });

  it('ar, date publique : chiffres occidentaux, pas de décalage de jour à minuit UTC', () => {
    const resultat = dateCourseDansLaLangue('ar', dateCourseAffichee('2027-03-26', true));
    expect(resultat).toEqual({ libelle: '26 مارس 2027', phrase: 'في 26 مارس 2027' });
    expect(resultat.libelle).not.toMatch(/[٠-٩]/);
  });

  it('en : saison et date publique', () => {
    expect(dateCourseDansLaLangue('en', dateCourseAffichee('2027-04-10', false))).toEqual({
      libelle: 'spring 2027',
      phrase: 'in spring 2027',
    });
    expect(dateCourseDansLaLangue('en', dateCourseAffichee('2027-03-26', true))).toEqual({
      libelle: '26 March 2027',
      phrase: 'on 26 March 2027',
    });
  });

  it('date inconnue : « prochainement » en fr, mot de la langue ailleurs, jamais de français', () => {
    const inconnue = dateCourseAffichee('pas-une-date', false);
    expect(inconnue.detail).toBeUndefined();
    expect(dateCourseDansLaLangue('fr', inconnue).phrase).toBe('prochainement');
    expect(dateCourseDansLaLangue('ar', inconnue)).toEqual({ libelle: 'قريبًا', phrase: 'قريبًا' });
    expect(dateCourseDansLaLangue('en', inconnue)).toEqual({ libelle: 'soon', phrase: 'soon' });
  });

  it('la date exacte ne figure pas dans la forme structurée tant qu’elle n’est pas publique', () => {
    expect(JSON.stringify(dateCourseAffichee('2027-03-26', false))).not.toContain('2027-03-26');
  });
});
