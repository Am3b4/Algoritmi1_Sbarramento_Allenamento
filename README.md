# Algoritmi 1 — Allenamento

Applicazione web statica e **PWA offline** (Preact + TypeScript + Vite) per prepararsi allo scritto di **Algoritmi 1**: simulazioni realistiche dello sbarramento, allenamento mirato per argomento, ripasso spaziato degli errori, statistiche per tipo di domanda e sezioni predisposte per teoria ed esercizi scritti della Parte 2.

> **Sito non ufficiale**, fatto da studenti. Non è collegato al corso né ai docenti.

Online su GitHub Pages: <https://am3b4.github.io/Algoritmi1_Sbarramento_Allenamento/>

- **1325 domande di 230 tipi**, organizzate sulle **15 lezioni** del corso.
- **Fedele al test di sbarramento**: 15 domande in 15 minuti (14 a risposta multipla + 1 aperta ricorsiva da scrivere e autovalutare), punteggio `+2 / −1 / 0`, soglia `18/30`, opzioni mescolate a ogni presentazione e tempo aggiuntivo DSA configurabile (`+30%`).
- **Predisposto per l'esame completo**: sezioni dedicate a **Teoria** (schede per le 15 lezioni) ed **Esercizi scritti Parte 2** (pseudocodice, ricorrenze e analisi di complessità).
- **Zero account, 100% offline**: risposte, simulazioni e impostazioni restano nel browser dell'utente (IndexedDB + backup JSON esportabile). Service Worker generato al build per usare il sito anche senza rete.
- **Accessibile**: temi Chiaro / Scuro / Sistema, pannello **Accessibilità** (scala testo `100% / 112% / 125%`, alto contrasto WCAG AAA `≥ 7:1`, lettura facilitata DSA) e stampa PDF nero su bianco (`@media print`).

---

## Come si usa

| Sezione | Rotta | A cosa serve |
| --- | --- | --- |
| **Simulazione** | `#/simulazione` | 14 domande a risposta multipla e 1 aperta nell'ordine del programma, con cronometro persistente e consegna automatica allo scadere. Alla fine mostra punteggio (`/30` e normalizzato `/10`), esito e spiegazione di ogni domanda; la domanda aperta si autovaluta confrontandola con la soluzione (0, 1 o 2 punti). |
| **Allenamento mirato** | `#/allenamento` | Scegli intere lezioni, argomenti o singoli tipi (con filtri *Solo frequenza alta* e *Formato*). I tipi si alternano dando priorità alle varianti mai viste; spiegazione immediata dopo ogni risposta. |
| **Ripasso errori** | `#/ripasso` | Sessione da 10 domande: fino a 6 prese dalla coda spaziata a tre caselle (`1 → 3 → 7` giorni per errori, risposte in bianco e aperte `< 2`) e le restanti dai tipi in cui vai peggio. |
| **Teoria** | `#/teoria` | Indice delle 15 lezioni con ricerca full-text, filtro per area, ancore stabili e `TheoryDrawer` laterale consultabile dopo la risposta (predisposta per le schede `content/theory/L01.md`…`L15.md`). |
| **Esercizi scritti** | `#/esercizi` | Sezione per i problemi estesi della Parte 2 (editor pseudocodice, alberi SVG, aiuti progressivi, soluzione, ricorrenza e griglia di autovalutazione su 10 punti), pronta ad accogliere i contenuti dagli appelli in `Esami/`. |
| **Statistiche e backup** | `#/statistiche` | Andamento delle simulazioni con grafico SVG, accuratezza per lezione/argomento/tipo (*Dove sbaglio?*), classifica delle trappole (*Come sbaglio?*), tempo medio, saldo risposte incerte, durata prova/DSA e import/export JSON. |

### Scorciatoie da tastiera e accessibilità

- `1`–`4` oppure `a`–`d`: seleziona un'opzione nella domanda attiva.
- `Invio` o `Ctrl + Invio`: conferma la risposta o passa alla domanda successiva.
- `←` `→` o `Alt + ←` `Alt + →`: sposta tra le domande in simulazione (o avanza dopo la risposta in allenamento).
- `?`: apre/chiude la legenda delle scorciatoie.
- `Esc`: chiude una finestra modale aperta oppure esce dal riquadro di codice.
- Nell'header sono sempre disponibili **Accessibilità** (dimensione testo, alto contrasto AAA, lettura DSA) e **Tema** (`Sistema` / `Chiaro` / `Scuro`).

---

## Provarlo sul proprio computer

Servono **Node.js 22+** (con `npm`) e **Python 3.12+** (per gli script di validazione della banca dati).

```bash
npm install
npm run dev
```

Poi apri l'indirizzo mostrato da Vite (di norma `http://localhost:5173/Algoritmi1_Sbarramento_Allenamento/`).

| Comando | Cosa fa |
| --- | --- |
| `npm run dev` | Rigenera `public/dati/` e avvia il server di sviluppo Vite |
| `npm run build:data` | Genera `public/dati/catalogo.json` e `public/dati/domande/L01..L15.json` da `dati/` e `domande/` |
| `npm run lint` | Controlla ESLint (inclusa la purezza di `src/engine/`) e la formattazione Prettier |
| `npm run format` | Formatta i file sorgenti con Prettier (`LF`) |
| `npm test` | Esegue tutte le suite Vitest (motori puri, storage IndexedDB, router, contrasto WCAG, copyright, PWA) |
| `npm run build` | Esegue `build:data`, type-check `tsc --noEmit`, build Vite in `dist/` e genera il Service Worker `dist/sw.js` |
| `npm run preview` | Avvia l'anteprima locale della build `dist/` |
| `npm run check:copyright` | Verifica che nessun PDF o cartella dei materiali locali sia tracciato da Git |
| `npm run check:size` | Verifica che il bundle iniziale sia `< 300 KB` gzip e senza risorse esterne |
| `python strumenti/esempi.py controlla` | Verifica che in `dati/` non siano rimasti campi `esempio` delle prove ufficiali |
| `python strumenti/valida_formato.py` | Controlla formato, ID, opzioni, trappole e struttura di `domande/L01..L15.json` |

---

## Com'è fatto

```text
dati/                   catalogo dei 230 tipi di domanda (fonte unica, con indice.json e schema.json)
domande/                1325 domande validate, un file per lezione: L01.json … L15.json
content/
  topics.ts             tassonomia delle 15 lezioni
  theory/               registro schede di teoria (scopre automaticamente L01.md … L15.md)
  exercises/            registro esercizi scritti Parte 2 (WrittenExercise)
src/
  engine/               motori puri TypeScript (zero import Preact, DOM o storage):
                        types, date-utils, rng, scoring, selection, stats, tree-parser, content-parser, written, theory
  storage/              persistenza IndexedDB (kv.ts), archivio con migrazione localStorage (archive.ts), loader catalogo
  ui/                   shell Preact, router a hash, temi, A11y AAA/DSA, PWA, componenti SVG/array/grafici e pagine lazy
scripts/                build-data.mjs, pwa-sw-plugin.mjs, check-copyright.mjs, check-bundle-size.mjs, contrast.test.mjs, extract_pdfs.py
strumenti/              valida_formato.py ed esempi.py
docs/                   PRD.md, UAC.md, PIANO.md, DESIGN-SYSTEM.md, CONTENUTI.md, CATALOGO-FEATURE.md
.github/workflows/      deploy.yml (controlli automatici Python + Node e deploy su GitHub Pages)
```

`dati/` e `domande/` sono l'unica copia da modificare per i quesiti dello sbarramento: `public/dati/` (ignorata da Git) viene rigenerata automaticamente da `npm run build:data` prima di ogni `dev` o `build`, copiata in `dist/dati/` e inserita nel precache di `dist/sw.js` mantenendo il bundle iniziale leggero (`~22 KB` gzip).

### Dati salvati nel browser

- **IndexedDB (`allenamento-algo1`)**: archivio principale di tentativi, simulazioni concluse, sessione in corso (per riprenderla se si chiude la pagina) e impostazioni (`minuti`, `dsaExtraTime`). Al primo avvio importa automaticamente eventuali dati preesistenti salvati dalla versione precedente in `localStorage` (`algo1.tentativi`, `algo1.simulazioni`, `algo1.impostazioni`, `algo1.sessione`).
- **`localStorage`**: preferenze visive isolate per sigla progetto (`algo1-theme` e `algo1-a11y`).
- **Backup JSON**: dalla pagina Statistiche puoi esportare e importare tutto in un file `.json` (deduplicato per sessione/domanda/istante e retrocompatibile con il formato `algo1-allenamento` v1). La coda del ripasso non viene salvata ma ricalcolata dal registro dei tentativi.

Una voce del registro tentativi:

```json
{
  "domanda": "L09-T08-03",
  "tipo": "L09-T08",
  "esito": "sbagliata",
  "errore": "E1",
  "scelta": 0,
  "secondi": 41,
  "modalita": "simulazione",
  "sessione": "2026-11-04T18:02:00",
  "quando": "2026-11-04T18:05:12Z"
}
```

`esito` vale `giusta`, `sbagliata`, `bianca` oppure, per le domande aperte, `aperta-0`, `aperta-1`, `aperta-2` (con `daValutare: true` finché non assegni il voto).

---

## Pubblicazione su GitHub Pages e Copyright

### Pubblicazione automatica

1. In **Settings → Pages** del repository GitHub imposta **Source: GitHub Actions**.
2. A ogni push su `main` (e su pull request per i controlli), il workflow [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) esegue:
   - controlli Python (`strumenti/esempi.py controlla` e `strumenti/valida_formato.py`),
   - `npm ci`, `npm audit`, `npm run build:data`, `npm run lint`, `npm test`, `npm run build`, `npm run check:copyright`, `npm run check:size`,
   - pubblicazione della cartella `dist/` su GitHub Pages.

### Cosa resta fuori da Git

Dispense, slide e appelli ufficiali sono materiale dei docenti e non vanno **mai** tracciati né pubblicati. Le cartelle `Esami/`, `Lezioni/`, `Esercizi/`, `Libro/`, `Pagine/`, `fonti/`, `.local/` e tutti i file `*.pdf` sono esclusi in [`.gitignore`](./.gitignore) e controllati da `npm run check:copyright`.

- Per analizzare in locale PDF di appelli o dispense inseriti in `Esami/` o `Lezioni/`, usa:
  ```bash
  python scripts/extract_pdfs.py
  ```
  (salva i testi estratti in `.local/testi/`, esclusa da Git).
- Gli esempi originali dei tipi di domanda stanno in `fonti/esempi/` sul computer di chi genera le varianti:
  - `python strumenti/esempi.py rimetti` li riporta temporaneamente in `dati/` per lavorare in locale;
  - `python strumenti/esempi.py togli` li rimuove prima di un commit (la CI rifiuta qualsiasi file `dati/` che contenga `esempio`).

---

## Contribuire

- **Hai trovato un errore in una domanda?** Usa il pulsante **«Segnala un errore»** sotto la spiegazione: apre una issue su GitHub già compilata con ID e tipo della domanda (il repository di destinazione è configurato in [`src/ui/config.ts`](./src/ui/config.ts)).
- **Vuoi correggere o aggiungere domande?** Modifica `domande/LNN.json` seguendo [`docs/CONTENUTI.md`](./docs/CONTENUTI.md) e [`dati/schema.json`](./dati/schema.json) e apri una pull request. Non serve toccare il codice dell'app.
- **Vuoi aggiungere schede di teoria o esercizi scritti?**
  - **Teoria**: aggiungi file originali `content/theory/L01.md`…`L15.md` seguendo [`docs/CONTENUTI.md`](./docs/CONTENUTI.md) (titoli `## Sezione {#ancora}`, notazione Unicode / `<sup>` / `<sub>`); [`content/theory/index.ts`](./content/theory/index.ts) li rileva automaticamente.
  - **Esercizi Parte 2**: aggiungi esercizi originali tipizzati su `WrittenExercise` in [`content/exercises/index.ts`](./content/exercises/index.ts).

Esempio di domanda a risposta multipla in `domande/LNN.json`:

```json
{
  "id": "L09-T08-03",
  "tipo": "L09-T08",
  "formato": "multipla",
  "difficolta": 2,
  "testo": "Dal min-heap A = [3, 5, 4, 9, 6, 8, 7, 10] si estrae il minimo (heappop). Che array si ottiene?",
  "codice": null,
  "albero": null,
  "opzioni": [
    "[4, 5, 10, 9, 6, 8, 7]",
    "[4, 5, 6, 7, 8, 9, 10]",
    "[4, 5, 8, 9, 6, 10, 7]",
    "[4, 5, 7, 9, 6, 8, 10]"
  ],
  "corretta": 3,
  "errori": ["E1", "E3", "E2", null],
  "spiegazione": "Il 10 va in radice e scende verso il figlio minore: prima 4, poi 7."
}
```

- `id`: ID del tipo + progressivo a due cifre (non va cambiato: il registro utente vi fa riferimento).
- `corretta`: indice `0..3` della risposta esatta (il sito mescola le opzioni a ogni presentazione).
- `errori`: codice trappola (`E1`, `E2`, … in `trappole` del catalogo; `altro` se generica; `null` sull'opzione corretta).
- `albero` / testo / opzioni: la notazione `8(4(2, -), 10)` viene disegnata in SVG e gli array `[3, 5, 4]` vengono mostrati a celle con indici.
- Le domande aperte usano `soluzione` e `controlli` al posto di `opzioni`, `corretta` ed `errori`.

Prima di aprire una pull request verifica sempre in locale:

```bash
python strumenti/esempi.py controlla
python strumenti/valida_formato.py
npm run lint
npm test
npm run build
npm run check:copyright
npm run check:size
```

---

## Licenze

Codice con licenza **MIT**. Domande e catalogo dei tipi con licenza **CC BY-SA 4.0**. I dettagli completi sono in [`LICENSE`](./LICENSE).
