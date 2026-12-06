// Persistenza locale su IndexedDB (via kv.ts) con migrazione automatica da localStorage algo1.*.

import { riepilogoSimulazione } from '../engine/scoring';
import {
  EXAM_RULES,
  type ImpostazioniUtente,
  type SimulazioneRecord,
  type Tentativo,
} from '../engine/types';
import type { RubricStatus } from '../engine/written';
import { getStore, type LocalStore } from './kv';

export const ARCHIVE_APP = 'algo1-allenamento';
export const ARCHIVE_VERSION = 1;

const LEGACY_KEYS = {
  tentativi: 'algo1.tentativi',
  simulazioni: 'algo1.simulazioni',
  impostazioni: 'algo1.impostazioni',
  sessione: 'algo1.sessione',
  theme: 'algo1-theme',
} as const;

const META_KEYS = {
  tentativi: 'tentativi',
  simulazioni: 'simulazioni',
  writtenAttempts: 'writtenAttempts',
  impostazioni: 'impostazioni',
  sessione: 'sessione',
  preferiti: 'preferiti',
  reviewDismissed: 'reviewDismissed',
  reviewResetAt: 'reviewResetAt',
  examDate: 'examDate',
  lastExportAt: 'lastExportAt',
  migratedLegacy: 'migratedLegacyV1',
} as const;

export interface RispostaSimulazione {
  scelta: number | null;
  incerta: boolean;
  testo: string;
}

export interface SessioneSimulazione {
  id: string;
  domande: string[];
  ordini: Record<string, number[]>;
  risposte: Record<string, RispostaSimulazione>;
  tempi: Record<string, number>;
  indice: number;
  inizio: number;
  scadenza: number;
  durata: number;
  seed?: number;
  condivisa?: boolean;
}

export interface WrittenAttemptRecord {
  exerciseId: string;
  quando: string;
  draft: string;
  quickAnswers: Record<string, number>;
  rubricStatuses: Record<string, RubricStatus>;
  score: number;
  maxScore: number;
}

export interface BackupPayload {
  app: typeof ARCHIVE_APP;
  versione: number;
  esportato: string;
  tentativi: Tentativo[];
  simulazioni: SimulazioneRecord[];
  writtenAttempts?: WrittenAttemptRecord[];
  preferiti?: string[];
  impostazioni: ImpostazioniUtente;
}

export interface LegacyStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface Archive {
  tentativi(): readonly Tentativo[];
  simulazioni(): readonly SimulazioneRecord[];
  writtenAttempts(): readonly WrittenAttemptRecord[];
  impostazioni(): ImpostazioniUtente;
  sessioneInCorso(): SessioneSimulazione | null;
  preferiti(): readonly string[];
  isPreferito(id: string): boolean;
  togglePreferito(id: string): Promise<boolean>;
  rimuoviPreferito(id: string): Promise<void>;
  reviewDismissed(): ReadonlySet<string>;
  reviewResetAt(): string | null;
  rimuoviDalRipasso(idDomanda: string): Promise<void>;
  azzeraRipasso(): Promise<void>;
  eliminaSimulazione(sessione: string): Promise<void>;
  examDate(): string;
  salvaExamDate(iso: string): Promise<void>;
  lastExportAt(): string | null;
  segnaEsportazione(): Promise<void>;
  subscribe(fn: () => void): () => void;
  aggiungiTentativi(nuovi: readonly Tentativo[]): Promise<void>;
  tentativiDi(sessione: string): Tentativo[];
  valutaAperta(sessione: string, idDomanda: string, voto: 0 | 1 | 2): Promise<void>;
  aggiungiSimulazione(riepilogo: SimulazioneRecord): Promise<void>;
  salvaWrittenAttempt(record: WrittenAttemptRecord): Promise<void>;
  salvaImpostazioni(modifiche: Partial<ImpostazioniUtente>): Promise<void>;
  salvaSessione(sessione: SessioneSimulazione): Promise<void>;
  cancellaSessione(): Promise<void>;
  esporta(): BackupPayload;
  importa(raw: unknown): Promise<{ tentativi: number; simulazioni: number }>;
  azzeraStatistiche(): Promise<void>;
  azzera(): Promise<void>;
}

const DEFAULT_IMPOSTAZIONI: ImpostazioniUtente = {
  minuti: EXAM_RULES.minutiSimulazione,
  dsaExtraTime: false,
};

function clampMinuti(raw: unknown, fallback: number = EXAM_RULES.minutiSimulazione): number {
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(60, Math.max(5, Math.round(n)));
}

function sanitizeImpostazioni(raw: unknown): ImpostazioniUtente {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_IMPOSTAZIONI };
  const obj = raw as Record<string, unknown>;
  return {
    minuti: clampMinuti(obj['minuti'], DEFAULT_IMPOSTAZIONI.minuti),
    dsaExtraTime: obj['dsaExtraTime'] === true,
  };
}

function extractList<T>(raw: unknown): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (raw && typeof raw === 'object') {
    const elenco = (raw as Record<string, unknown>)['elenco'];
    if (Array.isArray(elenco)) return elenco as T[];
  }
  return [];
}

function readJsonSafe(storage: LegacyStorageLike | null | undefined, key: string): unknown {
  if (!storage) return null;
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function defaultLegacyStorage(): LegacyStorageLike | null {
  try {
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch {
    return null;
  }
}

function isValidTentativo(raw: unknown): raw is Tentativo {
  if (!raw || typeof raw !== 'object') return false;
  const t = raw as Record<string, unknown>;
  return (
    typeof t['domanda'] === 'string' &&
    t['domanda'].length > 0 &&
    typeof t['tipo'] === 'string' &&
    t['tipo'].length > 0 &&
    typeof t['esito'] === 'string' &&
    t['esito'].length > 0
  );
}

function isValidSimulazione(raw: unknown): raw is SimulazioneRecord {
  if (!raw || typeof raw !== 'object') return false;
  const s = raw as Record<string, unknown>;
  return typeof s['sessione'] === 'string' && s['sessione'].length > 0;
}

function isValidWrittenAttempt(raw: unknown): raw is WrittenAttemptRecord {
  if (!raw || typeof raw !== 'object') return false;
  const w = raw as Record<string, unknown>;
  return (
    typeof w['exerciseId'] === 'string' &&
    w['exerciseId'].length > 0 &&
    typeof w['quando'] === 'string' &&
    typeof w['score'] === 'number'
  );
}

function attemptKey(t: Pick<Tentativo, 'sessione' | 'domanda' | 'quando'>): string {
  return `${t.sessione}|${t.domanda}|${t.quando}`;
}

function writtenKey(w: Pick<WrittenAttemptRecord, 'exerciseId' | 'quando'>): string {
  return `${w.exerciseId}|${w.quando}`;
}

export async function createArchive(
  store: LocalStore,
  legacyStorage: LegacyStorageLike | null = defaultLegacyStorage(),
): Promise<Archive> {
  const listeners = new Set<() => void>();
  const notify = () => {
    for (const fn of listeners) fn();
  };

  let tentativiList = extractList<Tentativo>(await store.get('meta', META_KEYS.tentativi)).map(
    (t) => ({ ...t }),
  );
  let simulazioniList = extractList<SimulazioneRecord>(
    await store.get('meta', META_KEYS.simulazioni),
  ).map((s) => ({ ...s }));
  let writtenList = extractList<WrittenAttemptRecord>(
    await store.get('meta', META_KEYS.writtenAttempts),
  ).map((w) => structuredClone(w));
  let impostazioniState = sanitizeImpostazioni(await store.get('meta', META_KEYS.impostazioni));
  let sessioneState: SessioneSimulazione | null =
    (await store.get<SessioneSimulazione>('meta', META_KEYS.sessione)) ?? null;
  const rawPreferiti = await store.get<unknown>('meta', META_KEYS.preferiti);
  let preferitiList: string[] = Array.isArray(rawPreferiti)
    ? [...new Set(rawPreferiti.filter((x): x is string => typeof x === 'string' && x.length > 0))]
    : [];
  const rawDismissed = await store.get<unknown>('meta', META_KEYS.reviewDismissed);
  const dismissedSet = new Set<string>(
    Array.isArray(rawDismissed)
      ? rawDismissed.filter((x): x is string => typeof x === 'string' && x.length > 0)
      : [],
  );
  const rawResetAt = await store.get<unknown>('meta', META_KEYS.reviewResetAt);
  let reviewResetAtState: string | null = typeof rawResetAt === 'string' ? rawResetAt : null;
  const rawExamDate = await store.get<unknown>('meta', META_KEYS.examDate);
  let examDateState =
    typeof rawExamDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rawExamDate) ? rawExamDate : '';
  const rawLastExport = await store.get<unknown>('meta', META_KEYS.lastExportAt);
  let lastExportState: string | null = typeof rawLastExport === 'string' ? rawLastExport : null;

  const alreadyMigrated = await store.get<boolean>('meta', META_KEYS.migratedLegacy);
  if (!alreadyMigrated) {
    let changedTentativi = false;
    let changedSimulazioni = false;
    let changedImpostazioni = false;
    let changedSessione = false;

    const legacyTentativi = extractList<unknown>(
      readJsonSafe(legacyStorage, LEGACY_KEYS.tentativi),
    ).filter(isValidTentativo);
    if (legacyTentativi.length > 0) {
      const seen = new Set(tentativiList.map(attemptKey));
      for (const t of legacyTentativi) {
        const key = attemptKey(t);
        if (!seen.has(key)) {
          tentativiList.push({ ...t });
          seen.add(key);
          changedTentativi = true;
        }
      }
      if (changedTentativi) {
        tentativiList.sort((a, b) => String(a.quando).localeCompare(String(b.quando)));
      }
    }

    const legacySimulazioni = extractList<unknown>(
      readJsonSafe(legacyStorage, LEGACY_KEYS.simulazioni),
    ).filter(isValidSimulazione);
    if (legacySimulazioni.length > 0) {
      const seen = new Set(simulazioniList.map((s) => s.sessione));
      for (const s of legacySimulazioni) {
        if (!seen.has(s.sessione)) {
          simulazioniList.push({ ...s });
          seen.add(s.sessione);
          changedSimulazioni = true;
        }
      }
      if (changedSimulazioni) {
        simulazioniList.sort((a, b) => String(a.quando).localeCompare(String(b.quando)));
      }
    }

    const legacyImp = readJsonSafe(legacyStorage, LEGACY_KEYS.impostazioni);
    if (legacyImp && typeof legacyImp === 'object') {
      const impObj = legacyImp as Record<string, unknown>;
      if (impObj['minuti'] !== undefined) {
        impostazioniState = {
          ...impostazioniState,
          minuti: clampMinuti(impObj['minuti'], impostazioniState.minuti),
        };
        changedImpostazioni = true;
      }
      const tema = impObj['tema'];
      if ((tema === 'chiaro' || tema === 'scuro') && legacyStorage) {
        try {
          if (!legacyStorage.getItem(LEGACY_KEYS.theme)) {
            legacyStorage.setItem(LEGACY_KEYS.theme, tema === 'chiaro' ? 'light' : 'dark');
          }
        } catch {
          // Ignorato in navigazione privata.
        }
      }
    }

    if (!sessioneState) {
      const legacySess = readJsonSafe(legacyStorage, LEGACY_KEYS.sessione);
      if (legacySess && typeof legacySess === 'object') {
        const sessObj = legacySess as Partial<SessioneSimulazione>;
        if (typeof sessObj.id === 'string' && Array.isArray(sessObj.domande)) {
          sessioneState = sessObj as SessioneSimulazione;
          changedSessione = true;
        }
      }
    }

    if (changedTentativi) {
      await store.set('meta', META_KEYS.tentativi, {
        versione: ARCHIVE_VERSION,
        elenco: tentativiList,
      });
    }
    if (changedSimulazioni) {
      await store.set('meta', META_KEYS.simulazioni, {
        versione: ARCHIVE_VERSION,
        elenco: simulazioniList,
      });
    }
    if (changedImpostazioni) {
      await store.set('meta', META_KEYS.impostazioni, impostazioniState);
    }
    if (changedSessione && sessioneState) {
      await store.set('meta', META_KEYS.sessione, sessioneState);
    }
    await store.set('meta', META_KEYS.migratedLegacy, true);
  }

  async function saveTentativi(): Promise<void> {
    await store.set('meta', META_KEYS.tentativi, {
      versione: ARCHIVE_VERSION,
      elenco: tentativiList,
    });
    notify();
  }

  async function saveSimulazioni(): Promise<void> {
    await store.set('meta', META_KEYS.simulazioni, {
      versione: ARCHIVE_VERSION,
      elenco: simulazioniList,
    });
    notify();
  }

  return {
    tentativi() {
      return tentativiList;
    },
    simulazioni() {
      return simulazioniList;
    },
    writtenAttempts() {
      return writtenList;
    },
    impostazioni() {
      return { ...impostazioniState };
    },
    sessioneInCorso() {
      return sessioneState ? structuredClone(sessioneState) : null;
    },
    preferiti() {
      return preferitiList;
    },
    isPreferito(id) {
      return preferitiList.includes(id);
    },
    async togglePreferito(id) {
      if (preferitiList.includes(id)) {
        preferitiList = preferitiList.filter((x) => x !== id);
        await store.set('meta', META_KEYS.preferiti, preferitiList);
        notify();
        return false;
      }
      preferitiList = [id, ...preferitiList];
      await store.set('meta', META_KEYS.preferiti, preferitiList);
      notify();
      return true;
    },
    async rimuoviPreferito(id) {
      if (!preferitiList.includes(id)) return;
      preferitiList = preferitiList.filter((x) => x !== id);
      await store.set('meta', META_KEYS.preferiti, preferitiList);
      notify();
    },
    reviewDismissed() {
      return dismissedSet;
    },
    reviewResetAt() {
      return reviewResetAtState;
    },
    async rimuoviDalRipasso(idDomanda) {
      if (dismissedSet.has(idDomanda)) return;
      dismissedSet.add(idDomanda);
      await store.set('meta', META_KEYS.reviewDismissed, [...dismissedSet]);
      notify();
    },
    async azzeraRipasso() {
      dismissedSet.clear();
      reviewResetAtState = new Date().toISOString();
      await store.del('meta', META_KEYS.reviewDismissed);
      await store.set('meta', META_KEYS.reviewResetAt, reviewResetAtState);
      notify();
    },
    async eliminaSimulazione(sessione) {
      const next = simulazioniList.filter((s) => s.sessione !== sessione);
      if (next.length === simulazioniList.length) return;
      simulazioniList = next;
      await saveSimulazioni();
    },
    examDate() {
      return examDateState;
    },
    async salvaExamDate(iso) {
      examDateState = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? iso : '';
      if (examDateState) await store.set('meta', META_KEYS.examDate, examDateState);
      else await store.del('meta', META_KEYS.examDate);
      notify();
    },
    lastExportAt() {
      return lastExportState;
    },
    async segnaEsportazione() {
      lastExportState = new Date().toISOString();
      await store.set('meta', META_KEYS.lastExportAt, lastExportState);
      notify();
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    async aggiungiTentativi(nuovi) {
      if (nuovi.length === 0) return;
      let dismissedChanged = false;
      for (const t of nuovi) {
        if (
          (t.esito === 'sbagliata' || t.esito === 'bianca' || t.esito === 'aperta-0') &&
          dismissedSet.delete(t.domanda)
        ) {
          dismissedChanged = true;
        }
      }
      if (dismissedChanged) {
        await store.set('meta', META_KEYS.reviewDismissed, [...dismissedSet]);
      }
      tentativiList.push(...nuovi.map((t) => ({ ...t })));
      await saveTentativi();
    },
    tentativiDi(sessione) {
      return tentativiList.filter((t) => t.sessione === sessione);
    },
    async valutaAperta(sessione, idDomanda, voto) {
      const target = tentativiList.find((t) => t.sessione === sessione && t.domanda === idDomanda);
      if (!target) return;
      target.esito = `aperta-${voto}`;
      delete target.daValutare;
      await store.set('meta', META_KEYS.tentativi, {
        versione: ARCHIVE_VERSION,
        elenco: tentativiList,
      });

      const sim = simulazioniList.find((s) => s.sessione === sessione);
      if (sim) {
        Object.assign(
          sim,
          riepilogoSimulazione(tentativiList.filter((t) => t.sessione === sessione)),
        );
        await store.set('meta', META_KEYS.simulazioni, {
          versione: ARCHIVE_VERSION,
          elenco: simulazioniList,
        });
      }
      notify();
    },
    async aggiungiSimulazione(riepilogo) {
      simulazioniList.push({ ...riepilogo });
      await saveSimulazioni();
    },
    async salvaWrittenAttempt(record) {
      writtenList.push(structuredClone(record));
      await store.set('meta', META_KEYS.writtenAttempts, {
        versione: ARCHIVE_VERSION,
        elenco: writtenList,
      });
      notify();
    },
    async salvaImpostazioni(modifiche) {
      impostazioniState = {
        minuti:
          modifiche.minuti !== undefined
            ? clampMinuti(modifiche.minuti, impostazioniState.minuti)
            : impostazioniState.minuti,
        dsaExtraTime:
          modifiche.dsaExtraTime !== undefined
            ? Boolean(modifiche.dsaExtraTime)
            : impostazioniState.dsaExtraTime,
      };
      await store.set('meta', META_KEYS.impostazioni, impostazioniState);
      notify();
    },
    async salvaSessione(sessione) {
      sessioneState = structuredClone(sessione);
      await store.set('meta', META_KEYS.sessione, sessioneState);
      notify();
    },
    async cancellaSessione() {
      sessioneState = null;
      await store.del('meta', META_KEYS.sessione);
      notify();
    },
    esporta() {
      return {
        app: ARCHIVE_APP,
        versione: ARCHIVE_VERSION,
        esportato: new Date().toISOString(),
        tentativi: tentativiList.map((t) => ({ ...t })),
        simulazioni: simulazioniList.map((s) => ({ ...s })),
        writtenAttempts: writtenList.map((w) => structuredClone(w)),
        preferiti: [...preferitiList],
        impostazioni: { ...impostazioniState },
      };
    },
    async importa(raw) {
      if (!raw || typeof raw !== 'object') {
        throw new Error('Il file non è un archivio di questo sito.');
      }
      const file = raw as Record<string, unknown>;
      if (file['app'] !== ARCHIVE_APP || !Array.isArray(file['tentativi'])) {
        throw new Error('Il file non è un archivio di questo sito.');
      }
      if (typeof file['versione'] === 'number' && file['versione'] > ARCHIVE_VERSION) {
        throw new Error('Il file viene da una versione più recente del sito.');
      }

      const presenti = new Set(tentativiList.map(attemptKey));
      const nuoviTentativi = file['tentativi']
        .filter(isValidTentativo)
        .filter((t) => !presenti.has(attemptKey(t)));
      tentativiList.push(...nuoviTentativi.map((t) => ({ ...t })));
      tentativiList.sort((a, b) => String(a.quando).localeCompare(String(b.quando)));

      const simPresenti = new Set(simulazioniList.map((s) => s.sessione));
      const rawSimulazioni = Array.isArray(file['simulazioni']) ? file['simulazioni'] : [];
      const nuoveSimulazioni = rawSimulazioni
        .filter(isValidSimulazione)
        .filter((s) => !simPresenti.has(s.sessione));
      simulazioniList.push(...nuoveSimulazioni.map((s) => ({ ...s })));
      simulazioniList.sort((a, b) => String(a.quando).localeCompare(String(b.quando)));

      const writtenPresenti = new Set(writtenList.map(writtenKey));
      const rawWritten = Array.isArray(file['writtenAttempts']) ? file['writtenAttempts'] : [];
      const nuoviWritten = rawWritten
        .filter(isValidWrittenAttempt)
        .filter((w) => !writtenPresenti.has(writtenKey(w)));
      writtenList.push(...nuoviWritten.map((w) => structuredClone(w)));
      writtenList.sort((a, b) => String(a.quando).localeCompare(String(b.quando)));

      const rawPreferitiImport = Array.isArray(file['preferiti']) ? file['preferiti'] : [];
      const nuoviPreferiti = rawPreferitiImport.filter(
        (id): id is string =>
          typeof id === 'string' && id.length > 0 && !preferitiList.includes(id),
      );
      if (nuoviPreferiti.length > 0) {
        preferitiList = [...preferitiList, ...nuoviPreferiti];
        await store.set('meta', META_KEYS.preferiti, preferitiList);
      }

      await store.set('meta', META_KEYS.tentativi, {
        versione: ARCHIVE_VERSION,
        elenco: tentativiList,
      });
      await store.set('meta', META_KEYS.simulazioni, {
        versione: ARCHIVE_VERSION,
        elenco: simulazioniList,
      });
      if (nuoviWritten.length > 0) {
        await store.set('meta', META_KEYS.writtenAttempts, {
          versione: ARCHIVE_VERSION,
          elenco: writtenList,
        });
      }
      notify();

      return {
        tentativi: nuoviTentativi.length,
        simulazioni: nuoveSimulazioni.length,
      };
    },
    async azzeraStatistiche() {
      tentativiList = [];
      simulazioniList = [];
      writtenList = [];
      sessioneState = null;
      await store.set('meta', META_KEYS.tentativi, {
        versione: ARCHIVE_VERSION,
        elenco: [],
      });
      await store.set('meta', META_KEYS.simulazioni, {
        versione: ARCHIVE_VERSION,
        elenco: [],
      });
      await store.set('meta', META_KEYS.writtenAttempts, {
        versione: ARCHIVE_VERSION,
        elenco: [],
      });
      await store.del('meta', META_KEYS.sessione);
      notify();
    },
    async azzera() {
      tentativiList = [];
      simulazioniList = [];
      writtenList = [];
      sessioneState = null;
      preferitiList = [];
      dismissedSet.clear();
      reviewResetAtState = null;
      examDateState = '';
      lastExportState = null;
      await store.set('meta', META_KEYS.tentativi, {
        versione: ARCHIVE_VERSION,
        elenco: [],
      });
      await store.set('meta', META_KEYS.simulazioni, {
        versione: ARCHIVE_VERSION,
        elenco: [],
      });
      await store.set('meta', META_KEYS.writtenAttempts, {
        versione: ARCHIVE_VERSION,
        elenco: [],
      });
      await store.del('meta', META_KEYS.sessione);
      await store.del('meta', META_KEYS.preferiti);
      await store.del('meta', META_KEYS.reviewDismissed);
      await store.del('meta', META_KEYS.reviewResetAt);
      await store.del('meta', META_KEYS.examDate);
      await store.del('meta', META_KEYS.lastExportAt);
      notify();
    },
  };
}

let cachedArchive: Promise<Archive> | null = null;

export function getArchive(): Promise<Archive> {
  if (!cachedArchive) {
    cachedArchive = getStore().then((store) => createArchive(store));
  }
  return cachedArchive;
}

export function resetArchiveCache(): void {
  cachedArchive = null;
}
