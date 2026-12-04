# Configurazione della materia

## 1. Identità del progetto

- **Titolo completo del sito**: Algoritmi 1 — Allenamento
- **Titolo breve (PWA / telefono)**: Algoritmi 1
- **Materia / Corso di laurea / Canale**: Algoritmi 1 (Informatica, L-31)
- **Sigla corta**: `algo1`
- **Nome repository GitHub** (`base` su Pages): `Algoritmi1_Sbarramento_Allenamento`
- **Nome pacchetto npm (`package.json`)**: `allenamento-algoritmi-1`

## 2. Struttura reale dell'esame

- **Archetipo prevalente**: `multi-fase` (Parte 1 sbarramento + Parte 2 scritto esteso)
- **Struttura delle parti e tempi**:
  - **Parte 1 (Sbarramento)**: 15 domande in 15 minuti (14 a risposta multipla a 4 opzioni + 1 domanda aperta ricorsiva da scrivere e autovalutare con lista di controllo 0/1/2), nell'ordine del programma (L01–L15), max 2 per lezione e almeno 10 lezioni diverse. Punteggio normalizzato in decimi nello scritto finale.
  - **Parte 2 (Esame scritto)**: 2 esercizi da 10 punti ciascuno (progettazione algoritmo su array/strutture dati con analisi di complessità; algoritmo ricorsivo su alberi/liste con equazione di ricorrenza e risoluzione).
- **Punteggio e penalità (Sbarramento)**: risposta esatta `+2`, errata `-1`, in bianco `0`; domanda aperta `0 | 1 | 2`; soglia `18/30`.
- **Adattamenti DSA / tempi aggiuntivi**: opzione tempo extra configurabile (+30% o durata personalizzata in minuti) nelle impostazioni della simulazione, oltre a pannello Accessibilità (font `100%/112,5%/125%`, alto contrasto WCAG AAA, lettura facilitata DSA).
- **Supporto formule matematiche**: caratteri Unicode (`Θ`, `Ω`, `O`, `≤`, `≥`, `²`, `log₂ n`, ecc.) senza librerie pesanti.

## 3. Materiali nelle cartelle locali

- `Esami/`: PDF di appelli ufficiali (attualmente 1 esempio di Parte 2; altri appelli in arrivo).
- `dati/` + `domande/`: catalogo già presente di 230 tipi e 1325 domande validate su 15 lezioni (L01–L15).
- `fonti/`: materiali estratti locali ed `esempi/` (esclusi da git).

## 4. Moduli inclusi

- [x] Allenamento mirato per lezione, argomento, tipo, frequenza alta e formato
- [x] Simulazione d'esame cronometrata con salvataggio sessione e tempo extra DSA
- [x] Ripasso spaziato (coda a 3 caselle `1 → 3 → 7` giorni + priorità tipi deboli)
- [x] Statistiche (andamento simulazioni SVG, per lezione/argomento/tipo, trappole *Come sbaglio?*, tempo medio, saldo incerte) & Impostazioni/Backup JSON integrato
- [x] Stampa fascicolo PDF (`@media print` nero su bianco)
- [x] Sezione `#/teoria` + `TheoryDrawer` predisposta (pronta per schede `content/theory/L01..L15.md` dalle slide in `Lezioni/`)
- [x] Sezione `#/esercizi` predisposta (vuota in attesa dei PDF in `Esami/`) per la Parte 2 dello scritto

## 5. Note aggiuntive e priorità

- Fasi 1–3: migrare integralmente motore sbarramento, persistenza IndexedDB (con import automatico da vecchio `localStorage` `algo1.*`) e UI accessibile Preact preservando tutte le funzionalità esistenti (disegno alberi SVG `k(S, D)`, celle array con indici, mescolamento opzioni, pulsante «Segnala un errore»).
- Fase 4: predisporre `#/esercizi` pulita per l'aggiunta successiva degli esercizi da `Esami/`.
- Fase 5: aggiornare CI/CD GitHub Pages e rimuovere la cartella legacy `sito/`.
