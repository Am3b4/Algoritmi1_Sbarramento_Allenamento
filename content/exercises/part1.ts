import type { WrittenExercise } from '../../src/engine/written';

export const EXERCISES_PART1: readonly WrittenExercise[] = [
  {
    id: 'EX1-01',
    category: 'esercizio-1',
    topic: 'Array, scansioni lineari e spazio ausiliario costante',
    title: 'Differenza tra massimo dei prefissi e minimo dei suffissi',
    difficulty: 1,
    points: 10,
    statement:
      'Dato un array A di n interi (n ≥ 1), si vuole costruire un secondo array B di lunghezza n tale che per ogni indice i ∈ {0, …, n − 1} valga B[i] = max(A[0..i]) − min(A[i..n − 1]). Progettare un algoritmo iterativo di costo temporale Θ(n) che utilizzi spazio ausiliario Θ(1) (escludendo l’array di output B) e non effettui divisioni.',
    examples: [
      {
        input: 'A = [4, 1, 7, 2, 5]',
        output: 'B = [3, 3, 5, 5, 2]',
        note: 'Massimi prefissi [4, 4, 7, 7, 7] meno minimi suffissi [1, 1, 2, 2, 5].',
      },
      {
        input: 'A = [6, 6, 6]',
        output: 'B = [0, 0, 0]',
      },
    ],
    constraints: [
      'Complessità temporale richiesta: Θ(n).',
      'Spazio aggiuntivo ausiliario Θ(1) (escluso l’array risultato B).',
      'Non sono consentite divisioni né strutture dati lineari di appoggio.',
    ],
    hints: [
      'Calcolare per ogni i il massimo separatamente con cicli annidati costa Θ(n²): per scendere a Θ(n) servono scansioni cumulative.',
      'Puoi usare B stesso nella prima passata da sinistra verso destra per accumulare i massimi dei prefissi.',
      'Nella seconda passata da destra verso sinistra mantieni il minimo dei suffissi in una singola variabile e sottrailo da B[i].',
    ],
    staticRules: [
      {
        kind: 'has-def',
        label: 'Funzione definita con def',
        required: true,
        hint: 'Scrivi la funzione iniziando con def nome_funzione(A):',
      },
      {
        kind: 'has-comments',
        label: 'Pseudocodice commentato (#)',
        required: false,
        hint: 'Inserisci brevi commenti # per spiegare le due scansioni.',
      },
      {
        kind: 'no-division',
        label: 'Nessuna divisione (/ o //)',
        required: true,
        hint: 'L’esercizio richiede di evitare operazioni di divisione.',
      },
    ],
    quickChecks: [
      {
        id: 'EX1-01-q1',
        prompt: 'Per A = [4, 1, 7, 2, 5], quanto vale B[2]?',
        options: ['3', '4', '5', '7'],
        correctIndex: 2,
        explanation: 'max(A[0..2]) = 7 e min(A[2..4]) = 2, quindi B[2] = 7 − 2 = 5.',
      },
      {
        id: 'EX1-01-q2',
        prompt: 'Qual è la complessità della soluzione ottimale a due passate su B?',
        options: [
          'Tempo Θ(n²), spazio ausiliario Θ(1)',
          'Tempo Θ(n), spazio ausiliario Θ(n)',
          'Tempo Θ(n), spazio ausiliario Θ(1)',
          'Tempo Θ(n log n), spazio ausiliario Θ(1)',
        ],
        correctIndex: 2,
        explanation:
          'Due scansioni lineari costano Θ(n) e, riusando B per i prefissi, serve una sola variabile per il minimo dei suffissi.',
      },
    ],
    solution: {
      naiveApproach:
        'Per ogni indice i si cerca max(A[0..i]) e min(A[i..n−1]) con due cicli interni: tempo Θ(n²) e spazio Θ(1).',
      idea: 'Nella prima scansione (sinistra → destra) si memorizza in B[i] il massimo dei prefissi tramite una variabile accumulatore. Nella seconda scansione (destra → sinistra) si mantiene il minimo dei suffissi in una variabile e si aggiorna B[i] = B[i] − suff_min.',
      pseudocode: `def diff_prefissi_suffissi(A):
    n = len(A)
    # Inizializza l'array di output B
    B = [0] * n
    # Prima passata: accumula il massimo dei prefissi in B
    pref_max = A[0]
    for i in range(n):
        if A[i] > pref_max:
            pref_max = A[i]
        B[i] = pref_max
    # Seconda passata: sottrae il minimo dei suffissi
    suff_min = A[n - 1]
    for i in range(n - 1, -1, -1):
        if A[i] < suff_min:
            suff_min = A[i]
        B[i] = B[i] - suff_min
    return B`,
      complexity: 'Θ(n) — due cicli lineari disgiunti da n iterazioni a costo costante.',
      spaceComplexity:
        'Θ(1) spazio ausiliario (escluso l’array risultato B, usando solo le variabili pref_max, suff_min e l’indice i).',
    },
    rubric: [
      { id: 'r1', label: 'Pseudocodice corretto su indici e commentato', points: 4 },
      { id: 'r2', label: 'Spazio ausiliario Θ(1) ottenuto riusando B', points: 3 },
      { id: 'r3', label: 'Analisi formale corretta di tempo Θ(n) e spazio', points: 3 },
    ],
  },
  {
    id: 'EX1-02',
    category: 'esercizio-1',
    topic: 'Fusione multipla, alberi di merge e analisi parametrica',
    title: 'Unione ordinata senza duplicati di M blocchi ordinati',
    difficulty: 2,
    points: 10,
    statement:
      'Sia data una lista V contenente M sequenze già ordinate in modo crescente, ciascuna di lunghezza L. Si dispone della primitiva FondiUnici(X, Y) che, dati due array ordinati X e Y, restituisce un nuovo array ordinato con l’unione degli elementi priva di duplicati in tempo lineare nella somma delle lunghezze |X| + |Y|. Progettare un algoritmo che fondi tutte le M sequenze usando FondiUnici() con costo O(M² · L) e Ω(ML log M), privilegiando la soluzione asintoticamente migliore.',
    examples: [
      {
        input: 'V = [[1, 4, 8], [2, 4, 9], [3, 8, 10], [1, 5, 9]] (M = 4, L = 3)',
        output: '[1, 2, 3, 4, 5, 8, 9, 10]',
      },
    ],
    constraints: [
      'Usare la funzione data FondiUnici(X, Y) senza riscriverla.',
      'Scrivere lo pseudocodice commentato.',
      'Discutere il costo computazionale in funzione di M e L (evidenziando i livelli di fusione).',
    ],
    hints: [
      'Fondere una sequenza alla volta sull’accumulatore costa Θ(M²L): è dentro O(M²L) ma non ottimale.',
      'Fondi le sequenze a coppie ad albero binario: a ogni livello il numero di blocchi si dimezza e la loro lunghezza al più raddoppia.',
      'Quanti livelli servono e quanto costa ogni livello nel caso peggiore (elementi tutti distinti)?',
    ],
    staticRules: [
      {
        kind: 'has-def',
        label: 'Funzione definita con def',
        required: true,
        hint: 'Definisci la procedura principale con def ...',
      },
      {
        kind: 'has-comments',
        label: 'Pseudocodice commentato (#)',
        required: false,
        hint: 'Commenta il ciclo sui livelli e la fusione a coppie.',
      },
    ],
    quickChecks: [
      {
        id: 'EX1-02-q1',
        prompt: 'Quanto costa fondere le sequenze a coppie in forma di albero binario?',
        options: ['Θ(M · L)', 'O(M · L log M)', 'Θ(M² · L)', 'Θ(L · log M)'],
        correctIndex: 1,
        explanation:
          'Ci sono Θ(log M) livelli; a ciascun livello la somma delle lunghezze fuse è al più M · L.',
      },
      {
        id: 'EX1-02-q2',
        prompt: 'Perché il costo è Ω(ML log M) quando gli elementi sono tutti distinti?',
        options: [
          'Perché FondiUnici ordina da zero ogni blocco',
          'Perché ad ogni livello di fusione nessun duplicato viene eliminato e si copiano tutti gli ML elementi',
          'Perché il numero di livelli è M',
          'Perché ogni chiamata a FondiUnici costa L²',
        ],
        correctIndex: 1,
        explanation:
          'Senza duplicati ogni livello processa esattamente ML elementi per ⌈log₂ M⌉ livelli.',
      },
    ],
    solution: {
      naiveApproach:
        'Fondere iterativamente acc = FondiUnici(acc, V[i]) porta a costo ∑_{i=1}^{M-1} O(i·L) = O(M² · L).',
      idea: 'Si procede per livelli come in un albero binario dal basso verso l’alto: in ogni passata si fondono le sequenze adiacenti a coppie, dimezzando il numero di blocchi finché ne resta uno solo.',
      pseudocode: `def fondi_blocchi(V):
    # Caso limite: lista vuota
    if len(V) == 0:
        return []
    # Riduce progressivamente i blocchi a coppie
    while len(V) > 1:
        prossimi = []
        i = 0
        while i < len(V):
            if i == len(V) - 1:
                # Blocco dispari spaiato: passa al livello successivo
                prossimi.append(V[i])
            else:
                prossimi.append(FondiUnici(V[i], V[i + 1]))
            i += 2
        V = prossimi
    return V[0]`,
      complexity:
        'O(ML log M) nel caso generale (e Θ(ML log M) se tutti gli elementi sono distinti): ⌈log₂ M⌉ livelli ciascuno di costo O(ML).',
      spaceComplexity: 'O(ML) per memorizzare i blocchi fusi al livello corrente.',
    },
    rubric: [
      { id: 'r1', label: 'Pseudocodice corretto e commentato con fusione a coppie', points: 5 },
      { id: 'r2', label: 'Gestione corretta del blocco dispari spaiato', points: 1 },
      {
        id: 'r3',
        label: 'Analisi formale dei livelli e costo O(ML log M) / Ω(ML log M)',
        points: 4,
      },
    ],
  },
  {
    id: 'EX1-03',
    category: 'esercizio-1',
    topic: 'Ordinamento in loco (HeapSort) e scansione a due indici',
    title: 'Coppia con differenza compresa in un intervallo [d₁, d₂]',
    difficulty: 2,
    points: 10,
    statement:
      'Siano dati un array A non ordinato di n numeri interi distinti e due interi positivi d₁ e d₂ con d₁ ≤ d₂. Progettare un algoritmo iterativo con costo computazionale O(n log n) e spazio aggiuntivo Θ(1) che restituisca True se esistono due indici distinti i ≠ j tali che d₁ ≤ |A[i] − A[j]| ≤ d₂, e False altrimenti.',
    examples: [
      {
        input: 'A = [19, 4, 11, 25, 8], d₁ = 2, d₂ = 3',
        output: 'True',
        note: 'Ad esempio |11 − 8| = 3 ∈ [2, 3].',
      },
      {
        input: 'A = [19, 4, 11, 25, 8], d₁ = 1, d₂ = 2',
        output: 'False',
        note: 'Ordinato: [4, 8, 11, 19, 25]; la minima differenza fra elementi distinti è 3 > 2.',
      },
    ],
    constraints: [
      'Tempo totale richiesto: O(n log n).',
      'Spazio aggiuntivo richiesto: Θ(1) (non è ammesso Merge Sort né array ausiliari).',
      'Calcolare formalmente il costo in tempo e motivare lo spazio costante.',
    ],
    hints: [
      'Per avere costo O(n log n) in spazio Θ(1) bisogna ordinare in loco con Heap Sort (e non con Merge Sort).',
      'Su A ordinato in senso crescente, mantieni due indici sx = 0 e dx = 1 (con sx < dx).',
      'Se A[dx] − A[sx] < d₁ aumenta dx per allargare la differenza; se > d₂ aumenta sx per ridurla.',
    ],
    staticRules: [
      {
        kind: 'has-def',
        label: 'Funzione definita con def',
        required: true,
        hint: 'Definisci la funzione con def ...',
      },
      {
        kind: 'has-comments',
        label: 'Pseudocodice commentato (#)',
        required: false,
        hint: 'Commenta l’ordinamento HeapSort e l’avanzamento dei due indici.',
      },
      {
        kind: 'no-mergesort',
        label: 'Non usa Merge Sort (non è in loco)',
        required: true,
        hint: 'Merge Sort usa spazio Θ(n): usa HeapSort per restare in Θ(1).',
      },
      {
        kind: 'no-aux-array',
        label: 'Nessun array ausiliario lineare',
        required: true,
        hint: 'Evita array temporanei per rispettare lo spazio Θ(1).',
      },
    ],
    quickChecks: [
      {
        id: 'EX1-03-q1',
        prompt: 'Quale algoritmo di ordinamento garantisce O(n log n) in spazio Θ(1)?',
        options: ['Merge Sort', 'Heap Sort', 'Counting Sort', 'Insertion Sort'],
        correctIndex: 1,
        explanation:
          'Heap Sort ordina in loco in tempo O(n log n) e spazio ausiliario Θ(1), a differenza di Merge Sort (spazio Θ(n)) e Insertion Sort (tempo O(n²)).',
      },
      {
        id: 'EX1-03-q2',
        prompt:
          'Su A = [4, 8, 11, 19, 25], con sx = 0, dx = 1 e [d₁, d₂] = [2, 3], cosa succede al primo passo?',
        options: [
          'diff = 4 > 3, quindi si incrementa sx',
          'diff = 4 < 2, quindi si incrementa dx',
          'diff = 4 è nell’intervallo e restituisce True',
          'Si scambiano A[sx] e A[dx]',
        ],
        correctIndex: 0,
        explanation:
          '8 − 4 = 4 > 3 = d₂: la differenza è troppo grande, quindi si avanza sx a 1 (confrontando poi 11 − 8 = 3 ∈ [2, 3]).',
      },
    ],
    solution: {
      naiveApproach: 'Verificare tutte le n(n − 1)/2 coppie con due cicli annidati costa Θ(n²).',
      idea: 'Si ordina A in loco con HeapSort in tempo O(n log n) e spazio Θ(1). Poi si usano due indici sx = 0 e dx = 1: finché dx < n si confronta diff = A[dx] − A[sx] con [d₁, d₂], avanzando dx se diff < d₁ oppure sx se diff > d₂.',
      pseudocode: `def coppia_differenza(A, d1, d2):
    n = len(A)
    # Ordina A in loco in O(n log n) con spazio Θ(1)
    HeapSort(A)
    sx = 0
    dx = 1
    # Scansione lineare a due indici
    while dx < n:
        if sx == dx:
            dx += 1
            continue
        diff = A[dx] - A[sx]
        if diff < d1:
            # Differenza troppo piccola: aumenta il termine maggiore
            dx += 1
        elif diff > d2:
            # Differenza troppo grande: aumenta il termine minore
            sx += 1
        else:
            return True
    return False`,
      complexity:
        'O(n log n): HeapSort richiede O(n log n), il ciclo while esegue al più 2n iterazioni (O(n)) perché a ogni passo sx oppure dx avanza.',
      spaceComplexity: 'Θ(1) — ordinamento in loco e solo due indici più una variabile temporanea.',
    },
    rubric: [
      { id: 'r1', label: 'Scelta corretta di HeapSort (escludendo MergeSort)', points: 2 },
      {
        id: 'r2',
        label: 'Logica a due indici corretta (incluso sx == dx) e commentata',
        points: 5,
      },
      { id: 'r3', label: 'Analisi formale tempo O(n log n) e spazio Θ(1)', points: 3 },
    ],
  },
  {
    id: 'EX1-04',
    category: 'esercizio-1',
    topic: 'Varianti in loco di algoritmi elementari, caso migliore e peggiore',
    title: 'Ordinamento in loco delle posizioni multiple di 3',
    difficulty: 2,
    points: 10,
    statement:
      'Sia A un array di n valori interi. Si vuole progettare un algoritmo iterativo che ordini in modo non decrescente i soli elementi che si trovano in posizione multipla di 3 (indici 0, 3, 6, 9, …), lasciando invariati nella propria posizione tutti gli altri elementi. L’algoritmo deve operare in loco utilizzando una variante dell’Insertion Sort.',
    examples: [
      {
        input: 'A = [15, 99, 7, 3, 42, 8, 10, 1, 6, 2]',
        output: 'A = [2, 99, 7, 3, 42, 8, 10, 1, 6, 15]',
        note: 'Le posizioni 0, 3, 6, 9 contengono [15, 3, 10, 2] → [2, 3, 10, 15].',
      },
    ],
    constraints: [
      'Algoritmo iterativo e strettamente in loco (vietato copiare in array ausiliari).',
      'Basato su Insertion Sort con passo 3.',
      'Analizzare caso migliore e caso peggiore sia in tempo che in spazio.',
    ],
    hints: [
      'Fai partire il ciclo esterno da i = 3 con passo 3 fino a n − 1.',
      'Salva chiave = A[i] e sposta verso destra di 3 posizioni (A[j + 3] = A[j]) gli elementi precedenti A[j] > chiave.',
      'Quando si verifica il caso migliore di Insertion Sort e qual è il suo costo?',
    ],
    staticRules: [
      {
        kind: 'has-def',
        label: 'Funzione definita con def',
        required: true,
        hint: 'Definisci la funzione con def ...',
      },
      {
        kind: 'has-comments',
        label: 'Pseudocodice commentato (#)',
        required: false,
        hint: 'Commenta l’inserimento con passo 3.',
      },
      {
        kind: 'no-aux-array',
        label: 'Nessun array ausiliario (in loco)',
        required: true,
        hint: 'Non copiare i multipli di 3 in un array separato.',
      },
    ],
    quickChecks: [
      {
        id: 'EX1-04-q1',
        prompt: 'Qual è la complessità temporale nel caso migliore e nel caso peggiore?',
        options: [
          'Migliore Θ(1), peggiore Θ(n²)',
          'Migliore Θ(n), peggiore Θ(n²)',
          'Migliore Θ(n log n), peggiore Θ(n²)',
          'Migliore Θ(n²), peggiore Θ(n²)',
        ],
        correctIndex: 1,
        explanation:
          'Se la sottosequenza agli indici 0, 3, 6, … è già ordinata, il ciclo interno non itera (Θ(n)); se è inversa esegue ∑ j ≈ Θ((n/3)²) = Θ(n²).',
      },
      {
        id: 'EX1-04-q2',
        prompt: 'Su A = [15, 99, 7, 3, 42, 8, 10], cosa diventa A al termine?',
        options: [
          '[3, 99, 7, 10, 42, 8, 15]',
          '[3, 7, 8, 10, 15, 42, 99]',
          '[15, 99, 7, 10, 42, 8, 3]',
          '[3, 42, 7, 10, 99, 8, 15]',
        ],
        correctIndex: 0,
        explanation: 'Solo gli indici 0, 3, 6 (15, 3, 10) vengono ordinati in [3, 10, 15].',
      },
    ],
    solution: {
      idea: 'Si applica Insertion Sort direttamente sulla sottosequenza degli indici multipli di 3 usando passo 3 sia per i che per j, spostando gli elementi maggiori della chiave corrente.',
      pseudocode: `def ordina_multipli_tre(A):
    n = len(A)
    # Scorre le posizioni multiple di 3 a partire da 3
    for i in range(3, n, 3):
        chiave = A[i]
        j = i - 3
        # Sposta avanti di 3 gli elementi maggiori di chiave
        while j >= 0 and A[j] > chiave:
            A[j + 3] = A[j]
            j -= 3
        A[j + 3] = chiave`,
      complexity:
        'Caso migliore (sottosequenza già ordinata): Θ(n). Caso peggiore (sottosequenza in ordine decrescente): Θ(n²), poiché si ordinano k = ⌈n/3⌉ elementi con k(k−1)/2 confronti.',
      spaceComplexity: 'Θ(1) sia nel caso migliore che nel caso peggiore (ordinamento in loco).',
    },
    rubric: [
      {
        id: 'r1',
        label: 'Pseudocodice Insertion Sort con passo 3 corretto e commentato',
        points: 5,
      },
      { id: 'r2', label: 'Rispetto del vincolo in loco (spazio Θ(1))', points: 2 },
      { id: 'r3', label: 'Analisi caso migliore Θ(n) e peggiore Θ(n²) + spazio', points: 3 },
    ],
  },
  {
    id: 'EX1-05',
    category: 'esercizio-1',
    topic: 'Partizionamento in loco a tre fasce (variante Partiziona)',
    title: 'Partizionamento a tre vie rispetto all’intervallo [p, q]',
    difficulty: 3,
    points: 10,
    statement:
      'Siano dati un array A non ordinato di n interi e due soglie intere p ≤ q. Progettare un algoritmo iterativo in loco di costo temporale Θ(n) e spazio ausiliario Θ(1) che riorganizzi gli elementi di A in tre zone consecutive: prima tutti gli elementi strettamente minori di p, poi tutti gli elementi compresi in [p, q], infine tutti gli elementi strettamente maggiori di q.',
    examples: [
      {
        input: 'A = [9, 2, 5, 1, 7, 4, 12], p = 4, q = 7',
        output: 'A = [2, 1, 5, 4, 7, 12, 9]',
        note: 'Zona < 4: [2, 1]; zona [4, 7]: [5, 4, 7]; zona > 7: [12, 9].',
      },
    ],
    constraints: [
      'Tempo lineare Θ(n) (non è consentito ordinare l’array in Θ(n log n)).',
      'Spazio ausiliario Θ(1) e algoritmo strettamente in loco.',
      'Giustificare formalmente correttezza (invariante dei tre indici) e complessità.',
    ],
    hints: [
      'Usa tre indici: sx (fine zona < p), cur (elemento da esaminare), dx (inizio zona > q).',
      'Quando scambi A[cur] con A[dx] (caso > q), non incrementare cur perché il nuovo A[cur] non è ancora stato esaminato!',
      'Quando invece scambi A[cur] con A[sx] (caso < p), puoi incrementare sia sx che cur.',
    ],
    staticRules: [
      {
        kind: 'has-def',
        label: 'Funzione definita con def',
        required: true,
        hint: 'Definisci la funzione con def ...',
      },
      {
        kind: 'has-comments',
        label: 'Pseudocodice commentato (#)',
        required: false,
        hint: 'Commenta i tre casi del ciclo while.',
      },
      {
        kind: 'no-aux-array',
        label: 'Nessun array ausiliario (in loco)',
        required: true,
        hint: 'Opera con scambi diretti su A senza allocare nuovi array.',
      },
    ],
    quickChecks: [
      {
        id: 'EX1-05-q1',
        prompt:
          'Quando A[cur] > q e si scambia A[cur] con A[dx], perché cur NON viene incrementato?',
        options: [
          'Perché A[dx] potrebbe essere < p o > q e va ancora classificato',
          'Perché dx va decrementato due volte',
          'Perché cur scorre da destra verso sinistra',
          'Per mantenere l’ordine relativo degli elementi > q',
        ],
        correctIndex: 0,
        explanation:
          'L’elemento proveniente da dx era nella zona non ancora ispezionata [cur..dx], quindi al passo successivo va esaminato lo stesso indice cur.',
      },
      {
        id: 'EX1-05-q2',
        prompt: 'Quante iterazioni al più esegue il ciclo while su un array di n elementi?',
        options: ['Θ(log n)', 'n', 'n²', 'n log n'],
        correctIndex: 1,
        explanation:
          'A ogni iterazione la distanza (dx − cur) diminuisce di 1: o cur aumenta di 1, oppure dx diminuisce di 1.',
      },
    ],
    solution: {
      naiveApproach:
        'Ordinare A in Θ(n log n) soddisfa il partizionamento ma viola il vincolo Θ(n).',
      idea: 'Si mantengono tre indici (sx, cur, dx) con l’invariante: A[0..sx−1] < p, A[sx..cur−1] ∈ [p, q], A[cur..dx] da esaminare, A[dx+1..n−1] > q.',
      pseudocode: `def partiziona_intervallo(A, p, q):
    sx = 0
    cur = 0
    dx = len(A) - 1
    # Esamina finché restano elementi in [cur..dx]
    while cur <= dx:
        if A[cur] < p:
            # Sposta nella fascia sinistra (< p)
            A[sx], A[cur] = A[cur], A[sx]
            sx += 1
            cur += 1
        elif A[cur] > q:
            # Sposta nella fascia destra (> q); cur resta fermo
            A[cur], A[dx] = A[dx], A[cur]
            dx -= 1
        else:
            # Elemento già nella fascia centrale [p, q]
            cur += 1`,
      complexity:
        'Θ(n): a ogni iterazione l’ampiezza (dx − cur + 1) cala esattamente di 1, quindi il ciclo compie esattamente n iterazioni di costo Θ(1).',
      spaceComplexity: 'Θ(1) — solo tre indici e scambi in loco.',
    },
    rubric: [
      {
        id: 'r1',
        label: 'Logica a tre indici corretta (cur fermo nello scambio con dx)',
        points: 5,
      },
      { id: 'r2', label: 'Commenti e chiarezza dell’invariante', points: 2 },
      { id: 'r3', label: 'Analisi formale tempo Θ(n) e spazio Θ(1)', points: 3 },
    ],
  },
  {
    id: 'EX1-06',
    category: 'esercizio-1',
    topic: 'Ricerca binaria, lower bound e upper bound su array ordinati',
    title: 'Conteggio degli elementi in un intervallo [a, b] su array ordinato',
    difficulty: 1,
    points: 10,
    statement:
      'Sia A un array di n interi ordinato in senso non decrescente (può contenere duplicati) e siano dati due interi a ≤ b. Progettare un algoritmo iterativo di costo temporale O(log n) e spazio ausiliario Θ(1) che restituisca il numero di elementi di A compresi nell’intervallo chiuso [a, b].',
    examples: [
      {
        input: 'A = [2, 5, 5, 8, 10, 10, 10, 14, 19], a = 5, b = 10',
        output: '6',
        note: 'Gli elementi in [5, 10] occupano gli indici da 1 a 6 inclusi.',
      },
      {
        input: 'A = [1, 3, 7, 12], a = 4, b = 6',
        output: '0',
      },
    ],
    constraints: [
      'Complessità temporale richiesta: O(log n) (vietato scorrere linearmente i duplicati).',
      'Spazio ausiliario Θ(1) e algoritmo iterativo.',
      'Motivare formalmente la correttezza dei bordi e il costo logaritmico.',
    ],
    hints: [
      'Trovare un elemento qualsiasi in [a, b] e poi allargarsi con due cicli while degrada a Θ(n) quando molti elementi cadono nell’intervallo.',
      'Usa una prima ricerca binaria (lower bound) per trovare il più piccolo indice sx tale che A[sx] ≥ a.',
      'Usa una seconda ricerca binaria (upper bound) per trovare il più piccolo indice dx tale che A[dx] > b: la risposta è dx − sx.',
    ],
    staticRules: [
      {
        kind: 'has-def',
        label: 'Funzione definita con def',
        required: true,
        hint: 'Definisci la funzione con def ...',
      },
      {
        kind: 'has-comments',
        label: 'Pseudocodice commentato (#)',
        required: false,
        hint: 'Commenta le due ricerche binarie sui limiti dell’intervallo.',
      },
      {
        kind: 'no-aux-array',
        label: 'Nessun array ausiliario lineare',
        required: true,
        hint: 'Opera in spazio Θ(1) senza creare sotto-array.',
      },
    ],
    quickChecks: [
      {
        id: 'EX1-06-q1',
        prompt: 'Per A = [1, 4, 4, 4, 9, 13, 15], a = 4, b = 10, quale valore viene restituito?',
        options: ['2', '3', '4', '5'],
        correctIndex: 2,
        explanation:
          'lower_bound(4) = 1 e upper_bound(10) = 5 (indice di 13), quindi 5 − 1 = 4 elementi (4, 4, 4, 9).',
      },
      {
        id: 'EX1-06-q2',
        prompt:
          'Perché partire da un elemento in [a, b] trovato con ricerca binaria e scorrere a destra e sinistra è errato rispetto al vincolo?',
        options: [
          'Perché non funziona se a == b',
          'Perché se tutti gli n elementi stanno in [a, b] la scansione locale costa Θ(n)',
          'Perché richiede spazio Θ(n)',
          'Perché l’array deve contenere solo valori positivi',
        ],
        correctIndex: 1,
        explanation:
          'Con molti duplicati o un intervallo ampio, espandersi linearmente attorno a un punto richiede fino a n passi, perdendo l’O(log n).',
      },
    ],
    solution: {
      naiveApproach:
        'Una scansione lineare dell’array conta gli elementi in [a, b] in Θ(n) senza sfruttare l’ordinamento.',
      idea: 'Due ricerche binarie iterative separatamente individuano il primo indice sx con A[sx] ≥ a e il primo indice dx con A[dx] > b; se a > b o sx ≥ dx il risultato è 0, altrimenti dx − sx.',
      pseudocode: `def conta_intervallo(A, a, b):
    n = len(A)
    if a > b or n == 0:
        return 0
    # Prima ricerca binaria: minimo indice con A[i] >= a
    lo, hi = 0, n
    while lo < hi:
        mid = (lo + hi) // 2
        if A[mid] < a:
            lo = mid + 1
        else:
            hi = mid
    sx = lo
    # Seconda ricerca binaria: minimo indice con A[i] > b
    lo, hi = sx, n
    while lo < hi:
        mid = (lo + hi) // 2
        if A[mid] <= b:
            lo = mid + 1
        else:
            hi = mid
    dx = lo
    return dx - sx`,
      complexity:
        'O(log n): si eseguono due ricerche binarie consecutive su un intervallo di ampiezza al più n, ciascuna di al più ⌈log₂(n + 1)⌉ iterazioni a costo Θ(1).',
      spaceComplexity: 'Θ(1) — solo variabili scalari (lo, hi, mid, sx, dx).',
    },
    rubric: [
      { id: 'r1', label: 'Due ricerche binarie iterative con invarianti corretti', points: 5 },
      { id: 'r2', label: 'Gestione dei duplicati e dei casi limite (intervallo vuoto)', points: 2 },
      { id: 'r3', label: 'Analisi tempo O(log n) e spazio Θ(1)', points: 3 },
    ],
  },
  {
    id: 'EX1-07',
    category: 'esercizio-1',
    topic: 'Counting Sort stabile con traslazione dell’intervallo (anche negativi)',
    title: 'Ordinamento lineare stabile di interi con valori negativi',
    difficulty: 2,
    points: 10,
    statement:
      'Sia A un array di n numeri interi (eventualmente anche negativi o nulli) e siano min_val e max_val rispettivamente il minimo e il massimo valore presenti in A, con k = max_val − min_val + 1. Progettare una versione del Counting Sort che ordini A in modo stabile in tempo Θ(n + k) e spazio Θ(n + k).',
    examples: [
      {
        input: 'A = [2, -3, 0, -3, 4, 0]',
        output: '[-3, -3, 0, 0, 2, 4]',
        note: 'min_val = −3, max_val = 4, k = 8: l’offset −min_val sposta −3 all’indice 0.',
      },
      {
        input: 'A = [-5, -1, -5, -2]',
        output: '[-5, -5, -2, -1]',
      },
    ],
    constraints: [
      'Complessità temporale Θ(n + k) (vietati algoritmi basati su confronti O(n log n)).',
      'Garantire la stabilità dell’ordinamento (elementi uguali mantengono l’ordine relativo iniziale).',
      'Analizzare tempo e spazio in funzione di n e k.',
    ],
    hints: [
      'Trasla ogni chiave x nell’indice x − min_val dell’array delle frequenze C di lunghezza k.',
      'Dopo le somme prefisse C[j] += C[j − 1], C[x − min_val] − 1 indica la posizione finale dell’ultima occorrenza di x.',
      'Per mantenere la stabilità, scorri A da destra verso sinistra (da n − 1 a 0) mentre popoli l’array di output B.',
    ],
    staticRules: [
      {
        kind: 'has-def',
        label: 'Funzione definita con def',
        required: true,
        hint: 'Definisci la funzione con def ...',
      },
      {
        kind: 'has-comments',
        label: 'Pseudocodice commentato (#)',
        required: false,
        hint: 'Commenta il calcolo di min/max, le somme prefisse e il riempimento da destra.',
      },
      {
        kind: 'no-division',
        label: 'Nessuna divisione (/ o //)',
        required: true,
        hint: 'Non servono divisioni nel Counting Sort.',
      },
    ],
    quickChecks: [
      {
        id: 'EX1-07-q1',
        prompt: 'Con A = [-5, -1, -5, -2], a quale indice di C viene conteggiato il valore −1?',
        options: ['0', '3', '4', '5'],
        correctIndex: 2,
        explanation: 'Con min_val = −5, l’indice è −1 − (−5) = 4 (e k = −1 − (−5) + 1 = 5).',
      },
      {
        id: 'EX1-07-q2',
        prompt: 'Perché nella fase finale si scorre A dall’indice n − 1 fino a 0?',
        options: [
          'Per evitare di calcolare min_val',
          'Per ridurre la complessità da Θ(n + k) a Θ(n)',
          'Per preservare la stabilità fra chiavi uguali',
          'Perché i numeri negativi vanno inseriti prima dei positivi',
        ],
        correctIndex: 2,
        explanation:
          'Scorrendo all’indietro, l’ultimo elemento uguale visto nell’input viene posto nell’ultima posizione disponibile della sua fascia, preservando l’ordine relativo.',
      },
    ],
    solution: {
      naiveApproach:
        'Usare un algoritmo basato su confronti (es. HeapSort/MergeSort) costa Θ(n log n) invece di Θ(n + k) quando k = O(n).',
      idea: 'Si determinano minimo m e massimo M in una scansione Θ(n), si alloca C di taglia k = M − m + 1 per contare A[i] − m, si accumulano i prefissi in C e infine si riempie B scorrendo A all’indietro.',
      pseudocode: `def counting_sort_esteso(A):
    n = len(A)
    if n == 0:
        return []
    # Trova minimo e massimo in una passata lineare
    m = A[0]
    M = A[0]
    for i in range(1, n):
        if A[i] < m:
            m = A[i]
        if A[i] > M:
            M = A[i]
    k = M - m + 1
    # Array delle frequenze traslato di -m
    C = [0] * k
    for x in A:
        C[x - m] += 1
    # Somme prefisse per ottenere le posizioni finali
    for j in range(1, k):
        C[j] += C[j - 1]
    # Riempimento da destra a sinistra per preservare la stabilità
    B = [0] * n
    for i in range(n - 1, -1, -1):
        idx = A[i] - m
        C[idx] -= 1
        B[C[idx]] = A[i]
    return B`,
      complexity:
        'Θ(n + k): ricerca di m e M in Θ(n), conteggio in Θ(n), prefissi in Θ(k), scrittura di B in Θ(n).',
      spaceComplexity: 'Θ(n + k) per l’array dei conteggi C di taglia k e l’output B di taglia n.',
    },
    rubric: [
      {
        id: 'r1',
        label: 'Traslazione corretta tramite offset (x − min_val) su k valori',
        points: 4,
      },
      { id: 'r2', label: 'Somme prefisse e ciclo inverso per garantire la stabilità', points: 3 },
      { id: 'r3', label: 'Analisi tempo e spazio Θ(n + k)', points: 3 },
    ],
  },
  {
    id: 'EX1-08',
    category: 'esercizio-1',
    topic: 'Ottimizzazione di algoritmi iterativi, scansione lineare e spazio Θ(1)',
    title: 'Sottosequenza contigua strettamente crescente più lunga',
    difficulty: 2,
    points: 10,
    statement:
      'Dato un array A di n interi, si vuole determinare la lunghezza massima di una sottosequenza contigua (sottoarray A[i..j]) i cui elementi siano strettamente crescenti (A[t] < A[t + 1] per ogni t ∈ {i, …, j − 1}). Dopo aver discusso il costo della soluzione ingenua che esplora ogni indice di partenza i, progettare un algoritmo iterativo ottimale in tempo Θ(n) e spazio ausiliario Θ(1).',
    examples: [
      {
        input: 'A = [7, 2, 5, 9, 9, 1, 4, 6, 11, 3]',
        output: '4',
        note: 'Il tratto [1, 4, 6, 11] ha lunghezza 4, maggiore di [2, 5, 9] (lunghezza 3).',
      },
      {
        input: 'A = [10, 8, 5, 2]',
        output: '1',
      },
    ],
    constraints: [
      'Complessità temporale richiesta: Θ(n) (confrontata con la soluzione quadratica).',
      'Spazio aggiuntivo Θ(1) e algoritmo iterativo.',
      'Gestire correttamente anche il caso limite di array vuoto (output 0).',
    ],
    hints: [
      'Nella soluzione ingenua, per ogni i si allunga j finché A[j − 1] < A[j], spendendo Θ(n²) se l’array è già strettamente crescente.',
      'Osserva che due tratti crescenti massimali non si intersecano mai: se il tratto si interrompe in i, nessun tratto precedente che passa per i − 1 può continuare oltre.',
      'Mantieni solo la lunghezza del tratto corrente corr e il massimo globale best in una singola scansione.',
    ],
    staticRules: [
      {
        kind: 'has-def',
        label: 'Funzione definita con def',
        required: true,
        hint: 'Definisci la funzione con def ...',
      },
      {
        kind: 'has-comments',
        label: 'Pseudocodice commentato (#)',
        required: false,
        hint: 'Commenta il caso vuoto e il reset del contatore corrente.',
      },
      {
        kind: 'no-aux-array',
        label: 'Nessun array ausiliario lineare',
        required: true,
        hint: 'Usa solo due variabili scalari (corr e best).',
      },
    ],
    quickChecks: [
      {
        id: 'EX1-08-q1',
        prompt: 'Qual è l’output dell’algoritmo per A = [3, 6, 6, 8, 12, 15, 2]?',
        options: ['2', '3', '4', '5'],
        correctIndex: 2,
        explanation:
          'Con 6 == 6 il tratto [3, 6] (lunghezza 2) si interrompe; riparte [6, 8, 12, 15] di lunghezza 4.',
      },
      {
        id: 'EX1-08-q2',
        prompt:
          'Qual è il costo nel caso peggiore dell’algoritmo ingenuo che prova ogni indice i di partenza?',
        options: ['Θ(n)', 'Θ(n log n)', 'Θ(n²)', 'Θ(2ⁿ)'],
        correctIndex: 2,
        explanation:
          'Su un array già strettamente crescente, da ogni i il ciclo interno percorre n − i passi: ∑_{i=0}^{n−1}(n − i) = Θ(n²).',
      },
    ],
    solution: {
      naiveApproach:
        'Partire da ogni indice i avanzando finché A[j − 1] < A[j] costa Θ(n²) nel caso peggiore (array strettamente crescente).',
      idea: 'I tratti massimali strettamente crescenti partizionano l’array in blocchi disgiunti: basta una sola scansione lineare che incrementa corr quando A[i] > A[i − 1] e lo azzera a 1 altrimenti, aggiornando best.',
      pseudocode: `def max_tratto_crescente(A):
    n = len(A)
    if n == 0:
        return 0
    # Lunghezza del tratto corrente e massimo globale
    corr = 1
    best = 1
    for i in range(1, n):
        if A[i] > A[i - 1]:
            corr += 1
            if corr > best:
                best = corr
        else:
            # Fine del tratto crescente: riparte dall'elemento corrente
            corr = 1
    return best`,
      complexity: 'Θ(n) — singolo ciclo for da 1 a n − 1 con operazioni O(1) a ogni passo.',
      spaceComplexity: 'Θ(1) — usa solo le variabili n, corr, best e i.',
    },
    rubric: [
      {
        id: 'r1',
        label: 'Analisi dell’approccio ingenuo e giustificazione della partizione lineare',
        points: 3,
      },
      { id: 'r2', label: 'Pseudocodice lineare in Θ(n) con caso limite A vuoto', points: 4 },
      { id: 'r3', label: 'Analisi formale tempo Θ(n) e spazio Θ(1)', points: 3 },
    ],
  },
  {
    id: 'EX1-09',
    category: 'esercizio-1',
    topic: 'Min-Heap, costruzione bottom-up BuildMinHeap ed estrazione di k minimi',
    title: 'Estrazione dei k elementi minimi tramite Min-Heap',
    difficulty: 2,
    points: 10,
    statement:
      'Dato un array A non ordinato di n interi e un intero 0 ≤ k ≤ n, progettare un algoritmo basato su Min-Heap che restituisca la lista dei k elementi più piccoli di A in ordine non decrescente con costo temporale O(n + k log n). Scrivere esplicitamente anche la procedura di ripristino verso il basso (heapify / scendi) su array 0-indexed.',
    examples: [
      {
        input: 'A = [18, 7, 25, 3, 14, 9, 11], k = 3',
        output: '[3, 7, 9]',
        note: 'Dopo BuildMinHeap in Θ(n), si eseguono 3 estrazioni del minimo in O(log n) ciascuna.',
      },
      {
        input: 'A = [40, 12, 12, 5, 28], k = 2',
        output: '[5, 12]',
      },
    ],
    constraints: [
      'Complessità richiesta: O(n + k log n) (non è consentito ordinare tutto A quando k è piccolo, né inserire un elemento alla volta dall’alto in Θ(n log n)).',
      'Implementare esplicitamente la funzione scendi(A, i, size) in indicizzazione 0-based.',
      'Giustificare separatamente il costo Θ(n) della costruzione e O(k log n) delle k estrazioni.',
    ],
    hints: [
      'In indicizzazione 0-based i figli del nodo i si trovano in 2i + 1 e 2i + 2; l’ultimo nodo interno è (n // 2) − 1.',
      'Costruisci il Min-Heap dal basso verso l’alto chiamando scendi da (n // 2) − 1 fino a 0: ciò costa Θ(n), non Θ(n log n).',
      'Per ciascuna delle k estrazioni salva A[0], porta l’ultimo elemento A[size − 1] in radice, riduci size di 1 e richiama scendi(A, 0, size).',
    ],
    staticRules: [
      {
        kind: 'has-def',
        label: 'Funzione definita con def',
        required: true,
        hint: 'Definisci sia scendi sia la funzione principale con def ...',
      },
      {
        kind: 'has-comments',
        label: 'Pseudocodice commentato (#)',
        required: false,
        hint: 'Commenta BuildMinHeap bottom-up e le k estrazioni.',
      },
      {
        kind: 'no-mergesort',
        label: 'Non ordina tramite MergeSort',
        required: true,
        hint: 'Usa Min-Heap invece di ordinare tutto l’array.',
      },
    ],
    quickChecks: [
      {
        id: 'EX1-09-q1',
        prompt:
          'Con array 0-indexed di lunghezza n = 11, qual è l’indice dell’ultimo nodo interno da cui parte BuildMinHeap?',
        options: ['3', '4', '5', '6'],
        correctIndex: 1,
        explanation:
          'L’ultimo nodo ha indice 10; suo padre (e quindi ultimo nodo interno) è (10 − 1) // 2 = (11 // 2) − 1 = 4 (figli 9 e 10).',
      },
      {
        id: 'EX1-09-q2',
        prompt: 'Qual è la complessità asintotica della costruzione bottom-up di un Min-Heap?',
        options: ['Θ(log n)', 'Θ(n)', 'Θ(n log n)', 'Θ(n²)'],
        correctIndex: 1,
        explanation:
          'La somma sulle altezze h ∈ [0, ⌊log₂ n⌋] di ⌈n / 2^{h+1}⌉ · O(h) converge a Θ(n).',
      },
    ],
    solution: {
      naiveApproach:
        'Ordinare tutto l’array costa Θ(n log n); inserire gli n elementi in un heap vuoto uno per volta costa pure O(n log n) invece di O(n + k log n).',
      idea: 'Si trasforma A in Min-Heap sul posto dal basso verso l’alto (Θ(n)), poi si eseguono k estrazioni del minimo ripristinando la proprietà di heap con scendi in O(log n) ciascuna.',
      pseudocode: `def scendi(A, i, size):
    # Ripristina il Min-Heap verso il basso dal nodo i
    while True:
        sx = 2 * i + 1
        dx = 2 * i + 2
        piccolo = i
        if sx < size and A[sx] < A[piccolo]:
            piccolo = sx
        if dx < size and A[dx] < A[piccolo]:
            piccolo = dx
        if piccolo == i:
            break
        A[i], A[piccolo] = A[piccolo], A[i]
        i = piccolo

def k_minimi_heap(A, k):
    n = len(A)
    # BuildMinHeap bottom-up: parte dall'ultimo nodo interno
    for i in range(n // 2 - 1, -1, -1):
        scendi(A, i, n)
    ris = []
    size = n
    # Estrae i k minimi successivi
    for _ in range(min(k, n)):
        ris.append(A[0])
        size -= 1
        A[0] = A[size]
        scendi(A, 0, size)
    return ris`,
      complexity:
        'O(n + k log n): BuildMinHeap richiede Θ(n) e ciascuna delle k estrazioni chiama scendi una volta al costo O(log n).',
      spaceComplexity: 'Θ(1) spazio ausiliario di lavoro (escluso l’array risultato di taglia k).',
    },
    rubric: [
      { id: 'r1', label: 'Procedura scendi iterativa corretta su indici 0-based', points: 3 },
      { id: 'r2', label: 'BuildMinHeap bottom-up da n//2 − 1 e k estrazioni corrette', points: 4 },
      { id: 'r3', label: 'Dimostrazione O(n + k log n) e distinzione da Θ(n log n)', points: 3 },
    ],
  },
  {
    id: 'EX1-10',
    category: 'esercizio-1',
    topic: 'Liste concatenate semplici, manipolazione in-place di puntatori',
    title: 'Separazione in loco di una lista in posizioni pari e dispari',
    difficulty: 3,
    points: 10,
    statement:
      'Data la testa r di una lista concatenata semplice (record con campi chiave e next), progettare un algoritmo iterativo che separi i nodi della lista di partenza in due nuove liste: la prima contenente i nodi in posizione pari (indici 0, 2, 4, …) e la seconda i nodi in posizione dispari (indici 1, 3, 5, …), restituendo la coppia (testa_pari, testa_dispari). È vietato allocare nuovi nodi e la complessità deve essere O(n) in tempo e Θ(1) in spazio.',
    examples: [
      {
        input: 'L = 10 → 20 → 30 → 40 → 50',
        output: '(10 → 30 → 50,  20 → 40)',
        note: 'Posizioni 0, 2, 4 nella lista pari; posizioni 1, 3 in quella dispari.',
      },
      {
        input: 'L = 7',
        output: '(7,  None)',
      },
    ],
    constraints: [
      'Algoritmo iterativo, senza creare nuovi nodi né strutture di appoggio.',
      'Complessità temporale O(n) e spaziale Θ(1).',
      'Chiudere correttamente con None la coda di entrambe le liste risultanti.',
    ],
    hints: [
      'Se L è vuota o ha un solo nodo, puoi restituire subito (r, None).',
      'Inizializza testa_p = r, testa_d = r.next e due puntatori correnti p = testa_p, d = testa_d.',
      'Finché d is not None and d.next is not None, collega p.next = d.next, avanza p, poi collega d.next = p.next e avanza d.',
    ],
    staticRules: [
      {
        kind: 'has-def',
        label: 'Funzione definita con def',
        required: true,
        hint: 'Definisci la funzione con def ...',
      },
      {
        kind: 'has-comments',
        label: 'Pseudocodice commentato (#)',
        required: false,
        hint: 'Commenta l’inizializzazione delle due liste e l’aggiornamento dei puntatori.',
      },
      {
        kind: 'no-new-node',
        label: 'Nessun nuovo nodo allocato',
        required: true,
        hint: 'Riusa i nodi originali ricollegando solo i campi next.',
      },
      {
        kind: 'no-aux-array',
        label: 'Nessun array ausiliario',
        required: true,
        hint: 'Opera direttamente sui puntatori in spazio Θ(1).',
      },
    ],
    quickChecks: [
      {
        id: 'EX1-10-q1',
        prompt: 'Data la lista 4 → 9 → 1 → 6 → 8 → 2, quali liste vengono restituite?',
        options: [
          '(4 → 1 → 8,  9 → 6 → 2)',
          '(9 → 6 → 2,  4 → 1 → 8)',
          '(4 → 6 → 8,  9 → 1 → 2)',
          '(4 → 9 → 1,  6 → 8 → 2)',
        ],
        correctIndex: 0,
        explanation:
          'Indici 0, 2, 4 corrispondono a 4, 1, 8; indici 1, 3, 5 corrispondono a 9, 6, 2.',
      },
      {
        id: 'EX1-10-q2',
        prompt:
          'Su una lista di lunghezza dispari (es. 10 → 20 → 30), perché è fondamentale chiudere d.next = None (o gestirlo nel passo d.next = p.next)?',
        options: [
          'Perché altrimenti il nodo 20 continuerebbe a puntare a 30 condividendo la coda con la lista pari',
          'Perché altrimenti la lista diventa circolare su 10',
          'Perché il linguaggio non permette liste di lunghezza diversa',
          'Per evitare la ricorsione di coda',
        ],
        correctIndex: 0,
        explanation:
          'Quando p avanza su 30, p.next è None quindi d.next = p.next imposta esattamente 20.next = None, staccando la coda della lista dispari.',
      },
    ],
    solution: {
      idea: 'Si mantengono le teste e le code correnti delle due sottoliste (p per gli indici pari, d per quelli dispari). A ogni iterazione p salta oltre d verso d.next, avanza, e d salta oltre il nuovo p verso p.next, terminando automaticamente entrambe le code su None.',
      pseudocode: `def separa_pari_dispari(r):
    # Lista vuota o con un solo elemento
    if r is None or r.next is None:
        return r, None
    testa_p = r
    testa_d = r.next
    p = testa_p
    d = testa_d
    # Alterna il ricollegamento in una sola scansione
    while d is not None and d.next is not None:
        p.next = d.next
        p = p.next
        d.next = p.next
        d = d.next
    # Chiude l'ultimo nodo della lista pari (se d e' None, p.next e' gia' None)
    p.next = None
    return testa_p, testa_d`,
      complexity: 'Θ(n) — ogni nodo della lista viene attraversato esattamente una volta.',
      spaceComplexity: 'Θ(1) — usa solo quattro puntatori ausiliari (testa_p, testa_d, p, d).',
    },
    rubric: [
      { id: 'r1', label: 'Ricollegamento in loco corretto senza allocazione di nodi', points: 5 },
      {
        id: 'r2',
        label: 'Chiusura corretta delle code su lunghezze pari, dispari e n ≤ 1',
        points: 2,
      },
      { id: 'r3', label: 'Analisi formale tempo Θ(n) e spazio Θ(1)', points: 3 },
    ],
  },
];
