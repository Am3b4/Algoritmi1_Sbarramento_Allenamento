import type { Archive } from '../../storage/archive';
import { href } from '../router';

function daysUntil(iso: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const target = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
  if (
    target.getFullYear() !== Number(m[1]) ||
    target.getMonth() !== Number(m[2]) - 1 ||
    target.getDate() !== Number(m[3])
  ) {
    return null;
  }
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

function countdownText(days: number): string {
  if (days < 0) return 'L’appello impostato è già passato';
  if (days === 0) return 'L’appello è oggi: in bocca al lupo!';
  if (days === 1) return 'Manca 1 giorno all’appello';
  return `Mancano ${days} giorni all’appello`;
}

export function Countdown(props: { archive: Archive; editable?: boolean }) {
  const date = props.archive.examDate();
  const days = date ? daysUntil(date) : null;
  const text = days === null ? null : countdownText(days);

  if (!props.editable) {
    return text ? (
      <p class="countdown">
        <strong>{text}</strong>{' '}
        <span class="muted small">
          ({new Date(`${date}T12:00:00`).toLocaleDateString('it-IT', { dateStyle: 'long' })})
        </span>
      </p>
    ) : (
      <p class="countdown muted small">
        Imposta la data dell’appello in <a href={href('statistiche')}>Statistiche</a> per vedere il
        conto alla rovescia.
      </p>
    );
  }

  return (
    <div class="countdown">
      <label class="inline-field">
        Data dell’appello{' '}
        <input
          type="date"
          value={date}
          onChange={(e) => {
            void props.archive.salvaExamDate(e.currentTarget.value);
          }}
        />
      </label>{' '}
      {date && (
        <button
          type="button"
          class="btn small"
          onClick={() => {
            void props.archive.salvaExamDate('');
          }}
        >
          Rimuovi data
        </button>
      )}
      {text && (
        <p aria-live="polite">
          <strong>{text}</strong>
        </p>
      )}
    </div>
  );
}
