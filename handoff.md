# HANDOFF — stato del progetto

> Indice compatto dello stato tra sessioni (tenere sotto ~150 righe). I dettagli restano nel codice e in `docs/`.

## Stato attuale

| Campo | Valore |
|---|---|
| Ultimo aggiornamento | 2026-12-04 |
| Fase completata | **Fase 5 — CI/CD GitHub Pages (`deploy.yml`), pulizia legacy e verifica finale** |
| **Prossima fase** | **Popolamento Teoria (`Lezioni/` → `content/theory/`) quando disponibili le dispense** |
| Stato della fase in corso | Completata |
| Repository git | `Am3b4/Algoritmi1_Sbarramento_Allenamento` (`main`) |
| URL GitHub Pages | `https://am3b4.github.io/Algoritmi1_Sbarramento_Allenamento/` |

## Checkpoint della fase in corso

- [ ] (pronto per eventuale nuova fase su esercizi Parte 2 in `Esami/`)

## Decisioni prese (non ridiscutere)

- Identità: titolo `Algoritmi 1 — Allenamento`, titolo breve `Algoritmi 1`, sigla `algo1`, repo `Algoritmi1_Sbarramento_Allenamento`, pkg `allenamento-algoritmi-1`, DB `allenamento-algo1`.
- Stack fisso: Vite + TypeScript + Preact, router a hash `#/...`, Vitest, ESLint + Prettier (`LF`), PWA offline via `scripts/pwa-sw-plugin.mjs`.
- Dati sbarramento: `dati/` e `domande/` restano fonte unica di verità; `scripts/build-data.mjs` (`npm run build:data`) genera `public/dati/` (gitignorato) copiato in `dist/dati/` e precachato dal SW per rispettare `< 300 KB` gzip di bundle iniziale.
- Motori puri (`src/engine/`): zero stato globale mutabile (ricevono `CatalogIndex` immutabile) e sorgente random iniettabile (`Rng | (() => number)`).
- Persistenza (`src/storage/`): IndexedDB via `kv.ts` con migrazione one-shot idempotente dalle chiavi `localStorage` legacy (`algo1.*` e `algo1-theme`), export/import deduplicato compatibile con `algo1-allenamento` v1, loader `catalog.ts` via `BASE_URL`.
- UI (`src/ui/`): stili di dominio in `src/ui/algo.css` basati sui token CSS di `styles.css` (WCAG AAA, DSA, `@media print`), `Home` sincrona + tutte le altre pagine (`Exam`, `Training`, `Review`, `Exercises`, `Correction`, `Stats`) in lazy splitting.
- Impostazioni (durata simulazione, tempo extra DSA, backup JSON, azzera dati) integrate nella pagina `#/statistiche` per mantenere la barra header compatta.
- Sezione `#/esercizi` (Parte 2 — esercizi scritti da `Esami/`): 10 esercizi originali (5 Tipo 1 + 5 Tipo 2) in `content/exercises/`, correzione a 3 livelli (`analizzaPseudocodice`, `quickChecks`, rubrica pesata 0/Metà/Pieni su 10 pt), salvataggio `writtenAttempts` su IndexedDB e simulazione Parte 2 su 20 pt + voto combinato su 30.
- Sezione `#/teoria` (`Theory.tsx` + `TheoryDrawer.tsx` + `content/theory/index.ts`): scopre automaticamente `content/theory/L01..L15.md`; finché è vuota mostra le 15 lezioni programmate con link rapido ad Allenamento.
- Pulizia legacy completata: `technical-design.md`, `_template-materia/`, `sito/`, `.github/workflows/pubblica.yml`, `strumenti/costruisci_sito.py`, `strumenti/prova_logica.mjs` rimossi.

## Problemi aperti / debito tecnico

- Nessuno.

## Note per la prossima sessione

- Quando l'utente caricherà gli appelli PDF in `Esami/`, eseguire `python scripts/extract_pdfs.py`, analizzare i testi in `.local/testi/Esami/` e popolare `content/exercises/index.ts` con esercizi originali conformi a `WrittenExercise`.

## Registro fasi

| Fase | Data | Commit | Note |
|---|---|---|---|
| Fase 0 | 2026-12-03 | — | Impalcatura `_template-materia`, segnaposto `algo1`, `scripts/build-data.mjs`, `.gitignore`/`copyright-rules` con `fonti/` e `Esami/`, rotte `#/...`, `content/topics.ts`, `MATERIA.md`, `CLAUDE.md`, `docs/*` |
| Fase 1 | 2026-12-04 | — | Motori puri `types.ts`, `date-utils.ts`, `scoring.ts`, `selection.ts`, `stats.ts`, `tree-parser.ts`, `content-parser.ts`, `written.ts` + 6 suite test Vitest |
| Fase 2 | 2026-12-04 | — | `src/ui/config.ts`, `src/storage/archive.ts` (IDB + migrazione `algo1.*`), `src/storage/catalog.ts` + suite Vitest (`fake-indexeddb` e mock `fetch`) |
| Fase 3 | 2026-12-04 | — | `algo.css`, 8 componenti, 6 pagine (`Home`, `Exam`, `Training`, `Review`, `Correction`, `Stats`) con lazy splitting in `App.tsx` |
| Fase 4 | 2026-12-04 | — | `content/exercises/index.ts` (vuoto, pronto per `Esami/`) e `src/ui/pages/Exercises.tsx` in lazy loading |
| Fase 5 | 2026-12-04 | — | `.github/workflows/deploy.yml`, rimozione legacy (`sito/`, `pubblica.yml`, script vecchi), aggiornamento `README.md` / `.claude/launch.json` e verifiche finali |
| Teoria | 2026-12-04 | — | Aggiunto modulo `#/teoria` (`src/engine/theory.ts`, `content/theory/index.ts`, `Theory.tsx`, `TheoryDrawer.tsx`) predisposto per `Lezioni/` |
| Parte 2 | 2026-12-05 | — | 10 esercizi originali in `content/exercises/`, motore `written.ts` con controllo statico/quickChecks/rubrica, `writtenAttempts` in `archive.ts`, UI completa e Simulazione Parte 2 in `Exercises.tsx` |
