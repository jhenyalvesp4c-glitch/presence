/** Suporte e Implantação são duas áreas separadas na página de Clientes. */
export type ClientArea = "suporte" | "implantacao";

/**
 * Implantação: só quem ainda está implantando.
 * Suporte: só quem tem tarefa aberta. Quem não tem tarefa só aparece ao buscar ou na visão "Em dia" (e se não estiver implantando).
 */
export function clientInArea(area: ClientArea, implementing: boolean, pendingTasks: number, showAll = false): boolean {
  if (area === "implantacao") return implementing;
  return pendingTasks > 0 || (showAll && !implementing);
}
