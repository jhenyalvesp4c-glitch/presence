import { describe, expect, it } from "vitest";

import { etapaTokens, groupEtapas } from "@/lib/etapa-groups";

describe("etapas parecidas", () => {
  it("ignora palavras de estado e de ligação", () => {
    expect(etapaTokens("Aguardando horário de funcionamento")).toEqual(["horario", "funcion"]);
    expect(etapaTokens("Solicitei os horários de funcionamento, aguardando retorno")).toEqual(["horario", "funcion"]);
  });
  it("junta jeitos diferentes de dizer o mesmo e separa o que é diferente", () => {
    const e = (clientId: string, title: string) => ({ clientId, title });
    const g = groupEtapas([e("1", "Aguardando horário de funcionamento"), e("2", "Aguardando horário de funcionamento"), e("3", "Solicitei horário de funcionamento e estou aguardando o retorno"), e("4", "Criar usuários"), e("5", "Aguardando nomes pra criar os acessos"), e("6", "Enviar acessos para o Gestor")]);
    const horario = g.find((x) => x.titles.includes("Aguardando horário de funcionamento"))!;
    expect(horario.clientIds.sort()).toEqual(["1", "2", "3"]); expect(horario.count).toBe(3); expect(horario.titles).toHaveLength(2);
    expect(g.find((x) => x.label === "Criar usuários")!.count).toBe(1);
    expect(g.find((x) => x.label === "Enviar acessos para o Gestor")!.count).toBe(1);
  });
});
