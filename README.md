# Allenamento Algoritmi 1

[![Build & Deploy](https://github.com/Am3b4/Algoritmi1_Sbarramento_Allenamento/actions/workflows/deploy.yml/badge.svg)](https://github.com/Am3b4/Algoritmi1_Sbarramento_Allenamento/actions/workflows/deploy.yml)
[![Licenza: MIT + CC BY-SA 4.0](https://img.shields.io/badge/Licenza-MIT%20%2B%20CC%20BY--SA%204.0-1f5fa8.svg)](./LICENSE)

Applicazione web statica (SPA / PWA offline) per prepararsi alla prova scritta di **Algoritmi 1**: simulazioni realistiche dello sbarramento, allenamento mirato su 1379 domande, esercizi scritti della Parte 2 con correzione guidata a 3 livelli, ripasso spaziato degli errori, teoria e statistiche dettagliate.

> **Nota**: progetto di studio **non ufficiale**, fatto da studenti e non collegato al corso né ai docenti. Tutti i testi, gli esercizi e gli svolgimenti sono originali e verificati da test automatici; nessun materiale coperto da copyright viene redistribuito.

👉 **Apri l'app online:** [https://am3b4.github.io/Algoritmi1_Sbarramento_Allenamento/](https://am3b4.github.io/Algoritmi1_Sbarramento_Allenamento/)

---

## Funzionalità principali

### 1. Simulazione dello sbarramento (`#/simulazione`)
- Compone una prova fedele al test di sbarramento: **15 domande in 15 minuti** (14 a risposta multipla + 1 aperta ricorsiva da scrivere e autovalutare su `0 / 1 / 2`) nell'ordine delle lezioni del programma.
- Punteggio `+2 / −1 / 0` con soglia `18/30`, normalizzazione finale `/10` e opzioni mescolate a ogni presentazione.
- **Modalità DSA** (tempo aggiuntivo `+30%` configurabile) e cronometro persistente che continua a scorrere anche ricaricando la pagina, con consegna automatica allo scadere.
- **Autosalvataggio continuo** della sessione in corso, pulsante **Abbandona** con conferma, **condivisione deterministica via seed** (`#/simulazione/condivisa/<seed>`), spiegazioni complete di ogni quesito al termine della prova e **stampa fascicolo PDF (`@media print`)** nero su bianco.

### 2. Allenamento mirato (`#/allenamento`)
- **1379 domande di 240 tipi** organizzate sulle **16 lezioni** del corso (`L01`–`L16`, inclusi B-alberi).
- **Filtri richiudibili** per singola lezione, argomento o tipo di domanda, con selettori *Solo frequenza alta*, *Formato* (`multipla` / `aperta`), **Azzera filtri** e **Sprint lampo (`#/allenamento/sprint`)** da 10 domande sulle 3 tipologie più deboli.
- Priorità automatica alle varianti mai viste, **☆ Preferiti** salvabili con pagina dedicata (`#/preferiti`), rendering **SVG degli alberi binari** (notazione parentesizzata) e **array a celle con indici**, più spiegazione immediata dopo ogni risposta.
- Pulsante **Segnala un errore** sotto la spiegazione per aprire una issue su GitHub precompilata con ID e tipo della domanda.

### 3. Esercizi scritti Parte 2 e Simulazione completa (`#/esercizi`)
- **22 esercizi originali** calibrati sul formato reale della Parte 2 e sulle lezioni del corso:
  - **10 di Tipo 1 (Array, strutture dati e algoritmi iterativi)**: scansioni a spazio costante, fusione multipla ad albero, HeapSort e due indici, varianti Insertion Sort, partizionamento a tre vie, ricerca binaria su intervalli, Counting Sort stabile, sottosequenze crescenti, Min-Heap (`k` minimi) e manipolazione in-place di liste.
  - **12 di Tipo 2 (Ricorsione su alberi/liste e ricorrenze)**: visite su alberi binari, BST, AVL e B-alberi (foglie allo stesso livello, altezza/minimo in `O(log_t n)`, capacità `[t − 1, 2t − 1]`), eliminazione di nodi semplici, potatura di ricerca, differenza e filtraggio ricorsivo su liste concatenate, equazioni di ricorrenza e metodo iterativo.
- Editor di pseudocodice/Python, alberi SVG e **aiuti progressivi a 3 livelli** (approccio, struttura dati / schema ricorsivo, trappole di complessità) prima di mostrare la soluzione.
- **Correzione a 3 livelli**:
  1. **Controlli statici automatici** su pseudocodice e complessità dichiarata (`analizzaPseudocodice`).
  2. **Controlli rapidi oggettivi** (`quickChecks` su casi base, invarianti, complessità temporale e spaziale).
  3. **Rubrica pesata su 10 punti** a 3 stati (`Sì / Parziale / No`) affiancata da soluzione completa, codice di riferimento e checklist di verifica.
- **Simulazione Parte 2**: prova completa da **20 punti** (1 esercizio Tipo 1 + 1 esercizio Tipo 2) con calcolo automatico del **voto combinato `/30`** insieme al risultato dello sbarramento.

### 4. Ripasso spaziato, Teoria, Formulario, Statistiche e PWA Offline
- **Ripasso errori (`#/ripasso`)**: sessione rapida da 10 domande — fino a 6 dalla coda spaziata Leitner a 3 caselle (`1 → 3 → 7` giorni per errori, risposte in bianco e aperte `< 2`) e le restanti dai tipi con rendimento più basso, con rimozione manuale di singole domande dalla coda.
- **Teoria (`#/teoria`) e Formulario rapido**: **16 schede complete** per le lezioni `L01`–`L16` (asintotica, ricorrenze, ordinamenti, Min-Heap, liste, pile/code, alberi, hash, ABR/BST, AVL e B-alberi) con ricerca full-text, filtri per area, ancore stabili, pannello laterale `TheoryDrawer` e **Formulario** rapido nell'header (disabilitato automaticamente durante una simulazione attiva).
- **Statistiche & Backup (`#/statistiche`)**: **prontezza d'esame**, **heatmap** delle ultime 12 settimane, **countdown** alla data dell'appello (visibile anche in Home), grafico SVG dell'andamento delle simulazioni con eliminazione singola, diagnostica *Dove sbaglio?*, classifica trappole *Come sbaglio?*, tempo medio, saldo risposte incerte, storico esercizi scritti Parte 2, **promemoria backup (> 14 giorni)**, **reset selettivo** (statistiche, ripasso o tutto) ed export/import JSON (deduplicato e retrocompatibile con `algo1-allenamento` v1).
- **PWA Offline & Accessibilità avanzata**: Service Worker generato al build per l'uso 100% offline su `/Algoritmi1_Sbarramento_Allenamento/`, temi **Sistema / Chiaro / Scuro**, pannello **Accessibilità** (scala testo `100% / 112% / 125%`, modalità **Alto contrasto WCAG AAA ≥ 7:1**, **Lettura facilitata DSA**, supporto `prefers-contrast: more`, `forced-colors` e `prefers-reduced-motion`) e scorciatoie da tastiera (`1`–`4` / `a`–`d`, `Invio` / `Ctrl+Invio`, `←` `→`, `Alt+←/→`, `?`, `Esc`).

---

## Architettura del progetto

I motori di calcolo, selezione, valutazione e parsing sono scritti in **TypeScript puro** (nessuna dipendenza da DOM, Preact o storage — vincolo verificato in CI da ESLint).

```text
Algo1/
├── dati/                   # Catalogo dei 240 tipi di domanda (indice.json e schema.json)
├── domande/                # 1379 domande validate, un file per lezione (L01.json … L16.json)
├── content/
│   ├── topics.ts           # Tassonomia delle 16 lezioni (L01–L16)
│   ├── theory/             # 16 schede di teoria (L01.md … L16.md) + test di integrità
│   └── exercises/          # 22 esercizi scritti Parte 2 (Tipo 1 e Tipo 2) + test di verifica
├── src/
│   ├── engine/             # Motori puri: types, date-utils, rng, scoring, selection, stats,
│   │                       # tree-parser, content-parser, written, theory
│   ├── storage/            # Persistenza IndexedDB, migrazione da localStorage, archivio e loader
│   └── ui/                 # Preact SPA con code splitting per rotta, temi AAA/DSA, SVG e PWA
├── scripts/                # Build dati pubblici, plugin SW offline, controlli bundle/copyright/contrasto
├── strumenti/              # Validazione Python su catalogo e domande (valida_formato.py, esempi.py)
└── LICENSE                 # Licenze MIT (codice) e CC BY-SA 4.0 (domande e catalogo)
```

`dati/` e `domande/` sono l'unica fonte da modificare per i quesiti dello sbarramento: `public/dati/` (esclusa da Git) viene rigenerata da `npm run build:data` prima di `dev` e `build`. Il caricamento lazy delle pagine, dei parser Markdown, dei contenuti di teoria/esercizi e delle domande mantiene il **bundle iniziale intorno a ~22.5 KB gzip** (limite CI: `300 KB`).

---

## Sviluppo locale e comandi

Requisiti: **Node.js 22+** (con `npm`) e **Python 3.12+** (per gli script di validazione della banca dati).

```bash
# Installa le dipendenze
npm install

# Rigenera public/dati/ e avvia il server di sviluppo (su /Algoritmi1_Sbarramento_Allenamento/)
npm run dev

# Build di produzione (build:data + tsc --noEmit + vite build + dist/sw.js)
npm run build

# Anteprima locale della build di produzione (utile per testare il Service Worker offline)
npm run preview
```

### Controlli di qualità

| Comando | Descrizione |
| --- | --- |
| `npm test` | Esegue l'intera suite Vitest (motori puri, esercizi scritti, storage IndexedDB, router, contrasto WCAG, copyright, PWA) |
| `npm run lint` | Controllo statico ESLint (incluso isolamento motori puri) + verifica formattazione Prettier |
| `npm run format` | Formatta automaticamente i file con Prettier (line ending `LF`) |
| `npm run build:data` | Rigenera `public/dati/catalogo.json` e `public/dati/domande/L01..L16.json` da `dati/` e `domande/` |
| `npm run check:copyright` | Verifica assenza di PDF, immagini binarie o cartelle del materiale del corso tracciate da Git |
| `npm run check:size` | Verifica peso del bundle iniziale (`< 300 KB` gzip) e assenza di URL esterni |
| `python strumenti/esempi.py controlla` | Verifica che in `dati/` non siano rimasti campi `esempio` delle prove ufficiali |
| `python strumenti/valida_formato.py` | Controlla formato, ID, opzioni, trappole e struttura di `domande/L01..L16.json` |

---

## Sicurezza, Privacy, Copyright e Licenze

- **Zero telemetria e zero richieste di rete esterne**: tutti i dati restano esclusivamente nel browser dell'utente (IndexedDB `allenamento-algo1` e preferenze visive in `localStorage`), con import/export JSON validato e `Content-Security-Policy` restrittiva.
- **Materiali del corso esclusi da Git**: dispensa, slide e appelli ufficiali restano fuori dal repository (`Esami/`, `Lezioni/`, `Esercizi/`, `Libro/`, `Pagine/`, `fonti/`, `.local/` e `*.pdf` sono in [`.gitignore`](./.gitignore) e verificati da `npm run check:copyright`).
- **Licenze**: codice sorgente sotto **Licenza MIT**; domande e catalogo dei tipi sotto **CC BY-SA 4.0**. Dettagli completi in [`LICENSE`](./LICENSE).
