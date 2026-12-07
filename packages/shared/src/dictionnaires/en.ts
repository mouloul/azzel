import type { Dictionnaire } from './fr';

/**
 * Brouillon anglais (story 13.1) : relu en story 13.9 avant toute activation
 * en production. Noms de lieux en latin (décision PO du 07/12/2026) ; marques
 * (Azzel) inchangées ; noms d'épreuves traduits.
 */
export const en: Dictionnaire = {
  coquille: {
    nomLieu: 'Aït Aïssi',
    nomSite:
      'Aït Aïssi Trail',
    nomEvenement:
      'Aït Aïssi Sports Weekend',
    descriptionSite:
      'Registration, e-bib and race management for the Aït Aïssi Trail and the Aït Aïssi Sports Weekend — Sport, Health and Citizenship, in the village of Aït Aïssi (Yakouren).',
    descriptionEvenement:
      'Trail running in Kabylie: 28 km and 13 km on the paths of Aït Aïssi and in the Yakouren forest, starting from the Agni Lhoudh stadium. Two days of sport and celebration, with introductions to other sports for young and old.',
    lieuDepart:
      'Agni Lhoudh Stadium',
    imageAlt:
      'Aït Aïssi Trail, 2nd edition: runners on the start line, 28 km and 13 km',
    lienEvitement: 'Skip to content',
    logoAria: 'Aït Aïssi Sports Weekend — Home',
    navigationEntete: 'The race',
    navigationPied: 'The sports weekend',
    menuOuvrir: 'Open the menu',
    menuFermer: 'Close the menu',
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
      title: 'Aït Aïssi Trail — Aït Aïssi Sports Weekend',
      description:
        'Two trail races, 28 km and 13 km, starting at the Agni Lhoudh stadium, in the village of Aït Aïssi (Yakouren). Dates, races, courses and practical information for the 2027 edition.',
    },
    hero: {
      photoAlt: 'Runners gathered at the start of the trail, at the Agni Lhoudh stadium, 2026 edition',
      titre: 'Sports Weekend',
      titreModele: 'Sports Weekend {lieu}',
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
      titreLongue: 'The Aït Aïssi Grand Trail',
      titreMoyenne: 'The Aït Aïssi 13 km',
      nomLongue: '28 km race',
      nomMoyenne: '13 km race',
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
      avertissementVariation:
        'Routes, distances and elevation are given as a guide. The organisers reserve the right to change them, up to race day, to adapt to the weather, the state of the trails or runners’ safety.',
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
    chargement: 'Loading the map — {nom}…',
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
    titre: 'Elevation profile — {nom}: {synthese}',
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
      'Each race has its own aid stations: four on the 28 km, two on the 13 km. They are planned around the terrain: you rarely set off from them on the flat, so it is best to arrive having already drunk and eaten a little, without waiting for thirst.',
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
        aria: 'Ranking — {epreuve}',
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
  erreurs: {
    iam: {
      rate_limited: {
        message: 'Too many codes have been requested for this address.',
        action: 'Wait a few minutes before requesting another code.',
      },
      email_invalid: {
        message: 'This email address doesn’t look valid.',
        action: 'Check your address and try again.',
      },
      code_invalid: {
        message: 'Incorrect or expired code.',
        action: 'Check what you entered or request a new code.',
      },
      code_exhausted: {
        message: 'Five unsuccessful attempts: this code is no longer valid.',
        action: 'Request a new code.',
      },
      forbidden: {
        message: 'This action is reserved for organisers.',
        action: 'Sign in with an organiser account to continue.',
      },
      unauthenticated: {
        message: 'Your session has expired or been closed.',
        action: 'Sign in again to continue.',
      },
      db_unavailable: {
        message: 'Connection unavailable.',
        action: 'Try again in a moment.',
      },
      db_misconfigured: {
        message: 'Service unavailable: the database is misconfigured.',
        action: 'Let the organisers know: the application’s connection is misconfigured.',
      },
      ip_salt_misconfigured: {
        message: 'Service unavailable: the server configuration is incomplete.',
        action: 'Let the organisers know: AZZEL_IP_HASH_SALT is not set.',
      },
      email_send_failed: {
        message: 'The code could not be sent.',
        action: 'Try again in a moment.',
      },
      internal_error: {
        message: 'An unexpected error occurred.',
        action: 'Try again in a moment.',
      },
      langue_invalide: {
        message: 'This language is not available.',
        action: 'Choose French, Arabic or English.',
      },
      network_error: {
        message: 'Unable to reach the server.',
        action: 'Check your connection and try again.',
      },
    },
    inscriptions: {
      invalid_fields: {
        message: 'Some required fields are missing or invalid.',
        action: 'Correct the highlighted fields, then submit again.',
      },
      closed: {
        message: 'Registration has been closed since {date}.',
        action: 'Contact the organisers to find out whether late registration is possible.',
      },
      dossier_valide: {
        message: 'Your file has already been approved: it can no longer be edited here.',
        action: 'Contact the organisers for any change.',
      },
      dossier_en_validation: {
        message:
          'Your file is being reviewed by the organisers: it can no longer be edited until they decide.',
        action:
          'Made a mistake? Contact the organisers: they will reject your file, and you can then resume it with “Edit my registration”.',
      },
      dossier_liste_attente: {
        message:
          'Your registration is on the waiting list: no payment or document is requested until a place has been allocated to you.',
        action: 'The organisers will let you know by email as soon as a place is allocated to you.',
      },
      dossier_a_reprendre: {
        message: 'Your registration must be resumed first: it was refused or has expired.',
        action: 'Click “Edit my registration” from your area, then start again.',
      },
      invalid_body: {
        message: 'The request could not be read.',
        action: 'Reload the page and try again.',
      },
      body_too_large: {
        message: 'The request is too large.',
        action: 'Reload the page and try again.',
      },
      unauthenticated: {
        message: 'Your session has expired or been closed.',
        action: 'Sign in again to register.',
      },
      db_unavailable: {
        message: 'Connection unavailable.',
        action: 'Try again in a moment.',
      },
      internal_error: {
        message: 'An unexpected error occurred.',
        action: 'Try again in a moment.',
      },
      network_error: {
        message: 'Unable to reach the server.',
        action: 'Check your connection and try again.',
      },
    },
    acceptances: {
      both_required: {
        message: 'Both acceptances are required: waiver and rules.',
        action: 'Read the documents, then tick both boxes before submitting.',
      },
      no_coureur: {
        message: 'There is no registration in your name for this edition.',
        action: 'Complete your registration first, then accept the documents.',
      },
      documents_missing: {
        message: 'The waiver or the rules are not published: acceptance is not possible.',
        action: 'Try again in a moment or contact the organisers.',
      },
      invalid_body: {
        message: 'The request could not be read.',
        action: 'Reload the page and try again.',
      },
      body_too_large: {
        message: 'The request is too large.',
        action: 'Reload the page and try again.',
      },
      unauthenticated: {
        message: 'Your session has expired or been closed.',
        action: 'Sign in again to accept the documents.',
      },
      db_unavailable: {
        message: 'Connection unavailable.',
        action: 'Try again in a moment.',
      },
      internal_error: {
        message: 'An unexpected error occurred.',
        action: 'Try again in a moment.',
      },
      network_error: {
        message: 'Unable to reach the server.',
        action: 'Check your connection and try again.',
      },
      timeout: {
        message: 'The server is taking too long to respond.',
        action: 'Try again in a moment.',
      },
    },
    preuve: {
      format: {
        message: 'This format is not accepted. Accepted formats: {formats}.',
        action: 'Take a photo of your receipt (JPEG, PNG, WebP) or export it as a PDF, then send it again.',
      },
      numero_transaction_invalide: {
        message: 'The transaction number is invalid.',
        action: 'Copy it exactly as it appears on your receipt, then send your proof again.',
      },
      numero_transaction_deja_utilise: {
        message: 'This transaction number is already linked to another file.',
        action: 'Check the number on your receipt. If it really is yours, call the team.',
      },
      identique_refusee: {
        message:
          'This identical proof has already been refused — submit a different version or call the team.',
        action: 'Choose another file (a new photo, a different PDF), then send it again.',
      },
      acceptations_manquantes: {
        message:
          'The waiver and the rules must be accepted before you submit your proof of payment.',
        action: 'Accept them on the documents page, then submit your proof.',
      },
      too_large: {
        message: 'Your proof is still too large after compression ({taille} against {max} allowed).',
        action: 'Retake the photo closer up, or export a lighter PDF, then send it again.',
      },
      no_coureur: {
        message: 'There is no registration in your name for this edition.',
        action: 'Complete your registration first, then submit your proof of payment.',
      },
      no_edition: {
        message: 'No edition is configured: submitting a proof is not possible.',
        action: 'Try again in a moment or contact the organisers.',
      },
      invalid_body: {
        message: 'The request could not be read.',
        action: 'Reload the page and try again.',
      },
      body_too_large: {
        message: 'The request is too large.',
        action: 'Reload the page and try again.',
      },
      unauthenticated: {
        message: 'Your session has expired or been closed.',
        action: 'Sign in again to submit your proof of payment.',
      },
      db_unavailable: {
        message: 'Connection unavailable.',
        action: 'Try again in a moment.',
      },
      internal_error: {
        message: 'An unexpected error occurred.',
        action: 'Try again in a moment.',
      },
      network_error: {
        message: 'Unable to reach the server.',
        action: 'Check your connection and try again.',
      },
      timeout: {
        message: 'The server is taking too long to respond.',
        action: 'Try again in a moment.',
      },
    },
    champs: {
      epreuve: {
        obligatoire: 'Choose your race.',
        aucune: 'No race is available for this edition.',
        inconnue: 'Unknown race: choose {liste}.',
        inconnue_generique: 'Unknown race: choose one of the races shown.',
      },
      prenom: {
        obligatoire: 'Your first name is required.',
        trop_long: '{max} characters maximum for the first name.',
      },
      nom: {
        obligatoire: 'Your last name is required.',
        trop_long: '{max} characters maximum for the last name.',
      },
      telephone: {
        obligatoire: 'Your phone number is required.',
        format: 'This phone number doesn’t look valid.',
      },
      contactUrgenceNom: {
        obligatoire: 'The name of your emergency contact is required.',
        trop_long: '{max} characters maximum for the emergency contact’s name.',
      },
      contactUrgenceTelephone: {
        obligatoire: 'Your emergency contact’s number is required.',
        format: 'This emergency number doesn’t look valid.',
      },
      dateNaissance: {
        obligatoire: 'Your date of birth is required.',
        invalide: 'Invalid date of birth.',
        futur: 'Your date of birth cannot be in the future.',
        mineur: 'The races are for adults only: you must be {min} or over on race day.',
        trop_age: 'You must be between {min} and {max} years old on race day.',
      },
      tailleTshirt: {
        obligatoire: 'Choose your T-shirt size.',
      },
      genre: {
        obligatoire: 'Say whether you are running as a woman or as a man.',
      },
      wilaya: {
        obligatoire: 'Choose your wilaya.',
      },
      pays: {
        obligatoire: 'Enter your country of residence.',
      },
      hebergement: {
        tizi_ouzou:
          'Accommodation is reserved for participants coming from a wilaya other than Tizi Ouzou.',
      },
      delaiPreuveHeures: {
        bornes: 'Enter a time limit between {min} and {max} hours (30 days).',
      },
      conjonctionOu: 'or',
      repli: 'This value is not valid.',
    },
  },
  connexion: {
    parcours: {
      connexion: {
        surtitre: 'Log in',
        titre: 'Log in',
        lead: 'Enter your email address: you will receive a 6-digit code, valid for {duree}.',
      },
      inscription: {
        surtitre: 'Create my account',
        titre: 'Create my account',
        lead: 'Enter your email address: you will receive a 6-digit code, valid for {duree}. You will then fill in your registration.',
      },
    },
    duree: {
      une: '{n} minute',
      plusieurs: '{n} minutes',
    },
    email: {
      libelle: 'Email address',
      recevoir: 'Get my code',
      envoi: 'Sending…',
      reessayerDans: 'Try again in {n} s',
    },
    code: {
      titre: 'Enter your code',
      leadAvant: 'A 6-digit code has been sent to',
      leadApres: '— valid for {duree}.',
      libelle: '6-digit code',
      valider: 'Confirm my code',
      verification: 'Checking…',
      renvoyer: 'Send a new code',
      renvoyerDans: 'Send a new code ({n} s)',
      modifierEmail: 'Change the email address',
    },
    guide: {
      titre: 'How it works',
      email: {
        titre: 'Your email address',
        texte: 'You receive a 6-digit code straight away, valid for {duree}. No password to remember.',
      },
      code: {
        titre: 'The code sent by email',
        texte:
          'Open your inbox and copy the code. If it doesn’t arrive, check your junk folder or ask for another one.',
      },
      etatCourante: '— step {n} of {total}, in progress',
      etatFait: '— done',
      suite:
        'You will then complete your registration on the next screen — identity and race, waiver and rules, then proof of payment. A step tracker guides you there until your bib is confirmed.',
      aide: {
        titre: 'Need help to register?',
        texte: 'Give us a call, we will guide you step by step.',
      },
    },
  },
  inscription: {
    metadata: {
      title: 'Registration for the edition',
    },
    page: {
      surtitre: 'Registration',
      connexionIndisponible: 'Connection unavailable',
      inscriptionIndisponible: 'Registration unavailable',
      retourEspace: 'Back to my area',
      aucuneEdition: {
        titre: 'No edition available',
        texte: 'No edition is set up at the moment. Please try again later.',
      },
      fermees: {
        titre: 'Registration is closed',
        lead: 'Registration closed on {date}.',
        indice: 'Contact the organisers to find out whether late registration is still possible.',
      },
      enValidation: {
        titre: 'File under review',
        lead: 'Your proof of payment has been submitted: the organisers are reviewing your file. It can no longer be edited until they decide.',
        indice:
          'Sent the wrong file or the wrong information? Contact the organisers: they will reject your file, and you can then resume it.',
      },
      valide: {
        titre: 'File already approved',
        lead: 'The organisers have approved your file: it can no longer be edited online.',
      },
      voirInscription: 'View my registration',
      refuse: {
        titre: 'Your file has been refused.',
        motif: 'Reason:',
        avant:
          'Correct your registration, then save it: it starts again from the beginning. If a place is left, it is reserved for you with a new deadline to submit a',
        nouvelle: 'new',
        apres:
          'proof of payment (the refused proof no longer counts); otherwise, you go on the waiting list.',
      },
      expiree: {
        avant: 'Your registration has',
        expire: 'expired',
        apres:
          'for lack of proof of payment within the deadline, and your place has been released. Save your registration again to resume it: if a place is left, it is reserved for you with a new deadline; otherwise, you go on the waiting list.',
      },
      attente: {
        avant: 'All bibs have been taken: your registration is saved on the',
        liste: 'waiting list',
        apres:
          '. You can still correct it. No payment is needed until a place has been allocated to you — the organisers will let you know by email.',
      },
    },
    form: {
      surtitre: 'Registration',
      titreNouveau: 'Sign up',
      titreModifier: 'Edit my registration',
      lead: 'It all starts here. {edition} — race {date}. Before the Aït Aïssi trails, a few details to share with us. We will guide you all the way to your bib.',
      dejaInscrit: 'A registration already exists in your name: sending again updates your file.',
      obligatoire: '(required)',
      identite: {
        legende: 'Your identity',
        prenom: 'First name',
        nom: 'Last name',
        dateNaissance: 'Date of birth',
        aideDateNaissance:
          'The races are for adults only. Your age category is calculated on race day.',
        genre: 'Gender',
        femme: 'Woman',
        homme: 'Man',
        telephone: 'Phone',
        aideTelephone: 'Local format (05…) or international (+213…).',
        wilaya: 'Wilaya you are coming from',
        choisirWilaya: 'Choose your wilaya',
        etranger: 'Abroad',
      },
      epreuve: {
        legende: 'Your race',
        aria: 'Race',
        aide: 'One race only',
        distance: '{valeur} km',
      },
      urgence: {
        legende: 'Emergency contact',
        nom: 'Emergency contact’s name',
        aideNom: 'The person to call on race day if needed.',
        telephone: 'Emergency contact’s phone',
      },
      tshirt: {
        legende: 'T-shirt',
        taille: 'T-shirt size',
        choisir: 'Choose a size',
      },
      hebergement: {
        legende: 'Accommodation',
        souhait: 'I would like accommodation ({prix} DA)',
        complet: 'Accommodation is full: all beds are taken. You can register without it.',
        intro:
          'Villagers open their homes to runners who come from afar. You spend the night with one of them, the evening before the trail.',
        nuit: 'One night in shared accommodation, with a local family, in the village',
        diner: 'Dinner in the evening',
        petitDejeuner: 'Breakfast before the start',
        reserve: 'Reserved for participants coming from a wilaya other than Tizi Ouzou.',
        resteUne: '{n} place left out of {capacite}.',
        restePlusieurs: '{n} places left out of {capacite}.',
        paiement: 'The amount is added to your payment: one payment, one proof.',
      },
      envoi: {
        suiteModification:
          'Your changes are saved; you then pick up your file where it stands.',
        suiteNouveau: 'Next step: the waiver and the rules to accept.',
        enCours: 'Sending…',
        enregistrer: 'Save changes',
        valider: 'Confirm and continue',
      },
      recap: {
        aria: 'Summary of your registration',
        titre: 'Summary before sending',
        categorie: 'Category on race day: {categorie} ({age} years old)',
        urgence: 'Emergency contact: {nom} · {telephone}',
        provenance: 'Coming from: {provenance}',
        tshirt: 'T-shirt: {taille}',
        vide: 'The summary appears once all required fields are filled in.',
      },
      categories: {
        Senior: '18–39 years',
        V1: '40–49 years',
        V2: '50–59 years',
        V3: '60 years and over',
      },
      reconnecter: 'Sign in again',
    },
  },
  encartEcheance: {
    titre: 'Your place is reserved until',
    texte: 'Submit your proof of payment before this date. After that,',
    fort: 'your registration expires and your place is released',
    fin: 'for another runner.',
  },
  filEtapes: {
    aria: 'Steps of your file',
    fait: 'Done',
    aFaire: 'To do',
    courante: 'Step {n} of {total} — in progress',
    etapes: {
      inscription: 'Registration',
      documents: 'Documents',
      paiement: 'Payment',
      validation: 'Validation',
    },
  },
  acceptations: {
    metadata: {
      title: 'Waiver and rules',
    },
    page: {
      surtitre: 'Documents',
      connexionIndisponible: 'Connection unavailable',
      documentsIndisponibles: 'Documents unavailable',
      retourEspace: 'Back to my area',
      aucuneEdition: {
        titre: 'No edition available',
        texte: 'No edition is configured at the moment. Try again later.',
      },
      sansInscription: {
        titre: 'Register first',
        lead: 'The health waiver and the rules are signed after you have registered.',
        inscrire: 'Register for the {slug} edition',
      },
      fermees: {
        titre: 'Registration is closed',
        lead: 'Registration closed on {date}: online acceptance is no longer possible.',
      },
      nonPublies:
        'The organisers have not yet published both the health waiver and the rules. Try again later.',
      figee: {
        sansInscription: {
          titre: 'Register first',
          texte: 'The waiver and the rules are accepted after you have registered for the edition.',
          lien: 'Register',
        },
        enValidation: {
          titre: 'File under review',
          texte:
            'Your proof has been submitted: the organisers are reviewing your file. The acceptances can no longer be changed until they decide.',
          lien: 'View my registration',
        },
        refuse: {
          titre: 'File refused',
        },
        expiree: {
          titre: 'Registration expired',
        },
        reprise: {
          texte: 'Your file must be resumed first: edit your registration, then accept the documents.',
          lien: 'Edit my registration',
        },
        listeAttente: {
          titre: 'Registration on the waiting list',
          texte:
            'The documents are accepted once a place has been allocated: the organisers will let you know by email.',
          lien: 'View my registration',
        },
        valide: {
          titre: 'File already approved',
          texte:
            'Your file has been approved by the organisers: the acceptances can no longer be changed online.',
          lien: 'View my registration',
        },
      },
    },
    form: {
      surtitre: 'Required documents',
      titre: 'Waiver and rules',
      lead: 'Two documents to read before going any further: the health waiver and the rules. Open them one after the other — a box can only be ticked once its document has been opened. Then tick both boxes and submit: without these two agreements, your registration cannot continue.',
      indice: 'Your acceptance is recorded with the date, the time and the version of the documents you read.',
      dejaAcceptes:
        'Already accepted on {date} — waiver {decharge} · rules {reglement}. Accepting again updates the timestamp and the version.',
      derouler: 'Expand',
      versionFrancaiseFaitFoi:
        'These texts are translated for information only: only the French version is authoritative.',
      voirFrancais: 'Read the French text (authoritative version)',
      noteAvec: 'I have read and I accept “{titre}”',
      noteSans: 'I have read and I accept this document',
      legende: 'Acceptances — both boxes are required',
      aideDerouler: 'Open the document above to be able to accept it.',
      erreurCases: 'Tick both boxes: both acceptances are required.',
      suite: 'Next step: submitting your proof of payment.',
      enregistrement: 'Saving…',
      accepterDeux: 'I accept both documents',
      accepter: 'Accept the documents',
      reconnecter: 'Sign in again',
    },
  },
  preuve: {
    metadata: {
      title: 'CCP proof of payment',
    },
    doute:
      'Unsure about the file you sent? Don’t worry, it happens: call the team. They will refuse this submission, and you can resume your file with “Edit my registration” to send the right one.',
    numeroTransaction: 'Transaction number: {numero}',
    page: {
      surtitre: 'Proof of payment',
      connexionIndisponible: 'Connection unavailable',
      depotIndisponible: 'Submission unavailable',
      retourEspace: 'Back to my area',
      aucuneEdition: {
        titre: 'No edition available',
        texte: 'No edition is configured at the moment. Try again later.',
      },
      sansInscription: {
        titre: 'Register first',
        lead: 'The CCP proof of payment is submitted after you have registered for the edition.',
        inscrire: 'Register for the {slug} edition',
      },
      recue: {
        titre: 'Proof received',
        avant: 'Thank you! Your file is',
        gras: 'under review',
        apres:
          ': the team is checking your payment and will email you as soon as it is done. You have nothing more to do until then, we will take care of the rest.',
        deposee: 'Proof submitted',
        deposeeLe: 'Submitted on {date} · {format}',
        detailIndisponible: 'Your proof is recorded; its details are temporarily unavailable.',
        retour: 'Back to my area',
      },
      fermees: {
        titre: 'Registration is closed',
        lead: 'Registration closed on {date}: submitting a proof online is no longer possible.',
      },
      figee: {
        refuse: 'File refused',
        expiree: 'Registration expired',
        listeAttente: 'Registration on the waiting list',
        valide: 'File already approved',
        refusee: 'Your proof was refused.',
        motif: 'Reason:',
        reprise:
          'Your file must be resumed first: edit your registration. If a place is left, it is reserved for you with a new deadline to submit a new proof.',
        attente:
          'No payment is due until a place has been allocated to you: the organisers will let you know by email.',
        valideLead:
          'Your file has been approved by the organisers: the proof of payment can no longer be changed online.',
        modifier: 'Edit my registration',
        voir: 'View my registration',
      },
      documentsManquants: {
        titre: 'Accept the waiver and the rules first',
        lead: 'Your proof of payment is submitted once the health waiver and the rules have been accepted.',
        lien: 'Accept the waiver and the rules',
      },
      montant: {
        avant: 'Amount to pay:',
        total: '{montant} DA',
        avecHebergement:
          ' — bib {dossard} DA and accommodation {hebergement} DA, in a single payment.',
        dossardSeul: ' — the bib only.',
      },
    },
    comptes: {
      surtitre: 'Where to pay',
      titre: 'Reminder of the event accounts',
      introDeux: 'Pay the amount above into one of the two accounts below, CCP or Baridimob (not both).',
      introUn: 'Pay the amount above into the account below.',
      ccp: 'CCP account',
      titulaire: 'Account holder',
      ou: 'or',
      baridimob: 'Baridimob RIP',
      regles: {
        unVersement: {
          titre: 'One payment per person.',
          texte:
            'Each runner pays their own participation, in a single payment: one payment is valid for one registration only.',
        },
        recu: {
          titre: 'The CCP or Baridimob receipt',
          texte: 'carries a transaction number. It must be perfectly legible on the attached file.',
        },
        unique: {
          titre: 'This number is unique.',
          texte:
            'You enter it below; the system checks that it has never been used, so that a single receipt cannot validate several registrations.',
        },
      },
    },
    form: {
      surtitre: 'Proof of payment',
      titreRecue: 'Proof received',
      titreFige: 'File under review',
      titre: 'Submit your CCP or Baridimob proof of payment',
      lead: 'A photo or document of your transfer receipt: it is compressed on your phone, then submitted ({max} maximum).',
      obligatoire: '(required)',
      formats: 'JPEG, PNG, WebP or PDF',
      unite: 'KB',
      numero: {
        libelle: 'Transaction number',
        aide: 'It appears on your receipt (“Transaction identifier”). A number can only support one file.',
        erreurObligatoire: 'Enter the transaction number from your receipt.',
        erreurFormat:
          'The transaction number is {min} to {max} characters long (digits and letters).',
      },
      pret: {
        titre: 'Ready to send',
        apercu: 'Preview of your proof of payment',
        compressee: 'Compressed on your phone: {avant} → {apres}',
        telQuel: '{taille} (already {max} or less: sent as it is)',
      },
      fichier: {
        libelle: 'Your receipt (photo or PDF)',
        aide: 'Accepted formats: {formats}. No other format is accepted.',
        compression: 'Compressing {taille}…',
      },
      erreursFichier: {
        heic: 'iPhone photos in HEIC format are not accepted. Open Settings > Camera > Formats > “Most Compatible”, retake the photo, then send it again.',
        format: 'This format is not accepted. Accepted formats: {formats}.',
        illisible: 'Unable to read this file. Try again, or choose another photo.',
        contenu:
          'This file is neither an image nor a PDF (checked on its content). Accepted formats: {formats}.',
        pdfLourd:
          'This PDF is {taille}: {max} maximum. A PDF cannot be compressed here — export a lighter version.',
        compressionImpossible:
          'Unable to compress this image below {max}. Retake the photo closer up, or export a PDF.',
        imageIllisible: 'Unable to read this image. Accepted formats: {formats}.',
      },
      boutons: {
        envoi: 'Sending…',
        reessayer: 'Try again',
        envoyer: 'Send my proof',
        autreFichier: 'Choose another file',
      },
      reconnecter: 'Sign in again',
      voirPreuve: 'View my submitted proof',
      retour: 'Back to my area',
    },
    envoyee: {
      merci: 'Thank you! Your proof of payment has arrived.',
      verifAvant: 'The organising team will check your payment: your file is now',
      verifGras: 'under review',
      verifApres: '. You will receive an email as soon as it is done.',
      rien: 'You have nothing more to do until then. Take a breath, we will take care of the rest.',
      recueLe: 'Received on {date}',
      avite: 'See you soon on the trails!',
      voirDossier: 'View my file',
    },
    tuto: {
      surtitre: 'How to pay',
      titre: 'Paying step by step',
      intro:
        'Two ways to pay: from the BaridiMob app, or at the counter of a post office. Open the one that applies to you.',
      montant: '{montant} DA',
      baridimob: {
        titre: 'Pay with BaridiMob (account-to-account transfer)',
        infographie: 'Infographic: paying with BaridiMob in 9 steps, detailed below.',
        agrandir: 'Open the image full size',
        aSaisir: 'To enter in BaridiMob',
        rip: 'Beneficiary RIP (step 4)',
        titulaire: 'Account holder to check (step 5)',
        montantExact: 'Exact amount (step 6)',
        e1: 'Open the BaridiMob app and sign in to your account.',
        e2: 'Go to the “Transfers” section.',
        e3: 'Choose “Transfer to a CCP account”.',
        e4: 'Enter the beneficiary’s CCP account number (RIP).',
        e5: 'Check the beneficiary’s details before continuing.',
        e6: 'Enter the exact amount of the registration fee.',
        e7: 'Check the beneficiary and the amount one last time.',
        e8: 'Confirm the transfer with your security code.',
        e9: 'Once the transfer is made, download the confirmation: this is what you will submit below.',
      },
      guichet: {
        titre: 'Pay at the counter of a post office (CCP transfer)',
        e1: 'Go to a post office with your identity document.',
        e2: 'Ask for a payment slip for a CCP account.',
        e3: 'Fill in the beneficiary’s CCP account number and the account holder’s name.',
        e4: 'Write the exact amount of the registration fee.',
        e5: 'Give your first and last names as the payer: the receipt must be linkable to your registration.',
        e6: 'Hand the slip and the money to the clerk.',
        e7: 'Take the stamped receipt: it carries the transaction number.',
        e8: 'Photograph the whole receipt, flat and legible: this is the photo you will submit below.',
        compte: 'CCP account: {compte}',
        montantDonnee: 'Amount: {montant}',
      },
    },
  },
  espaceCoureur: {
    metadata: { title: 'Runner area' },
    surtitre: 'Runner area',
    connexionIndisponible: {
      titre: 'Connection unavailable',
      message: 'Connection unavailable.',
      action: 'Try again in a moment.',
    },
    compte: {
      titre: 'You are signed in',
      leadAvant: 'Your access is linked to',
      leadApres: '.',
      session: 'Session opened on {date}',
      unique: 'Single session: signing in on another device signs this one out automatically.',
      deconnexion: 'Sign out',
      deconnexionEnCours: 'Signing out…',
    },
    dossier: {
      surtitre: 'File',
      indisponible: 'Checklist unavailable',
      aucuneEdition: {
        titre: 'No edition available',
        texte: 'No edition is set up at the moment. Try again later.',
      },
      titre: 'Your file — {edition}',
      statut: 'Status:',
      lienEdossard: 'Your e-bib — QR code to show at the desk',
      fermees: 'Registration is closed: the checklist stays available, each page handles its own state.',
    },
    recap: {
      aria: 'Summary of your registration',
      titre: 'Summary',
      epreuve: 'Race:',
      categorie: 'Category:',
      tshirt: 'T-shirt:',
      urgence: 'Emergency contact:',
      course: 'Race date:',
    },
    langueEmails: {
      titre: 'Email language',
      lead: 'Choose the language of the emails you receive from the organisers. This setting does not change the language of the site.',
      enregistrer: 'Save',
      enCours: 'Saving…',
      succes: 'Email language saved.',
    },
  },
  eDossard: {
    metadata: { title: 'Your e-bib' },
    surtitre: 'E-bib',
    revenirEspace: 'Back to my area',
    retourEspace: 'Back to my area',
    aucuneEdition: {
      titre: 'No edition available',
      texte: 'No edition is set up at the moment. Try again later.',
    },
    indisponible: {
      titre: 'E-bib unavailable',
      hint: 'If you already opened this page online, your e-bib stays readable offline.',
    },
    arrive: {
      titre: 'Your e-bib is on its way',
      lead: 'Your e-bib will be ready as soon as the organisers validate your file.',
      hint: 'Come back after validation: your QR code will appear, ready to show at the bib collection desk.',
      revoirChecklist: 'Back to my checklist',
    },
    pret: {
      surtitre: 'E-bib — {edition}',
      titre: 'Your e-bib is ready',
      lead: 'Show this QR code at the bib collection desk. It stays readable without a network.',
      panneauAria: 'Your bib',
      numeroAvenir: 'Number to come',
      numeroNote: 'The organisers assign your number before the race — your QR code already works.',
      badge: 'OFFLINE READY',
      qrAria: 'E-bib QR code of {nom}',
      qrLegende: 'Show this QR code at the bib collection desk.',
      conseilTitre: 'Keep it in your pocket',
      conseil:
        'Add this page to your phone’s home screen (Share menu → “Add to Home Screen”): your e-bib stays readable without a network, even weeks later.',
    },
  },
  checklist: {
    pieces: {
      email: 'Email verified',
      epreuve: 'Race chosen',
      decharge: 'Waiver accepted',
      reglement: 'Rules accepted',
      preuve: 'CCP payment proof submitted',
      validation: 'File validated',
    },
    etats: {
      fait: 'Done',
      refuse: 'Refused',
      expiree: 'Expired',
      aFaire: 'To do',
      enAttenteValidation: 'Awaiting validation by the organisers',
      apresPreuve: 'After your payment proof',
      indisponible: 'Unavailable (try again later)',
    },
    noteExpiree:
      'Registration expired for lack of proof within the deadline — edit your registration to resume it.',
    actions: {
      inscrire: 'Register for the {slug} edition',
      modifier: 'Edit my registration',
      accepterDocuments: 'Accept the waiver and the rules',
      documentsEnsemble: 'Both documents are accepted together',
      deposerPreuve: 'Submit your CCP payment proof',
      inscriptionsFermees: 'Registration closed',
    },
    compteur: {
      une: '{faites} item out of {total}',
      plusieurs: '{faites} items out of {total}',
    },
    bandeauValide: 'File validated — bib ready',
    refus: {
      titre: 'Your file has been refused.',
      motif: 'Reason: {motif}',
    },
  },
  statuts: {
    enConstitution: 'Awaiting payment proof',
    enValidation: 'Awaiting validation by the organisers',
    valide: 'Validated',
    refuse: 'Refused',
    listeAttente: 'Waiting list',
    expiree: 'Expired',
  },
  /**
   * E-mails coureurs (story 13.5) : objets, corps et boutons. Le français reprend
   * mot pour mot les textes historiques ; l'anglais en est la copie tant que ses
   * gabarits n'existent pas (13.8) : un compte réglé sur `en` reçoit le français.
   */
  emails: {
    commun: {
      nomEvenement: 'Week-end Sportif Aït Aïssi',
      lieu: 'Village d’Aït Aïssi, Yakouren',
      signature: 'L’équipe Azzel',
      auRevoir: 'À bientôt,',
      messageAutomatique: 'Message automatique envoyé par Azzel.',
      boutonSecours: 'Le bouton ne s’ouvre pas ? Copie ce lien :',
      salutation: 'Salut {prenom},',
      salutationAnonyme: 'Salut,',
    },
    inscriptionRecue: {
      objet: 'Azzel — ton inscription est bien reçue',
      apercu: 'Il reste deux étapes pour compléter ton dossier.',
      surtitre: 'Inscription',
      titre: 'Inscription bien reçue',
      paragraphe: 'Ton inscription à l’épreuve « {epreuve} » est bien reçue.',
      introEtapes: 'Il reste à compléter ton dossier, depuis ton espace coureur :',
      etape1: 'Accepte la décharge et le règlement.',
      etape2: 'Dépose ta preuve de paiement CCP.',
      bouton: 'Compléter mon dossier',
    },
    dossierValide: {
      objet: 'Azzel — ton dossier est validé',
      apercu: 'Bonne nouvelle : ton dossier pour « {epreuve} » est validé.',
      surtitre: 'Dossier',
      titre: 'Ton dossier est validé',
      encart: 'Bonne nouvelle : ton dossier pour l’épreuve « {epreuve} » est validé.',
      rienAFaire: 'Rien d’autre à faire — on se retrouve au départ.',
    },
    dossierRefuse: {
      objet: 'Azzel — ton dossier est refusé',
      apercu: 'Ton dossier est à reprendre : voici pourquoi, et comment faire.',
      surtitre: 'Dossier',
      titre: 'Ton dossier est refusé',
      paragraphe: 'Ton dossier pour l’épreuve « {epreuve} » a été refusé.',
      libelleMotif: 'Motif',
      reprise:
        'Pour le reprendre, clique sur « Modifier mon inscription » depuis ton espace coureur, puis dépose une nouvelle preuve de paiement (la preuve refusée ne compte plus).',
      place:
        'S’il reste une place, elle t’est réservée avec un nouveau délai ; sinon, tu passes en liste d’attente.',
      bouton: 'Reprendre mon dossier',
      assistance: 'Appeler l’équipe',
    },
    rappelJ7: {
      objet: 'Ta course approche — prépare ta batterie',
      apercu: 'Batterie chargée, application ouverte : trois réflexes pour le jour J.',
      surtitre: 'J-7',
      titre: 'Ta course approche',
      courseLe: 'Ta course est le {date} — c’est bientôt.',
      courseBientot: 'Ta course arrive bientôt.',
      introEtapes: 'Pour que ton suivi et ton e-dossard tiennent jusqu’à l’arrivée :',
      etape1: 'Pars avec une batterie chargée à 100 %.',
      etape2:
        'Ne tue pas l’application Azzel pendant la course — verrouille l’écran, mais laisse l’app ouverte.',
      etape3: 'Batterie fragile ? Une powerbank est en vente au village des partenaires.',
      rappelApplication: 'Ton e-dossard et ton suivi t’attendent dans l’application.',
      bouton: 'Ouvrir l’application',
      assistance: 'Une question ? Appelle l’équipe',
    },
    rappelPreuve: {
      objet: 'Azzel — ta place t’attend encore jusqu’à demain',
      apercu: 'Ta preuve de paiement manque encore : dépose-la à temps pour garder ta place.',
      surtitre: 'Rappel',
      titre: 'Ta place t’attend encore',
      paragraphe: 'Ta place est réservée, mais ta preuve de paiement manque encore.',
      avecEcheance: 'Dépose-la avant le {echeance}, sinon ta place repart aux autres coureurs.',
      sansEcheance: 'Elle doit être déposée avant la fin de ton délai, sinon ta place repart.',
      bouton: 'Déposer ma preuve',
      assistance: 'Une question ? Appelle l’équipe',
    },
    inscriptionExpiree: {
      objet: 'Azzel — ton inscription a expiré',
      apercu: 'Ta place a été rendue, mais tu peux encore reprendre ton inscription.',
      surtitre: 'Inscription',
      titre: 'Ton inscription a expiré',
      paragraphe:
        'Faute de preuve de paiement dans le délai, ton inscription à {edition} a expiré et ta place a été rendue.',
      reprise:
        'Rien n’est perdu : depuis ton espace coureur, clique sur « Modifier mon inscription » et enregistre-la de nouveau.',
      encart:
        'S’il reste une place, elle t’est réservée avec un nouveau délai pour déposer ta preuve ; sinon, tu passes en liste d’attente.',
      bouton: 'Reprendre mon inscription',
      assistance: 'Si tu as versé à temps, appelle l’équipe',
    },
    codeConnexion: {
      objet: 'Ton code de connexion Azzel',
      apercu: 'Ton code Azzel : {code} — valable {minutes} minutes.',
      surtitre: 'Connexion',
      titre: 'Ton code de connexion',
      intro: 'Saisis ce code sur la page de connexion :',
      validite:
        'Il est valable {minutes} minutes. Si tu n’as rien demandé, ignore simplement cet email : personne ne peut se connecter sans ce code.',
    },
  },
  selecteur: {
    aria: 'Language',
  },
};
