import { dictionnaire, interpoler, type Langue } from '@azzel/shared';

/**
 * Libellés des points de passage et des services dans la langue de la page
 * (story 13.3.3). `parcours.json` est rédigé en français : en `fr` ses noms
 * sont rendus tels quels (sortie historique), dans une autre langue ils sont
 * retrouvés par identifiant de point — jamais par le texte français, sauf les
 * services, qui n'ont pas d'identifiant propre.
 *
 * Module serveur : il lit le dictionnaire, il ne doit pas être importé par un
 * composant client.
 */

/** Service saisi dans `parcours.json` → clé de `ravitaillements.services`. */
const CLES_SERVICES: Readonly<Record<string, string>> = {
  Eau: 'eau',
  'Boisson isotonique': 'boissonIsotonique',
  'Fruits secs': 'fruitsSecs',
  Salé: 'sale',
  Sucré: 'sucre',
  'Boisson sucrée': 'boissonSucree',
  Fruits: 'fruits',
};

export function serviceTraduit(langue: Langue, service: string): string {
  if (langue === 'fr') return service;
  const cle = CLES_SERVICES[service];
  const services = dictionnaire(langue).ravitaillements.services as Record<string, string>;
  return cle === undefined ? service : (services[cle] ?? service);
}

function estDepart(id: string): boolean {
  return id === 'depart' || id.endsWith('-depart');
}

function estArrivee(id: string): boolean {
  return id === 'arrivee' || id.endsWith('-arrivee');
}

/**
 * Nom d'un point de passage : « Départ », « Arrivée » ou « Ravitaillement 2 ·
 * La montée du milieu ». Un point inconnu du dictionnaire garde son nom d'origine.
 */
export function nomPointDePassage(langue: Langue, id: string, nom: string): string {
  if (langue === 'fr') return nom;
  const d = dictionnaire(langue);
  if (estDepart(id)) return d.parcours.points.depart;
  if (estArrivee(id)) return d.parcours.points.arrivee;
  const postes = d.ravitaillements.postes as Record<string, { nom: string } | undefined>;
  const poste = postes[id];
  const numero = /^ravitaillement\s+(\d{1,2})\b/i.exec(nom)?.[1];
  if (poste === undefined || numero === undefined) return nom;
  return `${interpoler(d.parcours.points.ravitaillement, { n: numero })} · ${poste.nom}`;
}
