/* Cabeçalho de cada demonstração (título + tecnologia).
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
export function DemoLabel({ title, tech }: { title: string; tech: string }) {
  return (
    <div className="ds-demo-label">
      <h3>{title}</h3>
      <span>{tech}</span>
    </div>
  );
}
