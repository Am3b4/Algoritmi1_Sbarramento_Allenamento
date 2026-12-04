# PIANO DI SVILUPPO — Algoritmi 1 — Allenamento

## Panoramica delle fasi

| Fase | Obiettivo | UAC coperti | Stato |
|---|---|---|---|
| **Fase 0** | Impalcatura `_template-materia`, protezione copyright, `build:data`, rotte e docs | UAC-01, UAC-02 (parziale) | Completata |
| **Fase 1** | Motori puri TypeScript (`src/engine/`) e test Vitest | UAC-03, UAC-04, UAC-05, UAC-06, UAC-07 | Completata |
| **Fase 2** | Persistenza IndexedDB (`src/storage/`), migrazione `localStorage` e loader catalogo | UAC-08 | Completata |
| **Fase 3** | UI Preact + Design System AAA/DSA (`src/ui/`) per Sbarramento, Statistiche e Backup | UAC-09, UAC-10, UAC-11, UAC-12, UAC-13 | Completata |
| **Fase 4** | Sezione `#/esercizi` (Parte 2 scritta) pronta per i PDF in `Esami/` | UAC-14 | Completata |
| **Fase 5** | CI/CD GitHub Pages (`deploy.yml`), rimozione legacy `sito/` e verifica finale | UAC-02, UAC-15 | Completata |

---

## Fase 0 — Impalcatura template, protezione copyright, `build:data` e documentazione
- **Obiettivo**: portare nella root la struttura Preact + TypeScript + Vite + PWA + A11y di `_template-materia/`, blindare `.gitignore` e `check:copyright`, creare `scripts/build-data.mjs` e compilare la suite documentale.
- **File principali**: `package.json`, `tsconfig.json`, `vite.config.ts`, `eslint.config.js`, `.gitignore`, `scripts/build-data.mjs`, `scripts/copyright-rules.mjs`, `src/ui/router.ts`, `src/ui/App.tsx`, `src/ui/pages/Home.tsx`, `content/topics.ts`, `MATERIA.md`, `CLAUDE.md`, `docs/*`, `handoff.md`.
- **UAC**: UAC-01, UAC-02 (parziale: resta solo `sito/index.html` fino alla Fase 5).

---

## Fase 1 — Motori puri in TypeScript (`src/engine/`) e test Vitest
- **Obiettivo**: convertire e tipizzare tutta la logica di dominio di Algoritmi 1 in moduli puri senza dipendenze da Preact/DOM/storage, più il modello di autovalutazione per gli esercizi Parte 2.
- **File da creare/modificare**:
  - `src/engine/types.ts` (Catalogo, Tipo, Domanda, Tentativo, RiepilogoSimulazione, Impostazioni)
  - `src/engine/scoring.ts` + `src/engine/scoring.test.ts`
  - `src/engine/selection.ts` + `src/engine/selection.test.ts` (inclusi i casi di `strumenti/prova_logica.mjs`)
  - `src/engine/stats.ts` + `src/engine/stats.test.ts`
  - `src/engine/tree-parser.ts` + `src/engine/tree-parser.test.ts`
  - `src/engine/content-parser.ts` + `src/engine/content-parser.test.ts`
  - `src/engine/written.ts` + `src/engine/written.test.ts` (struttura punteggi/rubrica 0–10 per Parte 2)
- **Checkpoint**:
  - [x] Definire `src/engine/types.ts` e `src/engine/scoring.ts` con test Vitest
  - [x] Portare `src/engine/selection.ts` e `src/engine/stats.ts` con test Vitest (inclusa copertura `prova_logica.mjs`)
  - [x] Portare `src/engine/tree-parser.ts` e `src/engine/content-parser.ts` con test Vitest
  - [x] Aggiungere `src/engine/written.ts` con test Vitest e verificare `npm run lint && npm test`
- **UAC**: UAC-03, UAC-04, UAC-05, UAC-06, UAC-07.

---

## Fase 2 — Persistenza (`src/storage/`) e loader dati
- **Obiettivo**: implementare persistenza locale su IndexedDB (`kv.ts`), gestione tentativi/simulazioni/sessione/impostazioni con **migrazione automatica** da vecchio `localStorage` (`algo1.*`), export/import retrocompatibile e caricamento lazy di `dati/catalogo.json` e `dati/domande/LNN.json`.
- **File da creare/modificare**:
  - `src/storage/archive.ts` + `src/storage/archive.test.ts`
  - `src/storage/catalog.ts` + `src/storage/catalog.test.ts`
  - `src/ui/config.ts` (costanti di configurazione e helper link segnalazione issue GitHub)
- **Checkpoint**:
  - [x] Implementare `src/storage/archive.ts` con migrazione `localStorage`, deduplicazione import e test `fake-indexeddb`
  - [x] Implementare `src/storage/catalog.ts` con caching per lezione e fetch via `import.meta.env.BASE_URL`
  - [x] Verificare `npm run lint && npm test && npm run build`
- **UAC**: UAC-08.

---

## Fase 3 — UI Preact + Design System accessibile (`src/ui/`)
- **Obiettivo**: sostituire i `Placeholder` con tutte le schermate reali dello Sbarramento e Statistiche/Impostazioni sui token CSS di `styles.css` e `components.css` (tema scuro, alto contrasto AAA, DSA, `@media print`, PWA offline).
- **File da creare/modificare**:
  - `src/ui/components/TreeSvg.tsx`, `ArrayCells.tsx`, `QuestionBody.tsx`, `OptionGroup.tsx`, `OpenQuestionBox.tsx`, `ReviewCard.tsx`, `TrendChart.tsx`
  - `src/ui/pages/Home.tsx`, `Exam.tsx`, `Training.tsx`, `Review.tsx`, `Correction.tsx`, `Stats.tsx`
  - `src/ui/App.tsx`, `src/ui/styles.css` / CSS modulare per componenti Algo1
- **Checkpoint**:
  - [x] Creare i componenti condivisi (`TreeSvg`, `ArrayCells`, `QuestionBody`, `OptionGroup`, `OpenQuestionBox`, `ReviewCard`, `TrendChart`)
  - [x] Implementare `Home.tsx`, `Exam.tsx` (inclusa opzione tempo DSA e scorciatoie) e `Correction.tsx`
  - [x] Implementare `Training.tsx` (filtri albero + sessione pratica) e `Review.tsx`
  - [x] Implementare `Stats.tsx` (3 sezioni + impostazioni/backup JSON) e collegare `App.tsx` con lazy loading
  - [x] Verificare `npm run lint && npm test && npm run build && npm run check:size`
- **UAC**: UAC-09, UAC-10, UAC-11, UAC-12, UAC-13.

---

## Fase 4 — Sezione Esercizi Scritti (Parte 2) predisposta per `Esami/`
- **Obiettivo**: strutturare la rotta `#/esercizi` (`src/ui/pages/Exercises.tsx`) e il modulo `content/exercises/index.ts` in stato vuoto/pulito ma pronto ad accogliere gli esercizi della Parte 2 appena l'utente caricherà i PDF in `Esami/`.
- **File da creare/modificare**:
  - `content/exercises/index.ts`
  - `src/ui/pages/Exercises.tsx`
  - `src/ui/App.tsx`
- **Checkpoint**:
  - [x] Creare schema/registro vuoto `content/exercises/index.ts` e pagina `Exercises.tsx` con messaggio chiaro + istruzioni di flusso per la Parte 2
  - [x] Verificare `npm run lint && npm test && npm run build && npm run check:size`
- **UAC**: UAC-14.

---

## Fase 5 — CI/CD GitHub Pages, pulizia legacy e verifica finale
- **Obiettivo**: sostituire `.github/workflows/pubblica.yml` con `.github/workflows/deploy.yml` (controlli Python + lint + test + build + copyright + size + deploy `dist/`), rimuovere la cartella legacy `sito/` e verificare l'intero progetto.
- **File da creare/eliminare**:
  - `.github/workflows/deploy.yml` (rimuovendo `.github/workflows/pubblica.yml`)
  - Rimozione cartella `sito/`
- **Checkpoint**:
  - [x] Aggiornare workflow GitHub Actions e rimuovere `sito/`
  - [x] Eseguire tutti i controlli finali (`esempi.py controlla`, `valida_formato.py`, `lint`, `test`, `build`, `check:copyright`, `check:size`)
- **UAC**: UAC-02, UAC-15.
