import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import type { SimulazioneRecord, Tentativo } from '../engine/types';
import {
  ARCHIVE_APP,
  createArchive,
  type LegacyStorageLike,
  type SessioneSimulazione,
} from './archive';
import { getStore, memoryStore } from './kv';

function makeMemoryLegacy(initial: Record<string, string> = {}): LegacyStorageLike & {
  data: Map<string, string>;
} {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem(key) {
      return data.get(key) ?? null;
    },
    setItem(key, value) {
      data.set(key, value);
    },
  };
}

function sampleAttempt(overrides: Partial<Tentativo> = {}): Tentativo {
  return {
    domanda: 'L09-T08-01',
    tipo: 'L09-T08',
    esito: 'giusta',
    errore: null,
    secondi: 25,
    modalita: 'simulazione',
    sessione: 'sess-1',
    quando: '2026-11-01T10:00:00Z',
    ...overrides,
  };
}

function sampleSim(overrides: Partial<SimulazioneRecord> = {}): SimulazioneRecord {
  return {
    sessione: 'sess-1',
    quando: '2026-11-01T10:15:00Z',
    punteggio: 17,
    giuste: 9,
    sbagliate: 1,
    bianche: 4,
    aperta: 0,
    apertaDaValutare: true,
    superata: false,
    secondi: 600,
    durata: 900,
    tempoScaduto: false,
    domande: ['L09-T08-01', 'L03-T05-01'],
    ...overrides,
  };
}

describe('archive storage', () => {
  it('migra i dati dal vecchio localStorage algo1.* in modo idempotente', async () => {
    const store = memoryStore();
    const legacy = makeMemoryLegacy({
      'algo1.tentativi': JSON.stringify({
        versione: 1,
        elenco: [sampleAttempt()],
      }),
      'algo1.simulazioni': JSON.stringify({
        versione: 1,
        elenco: [sampleSim()],
      }),
      'algo1.impostazioni': JSON.stringify({ tema: 'scuro', minuti: 22 }),
      'algo1.sessione': JSON.stringify({
        id: 'sess-live',
        domande: ['L09-T08-01'],
        ordini: { 'L09-T08-01': [0, 1, 2, 3] },
        risposte: { 'L09-T08-01': { scelta: null, incerta: false, testo: '' } },
        tempi: { 'L09-T08-01': 12 },
        indice: 0,
        inizio: 1000,
        scadenza: 2000,
        durata: 900,
      }),
    });

    const archive = await createArchive(store, legacy);
    expect(archive.tentativi()).toHaveLength(1);
    expect(archive.simulazioni()).toHaveLength(1);
    expect(archive.impostazioni()).toEqual({ minuti: 22, dsaExtraTime: false });
    expect(archive.sessioneInCorso()?.id).toBe('sess-live');
    expect(legacy.getItem('algo1-theme')).toBe('dark');

    // Al secondo avvio la migrazione non duplica anche se si azzera l'archivio
    await archive.azzera();
    const reopened = await createArchive(store, legacy);
    expect(reopened.tentativi()).toHaveLength(0);
    expect(reopened.impostazioni()).toEqual({ minuti: 22, dsaExtraTime: false });
  });

  it('valuta domanda aperta, ricalcola simulazione e gestisce sessione/impostazioni', async () => {
    const store = await getStore();
    await store.clearAll();
    const archive = await createArchive(store, null);

    let notifications = 0;
    const unsub = archive.subscribe(() => {
      notifications++;
    });

    await archive.aggiungiTentativi([
      sampleAttempt({ domanda: 'L09-T08-01', esito: 'giusta' }),
      sampleAttempt({
        domanda: 'L03-T05-01',
        tipo: 'L03-T05',
        esito: 'aperta-0',
        daValutare: true,
        risposta: 'def f(n): return n',
      }),
    ]);
    await archive.aggiungiSimulazione(
      sampleSim({
        punteggio: 2,
        giuste: 1,
        sbagliate: 0,
        bianche: 0,
        aperta: 0,
        apertaDaValutare: true,
        superata: false,
      }),
    );

    // Riempiamo fino a 16+2=18 simulando un caso sopra soglia dopo valutazione
    await archive.aggiungiSimulazione(
      sampleSim({
        sessione: 'sess-2',
        punteggio: 16,
        giuste: 8,
        sbagliate: 0,
        bianche: 6,
        aperta: 0,
        apertaDaValutare: true,
        superata: false,
      }),
    );
    const eightRight = Array.from({ length: 8 }, (_, idx) =>
      sampleAttempt({
        sessione: 'sess-2',
        domanda: `L01-T01-0${idx + 1}`,
        esito: 'giusta',
      }),
    );
    await archive.aggiungiTentativi([
      ...eightRight,
      sampleAttempt({
        sessione: 'sess-2',
        domanda: 'L03-T05-01',
        tipo: 'L03-T05',
        esito: 'aperta-0',
        daValutare: true,
        risposta: 'def g(n): return 1',
      }),
    ]);

    await archive.valutaAperta('sess-2', 'L03-T05-01', 2);
    const sim2 = archive.simulazioni().find((s) => s.sessione === 'sess-2')!;
    expect(sim2.punteggio).toBe(18);
    expect(sim2.aperta).toBe(2);
    expect(sim2.apertaDaValutare).toBe(false);
    expect(sim2.superata).toBe(true);

    // Riapertura reale su fake-indexeddb
    const archive2 = await createArchive(await getStore(), null);
    expect(archive2.simulazioni().find((s) => s.sessione === 'sess-2')?.punteggio).toBe(18);

    await archive.salvaImpostazioni({ minuti: 120, dsaExtraTime: true });
    expect(archive.impostazioni()).toEqual({ minuti: 60, dsaExtraTime: true });
    await archive.salvaImpostazioni({ minuti: 1 });
    expect(archive.impostazioni()).toEqual({ minuti: 5, dsaExtraTime: true });

    const sess: SessioneSimulazione = {
      id: 'sess-3',
      domande: ['L01-T01-01'],
      ordini: { 'L01-T01-01': [0, 1, 2, 3] },
      risposte: { 'L01-T01-01': { scelta: 1, incerta: true, testo: '' } },
      tempi: { 'L01-T01-01': 9 },
      indice: 0,
      inizio: 100,
      scadenza: 200,
      durata: 900,
    };
    await archive.salvaSessione(sess);
    expect(archive.sessioneInCorso()).toEqual(sess);
    await archive.cancellaSessione();
    expect(archive.sessioneInCorso()).toBeNull();

    unsub();
    const countBefore = notifications;
    await archive.salvaImpostazioni({ minuti: 15 });
    expect(notifications).toBe(countBefore);
  });

  it('esporta e importa con deduplicazione, ordinamento e validazione errori', async () => {
    const archive = await createArchive(memoryStore(), null);
    await archive.aggiungiTentativi([
      sampleAttempt({ domanda: 'L09-T08-01', quando: '2026-11-02T10:00:00Z' }),
    ]);

    const backup = JSON.parse(JSON.stringify(archive.esporta())) as {
      app: string;
      versione: number;
      tentativi: Tentativo[];
      simulazioni: SimulazioneRecord[];
    };
    expect(backup.app).toBe(ARCHIVE_APP);

    backup.tentativi.push(
      sampleAttempt({
        domanda: 'L09-T08-02',
        esito: 'sbagliata',
        quando: '2026-10-01T10:00:00Z',
      }),
    );
    backup.simulazioni.push(sampleSim({ sessione: 'vecchia', quando: '2026-10-01T10:00:00Z' }));

    expect(await archive.importa(backup)).toEqual({ tentativi: 1, simulazioni: 1 });
    expect(await archive.importa(backup)).toEqual({ tentativi: 0, simulazioni: 0 });
    expect(archive.tentativi()[0]?.quando).toBe('2026-10-01T10:00:00Z');

    await expect(archive.importa({ app: 'altro', tentativi: [] })).rejects.toThrow(
      'Il file non è un archivio di questo sito.',
    );
    await expect(
      archive.importa({ app: ARCHIVE_APP, versione: 99, tentativi: [] }),
    ).rejects.toThrow('Il file viene da una versione più recente del sito.');

    await archive.azzera();
    expect(archive.tentativi()).toHaveLength(0);
    expect(archive.simulazioni()).toHaveLength(0);
    expect(archive.impostazioni()).toEqual({ minuti: 15, dsaExtraTime: false });
  });

  it('salva, esporta, importa senza duplicati e azzera i tentativi scritti Parte 2', async () => {
    const store = await getStore();
    await store.clearAll();
    const archive = await createArchive(store, null);

    await archive.salvaWrittenAttempt({
      exerciseId: 'EX1-01',
      quando: '2026-12-05T10:00:00Z',
      draft: 'def diff_estremi(A):\n    # ok\n    return []',
      quickAnswers: { q1: 1 },
      rubricStatuses: { r1: 'full', r2: 'partial' },
      score: 8,
      maxScore: 10,
    });

    expect(archive.writtenAttempts()).toHaveLength(1);
    const reopened = await createArchive(await getStore(), null);
    expect(reopened.writtenAttempts()[0]?.score).toBe(8);

    const exported = JSON.parse(JSON.stringify(archive.esporta())) as {
      app: string;
      versione: number;
      tentativi: Tentativo[];
      simulazioni: SimulazioneRecord[];
      writtenAttempts?: unknown[];
    };
    expect(exported.writtenAttempts).toHaveLength(1);

    const fresh = await createArchive(memoryStore(), null);
    await fresh.importa(exported);
    await fresh.importa(exported); // idempotente
    expect(fresh.writtenAttempts()).toHaveLength(1);

    // Compatibile con backup v1 senza writtenAttempts
    delete exported.writtenAttempts;
    await fresh.importa(exported);
    expect(fresh.writtenAttempts()).toHaveLength(1);

    await archive.azzera();
    expect(archive.writtenAttempts()).toHaveLength(0);
  });

  it('gestisce preferiti, ripasso selettivo, eliminaSimulazione, azzeraStatistiche, data appello e lastExportAt', async () => {
    const store = await getStore();
    await store.clearAll();
    const archive = await createArchive(store, null);

    expect(await archive.togglePreferito('L01-T01-01')).toBe(true);
    expect(archive.isPreferito('L01-T01-01')).toBe(true);
    expect(archive.preferiti()).toEqual(['L01-T01-01']);
    expect(await archive.togglePreferito('L01-T01-01')).toBe(false);
    expect(archive.preferiti()).toEqual([]);

    await archive.togglePreferito('L02-T01-01');
    await archive.rimuoviPreferito('L02-T01-01');
    expect(archive.preferiti()).toEqual([]);

    await archive.togglePreferito('L03-T01-01');
    await archive.aggiungiSimulazione(sampleSim({ sessione: 's1' }));
    await archive.aggiungiSimulazione(sampleSim({ sessione: 's2' }));
    await archive.eliminaSimulazione('s1');
    expect(archive.simulazioni().map((s) => s.sessione)).toEqual(['s2']);

    await archive.salvaExamDate('2027-01-20');
    expect(archive.examDate()).toBe('2027-01-20');
    await archive.segnaEsportazione();
    expect(archive.lastExportAt()).not.toBeNull();

    await archive.rimuoviDalRipasso('L01-T01-02');
    expect(archive.reviewDismissed().has('L01-T01-02')).toBe(true);
    await archive.aggiungiTentativi([
      sampleAttempt({ domanda: 'L01-T01-02', esito: 'sbagliata', quando: '2026-12-06T10:00:00Z' }),
    ]);
    expect(archive.reviewDismissed().has('L01-T01-02')).toBe(false);

    await archive.azzeraRipasso();
    expect(archive.reviewResetAt()).not.toBeNull();

    await archive.azzeraStatistiche();
    expect(archive.tentativi()).toHaveLength(0);
    expect(archive.simulazioni()).toHaveLength(0);
    expect(archive.preferiti()).toEqual(['L03-T01-01']);

    await archive.azzera();
    expect(archive.preferiti()).toEqual([]);
    expect(archive.examDate()).toBe('');
  });
});
