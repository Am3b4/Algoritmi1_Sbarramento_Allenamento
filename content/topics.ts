// Tassonomia delle 16 lezioni del corso (allineata a dati/indice.json + L16 B-Alberi).
export interface TopicDef {
  id: string;
  lezione: number;
  label: string;
  area: 'fondamenti' | 'ricorrenze' | 'ordinamento' | 'strutture-dati';
  tipi: number;
  alta: number;
  aperte: number;
}

export const TOPICS: TopicDef[] = [
  {
    id: 'fondamenti.notazione-asintotica',
    lezione: 1,
    label: 'Notazione asintotica',
    area: 'fondamenti',
    tipi: 15,
    alta: 2,
    aperte: 0,
  },
  {
    id: 'fondamenti.costo-iterativi',
    lezione: 2,
    label: 'Complessità temporale di algoritmi iterativi',
    area: 'fondamenti',
    tipi: 15,
    alta: 0,
    aperte: 0,
  },
  {
    id: 'ricorrenze.funzioni-ricorsive',
    lezione: 3,
    label: 'Funzioni ricorsive',
    area: 'ricorrenze',
    tipi: 14,
    alta: 2,
    aperte: 1,
  },
  {
    id: 'ricorrenze.iterativo-albero',
    lezione: 4,
    label:
      "Come risolvere equazioni di ricorrenza (parte 1): metodo iterativo e metodo dell'albero",
    area: 'ricorrenze',
    tipi: 12,
    alta: 2,
    aperte: 0,
  },
  {
    id: 'ricorrenze.sostituzione-master',
    lezione: 5,
    label:
      'Come risolvere equazioni di ricorrenza (parte 2): metodo di sostituzione e teorema principale',
    area: 'ricorrenze',
    tipi: 15,
    alta: 3,
    aperte: 0,
  },
  {
    id: 'ordinamento.ricerca',
    lezione: 6,
    label: 'Il problema della ricerca',
    area: 'ordinamento',
    tipi: 14,
    alta: 0,
    aperte: 0,
  },
  {
    id: 'ordinamento.quadratici-lineari',
    lezione: 7,
    label: "Il problema dell'ordinamento 1/2",
    area: 'ordinamento',
    tipi: 16,
    alta: 2,
    aperte: 0,
  },
  {
    id: 'ordinamento.mergesort-quicksort',
    lezione: 8,
    label: "Il problema dell'ordinamento 2/2: mergesort e quicksort",
    area: 'ordinamento',
    tipi: 15,
    alta: 1,
    aperte: 0,
  },
  {
    id: 'strutture-dati.heap',
    lezione: 9,
    label: 'Struttura dati: Min-Heap (e heapsort)',
    area: 'strutture-dati',
    tipi: 13,
    alta: 2,
    aperte: 0,
  },
  {
    id: 'strutture-dati.liste',
    lezione: 10,
    label: 'Liste concatenate',
    area: 'strutture-dati',
    tipi: 18,
    alta: 3,
    aperte: 5,
  },
  {
    id: 'strutture-dati.pile-code',
    lezione: 11,
    label: 'Pile e code',
    area: 'strutture-dati',
    tipi: 9,
    alta: 0,
    aperte: 0,
  },
  {
    id: 'strutture-dati.alberi',
    lezione: 12,
    label: 'Alberi',
    area: 'strutture-dati',
    tipi: 22,
    alta: 5,
    aperte: 7,
  },
  {
    id: 'strutture-dati.hash',
    lezione: 13,
    label: 'Dizionari e tabelle hash',
    area: 'strutture-dati',
    tipi: 18,
    alta: 2,
    aperte: 0,
  },
  {
    id: 'strutture-dati.abr',
    lezione: 14,
    label: 'Alberi binari di ricerca (ABR / BST)',
    area: 'strutture-dati',
    tipi: 20,
    alta: 7,
    aperte: 5,
  },
  {
    id: 'strutture-dati.avl',
    lezione: 15,
    label: 'Alberi bilanciati AVL',
    area: 'strutture-dati',
    tipi: 14,
    alta: 0,
    aperte: 1,
  },
  {
    id: 'strutture-dati.b-alberi',
    lezione: 16,
    label: 'B-Alberi',
    area: 'strutture-dati',
    tipi: 10,
    alta: 0,
    aperte: 1,
  },
];
