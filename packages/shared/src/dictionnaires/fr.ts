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
    nomLieu: 'Aït Aïssi',
    nomSite:
      'Trail d’Aït Aïssi',
    nomEvenement:
      'Week-end Sportif Aït Aïssi',
    descriptionSite:
      'Inscriptions, e-dossard et gestion de course pour le Trail d’Aït Aïssi et le Week-end Sportif Aït Aïssi — Sport, Santé et Citoyenneté, au village d’Aït Aïssi (Yakouren).',
    descriptionEvenement:
      'Trail en Kabylie : 28 km et 13 km sur les sentiers d’Aït Aïssi et dans la forêt de Yakouren, au départ du stade Agni Lhoudh. Deux jours de sport et de fête, initiations à d’autres sports pour petits et grands.',
    lieuDepart:
      'Stade Agni Lhoudh',
    imageAlt:
      'Trail d’Aït Aïssi, 2ᵉ édition : coureurs sur la ligne de départ, 28 km et 13 km',
    lienEvitement: 'Aller au contenu',
    logoAria: 'Week-end Sportif Aït Aïssi — Accueil',
    navigationEntete: 'La course',
    navigationPied: 'Le week-end sportif',
    menuOuvrir: 'Ouvrir le menu',
    menuFermer: 'Fermer le menu',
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
      title: 'Trail d’Aït Aïssi — Week-end Sportif Aït Aïssi',
      description:
        'Deux trails, 28 km et 13 km, au départ du stade Agni Lhoudh, au village d’Aït Aïssi (Yakouren). Dates, épreuves, parcours et informations pratiques de l’édition 2027.',
    },
    hero: {
      photoAlt: 'Coureurs rassemblés au départ du trail, au stade Agni Lhoudh, édition 2026',
      titre: 'Week-end Sportif',
      titreModele: 'Week-end Sportif {lieu}',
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
      titreLongue: 'Le Grand Trail d’Aït Aïssi',
      titreMoyenne: 'Le 13 km d’Aït Aïssi',
      nomLongue: 'Le 28 km',
      nomMoyenne: 'Le 13 km',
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
      avertissementVariation:
        'Tracés, distances et dénivelés sont communiqués à titre indicatif. L’organisation se réserve le droit de les modifier, jusqu’au jour de la course, pour s’adapter aux conditions météorologiques, à l’état des sentiers ou à la sécurité des coureurs.',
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
    chargement: 'Chargement de la carte — {nom}…',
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
    titre: 'Profil altimétrique — {nom} : {synthese}',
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
      'Chaque épreuve a ses propres points de ravitaillement : quatre sur le 28 km, deux sur le 13 km. Ils sont pensés pour le relief : on y repart rarement sur du plat, alors mieux vaut y arriver en ayant déjà bu et mangé un peu, sans attendre la soif.',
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
        aria: 'Classement — {epreuve}',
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
  /**
   * Erreurs de domaine montrées au coureur, indexées par le code de
   * l'enveloppe (`<préfixe>.<nom>`) : `erreurs.iam.code_invalid` pour
   * `iam.code_invalid`. En français, ces textes sont ceux que produit le serveur
   * (vérifié par test) ; `network_error` est un code côté interface seulement
   * (réponse absente ou illisible). `champs` porte les règles de validation des
   * champs, par champ puis par code de règle, avec des jetons `{max}`, `{min}`.
   * Story 13.4.2.
   */
  erreurs: {
    iam: {
      rate_limited: {
        message: 'Trop de codes demandés pour cette adresse.',
        action: 'Attendez quelques minutes avant de redemander un code.',
      },
      email_invalid: {
        message: 'Cette adresse email ne semble pas valide.',
        action: 'Vérifiez votre adresse puis réessayez.',
      },
      code_invalid: {
        message: 'Code erroné ou expiré.',
        action: 'Vérifiez votre saisie ou demandez un nouveau code.',
      },
      code_exhausted: {
        message: 'Cinq tentatives sans succès : ce code n’est plus valable.',
        action: 'Demandez un nouveau code.',
      },
      forbidden: {
        message: 'Cette action est réservée aux organisateurs.',
        action: 'Connecte-toi avec un compte organisateur pour continuer.',
      },
      unauthenticated: {
        message: 'Votre session a expiré ou a été fermée.',
        action: 'Reconnectez-vous pour continuer.',
      },
      db_unavailable: {
        message: 'Connexion indisponible.',
        action: 'Réessayez dans un instant.',
      },
      db_misconfigured: {
        message: 'Service indisponible : configuration de la base incorrecte.',
        action: 'Prévenez l’organisation : la connexion applicative est mal configurée.',
      },
      ip_salt_misconfigured: {
        message: 'Service indisponible : configuration du serveur incomplète.',
        action: 'Prévenez l’organisation : AZZEL_IP_HASH_SALT n’est pas défini.',
      },
      email_send_failed: {
        message: 'L’envoi du code a échoué.',
        action: 'Réessayez dans un instant.',
      },
      internal_error: {
        message: 'Une erreur inattendue est survenue.',
        action: 'Réessayez dans un instant.',
      },
      langue_invalide: {
        message: 'Cette langue n’est pas proposée.',
        action: 'Choisis le français, l’arabe ou l’anglais.',
      },
      network_error: {
        message: 'Connexion au serveur impossible.',
        action: 'Vérifiez votre connexion puis réessayez.',
      },
    },
    inscriptions: {
      invalid_fields: {
        message: 'Certains champs obligatoires sont manquants ou invalides.',
        action: 'Corrige les champs signalés puis valide à nouveau.',
      },
      closed: {
        message: 'Les inscriptions sont fermées depuis le {date}.',
        action: 'Contacte l’organisation pour savoir si une inscription tardive est possible.',
      },
      dossier_valide: {
        message: 'Ton dossier a déjà été validé : il ne peut plus être modifié ici.',
        action: 'Contacte l’organisation pour toute modification.',
      },
      dossier_en_validation: {
        message:
          'Ton dossier est en cours de validation par l’organisation : il ne peut plus être modifié en attendant sa décision.',
        action:
          'Tu t’es trompé ? Contacte l’organisation : elle refusera ton dossier, que tu pourras ensuite reprendre avec « Modifier mon inscription ».',
      },
      dossier_liste_attente: {
        message:
          'Ton inscription est en liste d’attente : aucun versement ni document n’est demandé tant qu’une place ne t’a pas été attribuée.',
        action: 'L’organisation te préviendra par email dès qu’une place t’est attribuée.',
      },
      dossier_a_reprendre: {
        message: 'Ton dossier a été refusé : il doit d’abord être repris.',
        action:
          'Clique sur « Modifier mon inscription » depuis ton espace coureur, puis recommence.',
      },
      invalid_body: {
        message: 'La requête est illisible.',
        action: 'Recharge la page puis réessaie.',
      },
      body_too_large: {
        message: 'La requête est trop volumineuse.',
        action: 'Recharge la page puis réessaie.',
      },
      unauthenticated: {
        message: 'Ta session a expiré ou a été fermée.',
        action: 'Reconnecte-toi pour t’inscrire.',
      },
      db_unavailable: {
        message: 'Connexion indisponible.',
        action: 'Réessaie dans un instant.',
      },
      internal_error: {
        message: 'Une erreur inattendue est survenue.',
        action: 'Réessaie dans un instant.',
      },
      network_error: {
        message: 'Connexion au serveur impossible.',
        action: 'Vérifie ta connexion puis réessaie.',
      },
    },
    acceptances: {
      both_required: {
        message: 'Les deux acceptations sont obligatoires : décharge et règlement.',
        action: 'Lis puis coche les deux cases avant de valider.',
      },
      no_coureur: {
        message: 'Aucune inscription à ton nom pour cette édition.',
        action: 'Complète d’abord ton inscription, puis accepte les documents.',
      },
      documents_missing: {
        message: 'La décharge ou le règlement n’est pas publié : l’acceptation est impossible.',
        action: 'Réessaie dans un instant ou contacte l’organisation.',
      },
      invalid_body: {
        message: 'La requête est illisible.',
        action: 'Recharge la page puis réessaie.',
      },
      body_too_large: {
        message: 'La requête est trop volumineuse.',
        action: 'Recharge la page puis réessaie.',
      },
      unauthenticated: {
        message: 'Ta session a expiré ou a été fermée.',
        action: 'Reconnecte-toi pour accepter les documents.',
      },
      db_unavailable: {
        message: 'Connexion indisponible.',
        action: 'Réessaie dans un instant.',
      },
      internal_error: {
        message: 'Une erreur inattendue est survenue.',
        action: 'Réessaie dans un instant.',
      },
      network_error: {
        message: 'Connexion au serveur impossible.',
        action: 'Vérifie ta connexion puis réessaie.',
      },
      timeout: {
        message: 'Le serveur met trop de temps à répondre.',
        action: 'Réessaie dans un instant.',
      },
    },
    preuve: {
      format: {
        message: 'Ce format n’est pas accepté. Formats acceptés : {formats}.',
        action: 'Prends ton reçu en photo (JPEG, PNG, WebP) ou exporte-le en PDF, puis renvoie-le.',
      },
      numero_transaction_invalide: {
        message: 'Le numéro de transaction est invalide.',
        action: 'Recopie-le tel qu’il figure sur ton reçu, puis renvoie ta preuve.',
      },
      numero_transaction_deja_utilise: {
        message: 'Ce numéro de transaction est déjà associé à un autre dossier.',
        action: 'Vérifie le numéro sur ton reçu. Si c’est bien le tien, appelle l’équipe.',
      },
      identique_refusee: {
        message:
          'Cette preuve identique a déjà été refusée — dépose une version différente ou appelle l’équipe.',
        action: 'Choisis un autre fichier (photo reprise, PDF différent) puis renvoie-le.',
      },
      acceptations_manquantes: {
        message:
          'La décharge et le règlement doivent être acceptés avant le dépôt de ta preuve de paiement.',
        action: 'Accepte-les sur la page /acceptations, puis dépose ta preuve.',
      },
      too_large: {
        message: 'Ta preuve pèse encore trop lourd après compression ({taille} pour {max} autorisés).',
        action: 'Reprends la photo de plus près, ou exporte un PDF allégé, puis renvoie-le.',
      },
      no_coureur: {
        message: 'Aucune inscription à ton nom pour cette édition.',
        action: 'Complète d’abord ton inscription, puis dépose ta preuve de paiement.',
      },
      no_edition: {
        message: 'Aucune édition n’est configurée : le dépôt de preuve est impossible.',
        action: 'Réessaie dans un instant ou contacte l’organisation.',
      },
      invalid_body: {
        message: 'La requête est illisible.',
        action: 'Recharge la page puis réessaie.',
      },
      body_too_large: {
        message: 'La requête est trop volumineuse.',
        action: 'Recharge la page puis réessaie.',
      },
      unauthenticated: {
        message: 'Ta session a expiré ou a été fermée.',
        action: 'Reconnecte-toi pour déposer ta preuve de paiement.',
      },
      db_unavailable: {
        message: 'Connexion indisponible.',
        action: 'Réessaie dans un instant.',
      },
      internal_error: {
        message: 'Une erreur inattendue est survenue.',
        action: 'Réessaie dans un instant.',
      },
      network_error: {
        message: 'Connexion au serveur impossible.',
        action: 'Vérifie ta connexion puis réessaie.',
      },
      timeout: {
        message: 'Le serveur met trop de temps à répondre.',
        action: 'Réessaie dans un instant.',
      },
    },
    champs: {
      epreuve: {
        obligatoire: 'Choisis ton épreuve.',
        aucune: 'Aucune épreuve n’est disponible pour cette édition.',
        inconnue: 'Épreuve inconnue : choisis {liste}.',
        inconnue_generique: 'Épreuve inconnue : choisis l’une des épreuves proposées.',
      },
      prenom: {
        obligatoire: 'Ton prénom est obligatoire.',
        trop_long: '{max} caractères maximum pour le prénom.',
      },
      nom: {
        obligatoire: 'Ton nom est obligatoire.',
        trop_long: '{max} caractères maximum pour le nom.',
      },
      telephone: {
        obligatoire: 'Ton numéro de téléphone est obligatoire.',
        format: 'Ce numéro de téléphone ne semble pas valide.',
      },
      contactUrgenceNom: {
        obligatoire: 'Le nom de ton contact d’urgence est obligatoire.',
        trop_long: '{max} caractères maximum pour le nom du contact d’urgence.',
      },
      contactUrgenceTelephone: {
        obligatoire: 'Le numéro de ton contact d’urgence est obligatoire.',
        format: 'Ce numéro d’urgence ne semble pas valide.',
      },
      dateNaissance: {
        obligatoire: 'Ta date de naissance est obligatoire.',
        invalide: 'Date de naissance invalide.',
        futur: 'Ta date de naissance ne peut pas être dans le futur.',
        mineur:
          'Les épreuves sont réservées aux majeurs : tu dois avoir {min} ans révolus le jour de la course.',
        trop_age: 'Tu dois avoir entre {min} et {max} ans à la date de la course.',
      },
      tailleTshirt: {
        obligatoire: 'Choisis ta taille de t-shirt.',
      },
      genre: {
        obligatoire: 'Indique si tu cours en femme ou en homme.',
      },
      wilaya: {
        obligatoire: 'Choisis ta wilaya.',
      },
      pays: {
        obligatoire: 'Indique ton pays de résidence.',
      },
      hebergement: {
        tizi_ouzou:
          'L’hébergement est réservé aux participants venant d’une autre wilaya que Tizi Ouzou.',
      },
      delaiPreuveHeures: {
        bornes: 'Indique un délai entre {min} et {max} heures (30 jours).',
      },
      conjonctionOu: 'ou',
      repli: 'Cette valeur n’est pas valide.',
    },
  },
  /** Page de connexion et guide du parcours d'inscription (story 13.4.2). */
  connexion: {
    parcours: {
      connexion: {
        surtitre: 'Connexion',
        titre: 'Connexion',
        lead: 'Saisissez votre adresse email : vous recevrez un code à 6 chiffres, valable {duree}.',
      },
      inscription: {
        surtitre: 'Créer mon compte',
        titre: 'Créer mon compte',
        lead: 'Saisissez votre adresse email : vous recevrez un code à 6 chiffres, valable {duree}. Vous remplirez ensuite votre inscription.',
      },
    },
    duree: {
      une: '{n} minute',
      plusieurs: '{n} minutes',
    },
    email: {
      libelle: 'Adresse email',
      recevoir: 'Recevoir mon code',
      envoi: 'Envoi…',
      reessayerDans: 'Réessayer dans {n} s',
    },
    code: {
      titre: 'Saisissez votre code',
      leadAvant: 'Un code à 6 chiffres a été envoyé à',
      leadApres: '— valable {duree}.',
      libelle: 'Code à 6 chiffres',
      valider: 'Valider mon code',
      verification: 'Vérification…',
      renvoyer: 'Renvoyer un code',
      renvoyerDans: 'Renvoyer un code ({n} s)',
      modifierEmail: 'Modifier l’adresse email',
    },
    guide: {
      titre: 'Comment ça se passe',
      email: {
        titre: 'Votre adresse email',
        texte:
          'Vous recevez aussitôt un code à 6 chiffres, valable {duree}. Aucun mot de passe à retenir.',
      },
      code: {
        titre: 'Le code reçu par email',
        texte:
          'Ouvrez votre boîte et recopiez le code. S’il n’arrive pas, regardez les indésirables ou demandez-en un autre.',
      },
      etatCourante: '— étape {n} sur {total}, en cours',
      etatFait: '— fait',
      suite:
        'Vous compléterez ensuite votre inscription sur l’écran suivant — identité et épreuve, décharge et règlement, puis preuve de paiement. Un fil d’étapes vous y accompagne jusqu’à la validation de votre dossard.',
      /** Accompagnement par téléphone (demande PO, 06/12/2026). */
      aide: {
        titre: 'Besoin d’aide pour vous inscrire ?',
        texte: 'Appelez-nous, nous vous accompagnons pas à pas.',
      },
    },
  },
  /** Page d'inscription (serveur : `page`) et son formulaire client (`form`), story 13.4.2. */
  inscription: {
    metadata: {
      title: 'Inscription à l’édition',
    },
    page: {
      surtitre: 'Inscription',
      connexionIndisponible: 'Connexion indisponible',
      inscriptionIndisponible: 'Inscription indisponible',
      retourEspace: 'Retour à mon espace',
      aucuneEdition: {
        titre: 'Aucune édition disponible',
        texte: 'Aucune édition n’est configurée pour le moment. Réessaie plus tard.',
      },
      fermees: {
        titre: 'Les inscriptions sont fermées',
        lead: 'Les inscriptions se sont clôturées le {date}.',
        indice: 'Contacte l’organisation pour savoir si une inscription tardive reste possible.',
      },
      enValidation: {
        titre: 'Dossier en cours de validation',
        lead: 'Ta preuve de paiement est déposée : l’organisation examine ton dossier. Il ne peut plus être modifié en attendant sa décision.',
        indice:
          'Tu t’es trompé de fichier ou d’information ? Contacte l’organisation : elle refusera ton dossier, que tu pourras ensuite reprendre.',
      },
      valide: {
        titre: 'Dossier déjà validé',
        lead: 'Ton dossier a été validé par l’organisation : il ne peut plus être modifié en ligne.',
      },
      voirInscription: 'Voir mon inscription',
      refuse: {
        titre: 'Ton dossier a été refusé.',
        motif: 'Motif :',
        avant:
          'Corrige ton inscription puis enregistre-la : elle repart du début. S’il reste une place, elle t’est réservée avec un nouveau délai pour déposer une',
        nouvelle: 'nouvelle',
        apres:
          'preuve de paiement (la preuve refusée ne compte plus) ; sinon, tu passes en liste d’attente.',
      },
      expiree: {
        avant: 'Ton inscription a',
        expire: 'expiré',
        apres:
          'faute de preuve de paiement dans le délai, et ta place a été rendue. Enregistre de nouveau ton inscription pour la reprendre : s’il reste une place, elle t’est réservée avec un nouveau délai ; sinon, tu passes en liste d’attente.',
      },
      attente: {
        avant: 'Les dossards sont tous pris : ton inscription est enregistrée en',
        liste: 'liste d’attente',
        apres:
          '. Tu peux encore la corriger. Aucun versement n’est à faire tant qu’une place ne t’a pas été attribuée — l’organisation te préviendra par email.',
      },
    },
    form: {
      surtitre: 'Inscription',
      titreNouveau: 'M’inscrire',
      titreModifier: 'Modifier mon inscription',
      lead: 'Tout commence ici. {edition} — course {date}. Avant les sentiers d’Aït Aïssi, quelques informations à nous confier. On te guide jusqu’au dossard.',
      dejaInscrit: 'Une inscription existe déjà à ton nom : un nouvel envoi met à jour ton dossier.',
      obligatoire: '(obligatoire)',
      identite: {
        legende: 'Ton identité',
        prenom: 'Prénom',
        nom: 'Nom',
        dateNaissance: 'Date de naissance',
        aideDateNaissance:
          'Les épreuves sont réservées aux majeurs. Ta catégorie d’âge est calculée à la date de la course.',
        genre: 'Genre',
        femme: 'Femme',
        homme: 'Homme',
        telephone: 'Téléphone',
        aideTelephone: 'Format local (05…) ou international (+213…).',
        wilaya: 'Wilaya de provenance',
        choisirWilaya: 'Choisir ta wilaya',
        etranger: 'Étranger',
      },
      epreuve: {
        legende: 'Ton épreuve',
        aria: 'Épreuve',
        aide: 'Une seule épreuve',
        distance: '{valeur} km',
      },
      urgence: {
        legende: 'Contact d’urgence',
        nom: 'Nom du contact d’urgence',
        aideNom: 'Personne joignée le jour de la course en cas de besoin.',
        telephone: 'Téléphone du contact d’urgence',
      },
      tshirt: {
        legende: 'T-shirt',
        taille: 'Taille de t-shirt',
        choisir: 'Choisir une taille',
      },
      hebergement: {
        legende: 'Hébergement',
        souhait: 'Je souhaite un hébergement ({prix} DA)',
        complet: 'Hébergement complet : tous les lits sont pris. Tu peux t’inscrire sans.',
        intro:
          'Des habitants du village ouvrent leur maison aux coureurs qui viennent de loin. Tu passes la nuit chez l’un d’eux, la veille du trail.',
        nuit: 'Une nuit en hébergement collectif, chez l’habitant, au village',
        diner: 'Le dîner du soir',
        petitDejeuner: 'Le petit déjeuner avant le départ',
        reserve: 'Réservé aux participants venant d’une autre wilaya que Tizi Ouzou.',
        resteUne: 'Il reste {n} place sur {capacite}.',
        restePlusieurs: 'Il reste {n} places sur {capacite}.',
        paiement: 'Le montant s’ajoute à ton versement : un seul paiement, une seule preuve.',
      },
      envoi: {
        suiteModification:
          'Tes modifications sont enregistrées ; tu retrouves ensuite ton dossier là où il en est.',
        suiteNouveau: 'Étape suivante : la décharge et le règlement à accepter.',
        enCours: 'Envoi…',
        enregistrer: 'Enregistrer les modifications',
        valider: 'Valider et continuer',
      },
      recap: {
        aria: 'Récapitulatif de ton inscription',
        titre: 'Récapitulatif avant envoi',
        categorie: 'Catégorie le jour de la course : {categorie} ({age} ans)',
        urgence: 'Contact d’urgence : {nom} · {telephone}',
        provenance: 'Provenance : {provenance}',
        tshirt: 'T-shirt : {taille}',
        vide: 'Le récapitulatif apparaît quand tous les champs obligatoires sont remplis.',
      },
      categories: {
        Senior: '18–39 ans',
        V1: '40–49 ans',
        V2: '50–59 ans',
        V3: '60 ans et plus',
      },
      reconnecter: 'Se reconnecter',
    },
  },
  /** Fil d'étapes du dossier coureur, partagé par les écrans d'inscription (story 13.4.3). */
  encartEcheance: {
    titre: 'Ta place est réservée jusqu’au',
    texte: 'Dépose ta preuve de paiement avant cette date. Passé ce délai,',
    fort: 'ton inscription expire et ta place est libérée',
    fin: 'pour un autre coureur.',
  },
  filEtapes: {
    aria: 'Étapes du dossier',
    fait: 'Fait',
    aFaire: 'À faire',
    courante: 'Étape {n} sur {total} — en cours',
    etapes: {
      inscription: 'Inscription',
      documents: 'Documents',
      paiement: 'Paiement',
      validation: 'Validation',
    },
  },
  /**
   * Page des acceptations (serveur : `page`) et son formulaire client (`form`),
   * story 13.4.3. Le texte des documents (décharge, règlement) reste celui de la
   * base, en français jusqu'à la 13.6.
   */
  acceptations: {
    metadata: {
      title: 'Décharge et règlement',
    },
    page: {
      surtitre: 'Documents',
      connexionIndisponible: 'Connexion indisponible',
      documentsIndisponibles: 'Documents indisponibles',
      retourEspace: 'Retour à mon espace',
      aucuneEdition: {
        titre: 'Aucune édition disponible',
        texte: 'Aucune édition n’est configurée pour le moment. Réessaie plus tard.',
      },
      sansInscription: {
        titre: 'Inscris-toi d’abord',
        lead: 'La décharge de bonne santé et le règlement intérieur se signent après ton inscription.',
        inscrire: 'M’inscrire à l’édition {slug}',
      },
      fermees: {
        titre: 'Les inscriptions sont fermées',
        lead: 'Les inscriptions se sont clôturées le {date} : les acceptations en ligne ne sont plus possibles.',
      },
      nonPublies:
        'La décharge de bonne santé et le règlement intérieur ne sont pas tous les deux publiés par l’organisation. Réessaie plus tard.',
      figee: {
        sansInscription: {
          titre: 'Inscris-toi d’abord',
          texte: 'La décharge et le règlement s’acceptent après ton inscription à l’édition.',
          lien: 'M’inscrire',
        },
        enValidation: {
          titre: 'Dossier en cours de validation',
          texte:
            'Ta preuve est déposée : l’organisation examine ton dossier. Les acceptations ne peuvent plus être modifiées en attendant sa décision.',
          lien: 'Voir mon inscription',
        },
        refuse: {
          titre: 'Dossier refusé',
        },
        expiree: {
          titre: 'Inscription expirée',
        },
        reprise: {
          texte:
            'Ton dossier doit d’abord être repris : modifie ton inscription, puis accepte les documents.',
          lien: 'Modifier mon inscription',
        },
        listeAttente: {
          titre: 'Inscription en liste d’attente',
          texte:
            'Les documents s’acceptent une fois une place attribuée : l’organisation te préviendra par email.',
          lien: 'Voir mon inscription',
        },
        valide: {
          titre: 'Dossier déjà validé',
          texte:
            'Ton dossier a été validé par l’organisation : les acceptations ne peuvent plus être modifiées en ligne.',
          lien: 'Voir mon inscription',
        },
      },
    },
    form: {
      surtitre: 'Documents obligatoires',
      titre: 'Décharge et règlement',
      lead: 'Deux documents à lire avant d’aller plus loin : la décharge de bonne santé et le règlement intérieur. Ouvre-les l’un après l’autre — la case ne se coche qu’une fois le document déroulé. Coche ensuite les deux cases, puis valide : sans ces deux accords, ton inscription ne peut pas continuer.',
      indice:
        'Ton acceptation est enregistrée avec la date, l’heure et la version des documents que tu as lus.',
      dejaAcceptes:
        'Déjà acceptés le {date} — décharge {decharge} · règlement {reglement}. Accepter à nouveau met à jour l’horodatage et la version.',
      derouler: 'Dérouler',
      versionFrancaiseFaitFoi:
        'Ces textes sont traduits à titre indicatif : seule la version française fait foi.',
      voirFrancais: 'Lire le texte français (version qui fait foi)',
      noteAvec: 'J’ai lu et j’accepte « {titre} »',
      noteSans: 'J’ai lu et j’accepte ce document',
      legende: 'Acceptations — les deux cases sont obligatoires',
      aideDerouler: 'Déroule le document ci-dessus pour pouvoir l’accepter.',
      erreurCases: 'Coche les deux cases : les deux acceptations sont obligatoires.',
      suite: 'Étape suivante : le dépôt de ta preuve de paiement.',
      enregistrement: 'Enregistrement…',
      accepterDeux: 'J’accepte les deux documents',
      accepter: 'Accepter les documents',
      reconnecter: 'Se reconnecter',
    },
  },
  /**
   * Page de la preuve de paiement (serveur : `page`, `comptes`, `tuto`) et ses
   * composants client (`form`, `envoyee`), story 13.4.3.
   */
  preuve: {
    metadata: {
      title: 'Preuve de paiement CCP',
    },
    doute:
      'Un doute sur le fichier envoyé ? Pas d’inquiétude, ça arrive : appelle l’équipe. Elle refusera ce dépôt, et tu pourras reprendre ton dossier avec « Modifier mon inscription » pour envoyer le bon.',
    numeroTransaction: 'N° de transaction : {numero}',
    page: {
      surtitre: 'Preuve de paiement',
      connexionIndisponible: 'Connexion indisponible',
      depotIndisponible: 'Dépôt indisponible',
      retourEspace: 'Retour à mon espace',
      aucuneEdition: {
        titre: 'Aucune édition disponible',
        texte: 'Aucune édition n’est configurée pour le moment. Réessaie plus tard.',
      },
      sansInscription: {
        titre: 'Inscris-toi d’abord',
        lead: 'La preuve de paiement CCP se dépose après ton inscription à l’édition.',
        inscrire: 'M’inscrire à l’édition {slug}',
      },
      recue: {
        titre: 'Preuve bien reçue',
        avant: 'Merci ! Ton dossier est',
        gras: 'en cours de validation',
        apres:
          ' : l’équipe vérifie ton versement et t’envoie un email dès que c’est fait. Tu n’as plus rien à faire d’ici là, on s’occupe du reste.',
        deposee: 'Preuve déposée',
        deposeeLe: 'Déposée le {date} · {format}',
        detailIndisponible: 'Ta preuve est enregistrée ; son détail est momentanément indisponible.',
        retour: 'Retour à mon espace',
      },
      fermees: {
        titre: 'Les inscriptions sont fermées',
        lead: 'Les inscriptions se sont clôturées le {date} : le dépôt de preuve en ligne n’est plus possible.',
      },
      figee: {
        refuse: 'Dossier refusé',
        expiree: 'Inscription expirée',
        listeAttente: 'Inscription en liste d’attente',
        valide: 'Dossier déjà validé',
        refusee: 'Ta preuve a été refusée.',
        motif: 'Motif :',
        reprise:
          'Ton dossier doit d’abord être repris : modifie ton inscription. S’il reste une place, elle t’est réservée avec un nouveau délai pour déposer une nouvelle preuve.',
        attente:
          'Aucun versement n’est à faire tant qu’une place ne t’a pas été attribuée : l’organisation te préviendra par email.',
        valideLead:
          'Ton dossier a été validé par l’organisation : la preuve de paiement ne peut plus être modifiée en ligne.',
        modifier: 'Modifier mon inscription',
        voir: 'Voir mon inscription',
      },
      documentsManquants: {
        titre: 'Accepte d’abord la décharge et le règlement',
        lead: 'Ta preuve de paiement se dépose une fois la décharge de bonne santé et le règlement intérieur acceptés.',
        lien: 'Accepter la décharge et le règlement',
      },
      montant: {
        avant: 'Montant à verser :',
        total: '{montant} DA',
        avecHebergement:
          ' — dossard {dossard} DA et hébergement {hebergement} DA, en un seul versement.',
        dossardSeul: ' — le dossard seul.',
      },
    },
    comptes: {
      surtitre: 'Où verser',
      titre: 'Rappel des comptes de l’événement',
      introDeux: 'Verse le montant ci-dessus sur l’un des deux comptes ci-dessous, CCP ou Baridimob (pas les deux).',
      introUn: 'Verse le montant ci-dessus sur le compte ci-dessous.',
      ccp: 'Compte CCP',
      titulaire: 'Titulaire',
      ou: 'ou',
      baridimob: 'RIP Baridimob',
      regles: {
        unVersement: {
          titre: 'Un versement par personne.',
          texte:
            'Chaque coureur règle sa propre participation, en un seul versement : un paiement ne vaut que pour une inscription.',
        },
        recu: {
          titre: 'Le reçu CCP ou Baridimob',
          texte: 'porte un numéro de transaction. Il doit être parfaitement lisible sur la pièce jointe.',
        },
        unique: {
          titre: 'Ce numéro est unique.',
          texte:
            'Tu le saisis ci-dessous ; le système vérifie qu’il n’a jamais servi, pour qu’un même reçu ne puisse pas valider plusieurs inscriptions.',
        },
      },
    },
    form: {
      surtitre: 'Preuve de paiement',
      titreRecue: 'Preuve bien reçue',
      titreFige: 'Dossier en cours de validation',
      titre: 'Dépose ta preuve de paiement CCP ou Baridimob',
      lead: 'Photographie ou document de ton reçu de virement : elle est compressée sur ton téléphone puis déposée ({max} maximum).',
      obligatoire: '(obligatoire)',
      formats: 'JPEG, PNG, WebP ou PDF',
      unite: 'Ko',
      numero: {
        libelle: 'Numéro de transaction',
        aide: 'Il figure sur ton reçu (« Identifiant de transaction »). Un numéro ne peut justifier qu’un seul dossier.',
        erreurObligatoire: 'Indique le numéro de transaction de ton reçu.',
        erreurFormat:
          'Le numéro de transaction compte {min} à {max} caractères (chiffres et lettres).',
      },
      pret: {
        titre: 'Prêt à envoyer',
        apercu: 'Prévisualisation de ta preuve de paiement',
        compressee: 'Compressée sur ton téléphone : {avant} → {apres}',
        telQuel: '{taille} (déjà {max} ou moins : envoyé tel quel)',
      },
      fichier: {
        libelle: 'Ton reçu (photo ou PDF)',
        aide: 'Formats acceptés : {formats}. Aucun autre format n’est accepté.',
        compression: 'Compression de {taille}…',
      },
      erreursFichier: {
        heic: 'Les photos iPhone au format HEIC ne sont pas acceptées. Ouvre Réglages > Appareil photo > Formats > « Le plus compatible », reprends la photo, puis renvoie-la.',
        format: 'Ce format n’est pas accepté. Formats acceptés : {formats}.',
        illisible: 'Impossible de lire ce fichier. Réessaie, ou choisis une autre photo.',
        contenu:
          'Ce fichier n’est pas une image ni un PDF (vérifié sur son contenu). Formats acceptés : {formats}.',
        pdfLourd:
          'Ce PDF pèse {taille} : {max} maximum. Un PDF ne se compresse pas ici — exporte une version allégée.',
        compressionImpossible:
          'Impossible de compresser cette image sous {max}. Reprends la photo de plus près, ou exporte un PDF.',
        imageIllisible: 'Impossible de lire cette image. Formats acceptés : {formats}.',
      },
      boutons: {
        envoi: 'Envoi…',
        reessayer: 'Réessayer',
        envoyer: 'Envoyer ma preuve',
        autreFichier: 'Choisir un autre fichier',
      },
      reconnecter: 'Se reconnecter',
      voirPreuve: 'Voir ma preuve déposée',
      retour: 'Retour à mon espace',
    },
    envoyee: {
      merci: 'Merci ! Ta preuve de paiement est bien arrivée.',
      verifAvant: 'L’équipe d’organisation va vérifier ton versement : ton dossier est maintenant',
      verifGras: 'en validation',
      verifApres: '. Tu recevras un email dès que c’est fait.',
      rien: 'Tu n’as plus rien à faire d’ici là. Tu peux souffler, on s’occupe du reste.',
      recueLe: 'Reçue le {date}',
      avite: 'À très vite sur les sentiers !',
      voirDossier: 'Voir mon dossier',
    },
    tuto: {
      surtitre: 'Comment payer',
      titre: 'Le paiement pas à pas',
      intro:
        'Deux façons de régler : depuis l’application BaridiMob, ou au guichet d’un bureau de poste. Déroule celle qui te concerne.',
      montant: '{montant} DA',
      baridimob: {
        titre: 'Payer avec BaridiMob (virement compte à compte)',
        infographie: 'Infographie : payer avec BaridiMob en 9 étapes, détaillées ci-dessous.',
        agrandir: 'Ouvrir l’image en grand',
        aSaisir: 'À saisir dans BaridiMob',
        rip: 'RIP du bénéficiaire (étape 4)',
        titulaire: 'Titulaire à vérifier (étape 5)',
        montantExact: 'Montant exact (étape 6)',
        e1: 'Ouvre l’application BaridiMob et connecte-toi à ton compte.',
        e2: 'Va dans la rubrique « Virements ».',
        e3: 'Choisis « Virement vers un compte CCP ».',
        e4: 'Saisis le numéro de compte CCP (RIP) du bénéficiaire.',
        e5: 'Vérifie les coordonnées du bénéficiaire avant de continuer.',
        e6: 'Saisis le montant exact des frais d’inscription.',
        e7: 'Vérifie une dernière fois le bénéficiaire et le montant.',
        e8: 'Confirme le virement avec ton code de sécurité.',
        e9: 'Une fois le virement effectué, télécharge le justificatif : c’est lui que tu déposeras ci-dessous.',
      },
      guichet: {
        titre: 'Verser au guichet d’un bureau de poste (virement CCP)',
        e1: 'Présente-toi dans un bureau de poste avec ta pièce d’identité.',
        e2: 'Demande un bordereau de versement sur compte CCP.',
        e3: 'Reporte le numéro de compte CCP du bénéficiaire et le nom du titulaire.',
        e4: 'Inscris le montant exact des frais d’inscription.',
        e5: 'Indique tes nom et prénom comme versant : le reçu doit pouvoir être rattaché à ton inscription.',
        e6: 'Remets le bordereau et le montant au guichetier.',
        e7: 'Récupère le reçu tamponné : il porte le numéro de l’opération.',
        e8: 'Photographie le reçu entier, bien à plat et lisible : c’est cette photo que tu déposeras ci-dessous.',
        compte: 'Compte CCP : {compte}',
        montantDonnee: 'Montant : {montant}',
      },
    },
  },
  /** Espace coureur, e-dossard, checklist et statuts (story 13.4.4). */
  espaceCoureur: {
    metadata: { title: 'Espace coureur' },
    surtitre: 'Espace coureur',
    connexionIndisponible: {
      titre: 'Connexion indisponible',
      message: 'Connexion indisponible.',
      action: 'Réessaie dans un instant.',
    },
    compte: {
      titre: 'Tu es connecté',
      leadAvant: 'Ton accès est lié à',
      leadApres: '.',
      session: 'Session ouverte le {date}',
      unique:
        'Session unique : te connecter sur un autre appareil déconnecte automatiquement celui-ci.',
      deconnexion: 'Se déconnecter',
      deconnexionEnCours: 'Déconnexion…',
    },
    dossier: {
      surtitre: 'Dossier',
      indisponible: 'Checklist indisponible',
      aucuneEdition: {
        titre: 'Aucune édition disponible',
        texte: 'Aucune édition n’est configurée pour le moment. Réessaie plus tard.',
      },
      titre: 'Ton dossier — {edition}',
      statut: 'Statut :',
      lienEdossard: 'Ton e-dossard — QR à présenter au guichet',
      fermees:
        'Les inscriptions sont fermées : la checklist reste consultable, chaque page gère son propre état.',
    },
    recap: {
      aria: 'Récapitulatif de ton inscription',
      titre: 'Récapitulatif',
      epreuve: 'Épreuve :',
      categorie: 'Catégorie :',
      tshirt: 'T-shirt :',
      urgence: 'Contact d’urgence :',
      course: 'Course :',
    },
    langueEmails: {
      titre: 'Langue des e-mails',
      lead: 'Choisis la langue des e-mails que tu recevras de l’organisation. Ce réglage ne change pas la langue du site.',
      enregistrer: 'Enregistrer',
      enCours: 'Enregistrement…',
      succes: 'Langue des e-mails enregistrée.',
    },
  },
  eDossard: {
    metadata: { title: 'Ton e-dossard' },
    surtitre: 'E-dossard',
    revenirEspace: 'Revenir à mon espace',
    retourEspace: 'Retour à mon espace',
    aucuneEdition: {
      titre: 'Aucune édition disponible',
      texte: 'Aucune édition n’est configurée pour le moment. Réessaie plus tard.',
    },
    indisponible: {
      titre: 'E-dossard indisponible',
      hint: 'Si tu avais déjà ouvert cette page en ligne, ton e-dossard reste lisible hors-ligne.',
    },
    arrive: {
      titre: 'Ton e-dossard arrive',
      lead: 'Ton e-dossard sera prêt dès que ton dossier est validé par l’organisation.',
      hint: 'Reviens ici après la validation : ton QR code s’affichera, prêt à présenter au guichet du retrait des dossards.',
      revoirChecklist: 'Revoir ma checklist',
    },
    pret: {
      surtitre: 'E-dossard — {edition}',
      titre: 'Ton e-dossard est prêt',
      lead: 'Présente ce QR code au guichet du retrait des dossards. Il reste lisible sans réseau.',
      panneauAria: 'Ton dossard',
      numeroAvenir: 'Numéro à venir',
      numeroNote:
        'Ton numéro est attribué par l’organisation avant la course — ton QR fonctionne déjà.',
      badge: 'HORS-LIGNE PRÊT',
      qrAria: 'QR e-dossard de {nom}',
      qrLegende: 'Présente ce QR code au guichet du retrait des dossards.',
      conseilTitre: 'Garde-le dans ta poche',
      conseil:
        'Ajoute cette page à l’écran d’accueil de ton téléphone (menu Partager → « Sur l’écran d’accueil ») : ton e-dossard reste lisible sans réseau, même des semaines plus tard.',
    },
  },
  /** Pièces de la checklist, par identifiant de pièce, état et action (codes du service). */
  checklist: {
    pieces: {
      email: 'Email vérifié',
      epreuve: 'Épreuve choisie',
      decharge: 'Décharge acceptée',
      reglement: 'Règlement accepté',
      preuve: 'Preuve de paiement CCP déposée',
      validation: 'Dossier validé',
    },
    etats: {
      fait: 'Fait',
      refuse: 'Refusé',
      expiree: 'Expirée',
      aFaire: 'À faire',
      enAttenteValidation: 'En attente de validation par l’organisation',
      apresPreuve: 'Après ton justificatif de paiement',
      indisponible: 'Indisponible (réessaie plus tard)',
    },
    noteExpiree:
      'Inscription expirée faute de preuve dans le délai — modifie ton inscription pour la reprendre',
    actions: {
      inscrire: 'M’inscrire à l’édition {slug}',
      modifier: 'Modifier mon inscription',
      accepterDocuments: 'Accepter la décharge et le règlement',
      documentsEnsemble: 'Les deux documents s’acceptent ensemble',
      deposerPreuve: 'Dépose ta preuve de paiement CCP',
      inscriptionsFermees: 'Inscriptions fermées',
    },
    compteur: {
      une: '{faites} pièce sur {total}',
      plusieurs: '{faites} pièces sur {total}',
    },
    bandeauValide: 'Dossier validé — dossard prêt',
    refus: {
      titre: 'Ton dossier a été refusé.',
      motif: 'Motif : {motif}',
    },
  },
  /** Statut du dossier tel que le lit le coureur (voir `statutAffiche`). */
  statuts: {
    enConstitution: 'En attente de justificatif de paiement',
    enValidation: 'En attente de validation par l’organisation',
    valide: 'Validé',
    refuse: 'Refusé',
    listeAttente: 'Liste d’attente',
    expiree: 'Expirée',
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
    aria: 'Langue',
  },
} as const;

type Feuilles<T> = {
  -readonly [K in keyof T]: T[K] extends string ? string : Feuilles<T[K]>;
};

/** Forme commune des dictionnaires : les clés de `fr`, les feuilles en `string`. */
export type Dictionnaire = Feuilles<typeof fr>;
