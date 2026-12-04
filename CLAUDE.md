# Algoritmi 1 — Allenamento

Sito statico / PWA offline (GitHub Pages, repo `Algoritmi1_Sbarramento_Allenamento`) per prepararsi allo scritto di **Algoritmi 1** (Sbarramento + Parte 2). Interfaccia e contenuti in **italiano**.

- Specifiche: `docs/PRD.md`, `docs/UAC.md`, `docs/PIANO.md`, `docs/CATALOGO-FEATURE.md`.
- Contenuti & Design: `docs/CONTENUTI.md` · `docs/DESIGN-SYSTEM.md`.
- Workflow a fasi e stato: `PROMPT.md` · `handoff.md`.

## Regole permanenti (valide anche per i subagent)

1. **Copyright e originalità**: `Lezioni/`, `Libro/`, `Pagine/`, `Esami/`, `Esercizi/`, `fonti/`, `.local/` e qualsiasi `*.pdf` non vanno **mai** tracciati da git né copiati nei file del repo. Quesiti, esercizi e schede devono usare testi, esempi e dati originali (cita solo es. `"Lez. 8"`), senza cognomi nei testi pubblici.
2. **Fonte dati sbarramento**: `dati/` e `domande/` sono l'unica copia da modificare. Prima di `dev`/`build`, `npm run build:data` genera `public/dati/` (gitignorato). Non lasciare campi `esempio` in `dati/` (`python strumenti/esempi.py controlla`).
3. **Verificabilità**: valori numerici, punteggi, alberi e complessità vanno verificati con `npm test` e `python strumenti/valida_formato.py`.
4. **Motori puri**: tutto in `src/engine/`, `src/generators/`, `src/figures/` resta TypeScript puro (zero import Preact, DOM o storage, controllato da ESLint).
5. **Non ridiscutere** le decisioni fissate in `handoff.md` → "Decisioni prese".

## Comandi

- `npm run build:data` · `npm run dev` · `npm run lint` (`npm run format`) · `npm test` · `npm run build` · `npm run preview`
- `npm run check:copyright` · `npm run check:size` (dopo `build`, bundle iniziale < 300 KB gzip e zero URL esterni)
- `python strumenti/esempi.py controlla` · `python strumenti/valida_formato.py`
- CI/CD: `.github/workflows/deploy.yml` pubblica `dist/` su GitHub Pages da `main`.
