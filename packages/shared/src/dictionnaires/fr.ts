/**
 * Dictionnaire français : SOURCE des clés. `ar` et `en` sont annotés du type
 * `Dictionnaire` dérivé d'ici — une clé manquante (ou en trop) fait échouer
 * `pnpm typecheck`. Story 13.1 : coquille du site (en-tête, pied de page,
 * navigation), sélecteur de langue et, depuis la 13.3.1, chrome client (bascule
 * de thème, « Mon trail », lien d'administration) ; depuis la 13.3.2, accueil,
 * région, retour en images et composants partagés de la vitrine (`vitrine`) ;
 * depuis la 13.3.4, résultats en direct et carte de la course ; le reste suit
 * en 13.4.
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
  unites: {
    km: 'km',
    m: 'm',
  },
  parcours: {
    metadata: {
      title: 'Parcours',
      description:
        'Parcours, dénivelés, horaires et ravitaillements des deux trails du Week-end Sportif Aït Aïssi — édition 2027.',
    },
    surtitre: 'Se préparer',
    titre: 'Les parcours',
    chapeau:
      'Deux trails au départ du stade Agni Lhoudh, sur les sentiers de la forêt de Yakouren. Les détails de l’édition 2027 sont confirmés par le comité avant publication.',
    sansEpreuves:
      'Les parcours détaillés de l’édition 2027 seront publiés après confirmation par le comité.',
    lienRegion: 'Préparez votre séjour dans la région',
    points: {
      depart: 'Départ',
      arrivee: 'Arrivée',
      ravitaillement: 'Ravitaillement {n}',
    },
    section: {
      surtitre: 'Les parcours',
      titre: 'Comparer les deux trails',
      chapeau:
        'Choisissez une épreuve : la fiche affichée la suit entièrement, du kilométrage au tracé GPX.',
      sansFichesDebut: 'Les fiches des épreuves sont publiées sur la',
      sansFichesLien: 'page Parcours',
      sansFichesFin: '.',
      choisirEpreuve: 'Choisir l’épreuve',
      voirDetail: 'Voir le détail des parcours',
      epreuvePhare: 'Épreuve phare',
      rubriques: {
        relief: 'Relief',
        effort: 'Effort',
        pentes: 'Pentes',
      },
      synthese: {
        distance: 'Distance',
        denivelePositif: 'Dénivelé positif',
        deniveleNegatif: 'Dénivelé négatif',
        altitude: 'Altitude',
        heureDepart: 'Heure de départ',
        barriereHoraire: 'Barrière horaire',
      },
      annonceViz:
        'La carte en relief et le profil altimétrique seront publiés avec le tracé officiel. En attendant, comparez les fiches et téléchargez les tracés GPX.',
      telechargerGpx: 'Télécharger le tracé GPX',
      pointsDePassage: 'Points de passage',
      troncon: {
        deuxMorceaux: '{a} et {b}',
        depuisDepart: '{morceaux} depuis le départ',
        depuisPrecedent: '{morceaux} depuis le point précédent',
      },
    },
    fiche: {
      reliefDepart:
        'Départ à {depart}. Le point bas est à {bas} ({kmBas}), le point haut à {haut} ({kmHaut}) : {amplitude} d’amplitude sur {distance}.',
      reliefMontee:
        'La plus longue montée s’étire sur {longueur}, du {de} au {a} (+{denivele}, {pente} de pente moyenne).',
      reliefDescente: 'La plus longue descente couvre {longueur} (−{denivele}).',
      effort:
        '{dplus} de dénivelé positif sur {distance}, soit {parKm} m par kilomètre : environ {kmEffort} km-effort. Un profil {qualificatif}.',
      qualificatifs: {
        roulant: 'roulant',
        vallonne: 'vallonné',
        exigeant: 'exigeant',
        tresExigeant: 'très exigeant',
      },
      pentes:
        '{pctRoulant} du tracé est roulant (moins de {seuilSoutenu}), {pctSoutenu} soutenu ({nombreSoutenu} à {seuilRaide}), {pctRaide} raide ({nombreRaide} à {seuilTresRaide}) et {pctTresRaide} très raide (plus de {seuilTresRaide}{cumul}).',
      pentesCumul: ', soit près de {km} cumulés',
      pentesMax: 'Pentes maximales mesurées : {montee} en montée, {descente} en descente.',
    },
  },
  carte: {
    ariaVue: 'Parcours — {nom}',
    webglVue:
      'Ce navigateur n’affiche pas de carte en relief (WebGL indisponible). Le profil du parcours reste donné ci-dessous.',
    echecVue:
      'La carte n’a pas pu se charger — fond de carte injoignable ou connexion interrompue. Le profil du parcours reste donné ci-dessous.',
    webglCarte:
      'Ce navigateur n’affiche pas de carte en relief (WebGL indisponible). Le détail du parcours reste donné ci-dessus, en texte et en profil.',
    echecCarte:
      'La carte n’a pas pu se charger — fond de carte injoignable ou connexion interrompue. Le détail du parcours reste donné ci-dessus.',
    afficher: 'Afficher la carte du relief',
    chargement: 'Chargement de la carte de {nom}…',
    chargementDiffere: 'La carte du relief se charge à l’affichage de cette section.',
    vue3d: 'Vue 3D',
    satellite: 'Satellite',
    topo: 'Topo',
    relief: 'Relief ×',
    fois: '{valeur} fois',
    profilAfficher: 'Afficher le profil',
    profilMasquer: 'Masquer le profil',
    curseurAide:
      'Parcourir le profil : flèches pour avancer, Maj pour aller plus vite, Échap pour retirer le curseur',
    curseurAucun: 'Aucun point sélectionné',
    curseurValeur: '{km}, {altitude}, pente {pente}',
    pente: 'pente {pente}',
    stats: {
      distance: 'Distance',
      dplus: 'D+',
      dmoins: 'D−',
      altitude: 'Altitude',
    },
    visualisation: 'Visualisation',
    titre: 'Le relief en trois dimensions',
    annonce:
      'La carte du relief se charge à la demande : elle pèse lourd, et tout ce qu’elle montre est déjà écrit ci-dessus.',
    relief3d: 'Relief 3D',
    accentuer: 'Accentuer le relief',
    modeEmploi:
      'Glisser pour pivoter, deux doigts pour incliner, les boutons + et − pour zoomer. Le relief est accentué {valeur} fois ; à 1, il est à l’échelle réelle.',
    maplibre: {
      zoomIn: 'Zoom avant',
      zoomOut: 'Zoom arrière',
      resetBearing: 'Remettre le nord en haut',
      aideWindows: 'Ctrl + molette pour zoomer sur la carte',
      aideMac: '⌘ + molette pour zoomer sur la carte',
      aideMobile: 'Utilisez deux doigts pour déplacer la carte',
      kilometres: 'km',
      metres: 'm',
      fermerBulle: 'Fermer l’infobulle',
      titreCarte: 'Carte',
    },
    recentrer: {
      titre: 'Recentrer sur le parcours',
      aria: 'Recentrer la carte sur le parcours',
    },
    reperes: {
      altitude: '{valeur} m d’altitude',
      dplus: '+{valeur} m de D+ depuis le point précédent',
      departMesure: 'Départ : {valeur}',
      arriveeMesure: 'Arrivée : {valeur}',
      departEtArrivee: 'Départ et arrivée',
      pastilleDepart: 'D',
      pastilleArrivee: 'A',
      pastilleDepartArrivee: 'D/A',
    },
  },
  profil: {
    paliers: {
      roulant: 'Roulant',
      soutenu: 'Soutenu',
      raide: 'Raide',
      tresRaide: 'Très raide',
    },
    bornes: {
      roulant: 'moins de {seuil} %',
      soutenu: '{de} à {a} %',
      raide: '{de} à {a} %',
      tresRaide: '{seuil} % et plus',
    },
    separateur: ', ',
    repereKm: 'km {valeur}',
    syntheseVue:
      '{distance}, altitude {min} à {max}, {dplus} de D+. Technicité : {parts} de la distance. Selon la pente, en montée comme en descente.',
    syntheseProfil:
      '{distance}, altitude {min} à {max}, {dplus} de D+. Technicité : {parts} de la distance.',
    part: '{palier} {valeur} %',
    titre: 'Profil altimétrique de {nom} : {synthese}',
    axeKm: 'km',
    marqueurKm: ' · {repere}',
    marqueurDplus: ' · +{valeur} m D+',
    legende: '{palier} ({bornes}) — {valeur} % de la distance',
    note: 'Technicité selon la pente, en montée comme en descente — le palier mesure la raideur du terrain, pas son sens.',
    curseurAria: 'Curseur de lecture du profil altimétrique',
    lecture: '{km} · {altitude} · {pente} — {palier}',
    sens: {
      plat: 'plat',
      montee: 'montée',
      descente: 'descente',
    },
    ravitoLong: 'Ravitaillement',
    ravitoCourt: 'Ravito',
  },
  ravitaillements: {
    surtitre: 'Ravitaillements',
    titre: 'Où boire, où manger',
    intro:
      'Chaque épreuve a ses propres points de ravitaillement : quatre sur la Grande Boucle, deux sur la Boucle Moyenne. Ils sont pensés pour le relief : on y repart rarement sur du plat, alors mieux vaut y arriver en ayant déjà bu et mangé un peu, sans attendre la soif.',
    stats: {
      points: 'Points',
      plusLongTroncon: 'Plus long tronçon sans ravitaillement',
      distance: 'Distance',
    },
    ariaPiste: 'Position des ravitaillements sur le parcours — {nom}',
    kmBorne: 'Km {valeur}',
    altitude: 'Altitude',
    dplus: 'D+ depuis le point précédent',
    menu: 'Au menu',
    conseil: 'Conseil',
    sante: 'Boire et manger en course',
    conseils: {
      boire:
        'Buvez par petites gorgées, régulièrement : comptez de 400 à 600 ml par heure, davantage s’il fait chaud. Votre urine doit rester claire.',
      manger:
        'Mangez dès la première heure, avant d’avoir faim : un peu d’énergie toutes les 30 à 45 minutes vaut mieux qu’un gros apport tardif.',
      nouveaute:
        'Ne testez rien de nouveau le jour de la course : produits, boissons et aliments doivent avoir été essayés à l’entraînement.',
      gobelet:
        'Prévoyez un gobelet ou une flasque souple : cela limite les déchets et accélère l’arrêt.',
      alerte:
        'Nausée persistante, vertiges, frissons malgré la chaleur, absence d’envie d’uriner : arrêtez-vous, signalez-le à un bénévole ou au poste de secours. Ces conseils généraux ne remplacent pas l’avis d’un médecin.',
    },
    note: 'Emplacements, produits proposés et horaires de fermeture indicatifs, à confirmer par le comité avant la course.',
    services: {
      eau: 'Eau',
      boissonIsotonique: 'Boisson isotonique',
      fruitsSecs: 'Fruits secs',
      sale: 'Salé',
      sucre: 'Sucré',
      boissonSucree: 'Boisson sucrée',
      fruits: 'Fruits',
    },
    postes: {
      'ravito-1': {
        nom: 'Le premier souffle',
        detail:
          'Le sentier descend depuis le stade (677 m) et continue de plonger vers le point le plus bas du parcours, 222 m au km 9,9. Le ravitaillement se trouve juste avant ce fond de vallée, dans la fraîcheur du sous-bois.',
        conseil:
          'Buvez ici sans vous presser, même si vous n’avez pas soif : la remontée qui suit gagne près de 400 m de dénivelé positif jusqu’au ravitaillement suivant, et le point haut du parcours est encore au-dessus. Partez avec les flasques pleines.',
      },
      'ravito-2': {
        nom: 'La montée du milieu',
        detail:
          'C’est le tronçon le plus exigeant du parcours : près de 400 m de montée depuis le point précédent. Le ravitaillement le plus complet, à un peu plus de trois kilomètres du sommet (836 m, au km 18,2).',
        conseil:
          'Un aliment salé (fromage, pomme de terre, bouillon) aide à compenser le sodium perdu en sueur. Évitez de boire de l’eau pure en grande quantité : mieux vaut alterner eau et boisson isotonique. Prenez de quoi tenir jusqu’au sommet.',
      },
      'ravito-3': {
        nom: 'La descente technique',
        detail:
          'Le sommet est derrière vous et la pente s’inverse : la descente qui suit perd 270 m jusqu’au point bas du km 24,4. Le ravitaillement est sur un replat, avant la portion la plus soutenue.',
        conseil:
          'Les cuisses ont déjà beaucoup travaillé : c’est le moment où les crampes arrivent. Mangez un peu, raccourcissez la foulée, gardez les genoux souples. Profitez de l’arrêt pour vérifier vos lacets et l’état de vos pieds.',
      },
      'ravito-4': {
        nom: 'Le dernier coup de collier',
        detail:
          'Dernier point avant l’arrivée, après le passage bas du km 24,4 (299 m). Il reste deux kilomètres, mais plus de 200 m de montée pour rejoindre le stade à 676 m.',
        conseil:
          'Ne vous fiez pas à la distance restante : la dernière montée est raide. Buvez quelques gorgées, mangez léger, et gardez de l’énergie pour monter à votre rythme. Inutile de remplir complètement : il n’y a plus de point d’eau après.',
      },
      'moyenne-ravito-1': {
        nom: 'Le fond de vallée',
        detail:
          'Six kilomètres de descente depuis le stade (677 m) : le sentier a perdu plus de 350 m avant ce ravitaillement. Le point le plus bas du parcours, 270 m, arrive un peu plus loin, au km 9,4.',
        conseil:
          'Descendre longtemps fatigue les jambes sans donner soif : buvez et mangez quand même ici. Tout ce qui reste après ce point remonte — près de 490 m de dénivelé positif jusqu’à l’arrivée.',
      },
      'moyenne-ravito-2': {
        nom: 'Avant la remontée',
        detail:
          'Le point bas est passé et la pente s’est déjà redressée. Dernier point avant les 2,6 derniers kilomètres, qui regagnent près de 270 m pour rejoindre le stade à 675 m.',
        conseil:
          'C’est ici qu’on remplit : il n’y a plus de point d’eau avant l’arrivée. Mangez léger, repartez à petits pas, et gardez de la marge pour la montée finale.',
      },
    },
  },
  resultats: {
    metadata: {
      title: 'Résultats',
      description:
        'Classement provisoire par épreuve et derniers arrivés du Week-end Sportif Aït Aïssi, mis à jour au fil de la course.',
    },
    partage: {
      titre: 'Résultats — Week-end Sportif Aït Aïssi',
      description:
        'Classement provisoire par épreuve et derniers arrivés, mis à jour au fil de la course.',
    },
    surtitre: 'Jour de course',
    titre: 'Résultats en direct',
    chapeau:
      'Classement provisoire par épreuve et derniers arrivés, synchronisés au fil de la course. Seuls les numéros de dossard sont affichés.',
    indisponible: {
      message: 'Les résultats ne sont pas disponibles pour le moment.',
      action: 'Réessayez dans un instant — cette page se rafraîchira d’elle-même. Besoin d’aide\u00a0?',
      appeler: 'Appelez l’équipe',
    },
    voirParcours: 'Voir les parcours en détail',
    live: {
      temoin: 'Résultats en direct',
      synchronisation: 'synchronisation…',
      reconnexion: 'reconnexion…',
      classementProvisoire: 'Classement provisoire',
      recherche: {
        legende: 'Retrouver un coureur',
        dossard: 'Dossard',
        exemple: 'ex. 204',
        epreuve: 'Épreuve',
        categorie: 'Catégorie',
        toutes: 'Toutes',
        effacer: 'Effacer les filtres',
      },
      tableau: {
        aria: 'Classement de {epreuve}',
        rang: 'Rang',
        dossard: 'Dossard',
        temps: 'Temps',
        categorie: 'Catégorie',
        statut: 'Statut',
      },
      statuts: {
        arrive: 'Arrivé',
        enCourse: 'En course',
        abandonne: 'Abandonné',
      },
      podium: {
        aria: 'Premiers arrivés',
        premier: '1ᵉʳ',
        deuxieme: '2ᵉ',
        troisieme: '3ᵉ',
        autre: '{n}ᵉ',
      },
      derniers: {
        titre: 'Derniers arrivés',
        aucun: 'Aucune arrivée pour le moment.',
      },
      aucunDossard: 'Aucun dossard ne correspond à cette recherche.',
      epreuve: {
        km: 'km',
        depart: 'départ à {heure}',
        nonConfiguree: 'Heure de départ non configurée — pas de classement pour cette épreuve.',
        aucunPartant: 'Pas encore de partants.',
        abandons: 'Abandons : {liste}',
      },
    },
    carte: {
      titre: 'Carte de la course',
      texte:
        'Les dossards des coureurs qui partagent leur position, sur les tracés des épreuves. La carte ne se charge qu’après votre clic — le reste de la page reste léger.',
      afficher: 'Afficher la carte',
      masquer: 'Masquer la carte',
      chargement: 'Chargement de la carte…',
      echec: 'La carte n’a pas pu être chargée.',
      reessayer: 'Réessayer',
      reconnexion: 'reconnexion…',
      tuilesEchec:
        'Les fonds de carte ne se chargent pas — les positions restent lisibles ci-dessous.',
      ariaCarte: 'Carte des positions et des tracés de la course',
      zoomAvant: 'Zoomer',
      zoomArriere: 'Dézoomer',
      sansPosition: 'Aucune position partagée — les résultats racontent la course',
      tardent: 'Les positions tardent à arriver.',
      listeAria: 'Dernières positions connues par dossard',
      legende:
        'Pastilles : dossards des coureurs ayant activé le partage GPS. Pastilles estompées : dernière position connue il y a plus d’une heure.',
    },
  },
  assistance: {
    appelerEquipe: 'Appeler l’équipe',
    mentionLangues: 'L’assistance répond en français, en arabe et en anglais.',
    horsLigne: {
      titreDocument: 'Azzel — hors-ligne',
      titre: 'Ton e-dossard n’est pas encore dans la poche',
      texte:
        'Ouvre ta page e-dossard au moins une fois avec du réseau pour qu’elle s’enregistre sur cet appareil.',
      reouvrir: 'Réouvre l’application dès que le réseau revient.',
    },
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
