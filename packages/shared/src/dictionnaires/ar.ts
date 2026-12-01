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
  vitrine: {
    appelerEquipe: 'اتصل بالفريق',
    revenirAccueil: 'العودة إلى الصفحة الرئيسية',
    trailer: {
      voir: 'شاهد فيديو نسخة 2026',
      chargementDiffere: 'لا يُحمَّل الفيديو إلا عند النقر عليه: لا يُنزَّل أي شيء قبل ذلك.',
      titreLecteur: 'الفيديو الترويجي — النسخة الأولى من نهاية الأسبوع الرياضية Aït Aïssi',
      echecVideo:
        'تعذّر تحميل فيديو نسخة 2026. يمكنك مشاهدته على موقع نهاية الأسبوع الرياضية Aït Aïssi.',
    },
    compteurPlaces: {
      complet: 'مكتمل',
      listeAttente: 'يستمر التسجيل ضمن قائمة الانتظار.',
      restantesUne: 'المقاعد المتاحة: {n}',
      restantesPlusieurs: 'المقاعد المتاحة: {n}',
      disponibleUne: ' من أصل {capacite}.',
      disponiblePlusieurs: ' من أصل {capacite}.',
    },
    partenaires: {
      surtitre: 'الشركاء',
      titre: 'يدعمون نهاية الأسبوع',
      signature: 'الشريك الرئيسي',
      visiter: 'زيارة موقع {nom}',
    },
    photos: {
      ligneDepart: 'عدّاؤون مجتمعون عند خط انطلاق الترايل، نسخة 2026',
      departPeloton: 'مجموعة العدّائين تنطلق من ملعب القرية، نسخة 2026',
      coureur847: 'عدّاء بقميص مخطّط يحمل رقم الصدرية 847 على المسار، نسخة 2026',
      celebrationMontagne: 'عدّاؤون يحتفلون على المسلك في الجبل، نسخة 2026',
      accueilPublic:
        'عدّاء يحيّي الجمهور المصطف على طول المسار وذراعاه مفتوحتان، نسخة 2026',
      accueilVillage:
        'نساء من القرية بالزي التقليدي يقدّمن طبقًا للعدّائين، نسخة 2026',
      feteMedaille: 'عدّاء حاصل على ميدالية تحتفي به نساء القرية، نسخة 2026',
      arriveeGroupeMedailles: 'عدّاؤون عند خط الوصول والميداليات حول أعناقهم، نسخة 2026',
      poucesLeves:
        'ثلاثة عدّائين مبتسمين يرفعون إبهامهم وأرقام الصدرية على صدورهم، نسخة 2026',
      coureursDossards: 'خمسة عدّائين يتصورون معًا بعد السباق، نسخة 2026',
      archeVillage: 'قوس الترايل والحشد في قرية الانطلاق، نسخة 2026',
      publicArche: 'الجمهور مجتمع تحت قوس الوصول، نسخة 2026',
      groupeBenevoles: 'صورة جماعية كبيرة للمتطوعين والمشاركين، نسخة 2026',
      groupeParticipants: 'مشاركون مجتمعون لصورة جماعية أمام الخيام، نسخة 2026',
      tennisDeTable: 'مباراة تنس طاولة في قرية نهاية الأسبوع الرياضية، نسخة 2026',
    },
  },
  accueil: {
    metadata: {
      title: 'نهاية الأسبوع الرياضية Aït Aïssi',
      description:
        'سباقا ترايل ينطلقان من ملعب Agni Lhoudh في قرية Aït Aïssi. المواعيد والسباقات والمسارات والمعلومات العملية لنسخة 2027.',
    },
    hero: {
      photoAlt: 'عدّاؤون مجتمعون عند انطلاق الترايل في ملعب Agni Lhoudh، نسخة 2026',
      titre: 'نهاية الأسبوع الرياضية',
      date: 'التاريخ',
      edition: 'النسخة الثانية',
      epreuves: 'السباقات',
      epreuvesValeur: 'سباقا ترايل',
      depart: 'الانطلاق',
      departValeur: 'ملعب Agni Lhoudh',
      cadre: 'المكان',
      cadreValeur: 'غابة Yakouren',
      meta: 'نسخة أولى فاقت كل التوقعات: قرية بأكملها مُجنَّدة، ومسالك Yakouren التي غصّت بالعدّائين، وأجواء لا تُنسى. يعود ترايل Aït Aïssi {date}.',
      participer: 'شارك معنا',
    },
    date: {
      inconnue: 'قريبًا',
      jour: 'في {date}',
      printemps: 'ربيع {annee}',
      ete: 'صيف {annee}',
      automne: 'خريف {annee}',
      hiver: 'شتاء {annee}',
      phrasePrintemps: 'في ربيع {annee}',
      phraseEte: 'في صيف {annee}',
      phraseAutomne: 'في خريف {annee}',
      phraseHiver: 'في شتاء {annee}',
    },
    bilan: {
      titre: 'النسخة الأولى في أرقام',
      inscrits: 'المسجَّلون',
      dossards: 'أرقام الصدرية الموزَّعة',
      finishers: 'العدّاؤون الذين أنهوا الترايل',
      dontFemmes: 'منهنّ 36 امرأة',
      enfants: 'الأطفال في سباق Course Kids',
    },
    epreuves: {
      surtitre: 'السباقات',
      titre: 'سباقا ترايل ينطلقان من الملعب',
      chapeau: '{date}، ينطلق سباقا ترايل من ملعب Agni Lhoudh عبر مسالك غابة Yakouren.',
      texteLongue: 'حلقة تنطلق من ملعب Agni Lhoudh عبر مسالك غابة Yakouren.',
      texteMoyenne: 'الانطلاقة نفسها والمسالك نفسها، على مسافة أقصر.',
      voirParcours: 'تفاصيل المسارات: الخريطة والمقطع الارتفاعي ونقاط التموين',
      ambiance: {
        surtitre: 'الأجواء',
        titre: 'وصول يتحوّل إلى احتفال',
        texte:
          'أهازيج وبندير وتصفيق: القرية كلها تنتظر العدّائين عند خط الوصول. هنا لا يعبر أحدٌ خط النهاية وحيدًا.',
        lien: 'عِش نسخة 2026 من جديد بالصور',
      },
      region: {
        surtitre: 'المنطقة والطبيعة',
        titre: 'في قلب غابة Yakouren',
        texte:
          'بلوط وقمم وقرى معلّقة في جبال القبائل: الجري في Aït Aïssi هو أيضًا اكتشاف لمنطقة بأكملها. أين تبيت، وكيف تصل، وماذا تزور في المحيط.',
        lien: 'اكتشف المنطقة وحضّر إقامتك',
      },
    },
    valeurs: {
      surtitre: 'قيمنا',
      titre: 'الرياضة جسر يجمع الناس',
      chapeau:
        'وُلدت نهاية الأسبوع الرياضية من فكرة بسيطة: أن تجمع قريةً بأكملها، وما يتجاوزها، حول الرياضة. تقف وراءها لجنة القرية ونادي الشباب الرياضي وجمعيات Aït Aïssi، ويقودها اقتناع واحد: الرياضة تجمع الأجيال وتُحيي المنطقة.',
      sport: {
        titre: 'الرياضة والصحة',
        accroche: 'من 7 إلى 77 عامًا، الرغبة في الحركة.',
        texte:
          'يلتقي عدّاؤو الترايل المتمرّسون بالعائلات: وبينما ينطلق الترايل في الغابة، يستقبل ملعب Agni Lhoudh المنافسات وحصص التعريف والاكتشاف.',
        chiffre: '96%',
        legende: 'من العدّائين المنطلقين أنهوا السباق في 2026',
      },
      jeunesse: {
        titre: 'الشباب',
        accroche: 'رياضات جديدة وحبّ بذل الجهد.',
        texte:
          'ملاكمة وكاراتيه وجمباز وشطرنج: لكل رياضة ركنها في الملعب. يشاهد الشباب ويجرّبون، وأحيانًا يغادرون وقد وجدوا شغفًا.',
        chiffre: '116 طفلًا',
        legende: 'انطلقوا في Course Kids عام 2026',
      },
      generations: {
        titre: 'الروابط بين الأجيال',
        accroche: 'موعد واحد لكل الأجيال.',
        texte:
          'يلتقي كبار السن والعائلات والرياضيون في قرية Aït Aïssi. أهازيج وبندير وأطباق مشتركة ترافق الرياضيين من الانطلاق إلى الوصول: هنا السباق هو أيضًا احتفال.',
        chiffre: 'يومان',
        legende: 'من الرياضة والاحتفال في القرية',
      },
      nature: {
        titre: 'الطبيعة والمنطقة',
        accroche: 'منطقة القبائل عبر مسالكها.',
        texte:
          'يعبر الترايل غابة Yakouren، إحدى كبريات الغابات في المنطقة، بين القمم وتحت الأشجار وأزقة القرية. دعوة لاكتشاف مناظرنا الطبيعية.',
        chiffre: '8 رياضات',
        legende: 'في الملعب وفي الغابة عام 2026',
      },
    },
    contact: {
      surtitre: 'تواصل معنا',
      titre: 'اتصل بالفريق',
      chapeau:
        'هل لديك سؤال عن التسجيل أو السباقات؟ يجيبك فريق نهاية الأسبوع الرياضية Aït Aïssi عبر الهاتف.',
    },
  },
  region: {
    metadata: {
      title: 'المنطقة',
      description:
        'الإيواء والمطاعم والفعاليات المصاحبة وإرشادات السلامة لمن يريد الجري في Aït Aïssi، عند سفح جبال جرجرة.',
    },
    surtitre: 'حول السباق',
    titre: 'المنطقة',
    chapeau:
      'Aït Aïssi وغابة Yakouren وسلسلة جرجرة: حضّر نهاية أسبوعك — الإيواء والمطاعم والفعاليات المصاحبة وإرشادات السلامة.',
    sansBlocs: 'ستُنشر المعلومات العملية لنسخة 2027 بعد تأكيد اللجنة.',
    lienParcours: 'اكتشف المسارات',
  },
  retourEnImages: {
    metadata: {
      title: 'العودة بالصور',
      description:
        'فيديو النسخة الأولى وشهادات العدّائين وصور من نهاية الأسبوع الرياضية Aït Aïssi 2026.',
    },
    surtitre: 'نسخة 2026',
    titre: 'العودة بالصور',
    chapeau:
      'جمعت النسخة الأولى في 2026 العدّائين والعائلات والمتطوعين في قرية Aït Aïssi. تجد هنا فيديو النسخة وكلمات العدّائين وبعض صور نهاية الأسبوع.',
    titreFilm: 'فيلم النسخة الأولى',
    titreTemoignages: 'عدّاؤون شاركوا في 2026',
    titreGalerie: 'معرض صور 2026',
    credit: 'الصور الرسمية لنسخة 2026 — @rabahhouali.',
    lienParcours: 'اكتشف مسارات 2027',
  },
  selecteur: {
    aria: 'اللغة',
  },
};
