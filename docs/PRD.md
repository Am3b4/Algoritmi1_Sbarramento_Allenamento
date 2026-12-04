# PRD — Algoritmi 1 — Allenamento

## 1. Obiettivo e identità

Applicazione web statica e **PWA offline** (`Algoritmi 1 — Allenamento`, sigla `algo1`, repo `Algoritmi1_Sbarramento_Allenamento`) per prepararsi allo scritto di **Algoritmi 1**:
1. **Parte 1 — Sbarramento**: superare stabilmente la soglia di **18/30** sfruttando le **1325 domande di 230 tipi su 15 lezioni** già presenti in `dati/` e `domande/`.
2. **Parte 2 — Esercizi scritti**: predisposizione strutturale (`#/esercizi`) per l'allenamento sugli esercizi estesi d'esame (pseudocodice commentato, equazioni di ricorrenza e analisi di complessità), pronta a ricevere i contenuti appena i PDF saranno caricati in `Esami/`.

Principi: zero backend, zero account, dati locali nel browser (IndexedDB con migrazione automatica dal vecchio `localStorage`), export/import JSON portatile, accessibilità WCAG AA/AAA + lettura facilitata DSA.

---

## 2. Archetipo d'esame reale

**Archetipo B (`multi-fase`)**:
- **Parte 1 (Sbarramento)**:
  - 15 domande in **15 minuti** (configurabile, con supporto tempo extra DSA nelle impostazioni): **14 a risposta multipla** (4 opzioni mescolate) + **1 domanda aperta** (funzione ricorsiva da scrivere e autovalutare con lista di controllo `0 / 1 / 2` punti).
  - Vincoli di estrazione: peso per frequenza (`alta × 3`, `media × 1,5`, `bassa × 0,5`), massimo **2 domande per lezione**, almeno **10 lezioni diverse**, mai due volte lo stesso tipo; varianti mai viste prima di quelle viste meno di recente; ordine finale per numero di lezione (`L01`→`L15`).
  - Punteggio: `+2` risposta esatta, `−1` errata, `0` in bianco, `0 / 1 / 2` domanda aperta; sufficienza `18 / 30`. Normalizzazione in decimi opzionale per il riepilogo completo.
- **Parte 2 (Esercizi scritti)**:
  - Tipicamente 2 esercizi da 10 punti ciascuno: (a) progettazione iterativa/strutture dati con analisi tempo e spazio; (b) algoritmo ricorsivo su alberi o liste senza variabili globali con equazione di ricorrenza giustificata e risoluzione (es. metodo iterativo, albero, teorema principale).

---

## 3. Requisiti funzionali (`F1..F10`)

- **F1 — Simulazione Sbarramento (`#/simulazione`)**:
  - Timer persistente (sopravvive alla chiusura della pagina) con consegna automatica a scadenza, griglia di navigazione `1..15` con stato (`risposta data`, `in bianco`, `non sono sicuro`), "Lascia in bianco", scorciatoie tastiera (`1–4`, `a–d`, `←`/`→`, `Invio`).
  - Opzione tempo aggiuntivo DSA (+30% o durata personalizzata in minuti).
- **F2 — Allenamento mirato (`#/allenamento`)**:
  - Selettore ad albero `Lezione → Argomento → Tipo` con checkbox tri-state, filtri `Solo frequenza alta` e `Formato` (`Tutte`, `Solo multiple`, `Solo aperte`), alternanza dei tipi e precedenza alle varianti mai viste.
  - Feedback immediato dopo ogni risposta, visualizzazione trappola `E1..En`, spiegazione e link «Segnala un errore».
- **F3 — Ripasso spaziato (`#/ripasso`)**:
  - Sessione da 10 domande: fino a 6 in scadenza dalla coda a 3 caselle (`1 → 3 → 7` giorni su errori, bianche e aperte `< 2`) + varianti nuove dai tipi deboli ordinati per `(1 − accuratezza recente ultimi 10) × peso frequenza`.
- **F4 — Correzione e stampa (`#/correzione/<id>`)**:
  - Riepilogo voti, valutazione/ri-valutazione interattiva della domanda aperta con lista di controllo (`0 / 1 / 2`), tutte le schede con risposta data, corretta e spiegazione, stampa PDF pulita nero su bianco (`@media print`).
- **F5 — Statistiche e Impostazioni/Backup (`#/statistiche`)**:
  - *Sto migliorando?*: KPI + grafico SVG andamento con soglia 18 e media mobile a 5 simulazioni + storico riapribile.
  - *Dove sbaglio?*: schede *Per lezione*, *Per argomento*, *Per tipo* espandibili con ultime risposte e avvio rapido allenamento.
  - *Come sbaglio?*: classifica delle trappole (`E1..En`) dal catalogo tipi.
  - *Altri numeri*: tempo medio per domanda in simulazione (obiettivo ≤ 60 s), % in bianco, saldo risposte incerte.
  - *Impostazioni e Backup JSON*: durata simulazione, opzione DSA, esportazione/importazione JSON deduplicata (retrocompatibile con export `algo1-allenamento` v1), azzeramento dati con conferma.
- **F6 — Rendering contenuti algoritmici**:
  - Disegno SVG di alberi binari in notazione `k(S, D)` sia nel testo/campo `albero` sia dentro le opzioni di risposta.
  - Resa a celle numerate degli array `[a, b, c]` nel testo e nelle opzioni.
  - Riquadri codice scrollabili orizzontalmente e notazione matematica Unicode senza dipendenze pesanti.
- **F7 — Sezione Esercizi Scritti Parte 2 (`#/esercizi`)**:
  - Pagina e schema `WrittenExercise` pronti per esercizi estesi con griglia di autovalutazione su 10 punti (vuota finché non vengono aggiunti i PDF in `Esami/`).
- **F7b — Sezione Teoria (`#/teoria` e `TheoryDrawer`)**:
  - Indice delle 15 lezioni con ricerca full-text e filtro per area, ancore stabili `{#slug}`, lettura facilitata DSA (`theory-body`), consultazione rapida in `TheoryDrawer` fuori dalla simulazione. Scopre automaticamente i file `content/theory/L01.md`…`L15.md` quando aggiunti.
- **F8 — Accessibilità, Temi e PWA**:
  - Pannello Accessibilità (font `100%/112,5%/125%`, alto contrasto WCAG AAA ≥ 7:1, lettura facilitata DSA), tema `Sistema / Chiaro / Scuro`, scorciatoie `?`, notifiche `ToastHost`, annunci `aria-live`, installazione e funzionamento offline via Service Worker (`public/dati/` in precache).
- **F9 — Migrazione dati utente**:
  - Al primo avvio della nuova app, lettura automatica delle vecchie chiavi `localStorage` (`algo1.tentativi`, `algo1.simulazioni`, `algo1.impostazioni`, `algo1.sessione`) con importazione in IndexedDB senza perdere lo storico preesistente.
- **F10 — Pipeline dati e sicurezza copyright**:
  - `dati/` e `domande/` restano l'unica copia sorgente; `scripts/build-data.mjs` genera `public/dati/` (gitignorato). Nessun PDF, materiale docente o esempio ufficiale tracciato da git.

---

## 4. Modello dati principali

- **Catalogo & Domande (`public/dati/catalogo.json`, `public/dati/domande/LNN.json`)**: invariato rispetto allo schema già validato da `strumenti/valida_formato.py` (`id`, `tipo`, `formato`, `difficolta`, `testo`, `codice`, `albero`, `opzioni`, `corretta`, `errori`, `spiegazione`, `soluzione`, `controlli`).
- **Tentativo**: `{ domanda, tipo, esito, errore, scelta?, risposta?, incerta?, daValutare?, secondi, modalita, sessione, quando }`, dove `esito ∈ {'giusta', 'sbagliata', 'bianca', 'aperta-0', 'aperta-1', 'aperta-2'}`.
- **Esercizio scritto (Fase 4)**: `{ id, topic, title, points, statement, constraints[], tree?, hints[], solution: { idea, pseudocode, recurrence?, complexity }, rubric[] }`.
