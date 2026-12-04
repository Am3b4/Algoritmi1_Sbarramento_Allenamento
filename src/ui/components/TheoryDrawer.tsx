import { useEffect, useRef } from 'preact/hooks';
import type { TheorySheet } from '../../engine/theory';
import { href } from '../router';
import { Md } from './Md';

export function TheoryDrawer(props: {
  open: boolean;
  sheet: TheorySheet | null;
  onClose: () => void;
}) {
  const { open, sheet, onClose } = props;
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && sheet && !d.open) d.showModal();
    if ((!open || !sheet) && d.open) d.close();
  }, [open, sheet]);

  return (
    <dialog
      ref={ref}
      class="drawer"
      aria-label={sheet ? `Teoria — ${sheet.title}` : 'Teoria'}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div class="drawer-head">
        <strong>{sheet ? `Lezione ${sheet.lezione} · ${sheet.title}` : 'Teoria'}</strong>
        <span class="spacer" />
        {sheet && (
          <a class="btn small" href={href('teoria', sheet.id)} onClick={onClose}>
            Apri a pagina intera
          </a>
        )}
        <button type="button" class="btn" onClick={onClose}>
          Chiudi
        </button>
      </div>
      <div class="drawer-body">{sheet && <Md src={sheet.markdown} class="theory-body" />}</div>
    </dialog>
  );
}
