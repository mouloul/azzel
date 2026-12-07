import { dictionnaire, type ChecklistEtat } from '@azzel/shared';
import { describe, expect, it } from 'vitest';

import { AGE_CATEGORY_LABELS, COUREUR_STATUSES, statutAffiche } from '@/modules/inscriptions/domain';
import {
  ACTION_MODIFIER_INSCRIPTION,
  CHECKLIST_PREUVE_INDISPONIBLE,
  CHECKLIST_VALIDATION_APRES_PREUVE,
  CHECKLIST_VALIDATION_EN_ATTENTE,
  CHECKLIST_VALIDATION_EXPIREE,
  type ChecklistPiece,
} from '@/modules/inscriptions/service';

import { categorieDansLaLangue, codeEtatPiece, etatPiece, libelleAction, libellePiece, statutDansLaLangue } from './checklist-view';

// Story 13.4.4 — la checklist se lit par codes : le français du dictionnaire
// reste celui que produit le service, et l'arabe ne dépend d'aucune chaîne.

const FR = dictionnaire('fr').checklist;
const CODES: ChecklistEtat[] = ['fait', 'refuse', 'expiree', 'en-attente-validation', 'apres-preuve', 'indisponible', 'a-faire'];

function piece(extra: Partial<ChecklistPiece>): ChecklistPiece {
  return { id: 'validation', libelle: 'Dossier validé', fait: false, ...extra };
}

describe('dictionnaire fr = textes du service', () => {
  it('états, note d’expiration et action « Modifier mon inscription »', () => {
    expect(FR.etats.enAttenteValidation).toBe(CHECKLIST_VALIDATION_EN_ATTENTE);
    expect(FR.etats.apresPreuve).toBe(CHECKLIST_VALIDATION_APRES_PREUVE);
    expect(FR.etats.indisponible).toBe(CHECKLIST_PREUVE_INDISPONIBLE);
    expect(FR.noteExpiree).toBe(CHECKLIST_VALIDATION_EXPIREE);
    expect(FR.actions.modifier).toBe(ACTION_MODIFIER_INSCRIPTION);
  });

  it('statuts : libellé du dictionnaire = statutAffiche, dans les trois langues pour chaque statut', () => {
    for (const statut of COUREUR_STATUSES) {
      expect(statutDansLaLangue(statut, 'fr')).toEqual(statutAffiche(statut));
      for (const langue of ['ar', 'en'] as const) {
        const lu = statutDansLaLangue(statut, langue);
        expect(lu.pastille).toBe(statutAffiche(statut).pastille);
        expect(lu.libelle).not.toBe('');
        expect(lu.libelle).not.toBe(statut);
      }
    }
  });
});

describe('états par code', () => {
  it.each(CODES)('code « %s » : libellé non vide dans chaque langue, arabe sans le français', (code) => {
    const fr = etatPiece(piece({ etat: code }), 'fr');
    const ar = etatPiece(piece({ etat: code }), 'ar');
    const en = etatPiece(piece({ etat: code }), 'en');
    expect(fr.texte).not.toBe('');
    expect(ar.texte).not.toBe('');
    expect(ar.texte).not.toBe(fr.texte);
    expect(en.texte).not.toBe(fr.texte);
  });

  it('expirée : le code suffit, sans texte du service', () => {
    const ar = etatPiece(piece({ etat: 'expiree' }), 'ar');
    expect(ar.classe).toBe('checklist-etat checklist-etat--expire');
    expect(ar.note).toBe(dictionnaire('ar').checklist.noteExpiree);
  });

  it('une pièce sans code (ancien serveur) donne le même état que le code correspondant', () => {
    const anciennes: [Partial<ChecklistPiece>, ChecklistEtat][] = [
      [{ fait: true }, 'fait'],
      [{ motifRefus: 'reçu illisible' }, 'refuse'],
      [{ texteSecondaire: CHECKLIST_VALIDATION_EXPIREE }, 'expiree'],
      [{ texteSecondaire: CHECKLIST_VALIDATION_EN_ATTENTE }, 'en-attente-validation'],
      [{ texteSecondaire: CHECKLIST_VALIDATION_APRES_PREUVE }, 'apres-preuve'],
      [{ texteSecondaire: CHECKLIST_PREUVE_INDISPONIBLE }, 'indisponible'],
      [{}, 'a-faire'],
    ];
    for (const [extra, code] of anciennes) {
      expect(codeEtatPiece(piece(extra))).toBe(code);
      expect(etatPiece(piece(extra), 'ar')).toEqual(etatPiece(piece({ etat: code }), 'ar'));
      expect(etatPiece(piece(extra), 'fr')).toEqual(etatPiece(piece({ etat: code }), 'fr'));
    }
  });
});

describe('catégories d’âge', () => {
  it('chaque libellé de AGE_CATEGORY_LABELS se résout en ar et en en, sans repli sur le français', () => {
    for (const libelle of Object.values(AGE_CATEGORY_LABELS)) {
      for (const langue of ['ar', 'en'] as const) {
        const traduit = categorieDansLaLangue(libelle, langue);
        expect(traduit, `${langue}:${libelle}`).not.toBeNull();
        expect(traduit, `${langue}:${libelle}`).not.toBe(libelle);
        expect(traduit).not.toMatch(/\bans\b/);
      }
    }
    expect(categorieDansLaLangue('inconnue', 'ar')).toBeNull();
  });
});

describe('libellés de pièce et d’action', () => {
  it('pièce : libellé du service en fr, du dictionnaire ailleurs', () => {
    const email = piece({ id: 'email', libelle: 'Email vérifié' });
    expect(libellePiece(email, 'fr')).toBe('Email vérifié');
    expect(libellePiece(email, 'ar')).toBe(dictionnaire('ar').checklist.pieces.email);
  });

  it('action : par code hors fr (avec l’édition), texte du service en fr ou sans code', () => {
    const inscrire = piece({ actionLabel: 'M’inscrire à l’édition 2027', actionCode: 'inscrire' });
    expect(libelleAction(inscrire, 'fr', '2027')).toBe('M’inscrire à l’édition 2027');
    expect(libelleAction(inscrire, 'ar', '2027')).toBe('التسجيل في نسخة 2027');
    expect(libelleAction(piece({ actionLabel: 'Texte' }), 'ar', '2027')).toBe('Texte');
    expect(libelleAction(piece({}), 'ar', '2027')).toBeUndefined();
  });
});
