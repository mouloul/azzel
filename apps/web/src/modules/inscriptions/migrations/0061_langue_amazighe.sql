-- Story 13.10 — langue amazighe (`ta`, kabyle en écriture latine) : données.
--
-- 1. Les contraintes CHECK de langue acceptent `ta` : account.locale (0056),
--    email_outbox.locale (0057), contenu_vitrine_traduction.locale (0058),
--    document_traduction.locale et coureur.decharge_locale / reglement_locale
--    (0059). Contraintes inline à nom par défaut (`<table>_<colonne>_check`) :
--    DROP IF EXISTS puis ADD sous le même nom, donc rejouable. Aucune donnée
--    existante n'est touchée (`fr`, `ar`, `en` restent valides).
--
-- 2. Seed de la traduction amazighe du règlement v3 et de la décharge v2, même
--    forme et mêmes conditions que 0059 et 0060 : semée seulement si le français
--    en vigueur est celui traduit ; `source_version` lu dans `document.version`
--    (donc toujours la version française). Texte : BROUILLON, à relire par un
--    locuteur du comité. Rejouable : ON CONFLICT DO NOTHING.

ALTER TABLE account DROP CONSTRAINT IF EXISTS account_locale_check;
ALTER TABLE account
  ADD CONSTRAINT account_locale_check CHECK (locale IN ('fr', 'ar', 'en', 'ta'));

ALTER TABLE email_outbox DROP CONSTRAINT IF EXISTS email_outbox_locale_check;
ALTER TABLE email_outbox
  ADD CONSTRAINT email_outbox_locale_check CHECK (locale IN ('fr', 'ar', 'en', 'ta'));

ALTER TABLE contenu_vitrine_traduction DROP CONSTRAINT IF EXISTS contenu_vitrine_traduction_locale_check;
ALTER TABLE contenu_vitrine_traduction
  ADD CONSTRAINT contenu_vitrine_traduction_locale_check CHECK (locale IN ('ar', 'en', 'ta'));

ALTER TABLE document_traduction DROP CONSTRAINT IF EXISTS document_traduction_locale_check;
ALTER TABLE document_traduction
  ADD CONSTRAINT document_traduction_locale_check CHECK (locale IN ('ar', 'en', 'ta'));

ALTER TABLE coureur DROP CONSTRAINT IF EXISTS coureur_decharge_locale_check;
ALTER TABLE coureur
  ADD CONSTRAINT coureur_decharge_locale_check CHECK (decharge_locale IN ('fr', 'ar', 'en', 'ta'));

ALTER TABLE coureur DROP CONSTRAINT IF EXISTS coureur_reglement_locale_check;
ALTER TABLE coureur
  ADD CONSTRAINT coureur_reglement_locale_check CHECK (reglement_locale IN ('fr', 'ar', 'en', 'ta'));

INSERT INTO document_traduction (organisation_id, slug, locale, titre, content, source_version)
SELECT d.organisation_id, 'reglement', 'ta', 'Alugen n daxel', $doc$ALUGEN N DAXEL
TRAIL AT ƐISI – TASUFFEƔT TIS 2 2027

Azemz: Lǧemɛa 26 Meɣres 2027
Adeg: AT ƐISI, YAKUREN – WILAYA N TIZI WEZZU

ARTICLE 1 – TUDDSA

Trail At Ɛisi yettwasuddes deg uɣewwar n tasuffeɣt tis 2 n Ussan n waddal n At Ɛisi, ddaw n tuddsa.

Tameɣrut-agi n ṛṛyaḍa tebɣa ad tesnerni tmahilt n ṛṛyaḍa, ad tesnerni tiɣuriwin n ugdal deg ṭṭabiɛa, ad tessnerni tameddakelt, u ad d-teǧǧ ad ssnen medden lmirat n ṭṭabiɛa d taqanit n tmurt.

ARTICLE 2 – TIZLATIN

Sin n ibriden i d-yettwasumren i yimttekkiyen:

- Trail ameqqran: 28 km.
- Trail amecṭuḥ: 13 km.

Ibriden ttedun s waṭas deg ṭṭabiɛa d taqanit, d lɛesṛ n tiknikt d n lǧehd i yellan deg tmahilt n trail.

Akk talɣut ɣef ibriden, lmeyla, wakud n usenker d tmeẓẓiwin n uḥric n usečč llan deg usmel unṣib n Internet n Trail At Ɛisi.

ARTICLE 3 – IMSEDDAKEN N TMETTEKKIT

Tmettekkit deg tzlatin tella kan i yimdanen imeqqranen (18 n yiseggasen neɣ ugar), i yesɛan imseddaken-agi:

- Ad yili deg ukal n ssaḥa i yelhan i umesafar i yextar.
- Ad yesɛu asenfali afiziki ikfan i ubrid i yextar.
- Ad yexdem ajerred ummid deg usmel unṣib n Internet n Trail At Ɛisi.
- Ad yawi asentem aneggaru n ujerred-is deg usmel-nni, s tangalt QR tudmawant.
- Ad yeqbel alugen-agi n daxel akked tasekkrut n tmesbeddit n ssaḥa d uqbal n lexṭaṛ.

Ala imttekkiyen i yettwasentem ujerred-nsen, ɣur-sen tangalt QR tudmawant, i yettwaǧǧan ad kecmen ɣer usenker.

ARTICLE 4 – AJERRED

Ajerred yettwaxdam kan deg usmel unṣib n Internet n tedyant, akken i d-yeqqar tuddsa.

Yal amttekki ilaq ad:

- Yeččar akken iwata talɣa n ujerred.
- Yextar abrid yelhan i lqedra-is tafizikit.
- Yesentem s tuffra tasekkrut n tmesbeddit n ssaḥa d uqbal n alugen-agi.
- Yexleṣ ssuma n ujerred akken i d-yettwabder.

Yal ajerred d udmawan, ur izmir ara ad yettwaɛdi i wayeḍ war ma yella ukkuz n tuddsa send.

ARTICLE 5 – ASEBDEL N UBRID

Seld asentem aneggaru n ujerred-is deg yiwen seg sin n trail (13 km neɣ 28 km), ulac asebdel n ubrid ara yettwaǧǧan ass n tzlatin. Yal amazzal ilaq ad yettekki kan deg trail i yettwasentem ajerred-is.

ARTICLE 6 – UṬṬUN N UMAZZAL D USEQNEḌ

Yal amttekki ilaq ad d-yesken tangalt-is QR tudmawant deg usenqed d wawway n uṭṭun n umazzal.

Uṭṭun n umazzal d udmawan, ur izmir ara ad yettwabeddel neɣ ad yettwaɛdi i umazzal-nniḍen.

Amttekki ilaq ad yeɛnu uṭṭun-is s wudem ittbanen deg ubrid meṛṛa deg tzlatin.

ARTICLE 7 – LAMAN D SSAḤA

Yal amttekki yeɛqel lɛesṛ n tmahilt n trail deg ṭṭabiɛa, akked lexṭaṛ i yellan deg-s.

Ɣef waya:

- Yettwanuṣṣa s tmuɣli ur yettekkat ara asenker war tuččit.
- Yettwanuṣṣa ad yečč yiwen mliḥ, u ad yesew aman mliḥ send tazzla u deg tazzla.
- Yal amttekki ilaq ad yeḥrez iwellihen n tuddsa d tarbaɛt n tallalt.
- Yal amttekki i d-ibanen deg-s ccwiṛ n lḥal ur yelhi ara neɣ taɛyiwt tameqqrant ilaq ad yeḥbes u ad yesuter tallalt.
- Yettwagdel asenker ma yella wugur n ssaḥa ur yemṣadaf ara d lǧehd i yettwasuter.

Tuddsa ad d-tessebded asnaw n laman d tallalt yemṣadafen d tmeɣrut.

ARTICLE 8 – TIḤRAZT N UBRID D LMUḤIṬ

Imttekkiyen ilaq s tidet ad:

- Ḥerzen ticraḍ unṣiben n ubrid.
- Ḍefren kan ibriden i d-yesbadu tuddsa.
- Ur ttararen ara iɣbalen deg taqanit neɣ deg ubrid.
- Seqdacen iṣenduqen n iɣbalen neɣ tamnaḍin n ukkus i d-yettwarna i waya.
- Ḥerzen lḥiwan, imɣan d lmuḥiṭ n taqanit.
- Ur ssexsiren ara lǧihaz, lqedyan neɣ tamnaḍin n ṭṭabiɛa ideg ɛeddan.

Yal ttawil izemren ad yeḍṛu i lmuḥiṭ izmer ad d-yawi ɛqubt, ar asuffeɣ seg tzlatin.

ARTICLE 9 – TALLALT D USEČČ

Imttekkiyen ilaq ad ḥerzen tamnaḍin n uḥric n usečč i d-yessebded tuddsa.

Yal tallalt n beṛṛa ilaq ad teḥrez ayen i d-yeqqar tuddsa.

Imttekkiyen d imesɛulen n useččiw-nsen d waman-nsen, akken ilaq i yesriyen-nsen d lɛesṛ n ubrid.

ARTICLE 10 – ARRAS D TALLALT TAMEJJAYT

Yal amttekki yebɣan ad yeǧǧ ilaq ad yeɛlem s tidet yiwen seg yimasayen n tuddsa neɣ yiwen seg tarbaɛt n laman.

Ma yella lḥadeṭ, ujerḥ neɣ ccwiṛ n lḥal, imttekkiyen ilaq ad ɛlmen tarbaɛt n tallalt u, akken i izmer, ad ɛawnen yal yiwen yellan deg uguren.

Ulac amttekki ara yeǧǧen abrid war ma yeɛlem tuddsa.

ARTICLE 11 – TIMAGGUYT D ṚṚUḤ N ṚṚYAḌA

Lḥerma, tmeddakelt d ṛṛuḥ n ṛṛyaḍa, d azal ameqqran n Trail At Ɛisi.

Yal amttekki ilaq ad yesɛu tamsalt tamḥarmant ɣer yimazzalen-nniḍen, imyallalen, tuddsa, imezdaɣ d tarbaɛt n tallalt.

Yal tuccḍa n lɣecc, n lɛenf, n war lḥerma neɣ n war aḥrez n iwellihen izmer ad d-tawi ɛqubt neɣ asuffeɣ.

ARTICLE 12 – ASMIZZWER D USUFFEƔ

Asmizzwer ad yettwaxdem akken i d-yeqqar tuddsa.

Zemrent ad d-awint asuffeɣ, ɣef tmentilt:

- Ur nḥerz ara abrid unṣib.
- Ttwabeddel n uṭṭun n umazzal s wayeḍ.
- Lɣecc neɣ yal ɛreḍ n lxedɛa.
- Ur nḥerz ara iwellihen n laman.
- Tikli ixeṭṭaren neɣ ur nelhi ara deg ṛṛyaḍa.
- Ur nḥerz ara ilugan n tḥerzit n lmuḥiṭ.

Isenfaren ɣef usmizzwer d ɛqubat i d-yettwabdren, ttwaǧǧan i tuddsa.

ARTICLE 13 – ASEFSEX NEƔ ASEBDEL N TZLA

Tuddsa tebḍa azref ad tbeddel ibriden, wakud neɣ tarrayt n tzlatin, ɣef ssebba n laman, n lǧǧu ur nelhi ara neɣ n tezɣal tuzyinin.

Tebḍa daɣen azref ad tḥbes neɣ ad tsefsex tazzla ma yella laman n yimttekkiyen ur izmir ara ad yettwaḍmen.

ARTICLE 14 – AZREF ƔEF WUDEM

Tiwenniḍin d tividyutin zemrent ad ttwaxedmen deg tmeɣrut, i usnerni d usuddes n Ussan n waddal n At Ɛisi.

Tiwtilin n useqdec n wudem n yimttekkiyen ad d-ttwabdrent deg turagt neɣ deg uqbal yemgaraden, akken i d-yeqqar usaḍuf iwulmen.

ARTICLE 15 – UQBAL N WALUGEN

Yal ajerred ɣer Trail At Ɛisi yeqqar belli yeɣra u yeqbel akk alugen-agi.

Amttekki ilaq s tidet ad yeḥrec tanaẓẓut n uqbal deg talɣa n ujerred s Internet send ad yesentem ajerred-is.

Tuddsa tebḍa azref ad tugi tmettekkit n yal amdan ur nḥerz ara ayen yellan deg alugen-agi.

TUDDSA
USSAN N WADDAL N AT ƐISI – TASUFFEƔT TIS 2 2027$doc$, d.version
FROM document d
WHERE d.slug = 'reglement' AND d.version = 'v3'
ON CONFLICT (organisation_id, slug, locale) DO NOTHING;

INSERT INTO document_traduction (organisation_id, slug, locale, titre, content, source_version)
SELECT d.organisation_id, 'decharge', 'ta', 'Tasekkrut n tmesbeddit n ssaḥa', $doc$TASEKKRUT N TMESBEDDIT N SSAḤA D UQBAL N LEXṬAṚ
TRAIL AT ƐISI – TASUFFEƔT TIS 2 2027

Azemz: Lǧemɛa 26 Meɣres 2027
Adeg: AT ƐISI, YAKUREN

Deg uɣewwar n tmettekkit-iw deg Trail At Ɛisi, qebleɣ imseddaken-agi:

1. Ceyyɛeɣ belli ɣur-i tazmert tafizikit akken ad ttekkiɣ deg tzlatin n trail deg ṭṭabiɛa, ɣef ubrid yesɛan lɛesṛ n tiknikt d n lǧehd.

2. Ur sɛiɣ, ɣef wayen i ssneɣ, ula d yiwen n ugdal n tmejjayt ɣef tzlatin n ṛṛyaḍa deg usmizzwer.

3. Ɛerfeɣ lexṭaṛ yeqqnen ɣer tmahilt-agi, ɣef tmentilt tuɣalin, ujerḥ, taɛyiwt, ukerreḍ n waman d lǧǧu.

4. Ssneɣ belli yettwanuṣṣa s tmuɣli ur ttekkiɣ ara deg tzlatin-agi war tuččit. Ɣef ssebba n lǧehd afiziki ameqqran d ameɣlay, yettwanuṣṣa ad ččeɣ lmakla yelhan send tazzla u ad ssewɣ aman mliḥ, akken ad ssenqseɣ lexṭaṛ ɣef ssaḥa-w.

5. Ttwaɛebbeɣ ad ḥerzeɣ alugen n tazzla, iwellihen n laman d tamsaktit n tuddsa d tarbaɛt n tallalt.

6. Ttwaɛebbeɣ ad ɛlmeɣ tuddsa ɣef yal ugur n ssaḥa neɣ yal lɛesṛ izemren ad yesexder laman-iw deg tzlatin.

7. Qebleɣ ad ttekkiɣ s lebɣi-w deg tmeɣrut-agi u ɛelmeɣ lexṭaṛ i yellan deg tmahilt n trail.

UQBAL ANEFRUR

Mi ara ksedeɣ tanaẓẓut i d-yettwabdren i waya deg talɣa n ujerred, nnegreɣ belli ɣriɣ, fehmeɣ u qebleɣ tasekkrut-agi.$doc$, d.version
FROM document d
WHERE d.slug = 'decharge' AND d.version = 'v2'
ON CONFLICT (organisation_id, slug, locale) DO NOTHING;
