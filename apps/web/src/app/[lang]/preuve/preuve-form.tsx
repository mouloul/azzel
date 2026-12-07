'use client';

import {
  LANGUE_PAR_DEFAUT,
  cheminLocalise,
  interpoler,
  libelleErreur,
  type Dictionnaire,
  type Langue,
  type SousEnsembleErreurs,
} from '@azzel/shared';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react';

import { AssistanceButton } from '@/components/assistance-button';
import { attributsContenuBase } from '@/lib/contenu-base';
import { erreurAffichee } from '@/lib/erreur-affichee';
import { suivreEvenement } from '@/lib/stats-evenement';

import {
  MAX_PROOF_BYTES,
  PROOF_ACCEPT_ATTRIBUTE,
  detectProofFormat,
  fileExtension,
  formatKiloBytes,
  isAcceptedProofName,
} from '@/modules/inscriptions/proof-format';
import {
  NUMERO_TRANSACTION_MAX,
  NUMERO_TRANSACTION_MIN,
  normaliserNumeroTransaction,
} from '@/modules/inscriptions/numero-transaction';
import type { PreuveState, PreuveSummary } from '@/modules/inscriptions/proof-service';

import { PreuveEnvoyee, type TextesPreuveEnvoyee } from './preuve-envoyee';
import { doitRafraichirApresErreur, estRefusDossierEnValidation } from './rafraichir-apres-erreur';

/** Textes du formulaire, passés par la page serveur (sous-ensemble utile du dictionnaire). */
export interface TextesPreuve extends TextesPreuveEnvoyee {
  form: Dictionnaire['preuve']['form'];
  erreurs: SousEnsembleErreurs;
}

const COMPRESSION_SCALES = [1, 0.8, 0.65, 0.5, 0.4, 0.3];
const COMPRESSION_QUALITIES = [0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3];

interface PreuveDraft {
  file: File;
  previewUrl: string | null;
  originalSizeBytes: number;
  compressed: boolean;
}

async function readHeader(file: File): Promise<Uint8Array> {
  const header = file.slice(0, 16);
  return new Uint8Array(await header.arrayBuffer());
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob(resolve, 'image/jpeg', quality);
  });
}

async function compressImage(file: File): Promise<Blob | null> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    return null;
  }
  try {
    for (const scale of COMPRESSION_SCALES) {
      const width = Math.max(1, Math.round(bitmap.width * scale));
      const height = Math.max(1, Math.round(bitmap.height * scale));
      for (const quality of COMPRESSION_QUALITIES) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d');
        if (!context) {
          return null;
        }
        context.drawImage(bitmap, 0, 0, width, height);
        const blob = await canvasToBlob(canvas, quality);
        if (blob && blob.size <= MAX_PROOF_BYTES) {
          return blob;
        }
      }
    }
    return null;
  } finally {
    bitmap.close();
  }
}

export function PreuveForm({
  state,
  assistancePhone,
  children,
  langue = LANGUE_PAR_DEFAUT,
  textes,
  dateCloture,
}: {
  state: PreuveState;
  assistancePhone: string;
  children?: ReactNode;
  langue?: Langue;
  textes: TextesPreuve;
  /** Date de clôture rédigée dans la langue de la page (pour `inscriptions.closed`). */
  dateCloture: string;
}) {
  const router = useRouter();
  const t = textes.form;
  const dirLatin = langue === LANGUE_PAR_DEFAUT ? undefined : 'ltr';
  const ko = (octets: number): string => formatKiloBytes(octets, t.unite);
  const maxProof = ko(MAX_PROOF_BYTES);
  const reseau = () =>
    erreurAffichee(null, { textes: textes.erreurs, langue, reseau: 'preuve.network_error' });
  const delaiDepasse = () => libelleErreur(textes.erreurs, 'preuve.timeout');
  const [draft, setDraft] = useState<PreuveDraft | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [serverError, setServerError] = useState<{ message: string; action: string } | null>(null);
  const [reconnect, setReconnect] = useState(false);
  const [pending, setPending] = useState(false);
  const [numeroSaisi, setNumeroSaisi] = useState('');
  const [numeroError, setNumeroError] = useState<string | null>(null);
  // Preuve confirmée par le serveur : l'accusé de réception remplace alors le
  // formulaire, définitivement (aucun remplacement en validation).
  const [recue, setRecue] = useState<PreuveSummary | null>(null);
  const envoye = recue !== null;
  // Dossier passé en validation entre-temps (autre onglet) : état terminal,
  // plus aucun contrôle de dépôt — l'erreur reste affichée avec l'assistance.
  const [fige, setFige] = useState(false);
  const previewRef = useRef<string | null>(null);
  const confirmationRef = useRef<HTMLDivElement | null>(null);

  // Le bouton d'envoi, qui a le focus, disparaît : sans le déplacer, un
  // lecteur d'écran resterait sur un élément qui n'existe plus.
  useEffect(() => {
    if (envoye) {
      confirmationRef.current?.focus();
    }
  }, [envoye]);

  useEffect(() => {
    return () => {
      if (previewRef.current !== null) {
        URL.revokeObjectURL(previewRef.current);
      }
    };
  }, []);

  function setPreview(draft: PreuveDraft | null): void {
    if (previewRef.current !== null) {
      URL.revokeObjectURL(previewRef.current);
    }
    previewRef.current = draft?.previewUrl ?? null;
    setDraft(draft);
  }

  async function onFileChange(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    setServerError(null);
    setReconnect(false);
    setFieldError(null);
    if (!isAcceptedProofName(file.name)) {
      if (fileExtension(file.name) === 'heic' || fileExtension(file.name) === 'heif') {
        setFieldError(t.erreursFichier.heic);
      } else {
        setFieldError(interpoler(t.erreursFichier.format, { formats: t.formats }));
      }
      event.target.value = '';
      return;
    }
    let header: Uint8Array;
    try {
      header = await readHeader(file);
    } catch {
      setFieldError(t.erreursFichier.illisible);
      event.target.value = '';
      return;
    }
    const format = detectProofFormat(header);
    if (format === null) {
      setFieldError(interpoler(t.erreursFichier.contenu, { formats: t.formats }));
      event.target.value = '';
      return;
    }
    if (format === 'pdf') {
      if (file.size > MAX_PROOF_BYTES) {
        setFieldError(
          interpoler(t.erreursFichier.pdfLourd, { taille: ko(file.size), max: maxProof }),
        );
        event.target.value = '';
        return;
      }
      setPreview({ file, previewUrl: null, originalSizeBytes: file.size, compressed: false });
      return;
    }
    if (file.size <= MAX_PROOF_BYTES) {
      setPreview({ file, previewUrl: URL.createObjectURL(file), originalSizeBytes: file.size, compressed: false });
      return;
    }
    setBusy(interpoler(t.fichier.compression, { taille: ko(file.size) }));
    try {
      const blob = await compressImage(file);
      if (blob === null) {
        setFieldError(interpoler(t.erreursFichier.compressionImpossible, { max: maxProof }));
        event.target.value = '';
        return;
      }
      const compressed = new File([blob], 'preuve.jpg', { type: 'image/jpeg' });
      setPreview({
        file: compressed,
        previewUrl: URL.createObjectURL(blob),
        originalSizeBytes: file.size,
        compressed: true,
      });
    } catch {
      setFieldError(interpoler(t.erreursFichier.imageIllisible, { formats: t.formats }));
      event.target.value = '';
    } finally {
      setBusy(null);
    }
  }

  async function onSubmit(): Promise<void> {
    if (pending || draft === null) {
      return;
    }
    setServerError(null);
    setReconnect(false);
    const numero = normaliserNumeroTransaction(numeroSaisi);
    if (!numero.ok) {
      setNumeroError(
        numero.regle === 'obligatoire'
          ? t.numero.erreurObligatoire
          : interpoler(t.numero.erreurFormat, {
              min: NUMERO_TRANSACTION_MIN,
              max: NUMERO_TRANSACTION_MAX,
            }),
      );
      document.getElementById('preuve-numero')?.focus();
      return;
    }
    setNumeroError(null);
    setPending(true);
    try {
      const body = new FormData();
      body.append('numeroTransaction', numero.numero);
      body.append('fichier', draft.file, draft.file.name);
      const response = await fetch('/api/inscriptions/preuve', {
        method: 'POST',
        body,
        signal: AbortSignal.timeout(30_000),
      });
      if (!response.ok) {
        if (response.status === 401) {
          setReconnect(true);
        }
        let payload: unknown = null;
        try {
          payload = await response.json();
        } catch {
          payload = null;
        }
        const code =
          typeof payload === 'object' && payload !== null && 'error' in payload
            ? (payload as { error?: { code?: unknown } }).error?.code
            : undefined;
        if (doitRafraichirApresErreur(response.status, code)) {
          router.refresh();
        }
        if (estRefusDossierEnValidation(response.status, code)) {
          setPreview(null);
          setFige(true);
        }
        if (typeof payload === 'object' && payload !== null && 'error' in payload) {
          setServerError(
            erreurAffichee(payload, {
              textes: textes.erreurs,
              langue,
              reseau: 'preuve.network_error',
              valeurs: {
                date: dateCloture,
                formats: t.formats,
                taille: ko(draft.file.size),
                max: maxProof,
              },
            }),
          );
        } else {
          setServerError(reseau());
        }
        return;
      }
      let payload: unknown = null;
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }
      const candidate = (payload as { preuve?: unknown } | null)?.preuve;
      if (
        typeof candidate === 'object' &&
        candidate !== null &&
        typeof (candidate as PreuveSummary).id === 'string' &&
        typeof (candidate as PreuveSummary).depositedAt === 'string' &&
        typeof (candidate as PreuveSummary).sizeBytes === 'number' &&
        typeof (candidate as PreuveSummary).mime === 'string' &&
        typeof (candidate as PreuveSummary).format === 'string'
      ) {
        setRecue(candidate as PreuveSummary);
        suivreEvenement('preuve-envoyee');
        setPreview(null);
        // Pas de router.refresh() : le dossier est passé en validation, la page
        // serveur rendrait désormais sa vue en lecture seule et démonterait ce
        // formulaire — l'accusé de réception disparaîtrait aussitôt. Rien de
        // ce que rend le serveur n'est visible derrière l'accusé.
      } else {
        setServerError(reseau());
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'TimeoutError') {
        setServerError(delaiDepasse());
      } else {
        setServerError(reseau());
      }
    } finally {
      setPending(false);
    }
  }

  const edition = state.edition;

  return (
    <section className="auth auth-wide dossier-section">
      <article className="card">
        <p className="surtitre">{t.surtitre}</p>
        <h1>{envoye ? t.titreRecue : fige ? t.titreFige : t.titre}</h1>
        {recue !== null ? (
          // Les encarts serveur (montant, comptes) s'effacent : l'accusé de
          // réception les répéterait ou les contredirait (« saisis ci-dessous »
          // sans champ en dessous).
          <PreuveEnvoyee
            ref={confirmationRef}
            preuve={recue}
            assistancePhone={assistancePhone}
            langue={langue}
            textes={textes}
          />
        ) : fige ? null : (
          <>
            <p className="lead">{interpoler(t.lead, { max: maxProof })}</p>
            {children}

            <div className="socle-champ">
              <label className="socle-etiquette" htmlFor="preuve-numero">
                {t.numero.libelle}
                <span className="champ-obligatoire">{` ${t.obligatoire}`}</span>
              </label>
              <input
                id="preuve-numero"
                name="numeroTransaction"
                type="text"
                inputMode="text"
                autoComplete="off"
                autoCapitalize="characters"
                dir={dirLatin}
                maxLength={40}
                value={numeroSaisi}
                onChange={(event) => {
                  setNumeroSaisi(event.target.value);
                  setNumeroError(null);
                }}
                disabled={pending}
                aria-invalid={numeroError !== null || undefined}
                aria-describedby={
                  numeroError !== null ? 'preuve-numero-aide preuve-numero-erreur' : 'preuve-numero-aide'
                }
              />
              <p id="preuve-numero-aide" className="socle-champ-aide">
                {t.numero.aide}
              </p>
              {numeroError !== null && (
                <p id="preuve-numero-erreur" className="field-error" role="alert">
                  {numeroError}
                </p>
              )}
            </div>

            {draft !== null ? (
              <div className="recap" role="status" aria-live="polite">
                <p className="recap-titre">{t.pret.titre}</p>
                {draft.previewUrl !== null && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={draft.previewUrl}
                    alt={t.pret.apercu}
                    className="preuve-apercu"
                  />
                )}
                <p>
                  {draft.compressed
                    ? interpoler(t.pret.compressee, {
                        avant: ko(draft.originalSizeBytes),
                        apres: ko(draft.file.size),
                      })
                    : interpoler(t.pret.telQuel, { taille: ko(draft.file.size), max: maxProof })}
                </p>
              </div>
            ) : (
              <div className="socle-champ">
                <label className="socle-etiquette" htmlFor="preuve-fichier">
                  {t.fichier.libelle}
                  <span className="champ-obligatoire">{` ${t.obligatoire}`}</span>
                </label>
                <input
                  id="preuve-fichier"
                  name="fichier"
                  type="file"
                  accept={PROOF_ACCEPT_ATTRIBUTE}
                  onChange={onFileChange}
                  disabled={busy !== null || pending}
                  aria-invalid={fieldError !== null || undefined}
                  aria-describedby={
                    [
                      'preuve-aide-formats',
                      fieldError !== null ? 'preuve-erreur-format' : null,
                    ]
                      .filter(Boolean)
                      .join(' ') || undefined
                  }
                />
                <p id="preuve-aide-formats" className="socle-champ-aide">
                  {interpoler(t.fichier.aide, { formats: t.formats })}
                </p>
                {busy !== null && (
                  <p className="hint" role="status" aria-live="polite">
                    {busy}
                  </p>
                )}
                {fieldError !== null && (
                  <p id="preuve-erreur-format" className="field-error" role="alert">
                    {fieldError}
                  </p>
                )}
              </div>
            )}

            {draft !== null && (
              <div className="auth-alt">
                <button type="button" className="btn-action" onClick={onSubmit} disabled={pending}>
                  {pending
                    ? t.boutons.envoi
                    : serverError !== null
                      ? t.boutons.reessayer
                      : t.boutons.envoyer}
                </button>
                <button
                  type="button"
                  className="btn-contour"
                  onClick={() => {
                    setPreview(null);
                    setServerError(null);
                    setFieldError(null);
                  }}
                  disabled={pending}
                >
                  {t.boutons.autreFichier}
                </button>
              </div>
            )}
          </>
        )}

        {serverError !== null && (
          <div role="alert" aria-live="assertive" className="error-box">
            <p className="error-message">{serverError.message}</p>
            <p className="error-action">
              {serverError.action}
              {reconnect && (
                <>
                  {' '}
                  <a className="btn-lien" href={cheminLocalise(langue, '/connexion')}>
                    {t.reconnecter}
                  </a>
                </>
              )}
            </p>
            <div className="auth-alt">
              {fige ? (
                <a className="btn-action" href={cheminLocalise(langue, '/preuve')}>
                  {t.voirPreuve}
                </a>
              ) : null}
              <AssistanceButton
                phone={assistancePhone}
                libelle={textes.assistance.libelle}
                mention={textes.assistance.mention}
              />
            </div>
          </div>
        )}

        {edition?.messageCloture && (
          <p className="meta" {...attributsContenuBase(langue)}>
            {edition.messageCloture}
          </p>
        )}
        {!envoye && (
          <div className="auth-alt">
            <a className="btn-lien" href={cheminLocalise(langue, '/espace-coureur')}>
              {t.retour}
            </a>
          </div>
        )}
      </article>
    </section>
  );
}
