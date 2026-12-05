import type { WrittenExercise } from '../../src/engine/written';

export const EXERCISES_PART2: readonly WrittenExercise[] = [
  {
    id: 'EX2-01',
    category: 'esercizio-2',
    topic: 'Alberi binari completi, visita post-order e metodo iterativo',
    title: 'Nodi interni con chiave maggiore della somma dei due figli',
    difficulty: 1,
    points: 10,
    statement:
      'Sia dato un albero binario completo memorizzato tramite record e puntatori: ogni nodo contiene un campo chiave (intero) e i puntatori fsin ed fdes ai figli sinistro e destro. Scrivere un algoritmo ricorsivo che, ricevuto il puntatore r alla radice, restituisca il numero di nodi dell’albero che hanno esattamente due figli e la cui chiave è strettamente maggiore della somma delle chiavi dei due figli. Non usare variabili globali né creare nuovi nodi.',
    examples: [
      {
        input: 'Albero A (completo su 7 nodi)',
        output: '2',
        note: 'Soddisfano la proprietà la radice 20 (> 8+9) e il nodo 8 (> 3+2); il nodo 9 ha 9 = 4+5.',
      },
      {
        input: 'Albero B (completo su 7 nodi)',
        output: '1',
        note: 'Solo il nodo 4 (> 1+2) soddisfa la condizione.',
      },
    ],
    trees: [
      {
        label: 'Albero A',
        notation: '20(8(3, 2), 9(4, 5))',
        expected: '2',
      },
      {
        label: 'Albero B',
        notation: '12(10(6, 7), 4(1, 2))',
        expected: '1',
      },
    ],
    constraints: [
      'Algoritmo ricorsivo, senza variabili globali né allocazione di nuovi nodi.',
      'Scrivere e giustificare l’equazione di ricorrenza.',
      'Risolvere l’equazione di ricorrenza esplicitamente con il metodo iterativo.',
    ],
    hints: [
      'Esegui una visita in post-order: somma i conteggi provenienti dal sottoalbero sinistro e destro.',
      'Controlla poi che r.fsin e r.fdes non siano None e che r.chiave > r.fsin.chiave + r.fdes.chiave.',
      'Poiché l’albero è completo, ciascuno dei due sottoalberi ha circa n/2 nodi: T(n) = 2T(n/2) + Θ(1).',
    ],
    staticRules: [
      {
        kind: 'has-def',
        label: 'Funzione definita con def',
        required: true,
        hint: 'Definisci la funzione ricorsiva con def ...',
      },
      {
        kind: 'has-comments',
        label: 'Pseudocodice commentato (#)',
        required: false,
        hint: 'Commenta caso base, chiamate ricorsive e verifica del nodo.',
      },
      {
        kind: 'no-global',
        label: 'Nessuna variabile globale',
        required: true,
        hint: 'Rimuovi global e restituisci il conteggio tramite return.',
      },
      {
        kind: 'no-new-node',
        label: 'Nessun nuovo nodo allocato',
        required: true,
        hint: 'Non creare nuovi nodi durante la visita.',
      },
      {
        kind: 'is-recursive',
        label: 'Chiama sé stessa ricorsivamente',
        required: true,
        hint: 'La funzione deve invocare sé stessa su r.fsin e r.fdes.',
      },
      {
        kind: 'has-base-case',
        label: 'Gestisce il caso base (r is None)',
        required: true,
        hint: 'Gestisci r is None restituendo 0.',
      },
    ],
    quickChecks: [
      {
        id: 'EX2-01-q1',
        prompt: 'Quale valore restituisce l’algoritmo sull’Albero A = 20(8(3, 2), 9(4, 5))?',
        options: ['1', '2', '3', '4'],
        correctIndex: 1,
        explanation: '20 > 8 + 9 (sì), 8 > 3 + 2 (sì), 9 > 4 + 5 (no, è uguale): in tutto 2 nodi.',
      },
      {
        id: 'EX2-01-q2',
        prompt: 'Qual è l’equazione di ricorrenza sull’albero binario completo?',
        options: [
          'T(n) = T(n/2) + Θ(1)',
          'T(n) = 2T(n/2) + Θ(1)',
          'T(n) = 2T(n/2) + Θ(n)',
          'T(n) = T(n − 1) + Θ(n)',
        ],
        correctIndex: 1,
        explanation:
          'L’albero è completo (due sottoalberi di dimensione ~n/2) e il lavoro locale per nodo è Θ(1).',
      },
    ],
    solution: {
      idea: 'Visita ricorsiva in post-order: si calcola prima il conteggio nei sottoalberi sinistro e destro, si sommano, e se il nodo corrente ha entrambi i figli con chiave > somma dei figli si aggiunge 1.',
      pseudocode: `def conta_dominanti(r):
    # Caso base: sottoalbero vuoto
    if r is None:
        return 0
    # Visita ricorsiva dei due sottoalberi
    c_sin = conta_dominanti(r.fsin)
    c_des = conta_dominanti(r.fdes)
    tot = c_sin + c_des
    # Verifica la proprietà sul nodo corrente
    if r.fsin is not None and r.fdes is not None:
        if r.chiave > r.fsin.chiave + r.fdes.chiave:
            tot += 1
    return tot`,
      recurrence: 'T(n) = 2T(n/2) + c, con T(1) = d',
      recurrenceSteps:
        'Espandendo per k passi: T(n) = 2^k T(n / 2^k) + c · ∑_{i=0}^{k−1} 2^i = 2^k T(n / 2^k) + c(2^k − 1). Ponendo n / 2^k = 1, cioè k = log₂ n: T(n) = d·n + c(n − 1) = Θ(n).',
      complexity: 'Θ(n)',
      spaceComplexity: 'Θ(log n) nello stack delle chiamate ricorsive (albero completo).',
    },
    rubric: [
      { id: 'r1', label: 'Pseudocodice ricorsivo corretto, senza global e commentato', points: 5 },
      { id: 'r2', label: 'Equazione di ricorrenza giustificata correttamente', points: 2 },
      { id: 'r3', label: 'Svolgimento completo del metodo iterativo fino a Θ(n)', points: 3 },
    ],
  },
  {
    id: 'EX2-02',
    category: 'esercizio-2',
    topic: 'Alberi binari generici, post-order con ritorno multiplo',
    title: 'Verifica di albero somma-bilanciato',
    difficulty: 2,
    points: 10,
    statement:
      'Sia dato un albero binario generico (record e puntatori chiave, fsin, fdes). Un nodo si dice somma-bilanciato se è una foglia, oppure se entrambi i suoi sottoalberi hanno la stessa somma totale delle chiavi (con somma 0 per un sottoalbero vuoto) e sono a loro volta somma-bilanciati. Scrivere un algoritmo ricorsivo in tempo Θ(n) che restituisca True se l’albero è somma-bilanciato e False altrimenti, senza variabili globali né nuovi nodi.',
    examples: [
      {
        input: 'Albero Bilanciato: 7(3(1, 1), 5)',
        output: 'True',
        note: 'Le foglie sono bilanciate; per 3: 1 == 1; per 7: (3+1+1) == 5.',
      },
      {
        input: 'Albero Sbilanciato: 10(5(2, 3), 4)',
        output: 'False',
        note: 'Nel nodo 5 le somme dei figli sono 2 != 3, e nella radice 10 != 4.',
      },
    ],
    trees: [
      {
        label: 'Albero Bilanciato',
        notation: '7(3(1, 1), 5)',
        expected: 'True',
      },
      {
        label: 'Albero Sbilanciato',
        notation: '10(5(2, 3), 4)',
        expected: 'False',
      },
    ],
    constraints: [
      'Complessità temporale richiesta: Θ(n) (vietato ricalcolare la somma da capo a ogni nodo).',
      'Vietato usare variabili globali o creare nuovi nodi.',
      'Giustificare e risolvere l’equazione di ricorrenza.',
    ],
    hints: [
      'Se calcolassi la somma con una visita separata a ogni nodo, il costo diventerebbe Θ(n²) su alberi sbilanciati.',
      'Fai restituire alla visita in post-order una coppia (ok, somma_totale).',
      'Ricorda il caso foglia: una foglia è sempre somma-bilanciata con somma pari a r.chiave.',
    ],
    staticRules: [
      {
        kind: 'has-def',
        label: 'Funzione definita con def',
        required: true,
        hint: 'Definisci la funzione ricorsiva con def ...',
      },
      {
        kind: 'has-comments',
        label: 'Pseudocodice commentato (#)',
        required: false,
        hint: 'Commenta il caso vuoto, il caso foglia e il controllo di bilanciamento.',
      },
      {
        kind: 'no-global',
        label: 'Nessuna variabile globale',
        required: true,
        hint: 'Restituisci la coppia (ok, somma) senza variabili globali.',
      },
      {
        kind: 'no-new-node',
        label: 'Nessun nuovo nodo allocato',
        required: true,
        hint: 'Non creare nuovi nodi.',
      },
      {
        kind: 'is-recursive',
        label: 'Chiama sé stessa ricorsivamente',
        required: true,
        hint: 'La funzione deve richiamare sé stessa su fsin ed fdes.',
      },
      {
        kind: 'has-base-case',
        label: 'Gestisce il caso base',
        required: true,
        hint: 'Gestisci r is None e il caso foglia.',
      },
    ],
    quickChecks: [
      {
        id: 'EX2-02-q1',
        prompt: 'Cosa restituisce l’algoritmo sull’albero 10(5(2, 2), 9)?',
        options: ['True', 'False', 'Restituisce 19', 'Errore su nodo foglia'],
        correctIndex: 0,
        explanation:
          'Foglie ok; nodo 5 ha 2 == 2 (somma 5+2+2 = 9); radice 10 ha somma sinistra 9 == destra 9 → True.',
      },
      {
        id: 'EX2-02-q2',
        prompt: 'Perché restituire la coppia (ok, somma) evita il costo Θ(n²)?',
        options: [
          'Perché visita solo il sottoalbero sinistro',
          'Perché ogni nodo viene visitato una sola volta propagando la somma dal basso verso l’alto',
          'Perché usa un albero bilanciato AVL',
          'Perché memorizza le somme in una tabella hash',
        ],
        correctIndex: 1,
        explanation:
          'Ogni nodo riceve direttamente in Θ(1) le somme già calcolate dai due figli: T(n) = T(n₁) + T(n₂) + Θ(1) = Θ(n).',
      },
    ],
    solution: {
      naiveApproach:
        'Chiamare una funzione somma(r) separata dentro ogni nodo porta a T(n) = T(n−1) + Θ(n) = Θ(n²) su alberi degeneri.',
      idea: 'Visita in post-order in cui ogni nodo restituisce la coppia (bilanciato, somma). Il nodo vuoto vale (True, 0); una foglia vale (True, r.chiave); un nodo interno è valido se ok_sin e ok_des e somma_sin == somma_des.',
      pseudocode: `def verifica_somma_bil(r):
    # Albero vuoto: valido con somma 0
    if r is None:
        return True, 0
    # Caso foglia: sempre bilanciata
    if r.fsin is None and r.fdes is None:
        return True, r.chiave
    # Visita i due sottoalberi raccogliendo stato e somma
    ok_sin, s_sin = verifica_somma_bil(r.fsin)
    ok_des, s_des = verifica_somma_bil(r.fdes)
    ok = ok_sin and ok_des and (s_sin == s_des)
    return ok, s_sin + s_des + r.chiave`,
      recurrence: 'T(n) = T(n₁) + T(n₂) + Θ(1), con n₁ + n₂ = n − 1 e T(0) = Θ(1)',
      recurrenceSteps:
        'Ogni nodo effettua esattamente una chiamata ricorsiva su ciascun figlio e lavoro costante Θ(1) al ritorno: la somma su tutti gli n nodi è Θ(n).',
      complexity: 'Θ(n)',
      spaceComplexity: 'Θ(h) sullo stack di ricorsione (O(n) nel caso pessimo di albero degenere).',
    },
    rubric: [
      { id: 'r1', label: 'Visita post-order con coppia (ok, somma) senza ricalcoli', points: 5 },
      { id: 'r2', label: 'Gestione corretta di r is None e caso foglia', points: 2 },
      { id: 'r3', label: 'Equazione di ricorrenza giustificata e costo Θ(n)', points: 3 },
    ],
  },
  {
    id: 'EX2-03',
    category: 'esercizio-2',
    topic: 'Alberi binari, ricerca cammino radice-foglia, caso migliore/peggiore',
    title: 'Cammino radice-foglia strettamente crescente',
    difficulty: 2,
    points: 10,
    statement:
      'Dato un albero binario memorizzato con record e puntatori (chiave, fsin, fdes), progettare un algoritmo ricorsivo che restituisca True se e solo se esiste almeno un cammino dalla radice a una foglia lungo il quale le chiavi siano strettamente crescenti (ossia ogni figlio sul cammino ha chiave strettamente maggiore di quella del padre). Non usare variabili globali né creare nuovi nodi.',
    examples: [
      {
        input: 'Albero 1: 4(8(6, 5), 2(9, 1))',
        output: 'False',
        note: 'Da 4 a 8 cresce, ma 6 ≤ 8 e 5 ≤ 8; da 4 a 2 decresce subito.',
      },
      {
        input: 'Albero 2: 4(8(6, 5), 7(3, 12))',
        output: 'True',
        note: 'Il cammino 4 → 7 → 12 è strettamente crescente.',
      },
    ],
    trees: [
      {
        label: 'Albero 1',
        notation: '4(8(6, 5), 2(9, 1))',
        expected: 'False',
      },
      {
        label: 'Albero 2',
        notation: '4(8(6, 5), 7(3, 12))',
        expected: 'True',
      },
    ],
    constraints: [
      'Algoritmo ricorsivo senza variabili globali né nuovi nodi.',
      'Analizzare esplicitamente sia il caso migliore sia il caso peggiore.',
      'Scrivere e discutere la relazione di ricorrenza nel caso peggiore.',
    ],
    hints: [
      'Se r è una foglia (fsin e fdes entrambi None), il cammino di un nodo è banalmente crescente → True.',
      'Da un nodo interno, scendi nel figlio sinistro solo se esiste e ha chiave > r.chiave; analogamente per il destro.',
      'Quando l’algoritmo si ferma in Θ(1) (caso migliore)? Quando visita tutti i nodi (caso peggiore)?',
    ],
    staticRules: [
      {
        kind: 'has-def',
        label: 'Funzione definita con def',
        required: true,
        hint: 'Definisci la funzione ricorsiva con def ...',
      },
      {
        kind: 'has-comments',
        label: 'Pseudocodice commentato (#)',
        required: false,
        hint: 'Commenta il caso base foglia e il taglio sui figli non crescenti.',
      },
      {
        kind: 'no-global',
        label: 'Nessuna variabile globale',
        required: true,
        hint: 'Evita global.',
      },
      {
        kind: 'no-new-node',
        label: 'Nessun nuovo nodo allocato',
        required: true,
        hint: 'Non allocare nuovi nodi.',
      },
      {
        kind: 'is-recursive',
        label: 'Chiama sé stessa ricorsivamente',
        required: true,
        hint: 'Effettua chiamate ricorsive sui figli che rispettano la crescenza.',
      },
      {
        kind: 'has-base-case',
        label: 'Gestisce il caso base',
        required: true,
        hint: 'Gestisci r is None e il caso foglia.',
      },
    ],
    quickChecks: [
      {
        id: 'EX2-03-q1',
        prompt: 'Sull’albero 10(5(20, 30), 8(15, 25)), qual è il costo di esecuzione?',
        options: ['Θ(1)', 'Θ(log n)', 'Θ(n)', 'Θ(n²)'],
        correctIndex: 0,
        explanation:
          'Entrambi i figli della radice (5 e 8) sono ≤ 10: nessuna chiamata ricorsiva parte e l’algoritmo termina in Θ(1).',
      },
      {
        id: 'EX2-03-q2',
        prompt: 'Quando si verifica il caso peggiore Θ(n)?',
        options: [
          'Quando tutte le chiavi scendono sempre verso destra',
          'Quando ogni arco interno è crescente fino al penultimo livello, ma nessuna foglia rispetta la crescenza',
          'Quando la radice ha chiave 0',
          'Quando l’albero è pieno con chiavi decrescenti dalla radice',
        ],
        correctIndex: 1,
        explanation:
          'Se fino alle foglie tutte le chiavi crescono ma tutte le foglie hanno chiave ≤ del padre, l’algoritmo visita ogni nodo interno prima di rispondere False.',
      },
    ],
    solution: {
      idea: 'Visita ricorsiva in pre-order con potatura: da r si prosegue su fsin solo se esiste e r.fsin.chiave > r.chiave, e analogamente su fdes. Se si raggiunge una foglia si restituisce True.',
      pseudocode: `def cammino_crescente(r):
    # Albero vuoto: nessun cammino
    if r is None:
        return False
    # Arrivati a una foglia: il cammino è valido
    if r.fsin is None and r.fdes is None:
        return True
    # Esplora il figlio sinistro solo se strettamente maggiore
    if r.fsin is not None and r.fsin.chiave > r.chiave:
        if cammino_crescente(r.fsin):
            return True
    # Esplora il figlio destro solo se strettamente maggiore
    if r.fdes is not None and r.fdes.chiave > r.chiave:
        if cammino_crescente(r.fdes):
            return True
    return False`,
      recurrence: 'Caso peggiore: T(n) = T(k) + T(n − k − 1) + Θ(1), T(1) = Θ(1)',
      recurrenceSteps:
        'Caso migliore Θ(1) (entrambi i figli della radice hanno chiave ≤ radice). Caso peggiore Θ(n) (visita completa di tutti gli n nodi).',
      complexity: 'Migliore Θ(1), peggiore Θ(n)',
      spaceComplexity: 'Migliore Θ(1), peggiore Θ(h) ≤ Θ(n).',
    },
    rubric: [
      { id: 'r1', label: 'Pseudocodice pre-order corretto con potatura e commenti', points: 5 },
      { id: 'r2', label: 'Distinzione corretta tra caso migliore Θ(1) e peggiore Θ(n)', points: 3 },
      { id: 'r3', label: 'Equazione di ricorrenza nel caso peggiore ben giustificata', points: 2 },
    ],
  },
  {
    id: 'EX2-04',
    category: 'esercizio-2',
    topic: 'Liste concatenate ordinate, ricorsione in-place su due liste',
    title: 'Differenza ricorsiva L1 \\ L2 tra due liste concatenate ordinate',
    difficulty: 3,
    points: 10,
    statement:
      'Siano date due liste concatenate semplici (record con chiave intera e puntatore next, None in coda) con valori distinti e ordinati in modo crescente dentro ciascuna lista. Scrivere un algoritmo ricorsivo che, ricevute le teste p1 e p2, elimini da p1 tutti i nodi la cui chiave compare anche in p2 (lasciando intatta p2) e restituisca la nuova testa di p1. Non usare variabili globali, non creare nuovi nodi e garantire tempo O(n + m).',
    examples: [
      {
        input: 'L1 = 2 → 5 → 8 → 11,  L2 = 1 → 5 → 7 → 11 → 15',
        output: 'L1 = 2 → 8',
        note: 'I nodi con chiave 5 e 11 vengono scollegati da L1; L2 resta invariata.',
      },
    ],
    constraints: [
      'Algoritmo ricorsivo, senza variabili globali né allocazione di nuovi nodi.',
      'Complessità temporale richiesta: O(n + m) (dove n = |L1|, m = |L2|).',
      'Scrivere e discutere la relazione di ricorrenza.',
    ],
    hints: [
      'Se p1 è None o p2 è None, nessun altro elemento di p1 può trovarsi in p2: restituisci p1.',
      'Se p1.chiave < p2.chiave, p1 non è in p2: conserva p1 e collega p1.next = diff_liste(p1.next, p2).',
      'Se p1.chiave == p2.chiave, escludi p1 restituendo diff_liste(p1.next, p2.next).',
    ],
    staticRules: [
      {
        kind: 'has-def',
        label: 'Funzione definita con def',
        required: true,
        hint: 'Definisci la funzione ricorsiva con def ...',
      },
      {
        kind: 'has-comments',
        label: 'Pseudocodice commentato (#)',
        required: false,
        hint: 'Commenta i tre casi del confronto fra chiavi.',
      },
      {
        kind: 'no-global',
        label: 'Nessuna variabile globale',
        required: true,
        hint: 'Non usare global.',
      },
      {
        kind: 'no-new-node',
        label: 'Nessun nuovo nodo allocato',
        required: true,
        hint: 'Riutilizza e ricollega i nodi esistenti di p1.',
      },
      {
        kind: 'is-recursive',
        label: 'Chiama sé stessa ricorsivamente',
        required: true,
        hint: 'Avanza ricorsivamente su p1.next e/o p2.next.',
      },
      {
        kind: 'has-base-case',
        label: 'Gestisce i casi base',
        required: true,
        hint: 'Controlla p1 is None or p2 is None.',
      },
    ],
    quickChecks: [
      {
        id: 'EX2-04-q1',
        prompt: 'Cosa restituisce l’algoritmo per L1 = 3 → 6 → 9 e L2 = 2 → 3 → 9?',
        options: ['3 → 9', '6', '2 → 6', 'Lista vuota'],
        correctIndex: 1,
        explanation: 'Vengono rimossi 3 e 9 presenti in L2, quindi resta il solo nodo 6.',
      },
      {
        id: 'EX2-04-q2',
        prompt: 'Perché la complessità è O(n + m) e non O(n · m)?',
        options: [
          'Perché L1 viene prima ordinata con HeapSort',
          'Perché a ogni chiamata ricorsiva almeno uno dei due puntatori p1 o p2 avanza di una posizione',
          'Perché si arresta sempre dopo min(n, m) passi',
          'Perché usa una tabella hash interna',
        ],
        correctIndex: 1,
        explanation:
          'La somma (n + m) dei nodi rimanenti cala di almeno 1 a ogni chiamata: ci sono al più n + m chiamate da Θ(1).',
      },
    ],
    solution: {
      idea: 'Sfruttando l’ordinamento crescente, si confrontano ricorsivamente p1.chiave e p2.chiave: se p1 < p2 si mantiene p1 e si prosegue su p1.next; se p1 > p2 si avanza su p2.next; se uguali si scarta p1 avanzando entrambe.',
      pseudocode: `def diff_liste(p1, p2):
    # Caso base: una lista è terminata, i nodi restanti di p1 restano validi
    if p1 is None or p2 is None:
        return p1
    if p1.chiave < p2.chiave:
        # p1.chiave non compare in p2: conserva il nodo
        p1.next = diff_liste(p1.next, p2)
        return p1
    if p1.chiave > p2.chiave:
        # Avanza nella seconda lista senza modificare p1
        return diff_liste(p1, p2.next)
    # Chiavi uguali: elimina p1 saltando al successivo
    return diff_liste(p1.next, p2.next)`,
      recurrence:
        'T(n, m) ≤ max(T(n − 1, m), T(n, m − 1), T(n − 1, m − 1)) + Θ(1), con T(0, m) = T(n, 0) = Θ(1)',
      recurrenceSteps:
        'Indicando con s = n + m il numero totale di nodi residui, s diminuisce di almeno 1 a ogni chiamata: al più n + m chiamate a costo Θ(1), quindi O(n + m).',
      complexity: 'O(n + m)',
      spaceComplexity: 'O(n + m) sullo stack delle chiamate ricorsive.',
    },
    rubric: [
      { id: 'r1', label: 'Pseudocodice ricorsivo in-place corretto e commentato', points: 5 },
      { id: 'r2', label: 'Nessun nuovo nodo, nessuna globale e L2 intatta', points: 2 },
      { id: 'r3', label: 'Equazione di ricorrenza e giustificazione O(n + m)', points: 3 },
    ],
  },
  {
    id: 'EX2-05',
    category: 'esercizio-2',
    topic: 'Liste concatenate, ricorsione in post-order con accumulo al ritorno',
    title: 'Rimozione ricorsiva dei nodi superati da una chiave successiva',
    difficulty: 3,
    points: 10,
    statement:
      'Data una lista concatenata semplice memorizzata con record e puntatori (chiave intera e puntatore next), scrivere un algoritmo ricorsivo che elimini dalla lista ogni nodo per cui esista almeno un nodo successivo con chiave strettamente maggiore, restituendo la testa modificata (insieme eventualmente alle informazioni utili). Non usare variabili globali né creare nuovi nodi; scrivere l’equazione di ricorrenza e risolverla col metodo iterativo.',
    examples: [
      {
        input: 'L = 4 → 9 → 3 → 7 → 2',
        output: '9 → 7 → 2',
        note: '4 è superato da 9, e 3 è superato da 7; restano 9, 7, 2.',
      },
      {
        input: 'L = 1 → 2 → 3 → 4',
        output: '4',
      },
    ],
    constraints: [
      'Algoritmo ricorsivo senza variabili globali né nuovi nodi.',
      'Complessità temporale Θ(n) (una sola passata ricorsiva).',
      'Risolvere la ricorrenza con il metodo iterativo.',
    ],
    hints: [
      'Scorrere da sinistra verso destra non basta per sapere se c’è un valore maggiore più avanti: serve il ritorno dalla ricorsione (post-order).',
      'Fai restituire alla funzione la coppia (nuova_testa, max_suffisso).',
      'Confronta r.chiave con max_suffisso: se r.chiave < max_suffisso scarta r, altrimenti collega r.next = nuova_testa e aggiorna il massimo.',
    ],
    staticRules: [
      {
        kind: 'has-def',
        label: 'Funzione definita con def',
        required: true,
        hint: 'Definisci la funzione ricorsiva con def ...',
      },
      {
        kind: 'has-comments',
        label: 'Pseudocodice commentato (#)',
        required: false,
        hint: 'Commenta il caso base sull’ultimo nodo e la propagazione di max_dx.',
      },
      {
        kind: 'no-global',
        label: 'Nessuna variabile globale',
        required: true,
        hint: 'Propaga il massimo tramite il valore di ritorno.',
      },
      {
        kind: 'no-new-node',
        label: 'Nessun nuovo nodo allocato',
        required: true,
        hint: 'Modifica solo i puntatori next esistenti.',
      },
      {
        kind: 'is-recursive',
        label: 'Chiama sé stessa ricorsivamente',
        required: true,
        hint: 'Richiama sé stessa su r.next.',
      },
      {
        kind: 'has-base-case',
        label: 'Gestisce i casi base',
        required: true,
        hint: 'Gestisci r is None e r.next is None.',
      },
    ],
    quickChecks: [
      {
        id: 'EX2-05-q1',
        prompt: 'Cosa rimane della lista 5 → 12 → 8 → 10 → 4?',
        options: ['12 → 10 → 4', '12 → 8 → 4', '5 → 12 → 10', '12'],
        correctIndex: 0,
        explanation:
          'Da destra: 4 resta (max 4); 10 ≥ 4 resta (max 10); 8 < 10 rimosso; 12 ≥ 10 resta (max 12); 5 < 12 rimosso.',
      },
      {
        id: 'EX2-05-q2',
        prompt: 'Quale ricorrenza descrive il costo dell’algoritmo?',
        options: [
          'T(n) = 2T(n/2) + Θ(1)',
          'T(n) = T(n − 1) + Θ(1)',
          'T(n) = T(n − 1) + Θ(n)',
          'T(n) = T(n/2) + Θ(n)',
        ],
        correctIndex: 1,
        explanation:
          'Ogni chiamata elabora un nodo e fa una sola chiamata ricorsiva su n − 1 nodi con lavoro costante Θ(1).',
      },
    ],
    solution: {
      naiveApproach: 'Per ogni nodo cercare il massimo nel resto della lista costa Θ(n²).',
      idea: 'In post-order sul suffisso r.next, la chiamata ricorsiva restituisce (testa_suffisso, max_suffisso). Al ritorno si confronta r.chiave con max_suffisso in Θ(1): se minore il nodo r viene saltato, altrimenti si ricollega r.next = testa_suffisso e r.chiave diventa il nuovo massimo.',
      pseudocode: `def rimuovi_superati(r):
    # Lista vuota
    if r is None:
        return None, 0
    # Caso base ultimo nodo: non ha successori
    if r.next is None:
        return r, r.chiave
    # Risolvi sul suffisso e ricevi testa e massimo
    succ, max_dx = rimuovi_superati(r.next)
    if r.chiave < max_dx:
        # Esiste un nodo successivo maggiore: elimina r
        return succ, max_dx
    # Mantieni r e aggiornane il puntatore next
    r.next = succ
    return r, r.chiave`,
      recurrence: 'T(n) = T(n − 1) + c, con T(1) = d',
      recurrenceSteps:
        'Metodo iterativo: T(n) = T(n − k) + k·c. Ponendo n − k = 1, ossia k = n − 1: T(n) = d + (n − 1)c = Θ(n).',
      complexity: 'Θ(n)',
      spaceComplexity: 'Θ(n) sullo stack di ricorsione.',
    },
    rubric: [
      { id: 'r1', label: 'Ricorsione post-order con ritorno (testa, max) e commenti', points: 5 },
      { id: 'r2', label: 'Gestione corretta di lista vuota e ultimo nodo', points: 2 },
      {
        id: 'r3',
        label: 'Ricorrenza T(n) = T(n−1) + Θ(1) risolta col metodo iterativo',
        points: 3,
      },
    ],
  },
  {
    id: 'EX2-06',
    category: 'esercizio-2',
    topic: 'Alberi binari di ricerca (BST), propagazione dei limiti e analisi di complessità',
    title: 'Verifica ricorsiva della proprietà di Albero Binario di Ricerca',
    difficulty: 2,
    points: 10,
    statement:
      'Dato un albero binario memorizzato tramite record e puntatori (chiave intera, fsin, fdes), progettare un algoritmo ricorsivo che verifichi se l’albero soddisfa la proprietà di Albero Binario di Ricerca (BST) con chiavi strettamente distinte: per ogni nodo con chiave x, tutte le chiavi del sottoalbero sinistro devono essere strettamente minori di x e tutte quelle del sottoalbero destro strettamente maggiori di x. Non usare variabili globali né allocare nuovi nodi.',
    examples: [
      {
        input: 'Albero BST valido: 15(8(3, 12), 24(19, 30))',
        output: 'True',
        note: 'Ogni nodo rispetta l’intervallo imposto dai propri antenati.',
      },
      {
        input: 'Albero non BST: 15(8(3, 17), 24(19, 30))',
        output: 'False',
        note: 'Il nodo 17 è > 8, ma si trova nel sottoalbero sinistro della radice 15 (17 ≥ 15).',
      },
    ],
    trees: [
      {
        label: 'Albero BST valido',
        notation: '15(8(3, 12), 24(19, 30))',
        expected: 'True',
      },
      {
        label: 'Violazione su antenato',
        notation: '15(8(3, 17), 24(19, 30))',
        expected: 'False',
      },
    ],
    constraints: [
      'Algoritmo ricorsivo, senza variabili globali né strutture ausiliarie lineari (es. lista in-order).',
      'Complessità temporale Θ(n) nel caso peggiore e Θ(1) nel caso migliore.',
      'Scrivere e discutere la relazione di ricorrenza nel caso peggiore.',
    ],
    hints: [
      'Controllare solo r.fsin.chiave < r.chiave < r.fdes.chiave non basta: il nodo 17 nell’esempio 2 rispetta il padre 8 ma viola l’antenato 15.',
      'Passa nei parametri ricorsivi l’intervallo aperto ammissibile (lim_inf, lim_sup), inizializzato a (None, None).',
      'Scendendo a sinistra si restringe lim_sup = r.chiave; scendendo a destra si restringe lim_inf = r.chiave.',
    ],
    staticRules: [
      {
        kind: 'has-def',
        label: 'Funzione definita con def',
        required: true,
        hint: 'Definisci la funzione ricorsiva con def ...',
      },
      {
        kind: 'has-comments',
        label: 'Pseudocodice commentato (#)',
        required: false,
        hint: 'Commenta il caso base e il controllo dell’intervallo (lim_inf, lim_sup).',
      },
      {
        kind: 'no-global',
        label: 'Nessuna variabile globale',
        required: true,
        hint: 'Propaghi i limiti tramite parametri invece di variabili globali.',
      },
      {
        kind: 'no-new-node',
        label: 'Nessun nuovo nodo allocato',
        required: true,
        hint: 'Non creare nuovi nodi durante la verifica.',
      },
      {
        kind: 'is-recursive',
        label: 'Chiama sé stessa ricorsivamente',
        required: true,
        hint: 'Richiama sé stessa su r.fsin e r.fdes aggiornando i limiti.',
      },
      {
        kind: 'has-base-case',
        label: 'Gestisce il caso base',
        required: true,
        hint: 'Restituisci True quando r is None.',
      },
    ],
    quickChecks: [
      {
        id: 'EX2-06-q1',
        prompt:
          'Perché un controllo locale solo sui figli diretti (fsin < r < fdes) sbaglia sull’albero 15(8(3, 17), 24(19, 30))?',
        options: [
          'Perché 8 < 17 è vero localmente, ma 17 viola il vincolo 17 < 15 imposto dalla radice',
          'Perché 19 è maggiore di 15',
          'Perché l’albero non è completo',
          'Perché mancano le foglie sul livello 3',
        ],
        correctIndex: 0,
        explanation:
          'Il confronto locale non rileva che un discendente destro di 8 (cioè 17) supera la chiave dell’antenato 15.',
      },
      {
        id: 'EX2-06-q2',
        prompt:
          'Qual è la complessità temporale della funzione ricorsiva con limiti (lim_inf, lim_sup)?',
        options: [
          'Sempre Θ(log n)',
          'Caso migliore Θ(1), caso peggiore Θ(n)',
          'Caso migliore Θ(n), caso peggiore Θ(n²)',
          'Sempre Θ(n log n)',
        ],
        correctIndex: 1,
        explanation:
          'Se una violazione si trova subito vicino alla radice termina in Θ(1); su un BST valido visita tutti gli n nodi esattamente una volta: Θ(n).',
      },
    ],
    solution: {
      naiveApproach:
        'Calcolare ogni volta max(r.fsin) e min(r.fdes) a ogni nodo costa Θ(n²) su alberi sbilanciati; salvare la visita in-order in un array usa spazio Θ(n).',
      idea: 'Visita ricorsiva in pre-order che trasmette verso il basso i limiti stretti (lim_inf, lim_sup) entro cui deve ricadere r.chiave, arrestandosi al primo nodo fuori intervallo.',
      pseudocode: `def verifica_bst(r, lim_inf=None, lim_sup=None):
    # Caso base: sottoalbero vuoto e' sempre un BST valido
    if r is None:
        return True
    # Verifica rispetto ai limiti imposti dagli antenati
    if lim_inf is not None and r.chiave <= lim_inf:
        return False
    if lim_sup is not None and r.chiave >= lim_sup:
        return False
    # Scendendo a sinistra si aggiorna il limite superiore, a destra quello inferiore
    return verifica_bst(r.fsin, lim_inf, r.chiave) and verifica_bst(r.fdes, r.chiave, lim_sup)`,
      recurrence: 'Caso peggiore: T(n) = T(k) + T(n − k − 1) + Θ(1), T(0) = Θ(1)',
      recurrenceSteps:
        'Nel caso peggiore (BST valido) ogni nodo esegue due confronti Θ(1) e visita entrambi i sottoalberi una volta: ∑ sui nodi dà Θ(n). Nel caso migliore (violazione su figlio diretto della radice) termina in Θ(1).',
      complexity: 'Migliore Θ(1), peggiore Θ(n)',
      spaceComplexity: 'Migliore Θ(1), peggiore Θ(h) ≤ Θ(n) sullo stack di ricorsione.',
    },
    rubric: [
      {
        id: 'r1',
        label: 'Propagazione corretta dei limiti (lim_inf, lim_sup) senza global',
        points: 5,
      },
      { id: 'r2', label: 'Gestione disuguaglianze strette (<= / >=) e caso base None', points: 2 },
      { id: 'r3', label: 'Ricorrenza e analisi caso migliore Θ(1) / peggiore Θ(n)', points: 3 },
    ],
  },
  {
    id: 'EX2-07',
    category: 'esercizio-2',
    topic: 'Alberi AVL, fattore di bilanciamento e post-order in tempo lineare',
    title: 'Verifica della proprietà di bilanciamento AVL in tempo Θ(n)',
    difficulty: 2,
    points: 10,
    statement:
      'Sia dato un albero binario di ricerca tramite record e puntatori (chiave, fsin, fdes). Progettare un algoritmo ricorsivo di costo temporale Θ(n) che verifichi se l’albero rispetta la proprietà di bilanciamento AVL, ovvero se per ogni nodo la differenza in valore assoluto tra l’altezza del sottoalbero sinistro e quella del sottoalbero destro è al più 1 (assumendo altezza 0 per il sottoalbero vuoto). Non usare variabili globali né allocare nuovi nodi.',
    examples: [
      {
        input: 'Albero AVL valido: 14(7(3, 10(9, -)), 22(18, 28))',
        output: 'True',
        note: 'Le altezze dei sottoalberi sinistro e destro di 14 sono 3 e 2 (differenza 1).',
      },
      {
        input: 'Albero sbilanciato: 14(7(3(1, -), -), 22)',
        output: 'False',
        note: 'Nel nodo 7 il sottoalbero sinistro ha altezza 2 e il destro 0 (differenza 2 > 1).',
      },
    ],
    trees: [
      {
        label: 'AVL valido',
        notation: '14(7(3, 10(9, -)), 22(18, 28))',
        expected: 'True',
      },
      {
        label: 'Non AVL (sbilanciato su 7)',
        notation: '14(7(3(1, -), -), 22)',
        expected: 'False',
      },
    ],
    constraints: [
      'Complessità temporale richiesta: Θ(n) (vietato ricalcolare l’altezza separatamente a ogni nodo).',
      'Nessuna variabile globale né allocazione di nuovi nodi.',
      'Scrivere l’equazione di ricorrenza e giustificare il costo Θ(n).',
    ],
    hints: [
      'Chiamare altezza(r.fsin) e altezza(r.fdes) dentro ogni nodo porta a costo Θ(n²) su alberi degeneri.',
      'In visita post-order fai restituire alla funzione (o a un helper ricorsivo) la coppia (bilanciato, altezza).',
      'Nel nodo vuoto restituisci (True, 0); in un nodo interno verifica ok_sin and ok_des and abs(h_sin - h_des) <= 1.',
    ],
    staticRules: [
      {
        kind: 'has-def',
        label: 'Funzione definita con def',
        required: true,
        hint: 'Definisci la funzione ricorsiva con def ...',
      },
      {
        kind: 'has-comments',
        label: 'Pseudocodice commentato (#)',
        required: false,
        hint: 'Commenta il caso base e il calcolo dell’altezza al ritorno.',
      },
      {
        kind: 'no-global',
        label: 'Nessuna variabile globale',
        required: true,
        hint: 'Propaga altezza e validità nel valore di ritorno.',
      },
      {
        kind: 'no-new-node',
        label: 'Nessun nuovo nodo allocato',
        required: true,
        hint: 'Non creare nuovi nodi.',
      },
      {
        kind: 'is-recursive',
        label: 'Chiama sé stessa ricorsivamente',
        required: true,
        hint: 'La funzione (o il suo helper) deve chiamare sé stessa sui figli.',
      },
      {
        kind: 'has-base-case',
        label: 'Gestisce il caso base (r is None)',
        required: true,
        hint: 'Restituisci (True, 0) per r is None.',
      },
    ],
    quickChecks: [
      {
        id: 'EX2-07-q1',
        prompt: 'Nell’albero 14(7(3(1, -), -), 22), quanto vale |h(sin) − h(des)| sul nodo 7?',
        options: ['0', '1', '2', '3'],
        correctIndex: 2,
        explanation:
          'Il sottoalbero sinistro di 7 è 3(1, -), che ha altezza 2; il sottoalbero destro è vuoto (altezza 0). Quindi |2 − 0| = 2 > 1.',
      },
      {
        id: 'EX2-07-q2',
        prompt:
          'Che complessità si otterrebbe nel caso peggiore calcolando separatamente altezza(r.fsin) e altezza(r.fdes) a ogni nodo?',
        options: ['Θ(n)', 'Θ(n log n)', 'Θ(n²)', 'Θ(2ⁿ)'],
        correctIndex: 2,
        explanation:
          'Su un albero sbilanciato a catena la ricorrenza diventa T(n) = T(n − 1) + Θ(n) = Θ(n²).',
      },
    ],
    solution: {
      naiveApproach:
        'Invocare una funzione altezza() indipendente a ciascun nodo produce T(n) = T(n − 1) + Θ(n) = Θ(n²) su alberi degeneri.',
      idea: 'Una singola visita in post-order restituisce la coppia (is_avl, altezza): al ritorno dai due figli si hanno già entrambe le altezze in O(1), consentendo di verificare il bilanciamento in Θ(n) complessivo.',
      pseudocode: `def verifica_avl(r):
    # Helper post-order che restituisce (valido, altezza)
    def visita(nodo):
        if nodo is None:
            return True, 0
        ok_sin, h_sin = visita(nodo.fsin)
        ok_des, h_des = visita(nodo.fdes)
        diff = h_sin - h_des
        ok = ok_sin and ok_des and (-1 <= diff <= 1)
        h = 1 + (h_sin if h_sin > h_des else h_des)
        return ok, h
    ok, _ = visita(r)
    return ok`,
      recurrence: 'T(n) = T(n₁) + T(n₂) + Θ(1), con n₁ + n₂ = n − 1 e T(0) = Θ(1)',
      recurrenceSteps:
        'Ogni nodo viene visitato esattamente una volta con lavoro locale Θ(1) al ritorno dalle due chiamate sui figli: per somma su tutti gli n nodi, T(n) = Θ(n).',
      complexity: 'Θ(n)',
      spaceComplexity: 'Θ(h) nello stack di ricorsione (O(n) nel caso pessimo di albero degenere).',
    },
    rubric: [
      { id: 'r1', label: 'Post-order con ritorno (ok, altezza) in unica visita Θ(n)', points: 5 },
      {
        id: 'r2',
        label: 'Caso base corretto su None e differenza altezze |h_s − h_d| ≤ 1',
        points: 2,
      },
      { id: 'r3', label: 'Ricorrenza e confronto con l’approccio Θ(n²)', points: 3 },
    ],
  },
  {
    id: 'EX2-08',
    category: 'esercizio-2',
    topic: 'Alberi binari di ricerca (BST), ricerca di intervallo con potatura',
    title: 'Somma delle chiavi in un intervallo [a, b] in un BST con potatura',
    difficulty: 2,
    points: 10,
    statement:
      'Dato un Albero Binario di Ricerca (BST) memorizzato tramite record e puntatori (chiave intera, fsin, fdes) e due interi a ≤ b, progettare un algoritmo ricorsivo che restituisca la somma di tutte le chiavi dell’albero comprese nell’intervallo chiuso [a, b], evitando di esplorare i sottoalberi che per la proprietà BST non possono contenere valori nell’intervallo. Non usare variabili globali né strutture dati ausiliarie.',
    examples: [
      {
        input: 'BST 20(10(4, 16(12, 18)), 35(25, 42)),  intervallo [11, 26]',
        output: '91',
        note: 'Le chiavi in [11, 26] sono 12, 16, 18, 20, 25: 12 + 16 + 18 + 20 + 25 = 91.',
      },
      {
        input: 'Stesso BST con intervallo [21, 30]',
        output: '25',
        note: 'Poiché 20 < 21 si pota tutto il sottoalbero sinistro; poiché 35 > 30 si pota 42.',
      },
    ],
    trees: [
      {
        label: 'Albero BST di esempio ([11, 26] → 91; [21, 30] → 25)',
        notation: '20(10(4, 16(12, 18)), 35(25, 42))',
        expected: '91 / 25',
      },
    ],
    constraints: [
      'Algoritmo ricorsivo senza variabili globali né allocazione di nuovi nodi.',
      'Sfruttare la proprietà di ricerca per potare i rami fuori dall’intervallo [a, b].',
      'Analizzare la complessità in funzione di n, dell’altezza h e del numero k di chiavi nell’intervallo.',
    ],
    hints: [
      'Se r.chiave < a, tutte le chiavi in r.fsin sono < r.chiave < a: visita solo r.fdes!',
      'Simmetricamente, se r.chiave > b, tutte le chiavi in r.fdes sono > b: visita solo r.fsin!',
      'Solo quando a ≤ r.chiave ≤ b sommi r.chiave ai contributi di entrambi i sottoalberi.',
    ],
    staticRules: [
      {
        kind: 'has-def',
        label: 'Funzione definita con def',
        required: true,
        hint: 'Definisci la funzione ricorsiva con def ...',
      },
      {
        kind: 'has-comments',
        label: 'Pseudocodice commentato (#)',
        required: false,
        hint: 'Commenta i tre casi rispetto ai margini a e b.',
      },
      {
        kind: 'no-global',
        label: 'Nessuna variabile globale',
        required: true,
        hint: 'Accumula la somma tramite i valori di ritorno.',
      },
      {
        kind: 'no-new-node',
        label: 'Nessun nuovo nodo allocato',
        required: true,
        hint: 'Non creare nodi né liste ausiliarie.',
      },
      {
        kind: 'is-recursive',
        label: 'Chiama sé stessa ricorsivamente',
        required: true,
        hint: 'Richiama sé stessa solo sui sottoalberi compatibili con [a, b].',
      },
      {
        kind: 'has-base-case',
        label: 'Gestisce il caso base (r is None)',
        required: true,
        hint: 'Restituisci 0 quando r is None.',
      },
    ],
    quickChecks: [
      {
        id: 'EX2-08-q1',
        prompt:
          'Sul BST 20(10(4, 16(12, 18)), 35(25, 42)) con intervallo [21, 30], quanti nodi vengono visitati dall’algoritmo con potatura?',
        options: ['3 (solo 20, 35, 25)', '5', '7', 'Tutti e 9 i nodi'],
        correctIndex: 0,
        explanation:
          'Da 20 (< 21) scende solo a destra su 35; da 35 (> 30) scende solo a sinistra su 25; 25 è foglia (o chiama None). Nodi visitati: 20, 35, 25.',
      },
      {
        id: 'EX2-08-q2',
        prompt:
          'In un BST bilanciato di altezza h = O(log n) con k chiavi nell’intervallo [a, b], qual è il costo dell’algoritmo con potatura?',
        options: ['Θ(n²)', 'O(k)', 'O(log n + k)', 'Θ(n log n)'],
        correctIndex: 2,
        explanation:
          'Si percorrono al più due cammini radice-foglia di bordo (O(h) = O(log n)) più i k nodi interni all’intervallo.',
      },
    ],
    solution: {
      naiveApproach:
        'Visitare sempre tutto l’albero filtrando le chiavi in [a, b] costa Θ(n) anche quando nessuna chiave cade nell’intervallo.',
      idea: 'Grazie all’ordinamento BST, se r.chiave < a si esclude il sottoalbero sinistro e si esplora solo r.fdes; se r.chiave > b si esclude r.fdes e si esplora solo r.fsin; altrimenti r.chiave rientra in [a, b] e si sommano r.chiave e i due rami.',
      pseudocode: `def somma_intervallo(r, a, b):
    # Caso base: sottoalbero vuoto
    if r is None:
        return 0
    if r.chiave < a:
        # Tutto il sottoalbero sinistro e' < a: si pota
        return somma_intervallo(r.fdes, a, b)
    if r.chiave > b:
        # Tutto il sottoalbero destro e' > b: si pota
        return somma_intervallo(r.fsin, a, b)
    # r.chiave appartiene a [a, b]: visita entrambi i sottoalberi
    return r.chiave + somma_intervallo(r.fsin, a, b) + somma_intervallo(r.fdes, a, b)`,
      recurrence:
        'Caso peggiore generale: T(n) = T(n₁) + T(n₂) + Θ(1); con potatura su h: O(h + k)',
      recurrenceSteps:
        'I nodi visitati si dividono in k nodi con chiave in [a, b] e al più 2h nodi sui due cammini di ricerca dei limiti a e b: costo O(h + k), ossia O(log n + k) su BST bilanciato e O(n) nel caso peggiore.',
      complexity: 'O(h + k) — O(log n + k) su BST bilanciato, O(n) nel caso peggiore',
      spaceComplexity: 'O(h) sullo stack delle chiamate ricorsive.',
    },
    rubric: [
      {
        id: 'r1',
        label: 'Potatura corretta dei rami fuori intervallo (sinistro < a, destro > b)',
        points: 5,
      },
      { id: 'r2', label: 'Somma corretta nel caso a ≤ r.chiave ≤ b e caso base None', points: 2 },
      {
        id: 'r3',
        label: 'Analisi parametrica O(h + k) e confronto con visita completa',
        points: 3,
      },
    ],
  },
  {
    id: 'EX2-09',
    category: 'esercizio-2',
    topic: 'Alberi binari, trasformazione ricorsiva in-place in post-order',
    title: 'Eliminazione ricorsiva dei nodi con un solo figlio (nodi semplici)',
    difficulty: 2,
    points: 10,
    statement:
      'Un nodo di un albero binario si dice semplice se possiede esattamente un figlio (solo il figlio sinistro oppure solo il figlio destro). Dato un albero binario memorizzato con record e puntatori (chiave, fsin, fdes), scrivere un algoritmo ricorsivo che elimini in loco dall’albero tutti i nodi semplici sostituendo ciascuno con il proprio unico figlio sopravvissuto, e restituisca la nuova radice. Non usare variabili globali né allocare nuovi nodi.',
    examples: [
      {
        input: 'Albero 1: 10(5(-, 8(6, 9)), 20(15(-, 17), -))',
        output: '10(8(6, 9), 17)',
        note: 'I nodi semplici 5, 15 e 20 vengono eliminati; la catena 20 → 15 → 17 collassa direttamente in 17.',
      },
      {
        input: 'Albero 2: 4(2(1, -), 9(6, 12))',
        output: '4(1, 9(6, 12))',
      },
    ],
    trees: [
      {
        label: 'Albero 1 (risultato: 10(8(6, 9), 17))',
        notation: '10(5(-, 8(6, 9)), 20(15(-, 17), -))',
        expected: '10(8(6, 9), 17)',
      },
      {
        label: 'Albero 2 (risultato: 4(1, 9(6, 12)))',
        notation: '4(2(1, -), 9(6, 12))',
        expected: '4(1, 9(6, 12))',
      },
    ],
    constraints: [
      'Algoritmo ricorsivo in loco: nessuna variabile globale e nessun nuovo nodo allocato.',
      'Complessità temporale Θ(n) (gestire anche catene consecutive di nodi semplici in una sola passata).',
      'Scrivere e risolvere l’equazione di ricorrenza nel caso generale.',
    ],
    hints: [
      'Opera in post-order: prima trasforma ricorsivamente r.fsin e r.fdes assegnando i risultati di ritorno.',
      'Solo dopo aver aggiornato r.fsin e r.fdes controlla se r ha esattamente un figlio.',
      'Se r.fsin is None and r.fdes is not None restituisci r.fdes; se r.fdes is None and r.fsin is not None restituisci r.fsin; altrimenti restituisci r.',
    ],
    staticRules: [
      {
        kind: 'has-def',
        label: 'Funzione definita con def',
        required: true,
        hint: 'Definisci la funzione ricorsiva con def ...',
      },
      {
        kind: 'has-comments',
        label: 'Pseudocodice commentato (#)',
        required: false,
        hint: 'Commenta la semplificazione in post-order e i due casi di nodo semplice.',
      },
      {
        kind: 'no-global',
        label: 'Nessuna variabile globale',
        required: true,
        hint: 'Aggiorna i figli tramite valore di ritorno.',
      },
      {
        kind: 'no-new-node',
        label: 'Nessun nuovo nodo allocato',
        required: true,
        hint: 'Riusa i nodi esistenti senza chiamare Nodo().',
      },
      {
        kind: 'is-recursive',
        label: 'Chiama sé stessa ricorsivamente',
        required: true,
        hint: 'Richiama sé stessa su r.fsin e r.fdes.',
      },
      {
        kind: 'has-base-case',
        label: 'Gestisce il caso base (r is None)',
        required: true,
        hint: 'Restituisci None se r is None.',
      },
    ],
    quickChecks: [
      {
        id: 'EX2-09-q1',
        prompt:
          'Applicando la funzione ad Albero 1 = 10(5(-, 8(6, 9)), 20(15(-, 17), -)), quale albero si ottiene?',
        options: ['10(8(6, 9), 17)', '10(8(6, 9), 15(-, 17))', '10(5(-, 8(6, 9)), 17)', '8(6, 9)'],
        correctIndex: 0,
        explanation:
          'Sia 5 sia i nodi della catena 20 → 15 hanno un solo figlio e vengono contratti dal basso verso l’alto.',
      },
      {
        id: 'EX2-09-q2',
        prompt:
          'Perché è preferibile effettuare la contrazione in post-order anziché prima di scendere nei figli?',
        options: [
          'Perché in post-order le catene consecutive di nodi semplici (come 20 → 15 → 17) si riducono automaticamente in una sola passata Θ(n)',
          'Perché il pre-order richiede spazio Θ(n²)',
          'Perché le foglie hanno due figli',
          'Perché altrimenti cambia il valore delle chiavi',
        ],
        correctIndex: 0,
        explanation:
          'Aggiornando prima r.fsin e r.fdes, quando la ricorsione risale al nodo r l’intero sottoalbero è già privo di nodi semplici e r riceve direttamente il discendente superstite.',
      },
    ],
    solution: {
      idea: 'Visita in post-order: si semplificano prima r.fsin e r.fdes; poi, se r ha esattamente un figlio non nullo, si restituisce quel figlio saltando r; se r è foglia o ha due figli, lo si conserva.',
      pseudocode: `def rimuovi_semplici(r):
    # Caso base: sottoalbero vuoto
    if r is None:
        return None
    # Semplifica ricorsivamente i due sottoalberi (post-order)
    r.fsin = rimuovi_semplici(r.fsin)
    r.fdes = rimuovi_semplici(r.fdes)
    # Se r ha esattamente un figlio, lo sostituisce con quel figlio
    if r.fsin is None and r.fdes is not None:
        return r.fdes
    if r.fdes is None and r.fsin is not None:
        return r.fsin
    # Foglia (0 figli) oppure nodo con 2 figli: resta nell'albero
    return r`,
      recurrence: 'T(n) = T(n₁) + T(n₂) + Θ(1), con n₁ + n₂ = n − 1 e T(0) = Θ(1)',
      recurrenceSteps:
        'Ogni nodo viene visitato esattamente una volta con lavoro costante Θ(1) dopo il ritorno dai figli: la somma su tutti gli n nodi è Θ(n).',
      complexity: 'Θ(n)',
      spaceComplexity: 'Θ(h) sullo stack di ricorsione (O(n) nel caso pessimo).',
    },
    rubric: [
      { id: 'r1', label: 'Ricorsione post-order con aggiornamento di r.fsin e r.fdes', points: 5 },
      {
        id: 'r2',
        label: 'Distinzione corretta tra 0 figli (foglia), 1 figlio (semplice) e 2 figli',
        points: 2,
      },
      { id: 'r3', label: 'Ricorrenza e analisi Θ(n) con giustificazione delle catene', points: 3 },
    ],
  },
  {
    id: 'EX2-10',
    category: 'esercizio-2',
    topic: 'B-Alberi, verifica strutturale delle foglie e analisi in funzione di n e t',
    title: 'Verifica dello stesso livello per tutte le foglie di un B-albero',
    difficulty: 3,
    points: 10,
    statement:
      'Sia dato un B-albero di grado minimo t ≥ 2 memorizzato tramite nodi dotati dei campi chiavi (lista ordinata di chiavi), figli (lista dei puntatori ai figli) e is_leaf (booleano). Progettare un algoritmo ricorsivo che verifichi se tutte le foglie dell’albero si trovano esattamente alla stessa profondità, restituendo la coppia (ok, altezza) in tempo O(n / t), dove n è il numero complessivo di chiavi nell’albero. Non usare variabili globali né allocare nuovi nodi.',
    examples: [
      {
        input: 'Radice [20, 40] (is_leaf=False) con 3 foglie [5, 10], [30], [50, 60]',
        output: '(True, 1)',
        note: 'Tutte le foglie si trovano a profondità 1 rispetto alla radice.',
      },
      {
        input:
          'Radice [20] con figlio sinistro foglia [10] e figlio destro interno [30] avente foglie [25] e [35]',
        output: '(False, 2)',
        note: 'Il ramo sinistro ha altezza 0 (profondità 1), quello destro ha altezza 1 (profondità 2).',
      },
    ],
    constraints: [
      'Algoritmo ricorsivo senza variabili globali né nuovi nodi.',
      'Complessità temporale O(n / t) in funzione del numero di chiavi n e del grado minimo t.',
      'Dimostrare formalmente perché il numero totale di nodi visitati è O(n / t).',
    ],
    hints: [
      'Un sottoalbero foglia (r.is_leaf == True) è valido per definizione e ha altezza 0.',
      'In un nodo interno, richiama la funzione su ogni figlio c ∈ r.figli: tutti i figli devono essere validi e avere la stessa altezza h_ref.',
      'Poiché ogni nodo diverso dalla radice contiene almeno t − 1 chiavi, il numero totale N di nodi soddisfa N ≤ 1 + (n − 1)/(t − 1) = O(n / t).',
    ],
    staticRules: [
      {
        kind: 'has-def',
        label: 'Funzione definita con def',
        required: true,
        hint: 'Definisci la funzione ricorsiva con def ...',
      },
      {
        kind: 'has-comments',
        label: 'Pseudocodice commentato (#)',
        required: false,
        hint: 'Commenta il caso base is_leaf e il confronto di profondità fra i figli.',
      },
      {
        kind: 'no-global',
        label: 'Nessuna variabile globale',
        required: true,
        hint: 'Non usare variabili globali.',
      },
      {
        kind: 'no-new-node',
        label: 'Nessun nuovo nodo allocato',
        required: true,
        hint: 'Non creare nuovi nodi.',
      },
      {
        kind: 'is-recursive',
        label: 'Chiama sé stessa ricorsivamente',
        required: true,
        hint: 'Itera sui figli c in r.figli richiamando sé stessa.',
      },
      {
        kind: 'has-base-case',
        label: 'Gestisce i casi base (None / is_leaf)',
        required: true,
        hint: 'Gestisci r is None e r.is_leaf.',
      },
    ],
    quickChecks: [
      {
        id: 'EX2-10-q1',
        prompt:
          'Perché visitare una sola volta ogni nodo di un B-albero con n chiavi e grado minimo t ≥ 2 ha costo temporale O(n / t)?',
        options: [
          'Perché ogni nodo diverso dalla radice contiene almeno t − 1 chiavi, quindi ci sono O(n / t) nodi e ogni nodo effettua lavoro proporzionale ai propri figli',
          'Perché si visita solo il primo figlio di ogni nodo',
          'Perché l’altezza del B-albero è Θ(n / t)',
          'Perché ogni nodo contiene esattamente t² chiavi',
        ],
        correctIndex: 0,
        explanation:
          'Con almeno t − 1 chiavi per nodo (esclusa la radice), il numero totale di nodi N è O(n / t); la somma del numero di figli su tutti i nodi è N − 1 = O(n / t).',
      },
      {
        id: 'EX2-10-q2',
        prompt:
          'Cosa restituisce verifica_livello_foglie su radice [20] con figlio sinistro foglia [10] e figlio destro interno [30] avente foglie [25] e [35]?',
        options: ['(True, 1)', '(True, 2)', '(False, 1)', '(False, 2)'],
        correctIndex: 3,
        explanation:
          'Il figlio sinistro restituisce (True, 0), il figlio destro restituisce (True, 1): le altezze differiscono (ok = False) e l’altezza massima del sottoalbero è 1 + 1 = 2.',
      },
    ],
    solution: {
      idea: 'Visita ricorsiva post-order sui figli di ogni nodo: una foglia restituisce (True, 0); un nodo interno verifica che tutti i figli siano validi e abbiano tutti la stessa altezza h_ref, restituendo infine (ok_tot, h_max + 1).',
      pseudocode: `def verifica_livello_foglie(r):
    # Albero vuoto
    if r is None:
        return True, -1
    # Caso base foglia: altezza 0
    if r.is_leaf:
        return True, 0
    ok_tot = True
    h_ref = None
    h_max = 0
    # Controlla ricorsivamente tutti i figli del nodo interno
    for c in r.figli:
        ok_c, h_c = verifica_livello_foglie(c)
        if not ok_c:
            ok_tot = False
        if h_ref is None:
            h_ref = h_c
        elif h_c != h_ref:
            ok_tot = False
        if h_c > h_max:
            h_max = h_c
    return ok_tot, h_max + 1`,
      recurrence: 'T(N) = ∑_{c ∈ r.figli} T(N_c) + Θ(|r.figli|), con N = numero di nodi',
      recurrenceSteps:
        'Sommando su tutti gli N nodi dell’albero, ogni arco padre-figlio è attraversato una volta: T(N) = Θ(N). Poiché in un B-albero di grado minimo t ≥ 2 ogni nodo diverso dalla radice ha almeno t − 1 chiavi, N ≤ 1 + (n − 1)/(t − 1) = O(n / t).',
      complexity: 'O(n / t)',
      spaceComplexity: 'O(log_t n) sullo stack delle chiamate ricorsive.',
    },
    rubric: [
      {
        id: 'r1',
        label: 'Ricorsione sui figli con ritorno (ok, altezza) e caso base is_leaf',
        points: 5,
      },
      { id: 'r2', label: 'Verifica coerenza di tutti i figli e calcolo h_max + 1', points: 2 },
      { id: 'r3', label: 'Dimostrazione formale N = O(n / t) e costo O(n / t)', points: 3 },
    ],
  },
  {
    id: 'EX2-11',
    category: 'esercizio-2',
    topic: 'B-Alberi, calcolo dell’altezza e del minimo su un singolo cammino in O(log_t n)',
    title: 'Altezza e chiave minima di un B-albero in tempo O(log_t n)',
    difficulty: 1,
    points: 10,
    statement:
      'Sia dato un B-albero non vuoto (o eventualmente vuoto) di grado minimo t ≥ 2 rappresentato tramite nodi dotati dei campi chiavi (lista ordinata), figli e is_leaf. Progettare una procedura ricorsiva che, data la radice r, restituisca la coppia (altezza, chiave_minima) (con (−1, None) per albero vuoto e altezza 0 per una foglia) in tempo O(log_t n), senza variabili globali né allocazione di nuovi nodi.',
    examples: [
      {
        input: 'Radice [25, 50] (is_leaf=False) con foglie [6, 14], [35], [62, 80]',
        output: '(1, 6)',
        note: 'Scendendo sempre in figli[0] si raggiunge la foglia [6, 14] a profondità 1 con minimo 6.',
      },
      {
        input: 'Radice foglia [18, 29] (is_leaf=True)',
        output: '(0, 18)',
      },
    ],
    constraints: [
      'Algoritmo ricorsivo senza variabili globali né nuovi nodi.',
      'Complessità temporale O(log_t n) (vietato visitare tutto l’albero in O(n / t)).',
      'Scrivere e risolvere l’equazione di ricorrenza in funzione di h e di n, t.',
    ],
    hints: [
      'In un B-albero tutte le foglie sono allo stesso livello e il minimo assoluto è sempre l’elemento r.chiavi[0] della foglia più a sinistra.',
      'Non serve ciclare su r.figli: basta una sola chiamata ricorsiva su r.figli[0].',
      'La ricorrenza lungo il cammino di altezza h è T(h) = T(h − 1) + Θ(1), con h ≤ log_t((n + 1)/2).',
    ],
    staticRules: [
      {
        kind: 'has-def',
        label: 'Funzione definita con def',
        required: true,
        hint: 'Definisci la funzione ricorsiva con def ...',
      },
      {
        kind: 'has-comments',
        label: 'Pseudocodice commentato (#)',
        required: false,
        hint: 'Commenta il caso base foglia e la discesa unica lungo figli[0].',
      },
      {
        kind: 'no-global',
        label: 'Nessuna variabile globale',
        required: true,
        hint: 'Restituisci la coppia (altezza, minimo) via return.',
      },
      {
        kind: 'no-new-node',
        label: 'Nessun nuovo nodo allocato',
        required: true,
        hint: 'Non allocare nuovi nodi.',
      },
      {
        kind: 'is-recursive',
        label: 'Chiama sé stessa ricorsivamente',
        required: true,
        hint: 'Richiama sé stessa su r.figli[0].',
      },
      {
        kind: 'has-base-case',
        label: 'Gestisce i casi base (None / is_leaf)',
        required: true,
        hint: 'Gestisci r is None e r.is_leaf.',
      },
    ],
    quickChecks: [
      {
        id: 'EX2-11-q1',
        prompt:
          'Perché per calcolare altezza e minimo di un B-albero è scorretto (sub-ottimale) visitare tutti i figli in r.figli?',
        options: [
          'Perché visitare tutti i nodi costa O(n / t) anziché O(log_t n)',
          'Perché le foglie di sinistra e di destra possono trovarsi a profondità diverse',
          'Perché il minimo può trovarsi anche in un nodo interno',
          'Perché len(r.figli) costa Θ(n)',
        ],
        correctIndex: 0,
        explanation:
          'Tutte le foglie hanno uguale profondità e le chiavi minime stanno sempre nel ramo tutto a sinistra: scendere solo in figli[0] evita O(n / t) riducendo il costo a O(log_t n).',
      },
      {
        id: 'EX2-11-q2',
        prompt:
          'Su un B-albero con radice [40], figlio sinistro interno [15] e sua foglia sinistra [4, 9], cosa restituisce altezza_e_minimo?',
        options: ['(1, 4)', '(2, 4)', '(2, 15)', '(3, 4)'],
        correctIndex: 1,
        explanation:
          'La foglia [4, 9] restituisce (0, 4); [15] restituisce (1, 4); la radice [40] restituisce (2, 4).',
      },
    ],
    solution: {
      naiveApproach:
        'Visitare ricorsivamente ogni figlio in r.figli per prendere il massimo delle altezze e il minimo delle chiavi costa Θ(N) = O(n / t).',
      idea: 'Sfruttando le proprietà strutturali del B-albero (tutte le foglie alla stessa profondità, sottoalbero figli[0] contenente tutte le chiavi minori di r.chiavi[0]), si scende unicamente lungo r.figli[0] fino a una foglia in O(log_t n).',
      pseudocode: `def altezza_e_minimo(r):
    # Caso base: albero vuoto
    if r is None or len(r.chiavi) == 0:
        return -1, None
    # Caso base foglia: profondita' raggiunta e minimo in prima posizione
    if r.is_leaf:
        return 0, r.chiavi[0]
    # Scende solo lungo il primo figlio (O(log_t n))
    h, min_val = altezza_e_minimo(r.figli[0])
    return h + 1, min_val`,
      recurrence: 'T(h) = T(h − 1) + Θ(1), con T(0) = Θ(1) e h ≤ log_t((n + 1)/2)',
      recurrenceSteps:
        'Metodo iterativo: T(h) = T(0) + h · c = Θ(h). Poiché in un B-albero di grado minimo t ≥ 2 vale h ≤ log_t((n + 1)/2), il tempo e lo spazio nello stack risultano O(log_t n).',
      complexity: 'O(log_t n)',
      spaceComplexity: 'O(log_t n) nello stack delle chiamate ricorsive.',
    },
    rubric: [
      {
        id: 'r1',
        label: 'Discesa su un solo figlio (r.figli[0]) senza esplorare gli altri rami',
        points: 5,
      },
      { id: 'r2', label: 'Gestione corretta dei casi base None e is_leaf', points: 2 },
      { id: 'r3', label: 'Ricorrenza e dimostrazione del costo O(log_t n) vs O(n / t)', points: 3 },
    ],
  },
  {
    id: 'EX2-12',
    category: 'esercizio-2',
    topic: 'B-Alberi, conteggio delle chiavi e verifica dei vincoli di capacità in O(n / t)',
    title: 'Verifica dei limiti di capacità [t − 1, 2t − 1] e conteggio chiavi',
    difficulty: 2,
    points: 10,
    statement:
      'Dato un B-albero di grado minimo t ≥ 2 memorizzato tramite nodi (chiavi, figli, is_leaf) e assumendo che len(r.chiavi) e len(r.figli) abbiano costo Θ(1), progettare una procedura ricorsiva che verifichi se ogni nodo rispetta i vincoli di capacità (1 ≤ |chiavi| ≤ 2t − 1 per la radice, t − 1 ≤ |chiavi| ≤ 2t − 1 per gli altri nodi) e di ramificazione (|figli| = |chiavi| + 1 per nodi interni, 0 per le foglie), restituendo la coppia (valido, totale_chiavi) in tempo O(n / t).',
    examples: [
      {
        input: 't = 2, radice [30] con foglie [10, 20] e [40, 50, 60]',
        output: '(True, 6)',
        note: 'Radice ha 1 chiave e 2 figli; le foglie hanno 2 e 3 chiavi (entrambe in [1, 3]).',
      },
      {
        input: 't = 3, radice [30] con foglie [10, 20] e [40]',
        output: '(False, 4)',
        note: 'Con t = 3 il minimo non-radice è t − 1 = 2 chiavi: la foglia [40] ne ha solo 1.',
      },
    ],
    constraints: [
      'Algoritmo ricorsivo senza variabili globali né allocazione di nuovi nodi.',
      'Complessità temporale O(n / t) sui B-alberi strutturalmente validi.',
      'Giustificare la ricorrenza e il costo O(n / t) in funzione di n e t.',
    ],
    hints: [
      'Passa un flag booleano is_root=True alla radice e False nelle chiamate ricorsive sui figli.',
      'Controlla minimo e massimo numero di chiavi in O(1) usando len(r.chiavi), senza ciclare sulle singole chiavi.',
      'Ricorda di verificare anche len(r.figli) == 0 se r.is_leaf, oppure len(r.figli) == k + 1 altrimenti.',
    ],
    staticRules: [
      {
        kind: 'has-def',
        label: 'Funzione definita con def',
        required: true,
        hint: 'Definisci la funzione ricorsiva con def ...',
      },
      {
        kind: 'has-comments',
        label: 'Pseudocodice commentato (#)',
        required: false,
        hint: 'Commenta il controllo su radice vs nodi interni/foglie e l’accumulo del conteggio.',
      },
      {
        kind: 'no-global',
        label: 'Nessuna variabile globale',
        required: true,
        hint: 'Restituisci (valido, totale) senza variabili globali.',
      },
      {
        kind: 'no-new-node',
        label: 'Nessun nuovo nodo allocato',
        required: true,
        hint: 'Non allocare nuovi nodi.',
      },
      {
        kind: 'is-recursive',
        label: 'Chiama sé stessa ricorsivamente',
        required: true,
        hint: 'Richiama sé stessa su ogni figlio c in r.figli passando is_root=False.',
      },
      {
        kind: 'has-base-case',
        label: 'Gestisce i casi base (None / is_leaf)',
        required: true,
        hint: 'Gestisci r is None e r.is_leaf.',
      },
    ],
    quickChecks: [
      {
        id: 'EX2-12-q1',
        prompt:
          'Con t = 3, perché un albero avente radice [30] e due foglie [10, 20] e [40] viene giudicato non valido?',
        options: [
          'Perché la foglia [40] ha 1 sola chiave, violando il minimo t − 1 = 2 per i nodi non radice',
          'Perché la radice [30] deve avere almeno 2 chiavi',
          'Perché la foglia [10, 20] supera 2t − 1',
          'Perché la radice dovrebbe avere 3 figli',
        ],
        correctIndex: 0,
        explanation:
          'La radice può avere da 1 a 2t − 1 chiavi, ma ogni altro nodo deve avere almeno t − 1 = 2 chiavi: [40] è in underflow.',
      },
      {
        id: 'EX2-12-q2',
        prompt:
          'Perché usare len(r.chiavi) in O(1) mantiene il costo dell’algoritmo pari a O(n / t) anziché Θ(n)?',
        options: [
          'Perché conta le chiavi di ogni nodo in O(1) toccando solo gli N = O(n / t) nodi e gli N − 1 archi tra figli',
          'Perché visita solo le foglie dell’albero',
          'Perché si ferma dopo i primi t livelli',
          'Perché divide sempre l’albero a metà in ogni nodo',
        ],
        correctIndex: 0,
        explanation:
          'Se scorressimo le singole chiavi spenderemmo Θ(n); usando len(r.chiavi) in Θ(1), il lavoro complessivo è proporzionale al numero di nodi N + archi = O(N) = O(n / t).',
      },
    ],
    solution: {
      idea: 'Visita ricorsiva su tutti i nodi con parametro is_root: ogni nodo controlla in O(1) che len(r.chiavi) rispetti il proprio intervallo ([1, 2t−1] se radice, [t−1, 2t−1] altrimenti) e la coerenza di r.figli, sommando ricorsivamente i conteggi dei figli.',
      pseudocode: `def verifica_e_conta(r, t, is_root=True):
    # Albero vuoto
    if r is None:
        return True, 0
    k = len(r.chiavi)
    # Limite minimo: 1 per la radice, t - 1 per ogni altro nodo
    min_k = 1 if is_root else t - 1
    ok = (min_k <= k <= 2 * t - 1)
    if r.is_leaf:
        # Una foglia non deve avere figli
        if len(r.figli) != 0:
            ok = False
        return ok, k
    # Un nodo interno con k chiavi deve avere esattamente k + 1 figli
    if len(r.figli) != k + 1:
        ok = False
    tot = k
    for c in r.figli:
        ok_c, cnt_c = verifica_e_conta(c, t, False)
        if not ok_c:
            ok = False
        tot += cnt_c
    return ok, tot`,
      recurrence: 'T(N) = ∑_{c ∈ r.figli} T(N_c) + Θ(1 + |r.figli|), con N = numero di nodi',
      recurrenceSteps:
        'Sommando su tutti gli N nodi dell’albero, ogni nodo contribuisce Θ(1) e ogni arco in r.figli viene iterato una sola volta (somma degli archi = N − 1), quindi T(N) = Θ(N). Quando l’albero soddisfa i vincoli di B-albero con t ≥ 2, N ≤ 1 + (n − 1)/(t − 1) = O(n / t).',
      complexity: 'O(n / t)',
      spaceComplexity: 'O(log_t n) sullo stack delle chiamate ricorsive.',
    },
    rubric: [
      {
        id: 'r1',
        label: 'Distinzione corretta tra radice (min 1) e altri nodi (min t − 1)',
        points: 4,
      },
      {
        id: 'r2',
        label: 'Controllo len(r.figli) su foglie e nodi interni + conteggio totale',
        points: 3,
      },
      { id: 'r3', label: 'Analisi O(n / t) usando len() in Θ(1) e bound N = O(n / t)', points: 3 },
    ],
  },
];
