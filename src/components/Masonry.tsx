import { Children, useEffect, useState, type ReactNode } from "react";

/** Quantas colunas cabem: 1 no celular, 2 a partir de 640px e 3 a partir de 1280px (`max` limita, ex.: com a ficha aberta ao lado). */
export function useColumns(max = 3): number {
  const calc = () => {
    if (typeof window === "undefined" || !window.matchMedia) return 1;
    const n = window.matchMedia("(min-width: 1280px)").matches ? 3 : window.matchMedia("(min-width: 640px)").matches ? 2 : 1;
    return Math.min(n, max);
  };
  const [n, setN] = useState(calc);
  useEffect(() => {
    const on = () => setN(calc());
    on(); window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, [max]); // eslint-disable-line react-hooks/exhaustive-deps
  return n;
}

/** Cards de alturas diferentes sem buracos: cada coluna empilha os seus, e a ordem continua da esquerda para a direita (o 1º, 2º e 3º ficam na primeira linha). */
export function Masonry({ cols, children, gap = "gap-4", testId, linhas = false }: { cols: number; children: ReactNode; gap?: string; testId?: string; linhas?: boolean }) {
  const items = Children.toArray(children), n = Math.max(1, cols);
  // linhas: cada card começa na mesma altura que os vizinhos (podem sobrar espaços abaixo dos mais baixos), e a ordem lê-se de linha em linha
  if (linhas) return <div className={`grid w-full min-w-0 items-start ${gap} [&>*]:min-w-0`} style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }} data-testid={testId}>{items}</div>;
  const columns = Array.from({ length: n }, (_, k) => items.filter((_, i) => i % n === k));
  return <div className={`flex w-full min-w-0 items-start ${gap}`} data-testid={testId}>{columns.map((col, k) => <div key={k} className={`flex min-w-0 basis-0 flex-1 flex-col ${gap} [&>*]:min-w-0`}>{col}</div>)}</div>;
}
