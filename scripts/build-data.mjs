// Prepara i dati che il sito legge in public/dati/, a partire da dati/ e domande/.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = process.cwd();
const OUT_DIR = join(ROOT, 'public', 'dati');
const OUT_QUESTIONS_DIR = join(OUT_DIR, 'domande');
const TIPO_FIELDS = ['id', 'titolo', 'argomento', 'formato', 'frequenza', 'difficolta', 'trappole'];

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function writeCompactJson(path, data) {
  writeFileSync(path, JSON.stringify(data), 'utf8');
}

function main() {
  const index = readJson(join(ROOT, 'dati', 'indice.json'));
  rmSync(OUT_QUESTIONS_DIR, { recursive: true, force: true });
  mkdirSync(OUT_QUESTIONS_DIR, { recursive: true });

  const lezioni = [];
  const tipi = [];
  const errori = [];
  let totaleDomande = 0;

  for (const entry of index.lezioni) {
    const n = entry.lezione;
    const catalog = readJson(join(ROOT, 'dati', entry.file));
    const ids = new Set();

    for (const rawTipo of catalog.tipi) {
      const tipo = {};
      for (const field of TIPO_FIELDS) {
        tipo[field] = rawTipo[field];
      }
      tipo.lezione = n;
      tipi.push(tipo);
      ids.add(rawTipo.id);
    }

    const padded = String(n).padStart(2, '0');
    const sourcePath = join(ROOT, 'domande', `L${padded}.json`);
    const lezione = { numero: n, titolo: entry.titolo, domande: null };

    if (existsSync(sourcePath)) {
      const domande = readJson(sourcePath).domande ?? [];
      for (const d of domande) {
        if (!ids.has(d.tipo)) {
          errori.push(`${d.id}: tipo inesistente ${d.tipo}`);
        }
      }
      const relQuestions = `domande/L${padded}.json`;
      writeCompactJson(join(OUT_DIR, relQuestions), { lezione: n, domande });
      lezione.domande = relQuestions;
      totaleDomande += domande.length;
    }

    lezioni.push(lezione);
  }

  writeCompactJson(join(OUT_DIR, 'catalogo.json'), { versione: 1, lezioni, tipi });

  const conDomande = lezioni.filter((l) => l.domande !== null).length;
  console.log(
    `${tipi.length} tipi, ${totaleDomande} domande in ${conDomande} lezioni -> ${relative(ROOT, OUT_DIR)}`,
  );
  for (const e of errori) {
    console.error(`   ERRORE ${e}`);
  }
  process.exit(errori.length > 0 ? 1 : 0);
}

main();
