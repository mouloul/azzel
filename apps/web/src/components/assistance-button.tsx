export function assistancePhoneHref(phone: string): string {
  return `tel:${phone.replace(/[\s().-]/g, '')}`;
}

/**
 * Bouton d'appel de l'assistance. Les libellés arrivent en props (composant
 * utilisable côté client, sans dictionnaire) : sans eux, le français d'avant —
 * les écrans volontaires ne changent pas. Sous `ar`/`en`, l'appelant passe aussi
 * `mention` (« l'assistance répond en français, en arabe et en anglais »),
 * affichée sous le bouton.
 */
export function AssistanceButton({
  phone,
  libelle = 'Appeler l’équipe',
  mention,
}: {
  phone: string;
  libelle?: string;
  mention?: string;
}) {
  const bouton = (
    <a className="btn-contour" href={assistancePhoneHref(phone)}>
      {libelle}
    </a>
  );
  if (mention === undefined) {
    return bouton;
  }
  return (
    <>
      {bouton}
      <p className="assistance-mention">{mention}</p>
    </>
  );
}
