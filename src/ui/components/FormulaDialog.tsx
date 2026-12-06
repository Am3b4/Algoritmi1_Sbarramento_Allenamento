import { useEffect, useRef, useState } from 'preact/hooks';
import { href } from '../router';

type Tab = 'asintotica' | 'ordinamenti' | 'strutture' | 'alberi';

const TABS: { id: Tab; label: string }[] = [
  { id: 'asintotica', label: 'Asintotica & Ricorrenze' },
  { id: 'ordinamenti', label: 'Ordinamenti' },
  { id: 'strutture', label: 'Strutture dati' },
  { id: 'alberi', label: 'ABR, AVL, B-alberi & Hash' },
];

/** Formulario rapido accessibile fuori dalla simulazione attiva. */
export function FormulaDialog(props: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<Tab>('asintotica');

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (props.open && !d.open) d.showModal();
    if (!props.open && d.open) d.close();
  }, [props.open]);

  const goTheory = (lesson: string) => {
    props.onClose();
    window.location.hash = href('teoria', lesson);
  };

  return (
    <dialog
      ref={ref}
      class="drawer"
      aria-label="Formulario rapido"
      onClose={props.onClose}
      onClick={(e) => {
        if (e.target === ref.current) props.onClose();
      }}
    >
      <div class="drawer-head">
        <strong>Formulario rapido</strong>
        <nav class="drawer-tabs" aria-label="Sezioni del formulario">
          {TABS.map((t) => (
            <button
              type="button"
              key={t.id}
              aria-current={tab === t.id ? 'true' : undefined}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>
        <span class="spacer" />
        <button type="button" class="btn" onClick={props.onClose}>
          Chiudi
        </button>
      </div>
      <div class="drawer-body">
        {tab === 'asintotica' && (
          <section class="formula-sec">
            <h3>Gerarchia asintotica (da sinistra verso destra)</h3>
            <p class="mono">
              1 ≪ log log n ≪ log n ≪ n^c (0 &lt; c &lt; 1) ≪ n ≪ n log n ≪ n² ≪ n³ ≪ 2ⁿ ≪ n! ≪ nⁿ
            </p>
            <h3>Teorema Principale (Master Theorem): T(n) = a·T(n/b) + f(n)</h3>
            <p class="muted small">Con a ≥ 1, b &gt; 1 e soglia critica n^(log_b a):</p>
            <ul>
              <li>
                <strong>Caso 1</strong> — f(n) = O(n^(log_b a − ε)) con ε &gt; 0 ⇒{' '}
                <code>T(n) = Θ(n^(log_b a))</code>
              </li>
              <li>
                <strong>Caso 2</strong> — f(n) = Θ(n^(log_b a) · log^k n) con k ≥ 0 ⇒{' '}
                <code>T(n) = Θ(n^(log_b a) · log^(k+1) n)</code>
              </li>
              <li>
                <strong>Caso 3</strong> — f(n) = Ω(n^(log_b a + ε)) e a·f(n/b) ≤ c·f(n) (c &lt; 1) ⇒{' '}
                <code>T(n) = Θ(f(n))</code>
              </li>
            </ul>
            <h3>Serie notevoli</h3>
            <ul>
              <li>
                Aritmetica: <code>∑_(i=1..n) i = n(n+1)/2 = Θ(n²)</code>
              </li>
              <li>
                Geometrica (r ≠ 1): <code>∑_(i=0..k) rⁱ = (r^(k+1) − 1)/(r − 1)</code>
              </li>
              <li>
                Armonica: <code>H_n = ∑_(i=1..n) 1/i = Θ(log n)</code>
              </li>
            </ul>
            <p class="toolbar">
              <button type="button" class="btn small" onClick={() => goTheory('L01')}>
                Scheda L01
              </button>
              <button type="button" class="btn small" onClick={() => goTheory('L05')}>
                Scheda L05
              </button>
            </p>
          </section>
        )}

        {tab === 'ordinamenti' && (
          <section class="formula-sec">
            <h3>Confronto algoritmi di ordinamento</h3>
            <div class="scroll-x">
              <table class="history">
                <thead>
                  <tr>
                    <th scope="col">Algoritmo</th>
                    <th scope="col">Migliore</th>
                    <th scope="col">Medio</th>
                    <th scope="col">Peggiore</th>
                    <th scope="col">Spazio</th>
                    <th scope="col">Stabile</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Insertion Sort</td>
                    <td>Θ(n)</td>
                    <td>Θ(n²)</td>
                    <td>Θ(n²)</td>
                    <td>O(1)</td>
                    <td>Sì</td>
                  </tr>
                  <tr>
                    <td>Selection Sort</td>
                    <td>Θ(n²)</td>
                    <td>Θ(n²)</td>
                    <td>Θ(n²)</td>
                    <td>O(1)</td>
                    <td>No</td>
                  </tr>
                  <tr>
                    <td>Merge Sort</td>
                    <td>Θ(n log n)</td>
                    <td>Θ(n log n)</td>
                    <td>Θ(n log n)</td>
                    <td>Θ(n)</td>
                    <td>Sì</td>
                  </tr>
                  <tr>
                    <td>Quick Sort</td>
                    <td>Θ(n log n)</td>
                    <td>Θ(n log n)</td>
                    <td>Θ(n²)</td>
                    <td>O(log n) avg</td>
                    <td>No</td>
                  </tr>
                  <tr>
                    <td>Heap Sort</td>
                    <td>Θ(n log n)</td>
                    <td>Θ(n log n)</td>
                    <td>Θ(n log n)</td>
                    <td>O(1)</td>
                    <td>No</td>
                  </tr>
                  <tr>
                    <td>Counting Sort (chiavi 0..k)</td>
                    <td>Θ(n + k)</td>
                    <td>Θ(n + k)</td>
                    <td>Θ(n + k)</td>
                    <td>Θ(n + k)</td>
                    <td>Sì</td>
                  </tr>
                  <tr>
                    <td>Radix Sort (d cifre, base b)</td>
                    <td>Θ(d(n + b))</td>
                    <td>Θ(d(n + b))</td>
                    <td>Θ(d(n + b))</td>
                    <td>Θ(n + b)</td>
                    <td>Sì</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p class="muted small">
              Limite inferiore per ordinamento basato su confronti: <code>Ω(n log n)</code>.
            </p>
            <p class="toolbar">
              <button type="button" class="btn small" onClick={() => goTheory('L07')}>
                Scheda L07
              </button>
              <button type="button" class="btn small" onClick={() => goTheory('L08')}>
                Scheda L08
              </button>
              <button type="button" class="btn small" onClick={() => goTheory('L09')}>
                Scheda L09
              </button>
            </p>
          </section>
        )}

        {tab === 'strutture' && (
          <section class="formula-sec">
            <h3>Complessità strutture dati lineari e Heap</h3>
            <ul>
              <li>
                <strong>Array</strong>: accesso indice <code>O(1)</code>, ricerca lineare{' '}
                <code>O(n)</code>, ricerca binaria (ordinato) <code>O(log n)</code>.
              </li>
              <li>
                <strong>Lista concatenata</strong>: inserimento/rimozione in testa <code>O(1)</code>
                , ricerca <code>O(n)</code>.
              </li>
              <li>
                <strong>Pila / Coda</strong>: push/pop/enqueue/dequeue <code>O(1)</code>.
              </li>
              <li>
                <strong>Max/Min-Heap binario</strong>: <code>buildHeap</code> <code>Θ(n)</code>,{' '}
                <code>extractMax/Min</code> <code>O(log n)</code>, <code>insert</code>{' '}
                <code>O(log n)</code>, <code>max/min</code> <code>O(1)</code>; figli di{' '}
                <code>i</code> (0-based): <code>2i+1</code>, <code>2i+2</code>; padre:{' '}
                <code>⌊(i−1)/2⌋</code>.
              </li>
            </ul>
            <p class="toolbar">
              <button type="button" class="btn small" onClick={() => goTheory('L09')}>
                Heap (L09)
              </button>
              <button type="button" class="btn small" onClick={() => goTheory('L10')}>
                Liste (L10)
              </button>
              <button type="button" class="btn small" onClick={() => goTheory('L11')}>
                Pile &amp; Code (L11)
              </button>
            </p>
          </section>
        )}

        {tab === 'alberi' && (
          <section class="formula-sec">
            <h3>Alberi binari, ABR, AVL, B-alberi e Hash</h3>
            <ul>
              <li>
                <strong>Albero binario</strong> con n nodi: altezza minima <code>⌊log₂ n⌋</code>,
                massima <code>n − 1</code>; visite DFS (pre/in/post) e BFS: <code>Θ(n)</code>.
              </li>
              <li>
                <strong>ABR</strong>: ricerca/inserimento/cancellazione <code>O(h)</code> (in media{' '}
                <code>O(log n)</code>, caso peggiore <code>O(n)</code>).
              </li>
              <li>
                <strong>AVL</strong>: fattore di bilanciamento <code>|h(sx) − h(dx)| ≤ 1</code>;
                altezza <code>h = Θ(log n)</code>; tutte le operazioni in <code>O(log n)</code> con
                rotazioni singole o doppie.
              </li>
              <li>
                <strong>B-albero di grado minimo t ≥ 2</strong>: ogni nodo ≠ radice ha{' '}
                <code>[t − 1, 2t − 1]</code> chiavi (max <code>2t</code> figli); altezza{' '}
                <code>h ≤ log_t((n+1)/2) = O(log_t n)</code>.
              </li>
              <li>
                <strong>Tabelle Hash</strong> (fattore di carico <code>α = n/m</code>): ricerca con
                concatenamento in media <code>Θ(1 + α)</code>, caso peggiore <code>Θ(n)</code>.
              </li>
            </ul>
            <p class="toolbar">
              <button type="button" class="btn small" onClick={() => goTheory('L13')}>
                Hash (L13)
              </button>
              <button type="button" class="btn small" onClick={() => goTheory('L14')}>
                ABR (L14)
              </button>
              <button type="button" class="btn small" onClick={() => goTheory('L15')}>
                AVL (L15)
              </button>
              <button type="button" class="btn small" onClick={() => goTheory('L16')}>
                B-alberi (L16)
              </button>
            </p>
          </section>
        )}
      </div>
    </dialog>
  );
}
