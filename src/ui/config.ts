// Costanti di configurazione UI e collegamento per segnalare errori nelle domande.

import type { Domanda, Frequenza } from '../engine/types';

export const REPO_GITHUB = 'Am3b4/Algoritmi1_Sbarramento_Allenamento';

export const ETICHETTE_FREQUENZA: Record<Frequenza, string> = {
  alta: 'Frequenza alta',
  media: 'Frequenza media',
  bassa: 'Frequenza bassa',
};

/** Restituisce "utente/repository" su GitHub oppure null se non determinabile. */
export function repoGithub(): string | null {
  if (REPO_GITHUB) return REPO_GITHUB;
  if (typeof location === 'undefined') return null;
  const m = /^([\w-]+)\.github\.io$/.exec(location.hostname);
  const cartella = location.pathname.split('/').filter(Boolean)[0];
  return m && cartella && !cartella.includes('.') ? `${m[1]}/${cartella}` : null;
}

/** Indirizzo di una nuova issue GitHub precompilata con ID e tipo della domanda. */
export function linkSegnalazione(domanda: Pick<Domanda, 'id' | 'tipo'>): string | null {
  const repo = repoGithub();
  if (!repo) return null;
  const titolo = `Errore nella domanda ${domanda.id}`;
  const corpo = `Domanda: ${domanda.id}\nTipo: ${domanda.tipo}\n\nCosa c'è di sbagliato:\n`;
  return `https://github.com/${repo}/issues/new?title=${encodeURIComponent(titolo)}&body=${encodeURIComponent(corpo)}`;
}
