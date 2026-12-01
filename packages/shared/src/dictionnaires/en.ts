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
  unites: {
    km: 'km',
    m: 'm',
  },
  parcours: {
    metadata: {
      title: 'Courses',
      description:
        'Routes, elevation, timings and aid stations for the two trail races of the Aït Aïssi Sports Weekend — 2027 edition.',
    },
    surtitre: 'Get ready',
    titre: 'The courses',
    chapeau:
      'Two trail races starting from the Agni Lhoudh stadium, on the paths of the Yakouren forest. The details of the 2027 edition are confirmed by the committee before publication.',
    sansEpreuves: 'The detailed courses for the 2027 edition will be published once the committee has confirmed them.',
    lienRegion: 'Plan your stay in the region',
    points: {
      depart: 'Start',
      arrivee: 'Finish',
      ravitaillement: 'Aid station {n}',
    },
    section: {
      surtitre: 'The courses',
      titre: 'Compare the two trails',
      chapeau: 'Choose a race: the card shown follows it entirely, from the distance to the GPX track.',
      sansFichesDebut: 'The race cards are published on the',
      sansFichesLien: 'Courses page',
      sansFichesFin: '.',
      choisirEpreuve: 'Choose the race',
      voirDetail: 'See the course details',
      epreuvePhare: 'Flagship race',
      rubriques: {
        relief: 'Terrain',
        effort: 'Effort',
        pentes: 'Gradients',
      },
      synthese: {
        distance: 'Distance',
        denivelePositif: 'Elevation gain',
        deniveleNegatif: 'Elevation loss',
        altitude: 'Altitude',
        heureDepart: 'Start time',
        barriereHoraire: 'Cut-off time',
      },
      annonceViz:
        'The 3D relief map and the elevation profile will be published with the official route. In the meantime, compare the cards and download the GPX tracks.',
      telechargerGpx: 'Download the GPX track',
      pointsDePassage: 'Waypoints',
      troncon: {
        deuxMorceaux: '{a} and {b}',
        depuisDepart: '{morceaux} from the start',
        depuisPrecedent: '{morceaux} from the previous point',
      },
    },
    fiche: {
      reliefDepart:
        'Start at {depart}. The lowest point is at {bas} ({kmBas}), the highest at {haut} ({kmHaut}): a range of {amplitude} over {distance}.',
      reliefMontee:
        'The longest climb stretches over {longueur}, from {de} to {a} (+{denivele}, {pente} average gradient).',
      reliefDescente: 'The longest descent covers {longueur} (−{denivele}).',
      effort:
        '{dplus} of elevation gain over {distance}, or {parKm} m per kilometre: roughly {kmEffort} km-effort. A {qualificatif} profile.',
      qualificatifs: {
        roulant: 'runnable',
        vallonne: 'rolling',
        exigeant: 'demanding',
        tresExigeant: 'very demanding',
      },
      pentes:
        '{pctRoulant} of the route is runnable (under {seuilSoutenu}), {pctSoutenu} sustained ({nombreSoutenu} to {seuilRaide}), {pctRaide} steep ({nombreRaide} to {seuilTresRaide}) and {pctTresRaide} very steep (over {seuilTresRaide}{cumul}).',
      pentesCumul: ', or nearly {km} in total',
      pentesMax: 'Maximum gradients measured: {montee} uphill, {descente} downhill.',
    },
  },
  carte: {
    ariaVue: 'Course — {nom}',
    webglVue:
      'This browser cannot display a relief map (WebGL unavailable). The course profile remains available below.',
    echecVue:
      'The map could not be loaded — the base map is unreachable or the connection was interrupted. The course profile remains available below.',
    webglCarte:
      'This browser cannot display a relief map (WebGL unavailable). The course details remain available above, as text and as a profile.',
    echecCarte:
      'The map could not be loaded — the base map is unreachable or the connection was interrupted. The course details remain available above.',
    afficher: 'Show the relief map',
    chargement: 'Loading the map of {nom}…',
    chargementDiffere: 'The relief map loads when this section comes into view.',
    vue3d: '3D view',
    satellite: 'Satellite',
    topo: 'Topo',
    relief: 'Relief ×',
    fois: '{valeur} times',
    profilAfficher: 'Show the profile',
    profilMasquer: 'Hide the profile',
    curseurAide:
      'Browse the profile: arrow keys to move, Shift to go faster, Esc to remove the cursor',
    curseurAucun: 'No point selected',
    curseurValeur: '{km}, {altitude}, gradient {pente}',
    pente: 'gradient {pente}',
    stats: {
      distance: 'Distance',
      dplus: 'Gain',
      dmoins: 'Loss',
      altitude: 'Altitude',
    },
    visualisation: 'Visualisation',
    titre: 'The relief in three dimensions',
    annonce:
      'The relief map loads on request: it is heavy, and everything it shows is already written above.',
    relief3d: '3D relief',
    accentuer: 'Exaggerate the relief',
    modeEmploi:
      'Drag to rotate, use two fingers to tilt, and the + and − buttons to zoom. The relief is exaggerated {valeur} times; at 1 it is true to scale.',
    maplibre: {
      zoomIn: 'Zoom in',
      zoomOut: 'Zoom out',
      resetBearing: 'Reset bearing to north',
      aideWindows: 'Use Ctrl + scroll to zoom the map',
      aideMac: 'Use ⌘ + scroll to zoom the map',
      aideMobile: 'Use two fingers to move the map',
      kilometres: 'km',
      metres: 'm',
      fermerBulle: 'Close popup',
      titreCarte: 'Map',
    },
    recentrer: {
      titre: 'Recentre on the course',
      aria: 'Recentre the map on the course',
    },
    reperes: {
      altitude: '{valeur} m altitude',
      dplus: '+{valeur} m gain from the previous point',
      departMesure: 'Start: {valeur}',
      arriveeMesure: 'Finish: {valeur}',
      departEtArrivee: 'Start and finish',
      pastilleDepart: 'S',
      pastilleArrivee: 'F',
      pastilleDepartArrivee: 'S/F',
    },
  },
  profil: {
    paliers: {
      roulant: 'Runnable',
      soutenu: 'Sustained',
      raide: 'Steep',
      tresRaide: 'Very steep',
    },
    bornes: {
      roulant: 'under {seuil} %',
      soutenu: '{de} to {a} %',
      raide: '{de} to {a} %',
      tresRaide: '{seuil} % and over',
    },
    separateur: ', ',
    repereKm: 'km {valeur}',
    syntheseVue:
      '{distance}, altitude {min} to {max}, {dplus} of elevation gain. Technicality: {parts} of the distance. Based on gradient, uphill and downhill alike.',
    syntheseProfil:
      '{distance}, altitude {min} to {max}, {dplus} of elevation gain. Technicality: {parts} of the distance.',
    part: '{palier} {valeur} %',
    titre: 'Elevation profile of {nom}: {synthese}',
    axeKm: 'km',
    marqueurKm: ' · {repere}',
    marqueurDplus: ' · +{valeur} m gain',
    legende: '{palier} ({bornes}) — {valeur} % of the distance',
    note: 'Technicality is based on gradient, uphill and downhill alike — the grade measures how steep the ground is, not its direction.',
    curseurAria: 'Elevation profile reading cursor',
    lecture: '{km} · {altitude} · {pente} — {palier}',
    sens: {
      plat: 'flat',
      montee: 'uphill',
      descente: 'downhill',
    },
    ravitoLong: 'Aid station',
    ravitoCourt: 'Aid',
  },
  ravitaillements: {
    surtitre: 'Aid stations',
    titre: 'Where to drink, where to eat',
    intro:
      'Each race has its own aid stations: four on the Grande Boucle, two on the Boucle Moyenne. They are planned around the terrain: you rarely set off from them on the flat, so it is best to arrive having already drunk and eaten a little, without waiting for thirst.',
    stats: {
      points: 'Stations',
      plusLongTroncon: 'Longest stretch without an aid station',
      distance: 'Distance',
    },
    ariaPiste: 'Position of the aid stations on the course — {nom}',
    kmBorne: 'Km {valeur}',
    altitude: 'Altitude',
    dplus: 'Gain since the previous point',
    menu: 'On the menu',
    conseil: 'Tip',
    sante: 'Drinking and eating during the race',
    conseils: {
      boire:
        'Drink small sips regularly: allow 400 to 600 ml per hour, more if it is hot. Your urine should stay clear.',
      manger:
        'Eat from the first hour, before you feel hungry: a little energy every 30 to 45 minutes is better than one big late intake.',
      nouveaute:
        'Try nothing new on race day: products, drinks and food must have been tested in training.',
      gobelet:
        'Bring a cup or a soft flask: it limits waste and speeds up the stop.',
      alerte:
        'Persistent nausea, dizziness, shivering despite the heat, no urge to urinate: stop, tell a volunteer or the first-aid post. This general advice does not replace a doctor’s opinion.',
    },
    note: 'Locations, products offered and closing times are indicative, to be confirmed by the committee before the race.',
    services: {
      eau: 'Water',
      boissonIsotonique: 'Isotonic drink',
      fruitsSecs: 'Dried fruit',
      sale: 'Savoury',
      sucre: 'Sweet',
      boissonSucree: 'Sugary drink',
      fruits: 'Fruit',
    },
    postes: {
      'ravito-1': {
        nom: 'The first wind',
        detail:
          'The path drops from the stadium (677 m) and keeps plunging towards the lowest point of the course, 222 m at km 9.9. The aid station sits just before this valley floor, in the cool of the undergrowth.',
        conseil:
          'Drink here without hurrying, even if you are not thirsty: the climb that follows gains nearly 400 m of elevation up to the next aid station, and the high point of the course is still above. Set off with full flasks.',
      },
      'ravito-2': {
        nom: 'The middle climb',
        detail:
          'This is the most demanding stretch of the course: nearly 400 m of climbing since the previous point. The most complete aid station, a little over three kilometres from the summit (836 m, at km 18.2).',
        conseil:
          'Something salty (cheese, potato, broth) helps replace the sodium lost in sweat. Avoid drinking large amounts of plain water: it is better to alternate water and isotonic drink. Take enough to last until the summit.',
      },
      'ravito-3': {
        nom: 'The technical descent',
        detail:
          'The summit is behind you and the slope reverses: the descent that follows drops 270 m to the low point at km 24.4. The aid station is on a flat spot, before the steepest section.',
        conseil:
          'Your thighs have already worked hard: this is when cramps arrive. Eat a little, shorten your stride, keep your knees soft. Use the stop to check your laces and the state of your feet.',
      },
      'ravito-4': {
        nom: 'The final push',
        detail:
          'The last point before the finish, after the low point at km 24.4 (299 m). Two kilometres remain, but more than 200 m of climbing to get back to the stadium at 676 m.',
        conseil:
          'Do not trust the remaining distance: the last climb is steep. Drink a few mouthfuls, eat light, and keep some energy to climb at your own pace. No need to fill up completely: there is no more water after this.',
      },
      'moyenne-ravito-1': {
        nom: 'The valley floor',
        detail:
          'Six kilometres of descent from the stadium (677 m): the path has lost more than 350 m before this aid station. The lowest point of the course, 270 m, comes a little further on, at km 9.4.',
        conseil:
          'Long descents tire the legs without making you thirsty: drink and eat here all the same. Everything after this point goes uphill — nearly 490 m of elevation gain to the finish.',
      },
      'moyenne-ravito-2': {
        nom: 'Before the climb back',
        detail:
          'The low point is behind you and the slope has already steepened. The last point before the final 2.6 kilometres, which regain nearly 270 m to return to the stadium at 675 m.',
        conseil:
          'This is where you fill up: there is no more water before the finish. Eat light, set off in small steps, and keep some margin for the final climb.',
      },
    },
  },
  resultats: {
    metadata: {
      title: 'Results',
      description:
        'Provisional ranking by race and latest finishers of the Aït Aïssi Sports Weekend, updated as the race unfolds.',
    },
    partage: {
      titre: 'Results — Aït Aïssi Sports Weekend',
      description: 'Provisional ranking by race and latest finishers, updated as the race unfolds.',
    },
    surtitre: 'Race day',
    titre: 'Live results',
    chapeau:
      'Provisional ranking by race and latest finishers, synced as the race unfolds. Only bib numbers are shown.',
    indisponible: {
      message: 'Results are not available at the moment.',
      action: 'Please try again in a moment — this page will refresh by itself. Need help?',
      appeler: 'Call the team',
    },
    voirParcours: 'See the courses in detail',
    live: {
      temoin: 'Live results',
      synchronisation: 'syncing…',
      reconnexion: 'reconnecting…',
      classementProvisoire: 'Provisional ranking',
      recherche: {
        legende: 'Find a runner',
        dossard: 'Bib',
        exemple: 'e.g. 204',
        epreuve: 'Race',
        categorie: 'Category',
        toutes: 'All',
        effacer: 'Clear filters',
      },
      tableau: {
        aria: 'Ranking of {epreuve}',
        rang: 'Rank',
        dossard: 'Bib',
        temps: 'Time',
        categorie: 'Category',
        statut: 'Status',
      },
      statuts: {
        arrive: 'Finished',
        enCourse: 'Racing',
        abandonne: 'Withdrawn',
      },
      podium: {
        aria: 'First finishers',
        premier: '1st',
        deuxieme: '2nd',
        troisieme: '3rd',
        autre: '{n}th',
      },
      derniers: {
        titre: 'Latest finishers',
        aucun: 'No finisher yet.',
      },
      aucunDossard: 'No bib matches this search.',
      epreuve: {
        km: 'km',
        depart: 'start at {heure}',
        nonConfiguree: 'Start time not set — no ranking for this race.',
        aucunPartant: 'No starters yet.',
        abandons: 'Withdrawals: {liste}',
      },
    },
    carte: {
      titre: 'Race map',
      texte:
        'The bibs of runners sharing their position, on the race courses. The map only loads after you click — the rest of the page stays light.',
      afficher: 'Show the map',
      masquer: 'Hide the map',
      chargement: 'Loading the map…',
      echec: 'The map could not be loaded.',
      reessayer: 'Try again',
      reconnexion: 'reconnecting…',
      tuilesEchec: 'The map background is not loading — positions remain readable below.',
      ariaCarte: 'Map of runner positions and race courses',
      zoomAvant: 'Zoom in',
      zoomArriere: 'Zoom out',
      sansPosition: 'No position shared — the results tell the race',
      tardent: 'Positions are slow to arrive.',
      listeAria: 'Latest known positions by bib',
      legende:
        'Markers: bibs of runners who turned on GPS sharing. Faded markers: last known position more than an hour ago.',
    },
  },
  assistance: {
    appelerEquipe: 'Call the team',
    mentionLangues: 'Our assistance team answers in French, Arabic and English.',
    horsLigne: {
      titreDocument: 'Azzel — offline',
      titre: 'Your e-bib isn’t on your phone yet',
      texte:
        'Open your e-bib page at least once with a connection so it saves to this device.',
      reouvrir: 'Reopen the app as soon as the network is back.',
    },
  },
  selecteur: {
    aria: 'Language',
  },
};
