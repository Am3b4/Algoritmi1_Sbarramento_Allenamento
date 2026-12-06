import { describe, expect, it } from 'vitest';
import catalogoJson from '../../public/dati/catalogo.json';
import { rng } from './rng';
import {
  calcolaCoda,
  componiRipasso,
  componiSimulazione,
  componiSprint,
  creaAllenamento,
  inScadenza,
  prioritaTipi,
  scegliVariante,
  ultimaVolta,
} from './selection';
import {
  buildCatalogIndex,
  EXAM_RULES,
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

describe('selection engine (catalogo reale 1379 domande)', () => {
  it('simulazione: 14 multiple e 1 aperta, vincoli di copertura e ordine del programma', () => {
    const rand = rng(7);
    const frequenze = { alta: 0, media: 0, bassa: 0 };

    for (let giro = 0; giro < 400; giro++) {
      const domande = componiSimulazione(index, [], rand);
      expect(domande).toHaveLength(15);
      expect(domande.filter((d) => d.formato === 'aperta')).toHaveLength(1);

      const tipi = domande.map((d) => index.tipi.get(d.tipo)!);
      expect(new Set(tipi).size).toBe(15);

      const perLezione = new Map<number, number>();
      for (const t of tipi) {
        perLezione.set(t.lezione, (perLezione.get(t.lezione) ?? 0) + 1);
        frequenze[t.frequenza]++;
      }
      expect(Math.max(...perLezione.values())).toBeLessThanOrEqual(EXAM_RULES.maxPerLezione);
      expect(perLezione.size).toBeGreaterThanOrEqual(EXAM_RULES.minLezioni);

      for (let i = 1; i < tipi.length; i++) {
        expect(tipi[i - 1]!.lezione).toBeLessThanOrEqual(tipi[i]!.lezione);
      }
    }

    const quotaAlta = frequenze.alta / (frequenze.alta + frequenze.media + frequenze.bassa);
    expect(quotaAlta).toBeGreaterThan(0.2);
  });

  it('varianti: prima quelle mai viste, poi quella vista meno di recente', () => {
    const tipo = 'L09-T08';
    const tutte = index.perTipo.get(tipo)!;
    const viste = tutte
      .slice(0, -1)
      .map((d, i) => makeAttempt(d.id, 'giusta', `2026-11-0${i + 1}T10:00:00Z`));
    expect(scegliVariante(index, tipo, ultimaVolta(viste), undefined, rng(1))?.id).toBe(
      tutte[tutte.length - 1]!.id,
    );

    const tutteViste = tutte.map((d, i) =>
      makeAttempt(d.id, 'giusta', `2026-11-${10 + i}T10:00:00Z`),
    );
    tutteViste.push(makeAttempt(tutte[0]!.id, 'giusta', '2026-11-25T10:00:00Z'));
    expect(scegliVariante(index, tipo, ultimaVolta(tutteViste), undefined, rng(1))?.id).toBe(
      tutte[1]!.id,
    );
  });

  it('allenamento: tipi alternati e nessuna ripetizione', () => {
    const tipi = ['L09-T08', 'L09-T07', 'L12-T01'];
    const gen = creaAllenamento(index, tipi, [], rng(3));
    const uscite = [];
    for (let d = gen.prossima(); d; d = gen.prossima()) uscite.push(d);

    expect(uscite).toHaveLength(gen.totale);
    expect(new Set(uscite.map((d) => d.id)).size).toBe(uscite.length);
    expect(
      uscite
        .slice(0, 3)
        .map((d) => d.tipo)
        .sort(),
    ).toEqual([...tipi].sort());
    for (let i = 1; i < 12; i++) {
      expect(uscite[i]!.tipo).not.toBe(uscite[i - 1]!.tipo);
    }
  });

  it('coda del ripasso: intervalli 1, 3, 7 giorni poi uscita dalla coda', () => {
    const id = 'L09-T08-01';
    const giorno = (g: number) => `2026-11-${String(g).padStart(2, '0')}T12:00:00`;
    const registro: Tentativo[] = [makeAttempt(id, 'sbagliata', giorno(1))];
    const voce = () => calcolaCoda(registro).get(id);

    expect(voce()).toEqual({ casella: 1, scadenza: '2026-11-02', tipo: 'L09-T08' });

    registro.push(makeAttempt(id, 'giusta', giorno(1))); // troppo presto: non avanza
    expect(voce()?.casella).toBe(1);

    registro.push(makeAttempt(id, 'giusta', giorno(2))); // dopo 1 giorno -> casella 2 (+3g)
    expect([voce()?.casella, voce()?.scadenza]).toEqual([2, '2026-11-05']);

    registro.push(makeAttempt(id, 'giusta', giorno(6))); // casella 3 (+7g)
    expect([voce()?.casella, voce()?.scadenza]).toEqual([3, '2026-11-13']);

    registro.push(makeAttempt(id, 'bianca', giorno(14))); // bianca -> torna a casella 1
    expect([voce()?.casella, voce()?.scadenza]).toEqual([1, '2026-11-15']);

    registro.push(
      makeAttempt(id, 'giusta', giorno(15)),
      makeAttempt(id, 'giusta', giorno(18)),
      makeAttempt(id, 'giusta', giorno(25)),
    );
    expect(voce()).toBeUndefined();

    expect(
      inScadenza(index, [makeAttempt(id, 'sbagliata', giorno(1))], new Date(2026, 10, 1)),
    ).toHaveLength(0);
    expect(
      inScadenza(index, [makeAttempt(id, 'sbagliata', giorno(1))], new Date(2026, 10, 2)),
    ).toHaveLength(1);
  });

  it('priorità: (1 - accuratezza recente ultimi 10) * peso e 0.5 per mai provati', () => {
    const alta = [...index.tipi.values()].find(
      (t) => t.frequenza === 'alta' && t.formato === 'multipla',
    )!;
    const d = index.perTipo.get(alta.id)!;
    const registro: Tentativo[] = [];
    for (let i = 0; i < 12; i++) {
      registro.push(
        makeAttempt(
          d[i % d.length]!.id,
          i < 4 ? 'sbagliata' : 'giusta',
          `2026-10-${10 + i}T10:00:00Z`,
        ),
      );
    }

    const righe = prioritaTipi(index, registro);
    const riga = righe.find((r) => r.tipo.id === alta.id)!;
    expect(riga.tentativi).toBe(12);
    expect(riga.recenti).toBe(10);
    expect(riga.accuratezza).toBeCloseTo(0.8, 9);
    expect(riga.priorita).toBeCloseTo(0.2 * 3, 9);

    const maiProvato = righe.find((r) => r.tentativi === 0 && r.tipo.frequenza === 'media')!;
    expect(maiProvato.priorita).toBe(0.5 * 1.5);
  });

  it('ripasso: max 6 dalla coda, resto dai tipi deboli, totale 10', () => {
    const sbagliate = [...index.domande.values()]
      .filter((d) => d.formato === 'multipla')
      .slice(0, 9);
    const registro = sbagliate.map((d) => makeAttempt(d.id, 'sbagliata', '2026-11-01T10:00:00'));

    const piano = componiRipasso(index, registro, new Date(2026, 10, 3), rng(5));
    expect(piano.domande).toHaveLength(10);
    expect(piano.dallaCoda).toBe(6);
    expect(piano.daiTipiDeboli).toBe(4);
    expect(new Set(piano.domande.map((d) => d.id)).size).toBe(10);
    expect(piano.domande.filter((d) => d.formato === 'aperta').length).toBeLessThanOrEqual(1);

    const vuoto = componiRipasso(index, [], new Date(2026, 10, 3), rng(5));
    expect(vuoto.domande).toHaveLength(10);
    expect(vuoto.dallaCoda).toBe(0);
    expect(vuoto.domande.every((d) => index.tipi.get(d.tipo)?.frequenza === 'alta')).toBe(true);

    const esclusoId = sbagliate[0]!.id;
    const filtrate = inScadenza(index, registro, new Date(2026, 10, 3), {
      dismissedIds: new Set([esclusoId]),
    });
    expect(filtrate.some((d) => d.id === esclusoId)).toBe(false);

    const dopoReset = inScadenza(index, registro, new Date(2026, 10, 3), {
      resetAfter: '2026-11-01T12:00:00',
    });
    expect(dopoReset).toHaveLength(0);
  });

  it('componiSprint dà priorità ai tipi più deboli e restituisce 10 domande uniche', () => {
    const index = loadRealIndex();
    const registro = [
      makeAttempt('L01-T01-01', 'sbagliata', '2026-11-01T10:00:00'),
      makeAttempt('L01-T01-02', 'sbagliata', '2026-11-01T10:01:00'),
    ];
    const sprint = componiSprint(index, registro, 10, rng(7));
    expect(sprint).toHaveLength(10);
    expect(new Set(sprint.map((d) => d.id)).size).toBe(10);
    expect(sprint.some((d) => d.tipo === 'L01-T01')).toBe(true);
  });
});
