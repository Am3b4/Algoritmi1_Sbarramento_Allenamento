import type { Archive } from '../../storage/archive';
import { showToast } from '../toast';

export function BookmarkButton(props: { archive: Archive; idDomanda: string }) {
  const { archive, idDomanda } = props;
  const saved = archive.isPreferito(idDomanda);

  return (
    <button
      type="button"
      class="btn small no-print"
      aria-pressed={saved ? 'true' : 'false'}
      onClick={() => {
        void archive.togglePreferito(idDomanda).then((next) => {
          showToast(next ? 'Aggiunta ai preferiti' : 'Rimossa dai preferiti');
        });
      }}
    >
      {saved ? '★ Salvata' : '☆ Salva'}
    </button>
  );
}
