import { describe, expect, it } from 'vitest';
import {
  creaTentativo,
  daRipassare,
  durataSimulazioneSecondi,
  frazione,
  normalizzaDecimi,
  punti,
  riepilogoSimulazione,
  valido,
} from './scoring';
import type { DomandaAperta, DomandaMultipla } from './types';

const multipla: DomandaMultipla = {
  id: 'L09-T08-01',
  tipo: 'L09-T08',
  formato: 'multipla',
  difficolta: 2,
  testo: 'Domanda di test',
  codice: null,
  albero: null,
  opzioni: ['A', 'B', 'C', 'D'],
  corretta: 2,
  errori: ['E1', 'E2', null, 'altro'],
  spiegazione: 'Spiegazione.',
};

const aperta: DomandaAperta = {
  id: 'L03-T05-01',
  tipo: 'L03-T05',
  formato: 'aperta',
  difficolta: 2,
  testo: 'Scrivi una funzione ricorsiva.',
  codice: null,
  albero: null,
  soluzione: 'def f(n): return 0',
  controlli: ['Caso base', 'Passo ricorsivo'],
  spiegazione: 'Spiegazione.',
};

describe('scoring', () => {
  it('calcola punti, frazione e flag ripasso per ogni esito', () => {
    expect(punti('giusta')).toBe(2);
    expect(punti('sbagliata')).toBe(-1);
    expect(punti('bianca')).toBe(0);
    expect(punti('aperta-0')).toBe(0);
    expect(punti('aperta-1')).toBe(1);
    expect(punti('aperta-2')).toBe(2);

    expect(frazione('giusta')).toBe(1);
    expect(frazione('aperta-2')).toBe(1);
    expect(frazione('aperta-1')).toBe(0.5);
    expect(frazione('aperta-0')).toBe(0);
    expect(frazione('sbagliata')).toBe(0);
    expect(frazione('bianca')).toBe(0);

    expect(daRipassare('giusta')).toBe(false);
    expect(daRipassare('aperta-2')).toBe(false);
    expect(daRipassare('aperta-1')).toBe(true);
    expect(daRipassare('bianca')).toBe(true);
    expect(daRipassare('sbagliata')).toBe(true);
  });

  it('crea tentativi e calcola riepilogo simulazione con aperta da valutare', () => {
    const base = {
      secondi: 10,
      modalita: 'simulazione' as const,
      sessione: 'x',
      quando: '2026-11-04T18:05:12Z',
    };
    const lista = [
      creaTentativo(multipla, { ...base, scelta: 2 }),
      creaTentativo(multipla, { ...base, scelta: 0, incerta: true }),
      creaTentativo(multipla, { ...base }),
      creaTentativo(aperta, { ...base, testo: 'def f(): pass' }),
    ];

    expect(lista.map((t) => t.esito)).toEqual(['giusta', 'sbagliata', 'bianca', 'aperta-0']);
    expect(lista[1]?.errore).toBe('E1');
    expect(lista[1]?.incerta).toBe(true);
    expect(lista[3]?.daValutare).toBe(true);
    expect(valido(lista[3]!)).toBe(false);
    expect(valido(lista[0]!)).toBe(true);

    expect(riepilogoSimulazione(lista)).toEqual({
      punteggio: 1,
      giuste: 1,
      sbagliate: 1,
      bianche: 1,
      aperta: 0,
      apertaDaValutare: true,
      superata: false,
    });

    const valutata = creaTentativo(aperta, { ...base, punti: 2 });
    expect(valutata.esito).toBe('aperta-2');
    expect(valutata.daValutare).toBeUndefined();
  });

  it('gestisce soglia 18, punteggi negativi, normalizzazione in decimi e durata DSA', () => {
    const base = {
      secondi: 5,
      modalita: 'simulazione' as const,
      sessione: 's1',
      quando: '2026-11-04T18:05:12Z',
    };
    const noveGiuste = Array.from({ length: 9 }, () =>
      creaTentativo(multipla, { ...base, scelta: 2 }),
    );
    expect(riepilogoSimulazione(noveGiuste).superata).toBe(true);

    const tutteSbagliate = Array.from({ length: 4 }, () =>
      creaTentativo(multipla, { ...base, scelta: 1 }),
    );
    expect(riepilogoSimulazione(tutteSbagliate).punteggio).toBe(-4);
    expect(normalizzaDecimi(-4)).toBe(0);
    expect(normalizzaDecimi(18)).toBe(6);
    expect(normalizzaDecimi(30)).toBe(10);
    expect(normalizzaDecimi(25)).toBe(8.3);

    expect(durataSimulazioneSecondi(15, false)).toBe(900);
    expect(durataSimulazioneSecondi(15, true)).toBe(1170);
  });
});
