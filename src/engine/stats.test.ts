import { describe, expect, it } from 'vitest';
import catalogoJson from '../../public/dati/catalogo.json';
import {
  altriNumeri,
  mediaMobile,
  perArgomento,
  perLezione,
  perTipo,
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
});
