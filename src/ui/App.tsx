import { Component, type ComponentChildren, type ComponentType } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { useAppData } from './app-data';
import { Home, type AppPageProps } from './pages/Home';
import { NotFound } from './pages/NotFound';
import { usePwaStatus } from './pwa';
import { href, ROUTES, useLocation, type RouteId } from './router';
import { useTheme, type ThemePref } from './theme';
import { showToast, ToastHost } from './toast';

class ErrorBoundary extends Component<
  { routeKey: string; children: ComponentChildren },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidUpdate(prevProps: { routeKey: string }) {
    if (prevProps.routeKey !== this.props.routeKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }
  render() {
    if (this.state.hasError) {
      return (
        <section class="notice" role="alert">
          <h1>Qualcosa è andato storto</h1>
          <p>Si è verificato un errore imprevisto nella visualizzazione della pagina.</p>
          <p class="toolbar">
            <a class="btn primary" href={href('home')}>
              Torna alla Home
            </a>
            <button type="button" class="btn" onClick={() => window.location.reload()}>
              Ricarica la pagina
            </button>
          </p>
        </section>
      );
    }
    return this.props.children;
  }
}

type PageComp = ComponentType<AppPageProps>;

function lazyPage(loader: () => Promise<PageComp>): PageComp {
  let cached: PageComp | null = null;
  return function LazyPage(props: AppPageProps) {
    const [Comp, setComp] = useState<PageComp | null>(() => cached);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
      if (cached) return;
      let alive = true;
      void loader()
        .then((loaded) => {
          cached = loaded;
          if (alive) setComp(() => loaded);
        })
        .catch(() => {
          if (alive) setFailed(true);
        });
      return () => {
        alive = false;
      };
    }, []);

    if (failed) {
      return (
        <section class="notice" role="alert">
          <p>Impossibile caricare questa sezione offline o per errore di rete.</p>
          <button type="button" class="btn" onClick={() => window.location.reload()}>
            Riprova
          </button>
        </section>
      );
    }
    if (!Comp) return <p class="muted">Caricamento sezione…</p>;
    return <Comp {...props} />;
  };
}

const ExamPage = lazyPage(() => import('./pages/Exam').then((m) => m.Exam));
const TrainingPage = lazyPage(() => import('./pages/Training').then((m) => m.Training));
const ReviewPage = lazyPage(() => import('./pages/Review').then((m) => m.Review));
const TheoryPage = lazyPage(() => import('./pages/Theory').then((m) => m.Theory));
const ExercisesPage = lazyPage(() => import('./pages/Exercises').then((m) => m.Exercises));
const CorrectionPage = lazyPage(() => import('./pages/Correction').then((m) => m.Correction));
const StatsPage = lazyPage(() => import('./pages/Stats').then((m) => m.Stats));
const BookmarksPage = lazyPage(() => import('./pages/Bookmarks').then((m) => m.Bookmarks));

const PAGES: Record<RouteId, PageComp> = {
  home: Home,
  simulazione: ExamPage,
  allenamento: TrainingPage,
  ripasso: ReviewPage,
  teoria: TheoryPage,
  esercizi: ExercisesPage,
  statistiche: StatsPage,
  preferiti: BookmarksPage,
  correzione: CorrectionPage,
};

const THEME_NEXT: Record<ThemePref, ThemePref> = {
  system: 'light',
  light: 'sepia',
  sepia: 'dark',
  dark: 'system',
};

const THEME_LABEL: Record<ThemePref, string> = {
  system: 'Tema: Sistema',
  light: 'Tema: Chiaro',
  sepia: 'Tema: Carta',
  dark: 'Tema: Scuro',
};

const THEME_SHORT: Record<ThemePref, string> = {
  system: 'Sistema',
  light: 'Chiaro',
  sepia: 'Carta',
  dark: 'Scuro',
};

function ThemeIcon({ theme }: { theme: ThemePref }) {
  const common = {
    class: 'theme-icon',
    width: 16,
    height: 16,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': 2,
    'stroke-linecap': 'round' as const,
    'stroke-linejoin': 'round' as const,
    'aria-hidden': true,
  };
  if (theme === 'light') {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
      </svg>
    );
  }
  if (theme === 'sepia') {
    return (
      <svg {...common}>
        <path d="M2 5.5A2.5 2.5 0 0 1 4.5 3H10a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4.5A2.5 2.5 0 0 0 2 19.5Z" />
        <path d="M22 5.5A2.5 2.5 0 0 0 19.5 3H14a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h5.5a2.5 2.5 0 0 1 2.5 2.5Z" />
      </svg>
    );
  }
  if (theme === 'dark') {
    return (
      <svg {...common}>
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  );
}

type ShortcutsComp = typeof import('./components/ShortcutsDialog').ShortcutsDialog;
let cachedShortcuts: ShortcutsComp | null = null;
type A11yComp = typeof import('./components/A11yDialog').A11yDialog;
let cachedA11y: A11yComp | null = null;
type FormulaComp = typeof import('./components/FormulaDialog').FormulaDialog;
let cachedFormula: FormulaComp | null = null;

export function App() {
  const { route, params } = useLocation();
  const appData = useAppData();
  const [theme, setTheme] = useTheme();
  const pwa = usePwaStatus();
  const [formulaOpen, setFormulaOpen] = useState(false);
  const [FormulaComp, setFormulaComp] = useState<FormulaComp | null>(() => cachedFormula);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [ShortcutsComp, setShortcutsComp] = useState<ShortcutsComp | null>(() => cachedShortcuts);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [A11yDialogComp, setA11yDialogComp] = useState<A11yComp | null>(() => cachedA11y);
  const [navOpen, setNavOpen] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const Page = route ? PAGES[route] : null;
  const routeKey = `${route ?? 'null'}/${params.join('/')}`;
  const inExamSession = route === 'simulazione' && Boolean(appData.archive?.sessioneInCorso());

  useEffect(() => {
    setNavOpen(false);
  }, [routeKey]);

  useEffect(() => {
    if (inExamSession && formulaOpen) setFormulaOpen(false);
  }, [inExamSession, formulaOpen]);

  useEffect(() => {
    if (!a11yOpen || cachedA11y) return;
    let alive = true;
    void import('./components/A11yDialog')
      .then((m) => {
        cachedA11y = m.A11yDialog;
        if (alive) setA11yDialogComp(() => m.A11yDialog);
      })
      .catch(() => {
        if (!alive) return;
        setA11yOpen(false);
        showToast('Impossibile aprire il pannello. Controlla la connessione e riprova.');
      });
    return () => {
      alive = false;
    };
  }, [a11yOpen]);

  useEffect(() => {
    if (!formulaOpen || cachedFormula) return;
    let alive = true;
    void import('./components/FormulaDialog')
      .then((m) => {
        cachedFormula = m.FormulaDialog;
        if (alive) setFormulaComp(() => m.FormulaDialog);
      })
      .catch(() => {
        if (!alive) return;
        setFormulaOpen(false);
        showToast('Impossibile aprire il pannello. Controlla la connessione e riprova.');
      });
    return () => {
      alive = false;
    };
  }, [formulaOpen]);

  useEffect(() => {
    if (!shortcutsOpen || cachedShortcuts) return;
    let alive = true;
    void import('./components/ShortcutsDialog')
      .then((m) => {
        cachedShortcuts = m.ShortcutsDialog;
        if (alive) setShortcutsComp(() => m.ShortcutsDialog);
      })
      .catch(() => {
        if (!alive) return;
        setShortcutsOpen(false);
        showToast('Impossibile aprire il pannello. Controlla la connessione e riprova.');
      });
    return () => {
      alive = false;
    };
  }, [shortcutsOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        if (document.querySelector('dialog[open]')) return;
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('app:correct'));
        return;
      }
      if (e.altKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        if (document.querySelector('dialog[open]')) return;
        e.preventDefault();
        window.dispatchEvent(
          new CustomEvent('app:nav', { detail: e.key === 'ArrowRight' ? 1 : -1 }),
        );
        return;
      }
      if (e.key === '?' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const el = document.activeElement as HTMLElement | null;
        const tag = el?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el?.isContentEditable) {
          return;
        }
        e.preventDefault();
        setShortcutsOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const label = ROUTES.find((r) => r.id === route)?.label;
    document.title =
      route && route !== 'home' && label
        ? `${label} — Algoritmi 1 — Allenamento`
        : 'Algoritmi 1 — Allenamento';
    setAnnouncement(label ? `Pagina: ${label}` : 'Pagina non trovata');
  }, [route]);

  return (
    <>
      <div class="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
      <button
        type="button"
        class="skip-link"
        onClick={() => document.getElementById('main')?.focus()}
      >
        Vai al contenuto
      </button>
      <header class="site-header">
        <a class="brand" href={href('home')}>
          Algoritmi 1 <span class="brand-mz">algo1</span>
        </a>
        <nav id="site-nav" class={`site-nav${navOpen ? ' open' : ''}`} aria-label="Sezioni">
          <ul class="nav-list">
            {ROUTES.filter((r) => r.id !== 'home' && r.id !== 'correzione').map((r) => (
              <li key={r.id}>
                <a href={href(r.id)} aria-current={route === r.id ? 'page' : undefined}>
                  {r.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div class="header-actions">
          {!inExamSession && (
            <button
              type="button"
              class="theme-btn"
              aria-haspopup="dialog"
              onClick={() => setFormulaOpen(true)}
              title="Apri formulario rapido"
            >
              Formulario
            </button>
          )}
          <button
            type="button"
            class="theme-btn"
            aria-haspopup="dialog"
            onClick={() => setA11yOpen(true)}
            title="Dimensione testo, alto contrasto e lettura facilitata"
          >
            Accessibilità
          </button>
          <button
            type="button"
            class="theme-btn theme-cycle-btn"
            aria-label={`${THEME_LABEL[theme]} (clicca per cambiare)`}
            title={THEME_LABEL[theme]}
            onClick={() => setTheme(THEME_NEXT[theme])}
          >
            <ThemeIcon theme={theme} />
            <span>{THEME_SHORT[theme]}</span>
          </button>
          <button
            type="button"
            class="theme-btn nav-toggle"
            aria-expanded={navOpen}
            aria-controls="site-nav"
            onClick={() => setNavOpen((v) => !v)}
          >
            {navOpen ? 'Chiudi menu' : 'Menu'}
          </button>
        </div>
      </header>
      {FormulaComp && (
        <FormulaComp open={formulaOpen && !inExamSession} onClose={() => setFormulaOpen(false)} />
      )}
      {ShortcutsComp && (
        <ShortcutsComp open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      )}
      {A11yDialogComp && <A11yDialogComp open={a11yOpen} onClose={() => setA11yOpen(false)} />}
      {pwa.updateAvailable && (
        <div class="notice pwa-banner" role="status">
          <span>È disponibile una nuova versione dell’app.</span>
          <button type="button" class="btn" onClick={pwa.applyUpdate}>
            Aggiorna
          </button>
        </div>
      )}
      <main id="main" tabIndex={-1}>
        <ErrorBoundary routeKey={routeKey}>
          {!Page ? (
            <NotFound />
          ) : appData.error ? (
            <section class="notice" role="alert">
              <h1>Errore di caricamento</h1>
              <p>{appData.error}</p>
              <button type="button" class="btn primary" onClick={appData.retry}>
                Riprova
              </button>
            </section>
          ) : !appData.catalog || !appData.archive ? (
            <p class="muted">Caricamento catalogo domande e archivio…</p>
          ) : (
            <div class="page-view" key={routeKey}>
              <Page params={params} catalog={appData.catalog} archive={appData.archive} />
            </div>
          )}
        </ErrorBoundary>
      </main>
      <footer class="site-footer">
        Progetto di studio non ufficiale. Nessun dato lascia il tuo browser.
        {pwa.offlineReady ? ' · Pronto offline' : ''}
        {' · '}
        <button type="button" class="linklike" onClick={() => setShortcutsOpen(true)}>
          Scorciatoie (?)
        </button>
        {' · '}
        <a href="https://am3b4.github.io/AllenamentoInformatica/">Tutte le materie</a>
      </footer>
      <ToastHost />
    </>
  );
}
