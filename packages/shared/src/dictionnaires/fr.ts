/**
 * Dictionnaire français : SOURCE des clés. `ar` et `en` sont annotés du type
 * `Dictionnaire` dérivé d'ici — une clé manquante (ou en trop) fait échouer
 * `pnpm typecheck`. Story 13.1 : coquille du site (en-tête, pied de page,
 * navigation), sélecteur de langue et, depuis la 13.3.1, chrome client (bascule
 * de thème, « Mon trail », lien d'administration) ; depuis la 13.3.2, accueil,
 * région, retour en images et composants partagés de la vitrine (`vitrine`) ;
 * le reste des pages suit en 13.3.3 à 13.4.
 */
export const fr = {
  coquille: {
    lienEvitement: 'Aller au contenu',
    logoAria: 'Week-end Sportif Aït Aïssi — Accueil',
    navigationEntete: 'La course',
    navigationPied: 'Le week-end sportif',
    mentionPied: 'Plateforme Azzel',
    liens: {
      parcours: 'Parcours',
      region: 'La région',
      retourEnImages: 'Retour en images',
      resultats: 'Résultats',
    },
  },
  chrome: {
    theme: {
      groupe: 'Thème',
      clair: 'Thème clair',
      sombre: 'Thème sombre',
    },
    monTrail: {
      onglet: 'Mon trail',
      titre: 'Mon trail',
      fermer: 'Fermer',
      chargement: 'Chargement…',
      sessionOuverte: 'Votre session est ouverte sur cet appareil.',
      invitation: 'Inscription, dossier et e-dossard : tout se passe dans votre espace.',
      monEspace: 'Mon espace',
      deconnexion: 'Me déconnecter',
      deconnexionEnCours: 'Déconnexion…',
      connexion: 'Me connecter',
      inscription: 'M’inscrire',
    },
    administration: 'Administration',
  },
  vitrine: {
    appelerEquipe: 'Appeler l’équipe',
    revenirAccueil: 'Revenir à l’accueil',
    trailer: {
      voir: 'Voir la vidéo de l’édition 2026',
      chargementDiffere:
        'La vidéo se charge uniquement quand vous cliquez : rien n’est téléchargé avant.',
      titreLecteur: 'Vidéo du trailer — première édition du Week-end Sportif Aït Aïssi',
      echecVideo:
        'La vidéo de l’édition 2026 n’a pas pu se charger. Retrouvez-la sur le site du Week-end Sportif Aït Aïssi.',
    },
    compteurPlaces: {
      complet: 'Complet',
      listeAttente: 'les inscriptions se poursuivent en liste d’attente.',
      restantesUne: '{n} place',
      restantesPlusieurs: '{n} places',
      disponibleUne: ' disponible sur {capacite}.',
      disponiblePlusieurs: ' disponibles sur {capacite}.',
    },
    partenaires: {
      surtitre: 'Partenaires',
      titre: 'Ils soutiennent le week-end',
      signature: 'Partenaire signature',
      visiter: 'Visiter le site de {nom}',
    },
    photos: {
      ligneDepart: 'Coureurs rassemblés sur la ligne de départ du trail, édition 2026',
      departPeloton: 'Le peloton s’élance sur le terrain du village, édition 2026',
      coureur847: 'Coureur en maillot rayé, dossard 847, sur le parcours, édition 2026',
      celebrationMontagne: 'Coureurs en célébration sur le sentier, en montagne, édition 2026',
      accueilPublic:
        'Un coureur salue, bras ouverts, le public massé le long du parcours, édition 2026',
      accueilVillage:
        'Femmes du village en tenue traditionnelle offrant un plat aux coureurs, édition 2026',
      feteMedaille: 'Coureur médaillé fêté par les femmes du village, édition 2026',
      arriveeGroupeMedailles: 'Coureurs à l’arrivée, médailles au cou, édition 2026',
      poucesLeves:
        'Trois coureurs souriants, pouces levés, dossards au torse, édition 2026',
      coureursDossards: 'Cinq coureurs posent ensemble après la course, édition 2026',
      archeVillage: 'L’arche du trail et la foule dans le village-départ, édition 2026',
      publicArche: 'Le public rassemblé sous l’arche d’arrivée, édition 2026',
      groupeBenevoles:
        'Grande photo de groupe des bénévoles et des participants, édition 2026',
      groupeParticipants:
        'Participants réunis pour une photo de groupe devant les tentes, édition 2026',
      tennisDeTable:
        'Partie de tennis de table dans le village du week-end sportif, édition 2026',
    },
  },
  accueil: {
    metadata: {
      title: 'Week-end Sportif Aït Aïssi',
      description:
        'Deux trails au départ du stade Agni Lhoudh, au village d’Aït Aïssi. Dates, épreuves, parcours et informations pratiques de l’édition 2027.',
    },
    hero: {
      photoAlt: 'Coureurs rassemblés au départ du trail, au stade Agni Lhoudh, édition 2026',
      titre: 'Week-end Sportif',
      date: 'Date',
      edition: '2ᵉ édition',
      epreuves: 'Épreuves',
      epreuvesValeur: 'Deux trails',
      depart: 'Départ',
      departValeur: 'Stade Agni Lhoudh',
      cadre: 'Cadre',
      cadreValeur: 'Forêt de Yakouren',
      meta: 'Une première édition qui a dépassé toutes les attentes : le village mobilisé, les sentiers de Yakouren pris d’assaut, une ambiance qu’on n’oublie pas. Le trail d’Aït Aïssi revient {date}.',
      participer: 'Participer',
    },
    date: {
      inconnue: 'prochainement',
      jour: 'le {date}',
      printemps: 'printemps {annee}',
      ete: 'été {annee}',
      automne: 'automne {annee}',
      hiver: 'hiver {annee}',
      phrasePrintemps: 'au printemps {annee}',
      phraseEte: 'en été {annee}',
      phraseAutomne: 'en automne {annee}',
      phraseHiver: 'en hiver {annee}',
    },
    bilan: {
      titre: 'La première édition, c’est',
      inscrits: 'Inscrits',
      dossards: 'Dossards distribués',
      finishers: 'Finishers au trail',
      dontFemmes: 'dont 36 femmes',
      enfants: 'Enfants à la Course Kids',
    },
    epreuves: {
      surtitre: 'Les épreuves',
      titre: 'Deux trails au départ du stade',
      chapeau:
        '{date}, deux courses de trail partent du stade Agni Lhoudh, sur les sentiers de la forêt de Yakouren.',
      texteLongue:
        'Une boucle au départ du stade Agni Lhoudh, sur les sentiers de la forêt de Yakouren.',
      texteMoyenne: 'Le même départ et les mêmes sentiers, sur une distance plus courte.',
      voirParcours: 'Voir les parcours en détail : carte, profil et ravitaillements',
      ambiance: {
        surtitre: 'L’ambiance',
        titre: 'Une arrivée qui tourne à la fête',
        texte:
          'Chants, bendir et applaudissements : tout le village attend les coureurs sur la ligne. Ici, on ne franchit pas l’arrivée seul.',
        lien: 'Revivre l’édition 2026 en images',
      },
      region: {
        surtitre: 'La région et la nature',
        titre: 'Au cœur de la forêt de Yakouren',
        texte:
          'Chênes, crêtes et villages perchés de Kabylie : venir courir à Aït Aïssi, c’est aussi découvrir un territoire. Où dormir, comment venir, que voir autour.',
        lien: 'Découvrir la région et préparer son séjour',
      },
    },
    valeurs: {
      surtitre: 'Nos valeurs',
      titre: 'Le sport comme trait d’union',
      chapeau:
        'Né d’une idée simple, réunir tout un village et bien au-delà autour du sport, le Week-end Sportif est porté par le comité de village, le club sportif de jeunes et les associations d’Aït Aïssi. Une conviction le guide : le sport rassemble les générations et fait vivre un territoire.',
      sport: {
        titre: 'Sport & santé',
        accroche: 'De 7 à 77 ans, l’envie de bouger.',
        texte:
          'Les traileurs confirmés côtoient les familles : pendant que le trail s’élance dans la forêt, le stade Agni Lhoudh accueille compétitions, initiations et découvertes.',
        chiffre: '96 %',
        legende: 'des coureurs au départ ont franchi l’arrivée en 2026',
      },
      jeunesse: {
        titre: 'Jeunesse',
        accroche: 'Des disciplines nouvelles, le goût de l’effort.',
        texte:
          'Boxe, karaté, gymnastique, échecs : chaque discipline a sa zone sur le stade. Les jeunes regardent, s’essaient, et repartent parfois avec une passion.',
        chiffre: '116 enfants',
        legende: 'au départ de la Course Kids en 2026',
      },
      generations: {
        titre: 'Liens entre générations',
        accroche: 'Un même rendez-vous pour toutes les générations.',
        texte:
          'Anciens, familles et sportifs se retrouvent au village d’Aït Aïssi. Chants, bendir et plats partagés accompagnent les athlètes du départ à l’arrivée : ici, une course est aussi une fête.',
        chiffre: '2 jours',
        legende: 'de sport et de fête au village',
      },
      nature: {
        titre: 'Nature & territoire',
        accroche: 'La Kabylie, à travers ses sentiers.',
        texte:
          'Le trail traverse la forêt de Yakouren, l’un des grands massifs forestiers de la région, entre crêtes, sous-bois et ruelles du village. Une invitation à découvrir nos paysages.',
        chiffre: '8 disciplines',
        legende: 'sur le stade et dans la forêt en 2026',
      },
    },
    contact: {
      surtitre: 'Contact',
      titre: 'Appelez l’équipe',
      chapeau:
        'Une question sur les inscriptions ou les épreuves ? L’équipe du Week-end Sportif Aït Aïssi vous répond au téléphone.',
    },
  },
  region: {
    metadata: {
      title: 'La région',
      description:
        'Hébergement, restauration, événements annexes et consignes de sécurité pour venir courir à Aït Aïssi, au pied du Jurjura.',
    },
    surtitre: 'Autour de la course',
    titre: 'La région',
    chapeau:
      'Aït Aïssi, la forêt de Yakouren et le massif du Jurjura : préparez votre week-end — hébergement, restauration, événements annexes et consignes de sécurité.',
    sansBlocs:
      'Les informations pratiques de l’édition 2027 seront publiées après confirmation par le comité.',
    lienParcours: 'Découvrir les parcours',
  },
  retourEnImages: {
    metadata: {
      title: 'Retour en images',
      description:
        'Vidéo de la première édition, témoignages des coureurs et photos du Week-end Sportif Aït Aïssi 2026.',
    },
    surtitre: 'Édition 2026',
    titre: 'Retour en images',
    chapeau:
      'En 2026, la première édition a réuni coureurs, familles et bénévoles au village d’Aït Aïssi. Retrouvez ici la vidéo de l’édition, les mots des coureurs et quelques images du week-end.',
    titreFilm: 'Le film de la première édition',
    titreTemoignages: 'Ils ont couru en 2026',
    titreGalerie: 'La galerie 2026',
    credit: 'Photos officielles de l’édition 2026 — @rabahhouali.',
    lienParcours: 'Découvrir les parcours 2027',
  },
  selecteur: {
    aria: 'Langue',
  },
} as const;

type Feuilles<T> = {
  -readonly [K in keyof T]: T[K] extends string ? string : Feuilles<T[K]>;
};

/** Forme commune des dictionnaires : les clés de `fr`, les feuilles en `string`. */
export type Dictionnaire = Feuilles<typeof fr>;
