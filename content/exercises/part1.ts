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
];
