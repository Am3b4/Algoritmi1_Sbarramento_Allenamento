# Algoritmi 1 — Allenamento

Applicazione web statica e **PWA offline** (Preact + TypeScript + Vite) per prepararsi allo scritto di **Algoritmi 1**: test di sbarramento (1325 domande su 15 lezioni) e sezione predisposta per gli esercizi scritti della Parte 2.

> **Sito non ufficiale**, fatto da studenti. Non è collegato al corso né ai docenti.

Online su GitHub Pages: <https://am3b4.github.io/Algoritmi1_Sbarramento_Allenamento/>

## Funzionalità principali

- **Simulazione sbarramento (`#/simulazione`)**: 15 domande in 15 minuti (14 multiple + 1 aperta ricorsiva), punteggio `+2 / −1 / 0`, soglia `18/30`, griglia navigazione, flag «Non sono sicuro», salvataggio persistente e opzione tempo aggiuntivo DSA (`+30%`).
- **Allenamento mirato (`#/allenamento`)**: filtro ad albero `Lezione → Argomento → Tipo`, filtro frequenza alta / formato, feedback immediato con trappole tipiche `E1..En`.
- **Ripasso errori (`#/ripasso`)**: coda spaziata a 3 caselle (`1 → 3 → 7` giorni) + priorità dinamica sui tipi più deboli.
- **Teoria (`#/teoria`)**: schede sintetiche per le 15 lezioni con ricerca full-text, ancore stabili e `TheoryDrawer` consultabile durante l'allenamento (pronta ad accogliere le schede `content/theory/L01.md`…`L15.md` dalle slide in `Lezioni/`).
- **Esercizi scritti Parte 2 (`#/esercizi`)**: sezione predisposta per gli esercizi estesi d'esame (pseudocodice, ricorrenze e complessità), pronta ad accogliere i contenuti dagli appelli in `Esami/`.
- **Statistiche & Backup (`#/statistiche`)**: andamento simulazioni SVG, analisi *Dove sbaglio?* e *Come sbaglio?*, durata prova, import/export JSON (compatibile anche con i backup precedenti `algo1-allenamento` e migrazione automatica dal vecchio `localStorage`).
- **Accessibilità & PWA**: pannello Accessibilità (scala testo `100% / 112% / 125%`, alto contrasto WCAG AAA `≥ 7:1`, lettura facilitata DSA), tema Chiaro/Scuro/Sistema, stampa PDF nero su bianco (`@media print`) e funzionamento offline tramite Service Worker.

## Sviluppo locale

Richiede Node 22+ e Python 3.12+ (per la validazione dati).

```bash
npm install
npm run dev
```

Altri comandi utili:

- `npm run build:data`: genera `public/dati/` (gitignorato) da `dati/` e `domande/`.
- `npm run lint`: esegue ESLint (inclusa purezza `src/engine/`) e controllo Prettier.
- `npm test`: esegue tutte le suite Vitest (motori, storage, router, contrasto WCAG, copyright, PWA).
- `npm run build`: verifica TypeScript (`tsc --noEmit`), compila in `dist/` e genera `dist/sw.js`.
- `npm run check:copyright`: verifica che nessun PDF o cartella dei materiali locali (`Esami/`, `fonti/`, ecc.) sia tracciato.
- `npm run check:size`: verifica bundle iniziale `< 300 KB` gzip e zero risorse esterne.
- `python strumenti/esempi.py controlla` e `python strumenti/valida_formato.py`: validazione della banca dati `dati/` e `domande/`.

## Struttura del progetto

```text
dati/                 catalogo dei 230 tipi di domanda (fonte unica)
domande/              1325 domande validate (L01.json … L15.json)
content/              tassonomia argomenti ed esercizi scritti Parte 2
src/
  engine/             motori puri TypeScript (punteggi, selezione, stats, parser alberi/array, rubrica)
  storage/            persistenza IndexedDB + migrazione localStorage + loader catalogo
  ui/                 interfaccia Preact accessibile, componenti, pagine, temi e PWA
scripts/              build-data, check-copyright, check-bundle-size, pwa-sw-plugin, contrast.test
strumenti/            validazione formato domande e gestione esempi locali
docs/                 PRD, UAC, PIANO, DESIGN-SYSTEM, CONTENUTI, CATALOGO-FEATURE
```

## Cosa resta fuori da Git (Copyright)

Dispense, appelli ufficiali (`Esami/`, `Lezioni/`, `Esercizi/`, `Libro/`, `fonti/`, `.local/`, `*.pdf`) ed eventuali esempi estratti non vanno mai tracciati né pubblicati. Lo script `npm run check:copyright` e la CI bloccano qualsiasi violazione.

## Licenze

Codice con licenza MIT. Domande e catalogo dei tipi con licenza CC BY-SA 4.0 (vedi [`LICENSE`](./LICENSE)).
