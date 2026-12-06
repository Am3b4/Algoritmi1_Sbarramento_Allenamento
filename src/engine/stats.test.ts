import { describe, expect, it } from 'vitest';
import catalogoJson from '../../public/dati/catalogo.json';
import {
  altriNumeri,
  attivitaGiornaliera,
  backupScaduto,
  mediaMobile,
  perArgomento,
  perLezione,
  perTipo,
  prontezzaEsame,
  riepilogoAndamento,
  tipiDeboli,
  tipiMaiProvati,
  trappole,
  ultimiTentativi,
} from './stats';
import {
  buildCatalogIndex,
  type CatalogIndex,
  type CatalogoRaw,
  type EsitoTentativo,
  type FileDomandeRaw,
  type Tentativo,
} from './types';

function loadRealIndex(): CatalogIndex {
  const modules = import.meta.glob<FileDomandeRaw>('../../public/dati/domande/*.json', {
    eager: true,
    import: 'default',
  });
  return buildCatalogIndex(catalogoJson as unknown as CatalogoRaw, Object.values(modules));
}

const index = loadRealIndex();

function makeAttempt(
  idDomanda: string,
  esito: EsitoTentativo,
  quando: string,
  extra: Partial<Tentativo> = {},
): Tentativo {
  const domanda = index.domande.get(idDomanda)!;
  return {
    domanda: idDomanda,
    tipo: domanda.tipo,
    esito,
    errore: null,
    secondi: 30,
    modalita: 'allenamento',
    sessione: 's',
    quando,
    ...extra,
  };
}

describe('stats engine', () => {
  it('calcola lezioni, argomenti, trappole, tipi deboli e altri numeri', () => {
    const d = index.perTipo.get('L09-T08')!;
    const registro: Tentativo[] = [
      makeAttempt(d[0]!.id, 'sbagliata', '2026-11-01T10:00:00Z', {
        errore: 'E1',
        modalita: 'simulazione',
        incerta: true,
        secondi: 50,
      }),
      makeAttempt(d[1]!.id, 'sbagliata', '2026-11-02T10:00:00Z', {
        errore: 'E1',
        modalita: 'simulazione',
        secondi: 70,
      }),
      makeAttempt(d[2]!.id, 'sbagliata', '2026-11-03T10:00:00Z', { errore: 'altro' }),
      makeAttempt(d[3]!.id, 'giusta', '2026-11-04T10:00:00Z', {
        modalita: 'simulazione',
        incerta: true,
        secondi: 30,
      }),
      makeAttempt(d[4]!.id, 'bianca', '2026-11-05T10:00:00Z', {
        modalita: 'simulazione',
        secondi: 10,
      }),
      makeAttempt('L03-T05-01', 'aperta-0', '2026-11-06T10:00:00Z', {
        daValutare: true,
      }),
    ];

    const lez9 = perLezione(index, registro).find((l) => l.lezione === 9)!;
    expect([lez9.risposte, lez9.accuratezza]).toEqual([5, 0.2]);
    expect(perLezione(index, registro).find((l) => l.lezione === 1)?.accuratezza).toBeNull();
    expect(perArgomento(index, registro)[0]?.argomento).toBe('Tracce delle operazioni');

    const [topTrappola] = trappole(index, registro);
    expect([topTrappola?.codice, topTrappola?.volte, topTrappola?.erroriDelTipo]).toEqual([
      'E1',
      2,
      3,
    ]);
    expect(topTrappola?.testo).toBe(index.tipi.get('L09-T08')?.trappole[0]);

    const altri = altriNumeri(registro);
    expect(altri.risposteSimulazione).toBe(4);
    expect(altri.secondiPerDomanda).toBe(40);
    expect(altri.bianche).toBe(0.25);
    expect(altri.incerte).toEqual({ numero: 2, giuste: 1, saldo: 1 });

    expect(tipiDeboli(index, registro)[0]?.tipo.id).toBe('L09-T08');
    expect(perTipo(index, registro)).toHaveLength(1);
    expect(tipiMaiProvati(index, registro).length).toBe(index.tipi.size - 1);
    expect(ultimiTentativi(index, registro, (t) => t.id === 'L09-T08', 2)).toHaveLength(2);
  });

  it('calcola media mobile e riepilogo andamento simulazioni', () => {
    expect(riepilogoAndamento([])).toBeNull();
    expect(mediaMobile([{ punteggio: 10 }, { punteggio: 20 }, { punteggio: 30 }], 2)).toEqual([
      10, 15, 25,
    ]);

    const andamento = riepilogoAndamento([{ punteggio: 12 }, { punteggio: 18 }, { punteggio: 24 }]);
    expect(andamento).toEqual({
      numero: 3,
      ultimo: { punteggio: 24 },
      mediaUltime: 18,
      quanteInMedia: 3,
      superate: 2 / 3,
    });
  });

  it('calcola prontezzaEsame, attivitaGiornaliera e backupScaduto', () => {
    expect(
      prontezzaEsame(index, [makeAttempt('L09-T08-01', 'giusta', '2026-11-01T10:00:00Z')]),
    ).toBeNull();
    const t5 = [
      makeAttempt('L09-T08-01', 'giusta', '2026-11-01T10:00:00Z'),
      makeAttempt('L09-T08-02', 'giusta', '2026-11-01T10:01:00Z'),
      makeAttempt('L09-T08-03', 'giusta', '2026-11-01T10:02:00Z'),
      makeAttempt('L09-T08-04', 'giusta', '2026-11-01T10:03:00Z'),
      makeAttempt('L09-T08-05', 'sbagliata', '2026-11-02T10:00:00Z'),
    ];
    const p = prontezzaEsame(index, t5);
    expect(p).not.toBeNull();
    expect(p!.campione).toBe(5);
    expect(p!.punteggioStimato).toBe(21);
    expect(p!.sufficiente).toBe(true);

    const cells = attivitaGiornaliera(t5, 5, new Date(2026, 10, 2, 12));
    expect(cells).toHaveLength(5);
    expect(cells.reduce((s, c) => s + c.count, 0)).toBe(5);

    const now = Date.UTC(2026, 10, 20);
    expect(backupScaduto(9, null, now)).toBe(false);
    expect(backupScaduto(10, null, now)).toBe(true);
    expect(backupScaduto(10, new Date(now - 3 * 86_400_000).toISOString(), now)).toBe(false);
    expect(backupScaduto(10, new Date(now - 15 * 86_400_000).toISOString(), now)).toBe(true);
  });
});
