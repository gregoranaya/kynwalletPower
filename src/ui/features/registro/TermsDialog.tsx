import { useEffect, useId, useRef } from 'react';
import { TERMS_TEXT } from '@/domain/messages';
import { Button } from '@/ui/components/Button/Button';
import styles from './TermsDialog.module.css';

type TermsDialogProps = {
  open: boolean;
  onClose: () => void;
};

/**
 * Términos y condiciones en un <dialog> modal nativo: atrapa el foco y se cierra con Escape
 * (research.md R7; contracts/ui-registro.md).
 */
export function TermsDialog({ open, onClose }: TermsDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const isOpen = dialog.hasAttribute('open');
    if (open && !isOpen) dialog.showModal();
    if (!open && isOpen) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        // Escape: el estado lo controla el formulario.
        event.preventDefault();
        onClose();
      }}
    >
      <h2 id={titleId} className={styles.title}>
        Términos y condiciones
      </h2>
      <div className={styles.body}>
        {TERMS_TEXT.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <Button onClick={onClose}>Cerrar</Button>
    </dialog>
  );
}
