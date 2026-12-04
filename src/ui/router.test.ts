import { describe, expect, it } from 'vitest';
import { href, parseHash, ROUTES } from './router';

describe('parseHash', () => {
  it('hash vuoto o radice → home', () => {
    expect(parseHash('')).toEqual({ route: 'home', params: [] });
    expect(parseHash('#')).toEqual({ route: 'home', params: [] });
    expect(parseHash('#/')).toEqual({ route: 'home', params: [] });
  });

  it('riconosce tutte le pagine principali', () => {
    for (const r of ROUTES.filter((x) => x.id !== 'home')) {
      expect(parseHash(`#${r.path}`).route).toBe(r.id);
    }
  });

  it('estrae i parametri e ignora la query', () => {
    expect(parseHash('#/correzione/sess-1/?x=1')).toEqual({
      route: 'correzione',
      params: ['sess-1'],
    });
    expect(parseHash('#/Allenamento/L09-T08')).toEqual({
      route: 'allenamento',
      params: ['L09-T08'],
    });
    expect(parseHash('#/esercizi')).toEqual({ route: 'esercizi', params: [] });
    expect(parseHash('#/teoria')).toEqual({ route: 'teoria', params: [] });
    expect(parseHash('#/teoria/L09')).toEqual({ route: 'teoria', params: ['L09'] });
    expect(parseHash('#/teoria/L09/min-heap')).toEqual({
      route: 'teoria',
      params: ['L09', 'min-heap'],
    });
  });

  it('percorso sconosciuto → route null', () => {
    expect(parseHash('#/inesistente')).toEqual({ route: null, params: ['inesistente'] });
  });

  it('hash malformato con % non fa crashare parseHash', () => {
    expect(parseHash('#/correzione/%E0%A4%A')).toEqual({ route: null, params: [] });
  });
});

describe('href', () => {
  it('è l’inverso di parseHash', () => {
    expect(href('home')).toBe('#/');
    expect(href('correzione', 'sess-1')).toBe('#/correzione/sess-1');
    for (const r of ROUTES.filter((x) => x.id !== 'home')) {
      expect(parseHash(href(r.id, 'a b')).route).toBe(r.id);
    }
    expect(parseHash(href('allenamento', 'a b')).params).toEqual(['a b']);
  });
});
