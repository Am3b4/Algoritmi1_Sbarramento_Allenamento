// Stato applicativo condiviso: caricamento catalogo + archivio e sessione pratica attiva.

import { useCallback, useEffect, useState } from 'preact/hooks';
import { idSessione } from '../engine/date-utils';
import {
  componiRipasso,
  componiSprint,
  creaAllenamento,
  type AllenamentoGenerator,
} from '../engine/selection';
import type { CatalogIndex, Domanda, Tentativo } from '../engine/types';
import { getArchive, type Archive } from '../storage/archive';
import { getCatalog } from '../storage/catalog';

export interface AppDataState {
  catalog: CatalogIndex | null;
  archive: Archive | null;
  error: string | null;
  retry: () => void;
}

export function useAppData(): AppDataState {
  const [catalog, setCatalog] = useState<CatalogIndex | null>(null);
  const [archive, setArchive] = useState<Archive | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    let unsub: (() => void) | undefined;
    setError(null);
    void Promise.all([getCatalog(), getArchive()])
      .then(([cat, arch]) => {
        if (!alive) return;
        setCatalog(cat);
        setArchive(arch);
        unsub = arch.subscribe(() => {
          if (alive) setTick((n) => n + 1);
        });
      })
      .catch((err: unknown) => {
        if (!alive) return;
        setError(err instanceof Error ? err.message : 'Errore nel caricamento dei dati.');
      });
    return () => {
      alive = false;
      unsub?.();
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setAttempt((n) => n + 1);
  }, []);

  void tick;
  return { catalog, archive, error, retry };
}

export function navigateHash(hash: string): void {
  window.location.hash = hash;
}

export interface ActivePracticeQuestion {
  d: Domanda;
  ordine: number[];
  scelta: number | null;
  testo: string;
  inizio: number;
  tentativo: Tentativo | null;
  soluzione: boolean;
}

export interface PracticeSession {
  id: string;
  modalita: 'allenamento' | 'ripasso';
  etichetta: string;
  generatore?: AllenamentoGenerator;
  coda?: Domanda[];
  fatte: number;
  giuste: number;
  totale: number | null;
  attuale: ActivePracticeQuestion | null;
}

let activePractice: PracticeSession | null = null;

export function getPracticeSession(): PracticeSession | null {
  return activePractice;
}

export function clearPracticeSession(): void {
  activePractice = null;
}

export function startTrainingSession(
  catalog: CatalogIndex,
  archive: Archive,
  idTipi: readonly string[],
  etichetta: string,
): void {
  activePractice = {
    id: idSessione(),
    modalita: 'allenamento',
    etichetta,
    generatore: creaAllenamento(catalog, idTipi, archive.tentativi()),
    fatte: 0,
    giuste: 0,
    totale: null,
    attuale: null,
  };
  navigateHash('#/allenamento/pratica');
}

export function startReviewSession(catalog: CatalogIndex, archive: Archive): void {
  const { domande } = componiRipasso(catalog, archive.tentativi(), new Date(), Math.random, {
    dismissedIds: archive.reviewDismissed(),
    resetAfter: archive.reviewResetAt(),
  });
  activePractice = {
    id: idSessione(),
    modalita: 'ripasso',
    etichetta: 'Ripasso errori',
    coda: domande,
    fatte: 0,
    giuste: 0,
    totale: domande.length,
    attuale: null,
  };
  navigateHash('#/allenamento/pratica');
}

export function startSprintSession(catalog: CatalogIndex, archive: Archive, count = 10): boolean {
  const domande = componiSprint(catalog, archive.tentativi(), count);
  if (domande.length === 0) return false;
  activePractice = {
    id: idSessione(),
    modalita: 'allenamento',
    etichetta: 'Sprint lampo',
    coda: domande,
    fatte: 0,
    giuste: 0,
    totale: domande.length,
    attuale: null,
  };
  navigateHash('#/allenamento/pratica');
  return true;
}

export function startQuestionListSession(domande: readonly Domanda[], etichetta: string): boolean {
  if (domande.length === 0) return false;
  activePractice = {
    id: idSessione(),
    modalita: 'allenamento',
    etichetta,
    coda: [...domande],
    fatte: 0,
    giuste: 0,
    totale: domande.length,
    attuale: null,
  };
  navigateHash('#/allenamento/pratica');
  return true;
}
