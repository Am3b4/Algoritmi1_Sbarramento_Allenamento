export function ArrayCells(props: { elementi: readonly string[]; punctuation?: string }) {
  const { elementi, punctuation } = props;
  if (elementi.length === 0) {
    return <span class="arr-empty">[ ] (vuoto){punctuation ?? ''}</span>;
  }

  const conIndici = !elementi.some((e) => e === '…' || e === '...');
  const cells = (
    <span class="arr-cells" role="img" aria-label={`[${elementi.join(', ')}]`}>
      {elementi.map((valore, i) => (
        <span key={i} class="arr-cell" aria-hidden="true">
          {conIndici && <span class="arr-idx">{i}</span>}
          <span class="arr-val">{valore}</span>
        </span>
      ))}
    </span>
  );

  if (punctuation) {
    return (
      <span class="arr-with-punct">
        {cells}
        {punctuation}
      </span>
    );
  }
  return cells;
}
