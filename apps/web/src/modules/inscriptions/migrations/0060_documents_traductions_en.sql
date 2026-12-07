-- Story 13.8 — traduction anglaise de la décharge et du règlement.
--
-- Même mécanisme et mêmes conditions que le seed arabe de 0059 : la table
-- `document_traduction` accepte déjà la locale `en`. Texte anglais : BROUILLON,
-- à relire par le comité en 13.9. Semé seulement si le français en vigueur est
-- celui traduit (règlement v3 posé par 0055, décharge v2 posée par 0049) : un
-- texte français retouché depuis n'est pas traduit à tort. `source_version`
-- reste la version française. Rejouable : ON CONFLICT DO NOTHING.

INSERT INTO document_traduction (organisation_id, slug, locale, titre, content, source_version)
SELECT d.organisation_id, 'reglement', 'en', 'Internal Rules', $doc$INTERNAL RULES
AÏT AÏSSI TRAIL – 2ND EDITION 2027

Date: Friday 26 March 2027
Venue: AÏT AÏSSI, YAKOUREN – WILAYA OF TIZI OUZOU

ARTICLE 1 – ORGANISATION

The Aït Aïssi Trail is organised as part of the second edition of the Aït Aïssi Sports Weekend, under the aegis of the organising committee.

The objectives of this sporting event are to promote the practice of sport, encourage physical activities in a natural setting, foster conviviality and showcase the natural and forest heritage of the region.

ARTICLE 2 – THE RACES

Two courses are offered to participants:

- Long trail: 28 km.
- Short trail: 13 km.

The courses take place mainly in a natural and forest setting, with the technical and physical difficulties specific to the discipline of trail running.

All information on the routes, elevation gain, start times and refreshment points is available on the official Aït Aïssi Trail website.

ARTICLE 3 – CONDITIONS OF PARTICIPATION

Participation in the races is reserved exclusively for adults (aged 18 and over) who meet the following conditions:

- Be in physical condition suited to the chosen distance.
- Have sufficient physical preparation for the chosen course.
- Have completed a full registration on the official Aït Aïssi Trail website.
- Have obtained final confirmation of their registration on the same website, evidenced by the issue of a personal QR code.
- Have accepted these internal rules as well as the health waiver and acceptance of risks.

Only participants whose registration has been confirmed and who hold a personal QR code will be allowed to start.

ARTICLE 4 – REGISTRATION

Registration is made exclusively through the official website of the event, in accordance with the procedures communicated by the organisers.

Each participant must:

- Complete the registration form correctly.
- Choose the course corresponding to their physical abilities.
- Mandatorily confirm the health waiver and acceptance of these rules.
- Pay the registration fee in accordance with the procedures provided.

Each registration is personal and may not be transferred to another person without the prior agreement of the organisers.

ARTICLE 5 – CHANGE OF COURSE

Once their registration for one of the two trails (13 km or 28 km) has been finally confirmed, no change of course will be permitted on the day of the race. Each athlete must take part exclusively in the trail for which their registration was confirmed.

ARTICLE 6 – BIB AND IDENTIFICATION

Each participant must present their personal QR code during the check-in and bib collection procedures.

The bib is personal and may not be exchanged with or passed on to another runner.

The participant must wear their bib visibly throughout the race.

ARTICLE 7 – SAFETY AND HEALTH

Each participant acknowledges the physical demands and the risks inherent in trail running in a natural setting.

Accordingly:

- It is strongly recommended not to start the race on an empty stomach.
- A suitable diet and good hydration before and during the race are strongly advised.
- Each participant must follow the instructions of the organisers and the rescue teams.
- Any participant showing signs of illness or excessive fatigue must stop and request assistance.
- It is forbidden to start the race in the event of a health problem incompatible with the effort required.

The organisers will put in place a safety and rescue arrangement suited to the event.

ARTICLE 8 – RESPECT FOR THE COURSE AND THE ENVIRONMENT

Participants must:

- Follow the official course markings.
- Follow exclusively the routes defined by the organisers.
- Not throw litter in the forest or on the course.
- Use the bins or collection areas provided for that purpose.
- Respect the fauna, the flora and the forest environment.
- Not damage the facilities, equipment or natural areas crossed.

Any behaviour harmful to the environment may result in a penalty, up to and including disqualification.

ARTICLE 9 – ASSISTANCE AND REFRESHMENTS

Participants must respect the refreshment areas set up by the organisers.

Any outside assistance must comply with the provisions set by the organisers.

Participants are responsible for their own food and hydration according to their needs and the demands of the course.

ARTICLE 10 – WITHDRAWAL AND MEDICAL ASSISTANCE

Any participant wishing to withdraw must inform an organiser or a member of the safety team.

In the event of an accident, injury or illness, participants are required to report the situation to the support teams and, as far as possible, to assist any person in difficulty.

No participant may leave the course without informing the organisers.

ARTICLE 11 – CONDUCT AND FAIR PLAY

Respect, solidarity and sporting spirit are the fundamental values of the Aït Aïssi Trail.

All participants must behave respectfully towards other runners, volunteers, organisers, residents and the rescue teams.

Any act of cheating, violence, incivility or failure to follow instructions may result in a penalty or disqualification.

ARTICLE 12 – RANKINGS AND DISQUALIFICATION

The rankings will be established in accordance with the procedures defined by the organisers.

The following in particular may result in disqualification:

- Failure to follow the official course.
- Wearing the bib by another person.
- Cheating or any attempted fraud.
- Failure to comply with safety instructions.
- Dangerous or unsporting behaviour.
- Failure to comply with the rules on environmental protection.

Decisions on the rankings and on any penalties rest with the organisers.

ARTICLE 13 – CANCELLATION OR MODIFICATION OF THE RACE

The organisers reserve the right to modify the courses, the schedule or the conditions under which the race takes place for reasons of safety, adverse weather conditions or exceptional circumstances.

They also reserve the right to interrupt or cancel the race if the safety of participants cannot be guaranteed.

ARTICLE 14 – IMAGE RIGHTS

Photographs and videos may be taken during the event for the purposes of communication and promotion of the Aït Aïssi Sports Weekend.

The conditions for the use of participants' images will be set out in a separate authorisation or consent, in accordance with the applicable regulations.

ARTICLE 15 – ACCEPTANCE OF THE RULES

Any registration for the Aït Aïssi Trail implies that the participant has read and fully accepts these rules.

The participant must tick the acceptance box on the online registration form before being able to confirm their registration.

The organisers reserve the right to refuse participation to anyone who does not comply with the provisions of these rules.

THE ORGANISING COMMITTEE
AÏT AÏSSI SPORTS WEEKEND – 2ND EDITION 2027$doc$, d.version
FROM document d
WHERE d.slug = 'reglement' AND d.version = 'v3'
ON CONFLICT (organisation_id, slug, locale) DO NOTHING;

INSERT INTO document_traduction (organisation_id, slug, locale, titre, content, source_version)
SELECT d.organisation_id, 'decharge', 'en', 'Health Waiver and Acceptance of Risks', $doc$HEALTH WAIVER AND ACCEPTANCE OF RISKS
AÏT AÏSSI TRAIL – 2ND EDITION 2027

Date: Friday 26 March 2027
Venue: AÏT AÏSSI, YAKOUREN

As part of my participation in the Aït Aïssi Trail, I acknowledge and accept the following conditions:

1. I certify that I am physically fit to take part in a trail race in a natural setting and on a course presenting technical and physical difficulties.

2. To my knowledge, I have no medical contraindication to competitive running.

3. I acknowledge that I am aware of the risks associated with this discipline, in particular falls, injuries, fatigue, dehydration and weather conditions.

4. I am aware that it is strongly recommended not to take part in this race on an empty stomach. Given the intense and prolonged physical effort, it is advisable to have a suitable meal before the race and to ensure good hydration in order to limit the risks to my health.

5. I undertake to comply with the race rules, the safety instructions and the instructions of the organisers and the rescue teams.

6. I undertake to report to the organisers any health problem or difficulty likely to compromise my safety during the race.

7. I acknowledge that I am taking part in this competition voluntarily and that I have been made aware of the risks inherent in trail running.

MANDATORY ACCEPTANCE

By ticking the box provided for that purpose on the registration form, I confirm that I have read, understood and accepted this waiver.$doc$, d.version
FROM document d
WHERE d.slug = 'decharge' AND d.version = 'v2'
ON CONFLICT (organisation_id, slug, locale) DO NOTHING;
