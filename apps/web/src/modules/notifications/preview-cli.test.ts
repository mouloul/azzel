import { afterEach, describe, expect, it } from 'vitest';

import { construireApercus, lireSmtpApercu } from './preview-cli';

describe('preview-cli — prévisualisation des e-mails (13.5.2)', () => {
  afterEach(() => {
    delete process.env.PREVIEW_SMTP_URL;
  });

  it('construit 28 messages : 6 notifications + code de connexion, en fr, ar, en puis ta', () => {
    const messages = construireApercus();
    expect(messages).toHaveLength(28);
    const arabes = messages.filter((m) => m.to === 'apercu-ar@azzel.test');
    const francais = messages.filter((m) => m.to === 'apercu-fr@azzel.test');
    const anglais = messages.filter((m) => m.to === 'apercu-en@azzel.test');
    const amazighs = messages.filter((m) => m.to === 'apercu-ta@azzel.test');
    expect(arabes).toHaveLength(7);
    expect(francais).toHaveLength(7);
    expect(anglais).toHaveLength(7);
    expect(amazighs).toHaveLength(7);
    expect(arabes.every((m) => m.html.includes('lang="ar" dir="rtl"'))).toBe(true);
    expect(francais.every((m) => m.html.includes('lang="fr"'))).toBe(true);
    expect(anglais.every((m) => m.html.includes('<html lang="en">'))).toBe(true);
    expect(anglais.every((m) => m.html.includes('aitaissi-logo-email-en.png'))).toBe(true);
    expect(amazighs.every((m) => m.html.includes('<html lang="kab">'))).toBe(true);
    expect(amazighs.every((m) => !m.html.includes('dir="rtl"'))).toBe(true);
    expect(amazighs.every((m) => m.html.includes('aitaissi-logo-email-ta.png'))).toBe(true);
  });

  it('refuse un SMTP qui n’est pas local', () => {
    process.env.PREVIEW_SMTP_URL = 'smtp://smtp.exemple.com:587';
    expect(() => lireSmtpApercu()).toThrow(/non local/);
  });
});
