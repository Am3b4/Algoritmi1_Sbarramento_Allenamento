import { afterEach, describe, expect, it, vi } from 'vitest';
import type { CatalogoRaw, FileDomandeRaw } from '../engine/types';
import { getCatalog, loadCatalog, resetCatalogCache, type FetchLike } from './catalog';

const sampleCatalog: CatalogoRaw = {
  versione: 1,
  lezioni: [
    { numero: 1, titolo: 'Notazione asintotica', domande: 'domande/L01.json' },
    { numero: 2, titolo: 'Costo iterativi', domande: 'domande/L02.json' },
  ],
  tipi: [
    {
      id: 'L01-T01',
      lezione: 1,
      titolo: 'Confronto asintotico',
      argomento: 'Classi Theta',
      formato: 'multipla',
      frequenza: 'alta',
      difficolta: 2,
      trappole: ['Errore 1'],
    },
    {
      id: 'L02-T01',
      lezione: 2,
      titolo: 'Cicli annidati',
      argomento: 'Analisi iterativa',
      formato: 'multipla',
      frequenza: 'media',
      difficolta: 1,
      trappole: ['Errore 2'],
    },
  ],
};

const sampleL01: FileDomandeRaw = {
  lezione: 1,
  domande: [
    {
      id: 'L01-T01-01',
      tipo: 'L01-T01',
      formato: 'multipla',
      difficolta: 2,
      testo: 'Domanda L01',
      codice: null,
      albero: null,
      opzioni: ['A', 'B', 'C', 'D'],
      corretta: 0,
      errori: [null, 'E1', 'E1', 'E1'],
      spiegazione: 'Spiegazione.',
    },
  ],
};

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  resetCatalogCache();
  vi.unstubAllGlobals();
});

describe('catalog loader', () => {
  it('normalizza baseUrl, carica catalogo e tollera il fallimento di una lezione', async () => {
    const requestedUrls: string[] = [];
    const mockFetch: FetchLike = async (url) => {
      requestedUrls.push(url);
      if (url === '/Algoritmi1_Sbarramento_Allenamento/dati/catalogo.json') {
        return jsonResponse(sampleCatalog);
      }
      if (url === '/Algoritmi1_Sbarramento_Allenamento/dati/domande/L01.json') {
        return jsonResponse(sampleL01);
      }
      return new Response('Not Found', { status: 404 });
    };

    const index = await loadCatalog(mockFetch, '/Algoritmi1_Sbarramento_Allenamento');
    expect(requestedUrls).toEqual([
      '/Algoritmi1_Sbarramento_Allenamento/dati/catalogo.json',
      '/Algoritmi1_Sbarramento_Allenamento/dati/domande/L01.json',
      '/Algoritmi1_Sbarramento_Allenamento/dati/domande/L02.json',
    ]);
    expect(index.lezioni).toHaveLength(2);
    expect(index.tipi.size).toBe(2);
    expect(index.domande.size).toBe(1);
    expect(index.domande.get('L01-T01-01')?.testo).toBe('Domanda L01');
  });

  it('lancia errore se catalogo.json fallisce', async () => {
    const failingFetch: FetchLike = async () => new Response('Server Error', { status: 500 });
    await expect(loadCatalog(failingFetch, '/')).rejects.toThrow(
      'Impossibile caricare /dati/catalogo.json (500)',
    );
  });

  it('getCatalog mette in cache il risultato finché non viene resettato', async () => {
    const spy = vi.fn<FetchLike>(async (url) => {
      if (url.endsWith('catalogo.json')) return jsonResponse(sampleCatalog);
      return jsonResponse(sampleL01);
    });
    vi.stubGlobal('fetch', spy);

    const first = await getCatalog();
    const second = await getCatalog();
    expect(first).toBe(second);
    expect(spy).toHaveBeenCalledTimes(3);

    resetCatalogCache();
    await getCatalog();
    expect(spy).toHaveBeenCalledTimes(6);
  });
});
