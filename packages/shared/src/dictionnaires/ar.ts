import type { Dictionnaire } from './fr';

/**
 * Brouillon arabe (story 13.1) : relu par un locuteur du comité en story 13.9
 * avant toute activation en production. Les noms propres (Azzel, Aït Aïssi) ne
 * sont pas traduits.
 */
export const ar: Dictionnaire = {
  coquille: {
    lienEvitement: 'انتقل إلى المحتوى',
    logoAria: 'نهاية الأسبوع الرياضية آيت عيسي — الصفحة الرئيسية',
    navigationEntete: 'السباق',
    navigationPied: 'نهاية الأسبوع الرياضية',
    mentionPied: 'منصة Azzel',
    liens: {
      parcours: 'المسار',
      region: 'المنطقة',
      retourEnImages: 'العودة بالصور',
      resultats: 'النتائج',
    },
  },
  chrome: {
    theme: {
      groupe: 'المظهر',
      clair: 'المظهر الفاتح',
      sombre: 'المظهر الداكن',
    },
    monTrail: {
      onglet: 'مساري',
      titre: 'مساري',
      fermer: 'إغلاق',
      chargement: 'جارٍ التحميل…',
      sessionOuverte: 'جلستك مفتوحة على هذا الجهاز.',
      invitation: 'التسجيل والملف ورقم الصدرية الإلكتروني: كل شيء في حسابك.',
      monEspace: 'حسابي',
      deconnexion: 'تسجيل الخروج',
      deconnexionEnCours: 'جارٍ تسجيل الخروج…',
      connexion: 'تسجيل الدخول',
      inscription: 'التسجيل',
    },
    administration: 'الإدارة',
  },
  selecteur: {
    aria: 'اللغة',
  },
};
