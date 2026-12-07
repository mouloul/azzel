import { dictionnaire, interpoler } from '@azzel/shared';
import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  buildLoginCodeEmailHtml,
  buildLoginCodeEmailSubject,
  buildLoginCodeEmailText,
} from '@/modules/iam/email';
import {
  NOTIFICATION_TYPES,
  buildNotificationEmail,
  type NotificationPayload,
  type NotificationType,
} from '@/modules/notifications/email-contents';

import {
  LOGO_EMAIL_PATH,
  LOGO_EMAIL_PATH_AR,
  echapperHtml,
  rendreEmail,
  type ContenuEmail,
} from './email-gabarit';

const OPTIONS = {
  assistancePhone: '+213 555 010 200',
  espaceCoureurUrl: 'https://azzel.dz/espace-coureur',
  connexionUrl: 'https://azzel.dz/connexion',
  runnersAppUrl: 'https://coureurs.azzel.dz',
};

const PAYLOADS: Record<NotificationType, NotificationPayload> = {
  inscription_recue: { prenom: 'Yani', epreuve: 'Le 28 km — 35 km' },
  dossier_valide: { prenom: 'Yani', epreuve: 'Le 28 km — 35 km' },
  dossier_refuse: { prenom: 'Yani', epreuve: 'Le 28 km — 35 km', motif: 'Reçu illisible' },
  invitation_volontaire: { nom: 'Kahina' },
  rappel_j7: { prenom: 'Yani', dateCourse: '2027-03-26' },
  rappel_preuve: { coureurId: 'c1', prenom: 'Yani', limite: '2027-03-20T22:59:00.000Z' },
  inscription_expiree: { coureurId: 'c1', prenom: 'Yani', edition: 'Édition 2027' },
};

function contenu(overrides: Partial<ContenuEmail> = {}): ContenuEmail {
  return {
    objet: 'Objet',
    apercu: 'Aperçu',
    surtitre: 'Surtitre',
    titre: 'Titre',
    salutation: 'Salut Yani,',
    blocs: [],
    ...overrides,
  };
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('gabarit email — échappement', () => {
  it('une saisie ne peut pas injecter de balises dans le HTML', () => {
    const email = rendreEmail(
      contenu({
        salutation: 'Salut <script>alert(1)</script>,',
        blocs: [{ type: 'encart', libelle: 'Motif', texte: 'reçu "flou" & <b>gras</b>' }],
      }),
    );
    expect(email.html).not.toContain('<script>');
    expect(email.html).not.toContain('<b>gras</b>');
    expect(email.html).toContain('Salut &lt;script&gt;alert(1)&lt;/script&gt;,');
    expect(email.html).toContain('reçu &quot;flou&quot; &amp; &lt;b&gt;gras&lt;/b&gt;');
    // Le texte, lui, n'est pas interprété : il garde la saisie telle quelle.
    expect(email.text).toContain('Motif : reçu "flou" & <b>gras</b>');
  });

  it('échappe les cinq caractères significatifs', () => {
    expect(echapperHtml(`&<>"'`)).toBe('&amp;&lt;&gt;&quot;&#39;');
  });
});

describe('gabarit email — structure HTML', () => {
  it('logo servi par APP_URL, en PNG (le SVG ne s’affiche ni dans Gmail ni dans Outlook)', () => {
    vi.stubEnv('APP_URL', 'https://azzel.dz');
    const { html } = rendreEmail(contenu());
    expect(LOGO_EMAIL_PATH.endsWith('.png')).toBe(true);
    expect(html).toContain(`src="https://azzel.dz${LOGO_EMAIL_PATH}"`);
    expect(html).toContain('alt="Week-end Sportif Aït Aïssi"');
  });

  it('aperçu, titre et signature présents ; téléphone cliquable', () => {
    const { html, text } = rendreEmail(
      contenu({
        apercu: 'Il reste deux étapes',
        titre: 'Inscription bien reçue',
        blocs: [{ type: 'assistance', libelle: 'Appeler l’équipe', telephone: '+213 555 010 200' }],
      }),
    );
    expect(html).toContain('Il reste deux étapes');
    expect(html).toContain('Inscription bien reçue');
    expect(html).toContain('href="tel:+213555010200"');
    expect(html).toContain('L’équipe Azzel');
    expect(text.endsWith('À bientôt,\nL’équipe Azzel')).toBe(true);
    expect(text).toContain('Appeler l’équipe : +213 555 010 200');
  });

  it('espaces insécables à la française dans le HTML, pas dans le texte', () => {
    const { html, text } = rendreEmail(
      contenu({ blocs: [{ type: 'paragraphe', texte: 'Batterie à 100 % ? Épreuve « Le 28 km » : ok' }] }),
    );
    expect(html).toContain('Batterie à 100&nbsp;%&nbsp;? Épreuve «&nbsp;Le 28 km&nbsp;»&nbsp;: ok');
    expect(text).toContain('Batterie à 100 % ? Épreuve « Le 28 km » : ok');
  });

  it('étapes numérotées dans les deux rendus', () => {
    const { html, text } = rendreEmail(
      contenu({ blocs: [{ type: 'etapes', intro: 'À faire :', items: ['Un', 'Deux'] }] }),
    );
    expect(text).toContain('À faire :\n1. Un\n2. Deux');
    expect(html).toMatch(/>1<\/div>[\s\S]*>Un<\/td>[\s\S]*>2<\/div>[\s\S]*>Deux<\/td>/);
  });
});

describe('notifications — parité texte / HTML', () => {
  it.each(NOTIFICATION_TYPES)('%s : chaque lien du texte est aussi dans le HTML', (type) => {
    const email = buildNotificationEmail(type, PAYLOADS[type], OPTIONS);
    expect(email.html.startsWith('<!doctype html>')).toBe(true);
    expect(email.html).toContain(`<title>${echapperHtml(email.subject)}</title>`);
    const liens = email.text.match(/https?:\/\/\S+/g) ?? [];
    for (const lien of liens) {
      expect(email.html, lien).toContain(`href="${echapperHtml(lien)}"`);
    }
    expect(email.text).not.toContain('undefined');
    expect(email.html).not.toContain('undefined');
  });
});

describe('code de connexion — HTML', () => {
  it('affiche le code en grand et rappelle sa durée de validité', () => {
    const html = buildLoginCodeEmailHtml('654321');
    expect(html).toContain('>654321</td>');
    expect(html).toContain('valable 10 minutes');
    expect(html).toContain('<title>Ton code de connexion Azzel</title>');
  });
});

// ---------------------------------------------------------------------------
// Story 13.5 — e-mails en arabe
// ---------------------------------------------------------------------------

const TYPES_COUREUR = NOTIFICATION_TYPES.filter((type) => type !== 'invitation_volontaire');

function textesFrancais(): string[] {
  const feuilles: string[] = [];
  const parcourir = (noeud: unknown): void => {
    if (typeof noeud === 'string') {
      feuilles.push(noeud);
    } else {
      Object.values(noeud as Record<string, unknown>).forEach(parcourir);
    }
  };
  parcourir(dictionnaire('fr').emails);
  // Les modèles à jetons sont comparés par leurs morceaux fixes ; la marque et
  // les sigles écrits à l'identique en arabe ne comptent pas comme du français.
  return feuilles
    .flatMap((texte) => interpoler(texte, {}).split(/\{\w+\}/))
    .map((texte) => texte.trim())
    .filter((texte) => /\p{L}{4,}/u.test(texte) && !/^(Azzel|CCP)$/.test(texte));
}

describe('e-mails coureurs en arabe', () => {
  it.each(TYPES_COUREUR)('%s : objet, texte et HTML en arabe, lang="ar" dir="rtl"', (type) => {
    const email = buildNotificationEmail(type, PAYLOADS[type], { ...OPTIONS, langue: 'ar' });
    for (const [nom, valeur] of [['objet', email.subject], ['texte', email.text], ['html', email.html]] as const) {
      expect(valeur, nom).toMatch(/[\u0600-\u06FF]/);
      expect(valeur, nom).not.toMatch(/[\u0660-\u0669]/);
    }
    expect(email.html).toContain('<html lang="ar" dir="rtl">');
    expect(email.html).toContain(`src="${echapperHtml(`http://localhost:3000${LOGO_EMAIL_PATH_AR}`)}"`);
    expect(email.html).toContain('alt="تظاهرة آيت عيسي الرياضية"');
    expect(email.html).toContain('قرية آيت عيسي، ياكوران');
    expect(email.html).toContain('text-align:right;');
    expect(email.html).toContain('<td class="az-carte" dir="rtl"');
    // Bouton : jamais de tableau flottant (align="right"), le lien de secours venait s’y coller.
    expect(email.html).not.toContain('align="right"');
    expect(email.html).toContain('Tahoma, Arial');
    expect(email.html).not.toContain('letter-spacing:0.28em');
    expect(email.html).not.toContain('undefined');
    expect(email.text).not.toContain('undefined');
  });

  it.each(TYPES_COUREUR)('%s : aucun fragment français du dictionnaire fr', (type) => {
    const email = buildNotificationEmail(type, PAYLOADS[type], { ...OPTIONS, langue: 'ar' });
    const ensemble = `${email.subject}\n${email.text}\n${email.html}`;
    // Le motif de refus et l'épreuve de la charge utile restent tels que saisis.
    const sansSaisie = ensemble.replaceAll('Reçu illisible', '').replaceAll('Le 28 km — 35 km', '');
    const fautifs = textesFrancais().filter((fragment) => sansSaisie.includes(fragment));
    expect(fautifs).toEqual([]);
  });

  it('isole prénom, chiffres et téléphone, et garde les chiffres occidentaux', () => {
    const rappel = buildNotificationEmail('rappel_preuve', PAYLOADS.rappel_preuve, {
      ...OPTIONS,
      langue: 'ar',
    });
    expect(rappel.html).toContain('<bdi>Yani</bdi>');
    expect(rappel.html).toContain('<span dir="ltr">20</span>');
    expect(rappel.html).toContain('<span dir="ltr">2027</span>');
    expect(rappel.html).toContain('<span dir="ltr">23:59</span>');
    expect(rappel.html).toContain('<span dir="ltr"><a href="tel:+213555010200"');
    expect(rappel.html).toContain('<span dir="ltr"><a href="https://azzel.dz/espace-coureur"');
    expect(rappel.html).toContain('border-right:4px solid');
    expect(rappel.html).not.toContain('border-left:4px solid');
    expect(rappel.html).not.toContain('&nbsp;:');
    const j7 = buildNotificationEmail('rappel_j7', PAYLOADS.rappel_j7, { ...OPTIONS, langue: 'ar' });
    expect(j7.html).toContain('<span dir="ltr">26</span> مارس <span dir="ltr">2027</span>');
  });

  it('traduit le nom de l’épreuve par son slug, et garde le nom saisi à défaut', () => {
    const avecSlug = buildNotificationEmail(
      'dossier_valide',
      { prenom: 'Yani', epreuve: 'Le 28 km', epreuveSlug: 'longue' },
      { ...OPTIONS, langue: 'ar' },
    );
    expect(avecSlug.html).toContain(dictionnaire('ar').accueil.epreuves.nomLongue);
    expect(avecSlug.html).not.toContain('Le 28 km');
    const sansSlug = buildNotificationEmail('dossier_valide', PAYLOADS.dossier_valide, {
      ...OPTIONS,
      langue: 'ar',
    });
    expect(sansSlug.html).toContain('Le 28 km — 35 km');
  });

  it('le français n’emploie ni dir ni police arabe, et l’anglais rend le français', () => {
    const fr = buildNotificationEmail('dossier_valide', PAYLOADS.dossier_valide, OPTIONS);
    expect(fr.html).toContain('<html lang="fr">');
    expect(fr.html).not.toContain('dir=');
    expect(fr.html).not.toContain('Tahoma');
    expect(fr.html).toContain(`src="${echapperHtml(`http://localhost:3000${LOGO_EMAIL_PATH}`)}"`);
    const en = buildNotificationEmail('dossier_valide', PAYLOADS.dossier_valide, {
      ...OPTIONS,
      langue: 'en',
    });
    expect(en).toEqual(fr);
  });

  it('l’invitation des volontaires reste en français quelle que soit la langue', () => {
    const fr = buildNotificationEmail('invitation_volontaire', PAYLOADS.invitation_volontaire, OPTIONS);
    const ar = buildNotificationEmail('invitation_volontaire', PAYLOADS.invitation_volontaire, {
      ...OPTIONS,
      langue: 'ar',
    });
    expect(ar).toEqual(fr);
  });

  it('code de connexion en arabe : objet, texte et HTML, code en chiffres occidentaux de gauche à droite', () => {
    expect(buildLoginCodeEmailSubject('ar')).toMatch(/[\u0600-\u06FF]/);
    expect(buildLoginCodeEmailSubject('ar')).not.toBe(buildLoginCodeEmailSubject('fr'));
    const texte = buildLoginCodeEmailText('654321', 'ar');
    expect(texte).toMatch(/[\u0600-\u06FF]/);
    expect(texte).toContain('654321');
    expect(texte).toContain('10');
    const html = buildLoginCodeEmailHtml('654321', 'ar');
    expect(html).toContain('<html lang="ar" dir="rtl">');
    expect(html).toContain('dir="ltr" bgcolor');
    expect(html).toContain('>654321</td>');
    expect(html).not.toContain('Saisis ce code');
    expect(html).not.toContain('Salut');
    expect(html).not.toMatch(/[\u0660-\u0669]/);
  });
});
