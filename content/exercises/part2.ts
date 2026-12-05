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
];
