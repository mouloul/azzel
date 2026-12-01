import type { Dictionnaire } from './fr';

/**
 * Brouillon anglais (story 13.1) : relu en story 13.9 avant toute activation
 * en production. Les noms propres (Azzel, Aït Aïssi) ne sont pas traduits.
 */
export const en: Dictionnaire = {
  coquille: {
    lienEvitement: 'Skip to content',
    logoAria: 'Aït Aïssi Sports Weekend — Home',
    navigationEntete: 'The race',
    navigationPied: 'The sports weekend',
    mentionPied: 'Azzel platform',
    liens: {
      parcours: 'Course',
      region: 'The region',
      retourEnImages: 'Back in pictures',
      resultats: 'Results',
    },
  },
  chrome: {
    theme: {
      groupe: 'Theme',
      clair: 'Light theme',
      sombre: 'Dark theme',
    },
    monTrail: {
      onglet: 'My trail',
      titre: 'My trail',
      fermer: 'Close',
      chargement: 'Loading…',
      sessionOuverte: 'Your session is open on this device.',
      invitation: 'Registration, file and e-bib: everything happens in your area.',
      monEspace: 'My area',
      deconnexion: 'Log out',
      deconnexionEnCours: 'Logging out…',
      connexion: 'Log in',
      inscription: 'Sign up',
    },
    administration: 'Administration',
  },
  vitrine: {
    appelerEquipe: 'Call the team',
    revenirAccueil: 'Back to the home page',
    trailer: {
      voir: 'Watch the 2026 edition video',
      chargementDiffere: 'The video only loads when you click: nothing is downloaded beforehand.',
      titreLecteur: 'Trail video — first edition of the Aït Aïssi Sports Weekend',
      echecVideo:
        'The 2026 edition video could not be loaded. You can watch it on the Aït Aïssi Sports Weekend website.',
    },
    compteurPlaces: {
      complet: 'Full',
      listeAttente: 'registrations continue on a waiting list.',
      restantesUne: '{n} place',
      restantesPlusieurs: '{n} places',
      disponibleUne: ' available out of {capacite}.',
      disponiblePlusieurs: ' available out of {capacite}.',
    },
    partenaires: {
      surtitre: 'Partners',
      titre: 'They support the weekend',
      signature: 'Lead partner',
      visiter: 'Visit the website of {nom}',
    },
    photos: {
      ligneDepart: 'Runners gathered on the trail start line, 2026 edition',
      departPeloton: 'The pack sets off on the village ground, 2026 edition',
      coureur847: 'Runner in a striped shirt, bib 847, out on the course, 2026 edition',
      celebrationMontagne: 'Runners celebrating on the mountain path, 2026 edition',
      accueilPublic:
        'A runner greets, arms wide open, the crowd lining the course, 2026 edition',
      accueilVillage:
        'Village women in traditional dress offering a dish to the runners, 2026 edition',
      feteMedaille: 'Medal-winning runner celebrated by the village women, 2026 edition',
      arriveeGroupeMedailles: 'Runners at the finish, medals around their necks, 2026 edition',
      poucesLeves: 'Three smiling runners, thumbs up, bibs on their chests, 2026 edition',
      coureursDossards: 'Five runners pose together after the race, 2026 edition',
      archeVillage: 'The trail arch and the crowd in the start village, 2026 edition',
      publicArche: 'The crowd gathered under the finish arch, 2026 edition',
      groupeBenevoles: 'Large group photo of the volunteers and participants, 2026 edition',
      groupeParticipants: 'Participants gathered for a group photo in front of the tents, 2026 edition',
      tennisDeTable: 'A game of table tennis in the sports weekend village, 2026 edition',
    },
  },
  accueil: {
    metadata: {
      title: 'Aït Aïssi Sports Weekend',
      description:
        'Two trail races starting at the Agni Lhoudh stadium, in the village of Aït Aïssi. Dates, races, courses and practical information for the 2027 edition.',
    },
    hero: {
      photoAlt: 'Runners gathered at the start of the trail, at the Agni Lhoudh stadium, 2026 edition',
      titre: 'Sports Weekend',
      date: 'Date',
      edition: '2nd edition',
      epreuves: 'Races',
      epreuvesValeur: 'Two trails',
      depart: 'Start',
      departValeur: 'Agni Lhoudh stadium',
      cadre: 'Setting',
      cadreValeur: 'Yakouren forest',
      meta: 'A first edition that exceeded every expectation: the village mobilised, the Yakouren paths taken by storm, an atmosphere you do not forget. The Aït Aïssi trail returns {date}.',
      participer: 'Take part',
    },
    date: {
      inconnue: 'soon',
      jour: 'on {date}',
      printemps: 'spring {annee}',
      ete: 'summer {annee}',
      automne: 'autumn {annee}',
      hiver: 'winter {annee}',
      phrasePrintemps: 'in spring {annee}',
      phraseEte: 'in summer {annee}',
      phraseAutomne: 'in autumn {annee}',
      phraseHiver: 'in winter {annee}',
    },
    bilan: {
      titre: 'The first edition was',
      inscrits: 'Registered',
      dossards: 'Bibs handed out',
      finishers: 'Trail finishers',
      dontFemmes: 'including 36 women',
      enfants: 'Children in the Course Kids',
    },
    epreuves: {
      surtitre: 'The races',
      titre: 'Two trails starting at the stadium',
      chapeau:
        '{date}, two trail races start from the Agni Lhoudh stadium, on the paths of the Yakouren forest.',
      texteLongue:
        'A loop starting at the Agni Lhoudh stadium, on the paths of the Yakouren forest.',
      texteMoyenne: 'The same start and the same paths, over a shorter distance.',
      voirParcours: 'See the courses in detail: map, profile and aid stations',
      ambiance: {
        surtitre: 'The atmosphere',
        titre: 'A finish that turns into a celebration',
        texte:
          'Singing, bendir drums and applause: the whole village waits for the runners at the line. Here, nobody crosses the finish alone.',
        lien: 'Relive the 2026 edition in pictures',
      },
      region: {
        surtitre: 'The region and nature',
        titre: 'In the heart of the Yakouren forest',
        texte:
          'Oaks, ridges and hilltop villages of Kabylie: coming to run at Aït Aïssi also means discovering a region. Where to sleep, how to get there, what to see nearby.',
        lien: 'Discover the region and plan your stay',
      },
    },
    valeurs: {
      surtitre: 'Our values',
      titre: 'Sport as a bond',
      chapeau:
        'Born of a simple idea, to bring a whole village and far beyond together around sport, the Sports Weekend is run by the village committee, the young people’s sports club and the associations of Aït Aïssi. One conviction guides it: sport brings generations together and keeps a region alive.',
      sport: {
        titre: 'Sport & health',
        accroche: 'From 7 to 77, the urge to move.',
        texte:
          'Experienced trail runners rub shoulders with families: while the trail sets off into the forest, the Agni Lhoudh stadium hosts competitions, taster sessions and discoveries.',
        chiffre: '96%',
        legende: 'of the runners at the start crossed the finish line in 2026',
      },
      jeunesse: {
        titre: 'Youth',
        accroche: 'New disciplines, a taste for effort.',
        texte:
          'Boxing, karate, gymnastics, chess: each discipline has its own area in the stadium. Young people watch, have a go, and sometimes leave with a passion.',
        chiffre: '116 children',
        legende: 'at the start of the Course Kids in 2026',
      },
      generations: {
        titre: 'Ties between generations',
        accroche: 'One gathering for every generation.',
        texte:
          'Elders, families and athletes meet in the village of Aït Aïssi. Singing, bendir drums and shared dishes accompany the athletes from start to finish: here, a race is also a celebration.',
        chiffre: '2 days',
        legende: 'of sport and celebration in the village',
      },
      nature: {
        titre: 'Nature & territory',
        accroche: 'Kabylie, along its paths.',
        texte:
          'The trail crosses the Yakouren forest, one of the region’s great forest massifs, between ridges, undergrowth and village lanes. An invitation to discover our landscapes.',
        chiffre: '8 disciplines',
        legende: 'in the stadium and in the forest in 2026',
      },
    },
    contact: {
      surtitre: 'Contact',
      titre: 'Call the team',
      chapeau:
        'A question about registration or the races? The Aït Aïssi Sports Weekend team will answer you by phone.',
    },
  },
  region: {
    metadata: {
      title: 'The region',
      description:
        'Accommodation, catering, side events and safety guidelines for coming to run at Aït Aïssi, at the foot of the Jurjura.',
    },
    surtitre: 'Around the race',
    titre: 'The region',
    chapeau:
      'Aït Aïssi, the Yakouren forest and the Jurjura massif: plan your weekend — accommodation, catering, side events and safety guidelines.',
    sansBlocs:
      'Practical information for the 2027 edition will be published once the committee has confirmed it.',
    lienParcours: 'Discover the courses',
  },
  retourEnImages: {
    metadata: {
      title: 'Back in pictures',
      description:
        'Video of the first edition, runners’ testimonials and photos of the Aït Aïssi Sports Weekend 2026.',
    },
    surtitre: '2026 edition',
    titre: 'Back in pictures',
    chapeau:
      'In 2026, the first edition brought runners, families and volunteers together in the village of Aït Aïssi. Find here the video of the edition, the runners’ words and a few pictures of the weekend.',
    titreFilm: 'The film of the first edition',
    titreTemoignages: 'They ran in 2026',
    titreGalerie: 'The 2026 gallery',
    credit: 'Official photos of the 2026 edition — @rabahhouali.',
    lienParcours: 'Discover the 2027 courses',
  },
  selecteur: {
    aria: 'Language',
  },
};
