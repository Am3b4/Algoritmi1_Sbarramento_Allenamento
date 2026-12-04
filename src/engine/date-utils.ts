// Funzioni pure per date, durate e formattazione numeri in italiano.

const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];

export function due(n: number): string {
  return String(n).padStart(2, '0');
}

/** Giorno locale nella forma AAAA-MM-GG (confrontabile lessicograficamente). */
export function giornoLocale(data: Date | string | number = new Date()): string {
  const d = data instanceof Date ? data : new Date(data);
  return `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`;
}

export function aggiungiGiorni(giorno: string, n: number): string {
  const parts = giorno.split('-').map(Number);
  const a = parts[0] ?? 1970;
  const m = parts[1] ?? 1;
  const g = parts[2] ?? 1;
  return giornoLocale(new Date(a, m - 1, g + n));
}

/** Identificativo di sessione basato su data e ora locale. */
export function idSessione(d: Date = new Date()): string {
  return `${giornoLocale(d)}T${due(d.getHours())}:${due(d.getMinutes())}:${due(d.getSeconds())}`;
}

export function formatData(quando: Date | string | number): string {
  const d = quando instanceof Date ? quando : new Date(quando);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getDate()} ${MESI[d.getMonth()] ?? ''}`;
}

export function formatDataOra(quando: Date | string | number): string {
  const d = quando instanceof Date ? quando : new Date(quando);
  if (Number.isNaN(d.getTime())) return '';
  return `${formatData(d)}, ${due(d.getHours())}:${due(d.getMinutes())}`;
}

/** 125 secondi -> "2:05". */
export function formatDurata(secondi: number): string {
  const s = Math.max(0, Math.round(secondi));
  return `${Math.floor(s / 60)}:${due(s % 60)}`;
}

export function percento(frazione: number): string {
  return `${Math.round(frazione * 100)}%`;
}

/** Numero con virgola italiana e al più una cifra decimale, meno tipografico. */
export function numeroIt(x: number): string {
  return (Math.round(x * 10) / 10).toString().replace('.', ',').replace('-', '−');
}

export function conSegno(n: number): string {
  if (n > 0) return `+${n}`;
  if (n < 0) return `−${Math.abs(n)}`;
  return '0';
}

/** Punteggio testuale con segno meno tipografico se negativo. */
export function voto(n: number): string {
  return String(n).replace('-', '−');
}
