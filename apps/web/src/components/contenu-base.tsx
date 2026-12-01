import type { ReactNode } from 'react';

import type { Langue } from '@azzel/shared';

/**
 * Texte saisi par l'organisation (motif de refus…) : français jusqu'à la 13.7.
 * Sous une autre langue, marqué `lang="fr" dir="ltr"` ; en français, rendu tel quel.
 */
export function ContenuBase({ langue, children }: { langue: Langue; children: ReactNode }) {
  if (langue === 'fr') {
    return <>{children}</>;
  }
  return (
    <span lang="fr" dir="ltr">
      {children}
    </span>
  );
}
