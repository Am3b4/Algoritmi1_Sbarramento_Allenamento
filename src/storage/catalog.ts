// Caricamento asincrono del catalogo tipi e dei file domande da public/dati/.

import {
  buildCatalogIndex,
  type CatalogIndex,
  type CatalogoRaw,
  type FileDomandeRaw,
} from '../engine/types';

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

function normalizeBase(baseUrl: string): string {
  return baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
}

async function fetchJson<T>(fetchFn: FetchLike, url: string): Promise<T> {
  const res = await fetchFn(url, { cache: 'no-cache' });
  if (!res.ok) {
    throw new Error(`Impossibile caricare ${url} (${res.status})`);
  }
  return (await res.json()) as T;
}

/** Carica catalogo e file delle lezioni costruendo un CatalogIndex immutabile. */
export async function loadCatalog(
  fetchFn: FetchLike = fetch,
  baseUrl: string = import.meta.env.BASE_URL,
): Promise<CatalogIndex> {
  const base = normalizeBase(baseUrl);
  const catalogo = await fetchJson<CatalogoRaw>(fetchFn, `${base}dati/catalogo.json`);
  const files = await Promise.all(
    catalogo.lezioni
      .filter((l): l is typeof l & { domande: string } => Boolean(l.domande))
      .map((l) => fetchJson<FileDomandeRaw>(fetchFn, `${base}dati/${l.domande}`).catch(() => null)),
  );
  return buildCatalogIndex(catalogo, files);
}

let cachedCatalog: Promise<CatalogIndex> | null = null;

export function getCatalog(): Promise<CatalogIndex> {
  if (!cachedCatalog) {
    cachedCatalog = loadCatalog();
  }
  return cachedCatalog;
}

export function resetCatalogCache(): void {
  cachedCatalog = null;
}
