import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { dictionnaire, libelleErreur, libelleRegle, interpoler } from '@azzel/shared';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/observabilite', () => ({ signalerErreurInattendue: () => undefined }));

import { MAX_CODE_ATTEMPTS } from '@/modules/iam/constants';
import {
  AppRoleMisconfiguredError,
  CodeExhaustedError,
  DbUnavailableError,
  EmailInvalidError,
  EmailSendError,
  ForbiddenError,
  InvalidCodeError,
  IpHashSaltMissingError,
  LangueInvalideError,
  RateLimitedError,
  UnauthenticatedError,
  toApiError as toIamApiError,
} from '@/modules/iam/errors';
import {
  AGE_CATEGORY_LABELS,
  BORNES_REGLAGES,
  GENRE_LABELS,
  MESSAGES_REGLES_FR,
  checkInscriptionInput,
  fieldErrorsFromRules,
  validateInscriptionInput,
  type InscriptionFormInput,
} from '@/modules/inscriptions/domain';
import {
  AcceptationsManquantesError,
  BothAcceptancesRequiredError,
  DocumentsMissingError,
  NoCoureurError,
  NoEditionError,
  NumeroTransactionDejaUtiliseError,
  NumeroTransactionInvalideError,
  PreuveIdenticalRefusedError,
  ProofFormatError,
  ProofTooLargeError,
  toAcceptancesApiError,
  toPreuveApiError,
  BodyTooLargeError,
  DossierAReprendreError,
  DossierEnValidationError,
  DossierListeAttenteError,
  DossierValidatedError,
  InvalidBodyError,
  InvalidFieldsError,
  RegistrationClosedError,
  toApiError as toInscriptionsApiError,
} from '@/modules/inscriptions/errors';

import { erreurAffichee, messagesChampsServeur } from './erreur-affichee';

const FR = dictionnaire('fr');
const AR = dictionnaire('ar');

const ERREURS_IAM = [
  new RateLimitedError(42),
  new EmailInvalidError(),
  new InvalidCodeError(),
  new CodeExhaustedError(),
  new ForbiddenError(),
  new UnauthenticatedError(),
  new DbUnavailableError(),
  new AppRoleMisconfiguredError('postgres'),
  new IpHashSaltMissingError(),
  new EmailSendError(),
  new LangueInvalideError(),
  new Error('inattendue'),
].map((erreur) => toIamApiError(erreur).envelope.error);

const ERREURS_INSCRIPTIONS = [
  new InvalidFieldsError({}),
  new RegistrationClosedError(new Date('2027-03-16T22:59:59.000Z')),
  new DossierValidatedError(),
  new DossierEnValidationError(),
  new DossierListeAttenteError(),
  new DossierAReprendreError('refusé'),
  new InvalidBodyError(),
  new BodyTooLargeError(),
  new UnauthenticatedError(),
  new DbUnavailableError(),
  new Error('inattendue'),
].map((erreur) => toInscriptionsApiError(erreur).envelope.error);

/** Codes que seule l'interface produit (réponse absente ou illisible). */
const CODES_INTERFACE = ['iam.network_error', 'inscriptions.network_error'];

function codesDuDictionnaire(prefixe: 'iam' | 'inscriptions'): string[] {
  return Object.keys(FR.erreurs[prefixe]).map((nom) => `${prefixe}.${nom}`);
}

/**
 * Codes émis par un module d'erreurs, extraits de SON CODE SOURCE : littéraux
 * `'<préfixe>.nom'` et modèles `${config.prefix}.nom` (préfixe du mapper partagé).
 * Un nouveau code émis sans clé de dictionnaire fait échouer la parité.
 */
function codesEmisParLeSource(chemin: string, prefixe: string): string[] {
  const source = readFileSync(fileURLToPath(new URL(chemin, import.meta.url)), 'utf8');
  const litteraux = [...source.matchAll(new RegExp(`'${prefixe}\\.(\\w+)'`, 'g'))].map((m) => m[1]);
  const modeles = [...source.matchAll(/\$\{config\.prefix\}\.(\w+)/g)].map((m) => m[1]);
  return [...new Set([...litteraux, ...modeles])].map((nom) => `${prefixe}.${nom}`).sort();
}

describe('erreurs — parité codes émis ↔ clés du dictionnaire', () => {
  it('iam : codes extraits du source = clés du dictionnaire (hors codes d’interface)', () => {
    const emis = codesEmisParLeSource('../modules/iam/errors.ts', 'iam');
    expect(emis.length).toBeGreaterThanOrEqual(11);
    const cles = codesDuDictionnaire('iam').filter((code) => !CODES_INTERFACE.includes(code));
    expect(cles.sort()).toEqual(emis);
    // Les instances exercées plus bas sont bien des codes du source.
    for (const erreur of ERREURS_IAM) expect(emis).toContain(erreur.code);
  });

  it('inscriptions : codes extraits du source = clés du dictionnaire (hors codes d’interface)', () => {
    const emis = codesEmisParLeSource('../modules/inscriptions/errors.ts', 'inscriptions');
    expect(emis.length).toBeGreaterThanOrEqual(11);
    const cles = codesDuDictionnaire('inscriptions').filter(
      (code) => !CODES_INTERFACE.includes(code),
    );
    expect(cles.sort()).toEqual(emis);
    for (const erreur of ERREURS_INSCRIPTIONS) expect(emis).toContain(erreur.code);
  });

  it('le nombre de tentatives écrit en toutes lettres suit MAX_CODE_ATTEMPTS', () => {
    const mots = {
      fr: { 3: 'Trois', 4: 'Quatre', 5: 'Cinq', 6: 'Six', 10: 'Dix' },
      ar: { 3: 'ثلاث', 4: 'أربع', 5: 'خمس', 6: 'ست', 10: 'عشر' },
      en: { 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six', 10: 'Ten' },
    } as const;
    for (const langue of ['fr', 'ar', 'en'] as const) {
      const mot = (mots[langue] as Record<number, string>)[MAX_CODE_ATTEMPTS];
      expect(mot, `MAX_CODE_ATTEMPTS=${MAX_CODE_ATTEMPTS} sans mot ${langue} dans ce test`).toBeDefined();
      expect(dictionnaire(langue).erreurs.iam.code_exhausted.message, langue).toContain(mot);
    }
  });

  it('fr : le dictionnaire reprend mot pour mot les chaînes du serveur', () => {
    for (const erreur of [...ERREURS_IAM, ...ERREURS_INSCRIPTIONS]) {
      const libelle = libelleErreur(FR.erreurs, erreur.code, { date: '16 mars 2027' });
      const attendu =
        erreur.code === 'inscriptions.dossier_a_reprendre'
          ? { message: 'Ton dossier a été refusé : il doit d’abord être repris.' }
          : { message: erreur.message };
      expect(libelle.message, erreur.code).toBe(attendu.message);
      expect(libelle.action, erreur.code).toBe(erreur.action);
    }
  });

  it('chaque libellé ar et en existe pour chaque code émis, avec message et action non vides', () => {
    for (const langue of ['ar', 'en'] as const) {
      for (const erreur of [...ERREURS_IAM, ...ERREURS_INSCRIPTIONS]) {
        const libelle = libelleErreur(dictionnaire(langue).erreurs, erreur.code, { date: 'X' });
        expect(libelle.message, `${langue}:${erreur.code}`).not.toBe('');
        expect(libelle.action, `${langue}:${erreur.code}`).not.toBe('');
      }
    }
  });
});

describe('erreurs — règles des champs', () => {
  it('MESSAGES_REGLES_FR (domaine) = erreurs.champs du dictionnaire français', () => {
    expect(MESSAGES_REGLES_FR).toEqual(FR.erreurs.champs);
  });

  it('libellés historiques du domaine = dictionnaire français (genres, catégories, bornes)', () => {
    expect(GENRE_LABELS).toEqual({ F: FR.inscription.form.identite.femme, H: FR.inscription.form.identite.homme });
    expect(AGE_CATEGORY_LABELS).toEqual(FR.inscription.form.categories);
    const bornes = BORNES_REGLAGES.delaiPreuveHeures;
    expect(bornes?.message).toBe(
      interpoler(FR.erreurs.champs.delaiPreuveHeures.bornes, { min: bornes?.min ?? 0, max: bornes?.max ?? 0 }),
    );
  });

  it('fr : les messages issus des règles sont ceux d’avant', () => {
    const vide: InscriptionFormInput = {
      epreuve: '', prenom: '', nom: '', telephone: '', contactUrgenceNom: '',
      contactUrgenceTelephone: '', dateNaissance: '', tailleTshirt: '', genre: '',
      wilaya: '', pays: '', hebergement: '',
    };
    const erreurs = validateInscriptionInput(vide, ['longue'], '2027-03-26');
    expect(erreurs.prenom).toBe('Ton prénom est obligatoire.');
    expect(erreurs.epreuve).toBe('Choisis ton épreuve.');
    expect(
      validateInscriptionInput({ ...vide, epreuve: 'x' }, ['longue', 'moyenne', 'courte'], '2027-03-26').epreuve,
    ).toBe('Épreuve inconnue : choisis longue, moyenne ou courte.');
    expect(
      validateInscriptionInput({ ...vide, prenom: 'a'.repeat(81) }, [], '2027-03-26').prenom,
    ).toBe('80 caractères maximum pour le prénom.');
    expect(fieldErrorsFromRules(checkInscriptionInput(vide, [], '2027-03-26')).epreuve).toBe(
      'Choisis ton épreuve.',
    );
  });
});

describe('erreurs — matrice d’entrées/sorties (story 13.4.2)', () => {
  it('code invalide sous ar : message et action arabes du dictionnaire', () => {
    const payload = { version: 1, error: { code: 'iam.code_invalid', message: 'Code erroné ou expiré.', action: 'Vérifiez…' } };
    const libelle = erreurAffichee(payload, { textes: { iam: AR.erreurs.iam }, langue: 'ar', reseau: 'iam.network_error' });
    expect(libelle).toEqual(AR.erreurs.iam.code_invalid);
    expect(libelle.message).not.toContain('Code erroné');
  });

  it('code inconnu sous ar : repli générique arabe, jamais le message du serveur', () => {
    const payload = { error: { code: 'iam.zzz', message: 'Message français du serveur.', action: 'Action française.' } };
    const libelle = erreurAffichee(payload, { textes: { iam: AR.erreurs.iam }, langue: 'ar', reseau: 'iam.network_error' });
    expect(libelle).toEqual(AR.erreurs.iam.internal_error);
  });

  it('réponse illisible sous ar : erreur réseau arabe ; en fr : celle d’avant', () => {
    expect(erreurAffichee(null, { textes: { iam: AR.erreurs.iam }, langue: 'ar', reseau: 'iam.network_error' })).toEqual(
      AR.erreurs.iam.network_error,
    );
    expect(erreurAffichee(null, { textes: { iam: FR.erreurs.iam }, langue: 'fr', reseau: 'iam.network_error' })).toEqual({
      message: 'Connexion au serveur impossible.',
      action: 'Vérifiez votre connexion puis réessayez.',
    });
  });

  it('connexion fr : le message du serveur reste affiché tel quel', () => {
    const payload = { error: { code: 'iam.code_invalid', message: 'Message serveur.', action: 'Action serveur.' } };
    expect(erreurAffichee(payload, { textes: { iam: FR.erreurs.iam }, langue: 'fr', reseau: 'iam.network_error' })).toEqual({
      message: 'Message serveur.',
      action: 'Action serveur.',
    });
  });

  it('clôture sous ar : la date est interpolée', () => {
    const payload = { error: { code: 'inscriptions.closed', message: 'x', action: 'y' } };
    const libelle = erreurAffichee(payload, {
      textes: { iam: AR.erreurs.iam, inscriptions: AR.erreurs.inscriptions },
      langue: 'ar',
      reseau: 'inscriptions.network_error',
      valeurs: { date: '16 مارس 2027' },
    });
    expect(libelle.message).toContain('16 مارس 2027');
    expect(libelle.message).not.toContain('{date}');
  });

  it('champ invalide sous ar : fields.telephone, règle format → message arabe', () => {
    const fields = {
      telephone: 'Ce numéro de téléphone ne semble pas valide.',
      regles: { telephone: { regle: 'format' } },
    };
    const messages = messagesChampsServeur(fields, AR.erreurs.champs, 'ar', ['telephone']);
    expect(messages.telephone).toBe(AR.erreurs.champs.telephone.format);
  });

  it('champ sans règle : message du serveur en fr, repli arabe sous ar', () => {
    const fields = { prenom: 'Ton prénom est obligatoire.' };
    expect(messagesChampsServeur(fields, FR.erreurs.champs, 'fr', ['prenom']).prenom).toBe(
      'Ton prénom est obligatoire.',
    );
    expect(messagesChampsServeur(fields, AR.erreurs.champs, 'ar', ['prenom']).prenom).toBe(
      AR.erreurs.champs.repli,
    );
  });

  it('délai entre bornes : {min} et {max} interpolés en chiffres occidentaux', () => {
    const message = libelleRegle(AR.erreurs.champs, 'delaiPreuveHeures', 'bornes', { min: 1, max: 720 });
    expect(message).toContain('1');
    expect(message).toContain('720');
    expect(message).not.toMatch(/[٠-٩]|\{/);
    expect(libelleRegle(FR.erreurs.champs, 'delaiPreuveHeures', 'bornes', { min: 1, max: 720 })).toBe(
      'Indique un délai entre 1 et 720 heures (30 jours).',
    );
  });

  it('liste d’épreuves : conjonction de la langue', () => {
    expect(libelleRegle(AR.erreurs.champs, 'epreuve', 'inconnue', { liste: 'a,b,c' })).toBe(
      'سباق غير معروف: اختر a, b أو c.',
    );
  });

  it('libelleErreur : jamais de message vide, même avec le seul groupe iam', () => {
    for (const code of ['zzz.foo', 'inscriptions.zzz', 'sansprefixe', 'iam.zzz']) {
      for (const langue of ['fr', 'ar', 'en'] as const) {
        const libelle = libelleErreur({ iam: dictionnaire(langue).erreurs.iam }, code);
        expect(libelle.message, `${langue}:${code}`).not.toBe('');
        expect(libelle.action, `${langue}:${code}`).not.toBe('');
        expect(libelle).toEqual(dictionnaire(langue).erreurs.iam.internal_error);
      }
    }
  });

  it('épreuve inconnue : liste des slugs en fr, message sans liste hors fr', () => {
    const params = { liste: 'longue,moyenne' };
    expect(libelleRegle(FR.erreurs.champs, 'epreuve', 'inconnue', params, 'fr')).toBe(
      'Épreuve inconnue : choisis longue ou moyenne.',
    );
    for (const langue of ['ar', 'en'] as const) {
      const message = libelleRegle(dictionnaire(langue).erreurs.champs, 'epreuve', 'inconnue', params, langue);
      expect(message).not.toContain('longue');
      expect(message).not.toContain('{');
    }
  });

  it('InvalidFieldsError : les règles voyagent à côté des messages', () => {
    const erreur = new InvalidFieldsError({ telephone: 'm' }, { telephone: { regle: 'format' } });
    const api = toInscriptionsApiError(erreur);
    expect(api.fields).toEqual({ telephone: 'm' });
    expect(api.regles).toEqual({ telephone: { regle: 'format' } });
  });
});

// Story 13.4.3 — codes `acceptances.*` et `preuve.*`.
const ERREURS_ACCEPTANCES = [
  new BothAcceptancesRequiredError(),
  new NoCoureurError(),
  new DocumentsMissingError(),
  new InvalidBodyError(),
  new BodyTooLargeError(),
  new UnauthenticatedError(),
  new DbUnavailableError(),
  new Error('inattendue'),
].map((erreur) => toAcceptancesApiError(erreur).envelope.error);

const ERREURS_PREUVE = [
  new ProofFormatError(),
  new NumeroTransactionInvalideError({ numeroTransaction: 'x' }),
  new NumeroTransactionDejaUtiliseError(),
  new PreuveIdenticalRefusedError(),
  new AcceptationsManquantesError(),
  new ProofTooLargeError(500 * 1024),
  new NoCoureurError(),
  new NoEditionError(),
  new InvalidBodyError(),
  new BodyTooLargeError(),
  new UnauthenticatedError(),
  new DbUnavailableError(),
  new Error('inattendue'),
].map((erreur) => toPreuveApiError(erreur).envelope.error);

const CODES_INTERFACE_PREUVE = ['acceptances.network_error', 'acceptances.timeout', 'preuve.network_error', 'preuve.timeout'];

describe('erreurs — acceptations et preuve (story 13.4.3)', () => {
  it.each([
    ['acceptances', ERREURS_ACCEPTANCES],
    ['preuve', ERREURS_PREUVE],
  ] as const)('%s : codes extraits du source = clés du dictionnaire (hors codes d’interface)', (prefixe, erreurs) => {
    const emis = codesEmisParLeSource('../modules/inscriptions/errors.ts', prefixe);
    expect(emis.length).toBeGreaterThanOrEqual(8);
    const cles = Object.keys(FR.erreurs[prefixe])
      .map((nom) => `${prefixe}.${nom}`)
      .filter((code) => !CODES_INTERFACE_PREUVE.includes(code));
    expect(cles.sort()).toEqual(emis);
    for (const erreur of erreurs) {
      const code = erreur.code;
      const connu = emis.includes(code) || code.startsWith('inscriptions.');
      expect(connu, code).toBe(true);
    }
  });

  it('fr : le dictionnaire reprend mot pour mot les chaînes du serveur', () => {
    const valeurs = { formats: 'JPEG, PNG, WebP ou PDF', taille: '500 Ko', max: '300 Ko' };
    for (const erreur of [...ERREURS_ACCEPTANCES, ...ERREURS_PREUVE]) {
      if (erreur.code.startsWith('inscriptions.')) continue;
      const libelle = libelleErreur(FR.erreurs, erreur.code, valeurs);
      expect(libelle.message, erreur.code).toBe(erreur.message);
      expect(libelle.action, erreur.code).toBe(erreur.action);
    }
  });

  it('ar et en : chaque code émis a un libellé non vide', () => {
    for (const langue of ['ar', 'en'] as const) {
      for (const erreur of [...ERREURS_ACCEPTANCES, ...ERREURS_PREUVE]) {
        const libelle = libelleErreur(dictionnaire(langue).erreurs, erreur.code, { date: 'X' });
        expect(libelle.message, `${langue}:${erreur.code}`).not.toBe('');
        expect(libelle.action, `${langue}:${erreur.code}`).not.toBe('');
      }
    }
  });

  it('numéro de transaction invalide sous ar : message arabe', () => {
    const libelle = libelleErreur(AR.erreurs, 'preuve.numero_transaction_invalide');
    expect(libelle.message).toBe(AR.erreurs.preuve.numero_transaction_invalide.message);
    expect(libelle.message).toMatch(/[؀-ۿ]/);
    expect(libelle.message).not.toBe(FR.erreurs.preuve.numero_transaction_invalide.message);
  });

  it('too_large sous ar : taille et plafond interpolés en chiffres occidentaux', () => {
    const libelle = libelleErreur(AR.erreurs, 'preuve.too_large', { taille: '500 كيلوبايت', max: '300 كيلوبايت' });
    expect(libelle.message).toContain('500 كيلوبايت');
    expect(libelle.message).toContain('300 كيلوبايت');
    expect(libelle.message).not.toContain('{');
  });

  it('numéro de transaction : messages du module = dictionnaire fr, règle portée', async () => {
    const { normaliserNumeroTransaction, NUMERO_TRANSACTION_MIN, NUMERO_TRANSACTION_MAX } = await import(
      '@/modules/inscriptions/numero-transaction'
    );
    const vide = normaliserNumeroTransaction('');
    expect(vide).toMatchObject({ ok: false, regle: 'obligatoire' });
    expect(vide.ok ? '' : vide.message).toBe(FR.preuve.form.numero.erreurObligatoire);
    const court = normaliserNumeroTransaction('AB');
    expect(court).toMatchObject({ ok: false, regle: 'format' });
    expect(court.ok ? '' : court.message).toBe(
      interpoler(FR.preuve.form.numero.erreurFormat, { min: NUMERO_TRANSACTION_MIN, max: NUMERO_TRANSACTION_MAX }),
    );
  });
});
