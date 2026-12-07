import { renderToReadableStream } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { TutoPaiement } from './tuto-paiement';

const COMPTES = {
  ccp: '0000000/00',
  titulaireCcp: 'TITULAIRE CCP TEST',
  baridimob: '00799999000000000000',
  titulaireBaridimob: 'TITULAIRE BARIDI TEST',
};

async function rendu(props: Parameters<typeof TutoPaiement>[0]): Promise<string> {
  const flux = await renderToReadableStream(<TutoPaiement {...props} />);
  return await new Response(flux).text();
}

/** Les ouvertures de balise <details …> du HTML rendu. */
function ouverturesDetails(html: string): string[] {
  return html.match(/<details[^>]*>/g) ?? [];
}

describe('TutoPaiement — structure', () => {
  it('section nommée, surtitre, titre et introduction', async () => {
    const html = await rendu({ comptes: COMPTES, montantDa: 3000 });
    expect(html).toContain('<section class="tuto-paiement" aria-labelledby="titre-tuto">');
    expect(html).toContain('Comment payer');
    expect(html).toMatch(/<h2 id="titre-tuto" class="tuto-paiement__titre">Le paiement pas à pas<\/h2>/);
    expect(html).toContain(
      'Deux façons de régler : depuis l’application BaridiMob, ou au guichet d’un bureau de poste. Déroule celle qui te concerne.',
    );
  });

  it('deux déroulants, repliés par défaut', async () => {
    const html = await rendu({ comptes: COMPTES, montantDa: 3000 });
    const ouvertures = ouverturesDetails(html);
    expect(ouvertures).toHaveLength(2);
    for (const ouverture of ouvertures) {
      expect(ouverture).toContain('class="tuto-canal"');
      expect(ouverture).not.toContain('open');
    }
    expect(html).toContain('Payer avec BaridiMob (virement compte à compte)');
    expect(html).toContain('Verser au guichet d’un bureau de poste (virement CCP)');
  });

  it('BaridiMob : infographie à deux compositions, lien plein écran, 9 étapes en texte', async () => {
    const html = await rendu({ comptes: COMPTES, montantDa: 3000 });
    const [, baridimob = '', guichet = ''] = html.split('<details');
    expect(baridimob).toContain(
      '<source media="(max-width: 639px)" srcSet="/charte/tuto/tuto-baridimob-mobile.svg"/>',
    );
    expect(baridimob).toMatch(/<img class="tuto-infographie" src="\/charte\/tuto\/tuto-baridimob\.svg"/);
    expect(baridimob).toContain('loading="lazy"');
    expect(baridimob).toContain('alt="Infographie : payer avec BaridiMob en 9 étapes, détaillées ci-dessous."');
    expect(baridimob).toContain('href="/charte/tuto/tuto-baridimob.svg"');
    expect(baridimob).toContain('Ouvrir l’image en grand');
    // Le texte des étapes reste disponible aux lecteurs d'écran.
    const liste = baridimob.match(/<ol class="visually-hidden">([\s\S]*?)<\/ol>/)?.[1] ?? '';
    expect((liste.match(/<li>/g) ?? []).length).toBe(9);
    expect((guichet.match(/<li class="tuto-etape">/g) ?? []).length).toBe(8);
  });

  it('numéros portés par le compteur CSS : jamais écrits dans le HTML', async () => {
    const html = await rendu({ comptes: COMPTES, montantDa: 3000 });
    expect(html).not.toMatch(/<p class="tuto-etape__texte">\s*\d+[.)]/);
    expect(html).not.toMatch(/<li class="tuto-etape">\s*\d/);
  });
});

describe('TutoPaiement — données de l’événement', () => {
  it('avec comptes et montant : RIP, titulaire, montant et compte CCP du guichet', async () => {
    const html = await rendu({ comptes: COMPTES, montantDa: 3000 });
    expect(html).toContain('À saisir dans BaridiMob');
    expect(html).toContain('<dt>RIP du bénéficiaire (étape 4)</dt><dd class="tuto-a-saisir__valeur">00799999000000000000</dd>');
    expect(html).toContain('<dt>Titulaire à vérifier (étape 5)</dt><dd class="tuto-a-saisir__valeur">TITULAIRE BARIDI TEST</dd>');
    expect(html).toContain('<dt>Montant exact (étape 6)</dt><dd class="tuto-a-saisir__valeur">3000 DA</dd>');
    expect(html).toContain('Compte CCP : 0000000/00');
    expect(html).toContain('Montant : 3000 DA');
  });

  it('sans comptes ni montant : le tutoriel reste complet, sans donnée ni valeur inventée', async () => {
    const html = await rendu({ comptes: null, montantDa: null });
    expect(ouverturesDetails(html)).toHaveLength(2);
    expect(html).not.toContain('tuto-etape__donnee');
    expect(html).not.toContain('tuto-a-saisir');
    expect(html).not.toContain('Compte CCP :');
    expect(html).toContain('tuto-baridimob.svg');
    expect(html).toContain('Saisis le numéro de compte CCP (RIP) du bénéficiaire.');
  });

  it('titulaire BaridiMob absent : repli sur le titulaire du compte CCP', async () => {
    const html = await rendu({
      comptes: { ...COMPTES, titulaireBaridimob: null },
      montantDa: null,
    });
    expect(html).toContain('<dd class="tuto-a-saisir__valeur">TITULAIRE CCP TEST</dd>');
  });

  it('un seul compte renseigné : seule la donnée correspondante apparaît', async () => {
    const html = await rendu({
      comptes: { ccp: '0000000/00', titulaireCcp: null, baridimob: null, titulaireBaridimob: null },
      montantDa: null,
    });
    expect(html).toContain('Compte CCP : 0000000/00');
    expect(html).not.toContain('RIP du bénéficiaire (étape 4)');
    expect(html).not.toContain('Titulaire à vérifier');
  });

  it('apostrophes typographiques et tutoiement dans les étapes', async () => {
    const html = await rendu({ comptes: COMPTES, montantDa: 3000 });
    expect(html).toContain('Ouvre l’application BaridiMob et connecte-toi à ton compte.');
    expect(html).toContain('Présente-toi dans un bureau de poste avec ta pièce d’identité.');
    expect(html).not.toMatch(/\w'\w/);
  });
});
