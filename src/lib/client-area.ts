/** Suporte e Implantação são duas áreas separadas na página de Clientes. */
export type ClientArea = "suporte" | "implantacao";

/** Implantação: só quem ainda está implantando. Suporte: todos, menos quem só está implantando e não tem tarefa aberta. */
export function clientInArea(area: ClientArea, implementing: boolean, pendingTasks: number): boolean {
  return area === "implantacao" ? implementing : !implementing || pendingTasks > 0;
}
