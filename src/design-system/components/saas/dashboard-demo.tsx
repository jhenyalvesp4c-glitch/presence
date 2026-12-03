/* FX: DashboardDemo — métricas, gráfico, tabela com status e janela de novo projeto (dados só da sessão).
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { useState, type FormEvent } from "react";
import { ArrowUpRight, Check, FolderOpen, Plus } from "lucide-react";
import { toast } from "sonner";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DsButton } from "../ds-button";
import { RevenueChart } from "./revenue-chart";

export function DashboardDemo({ compact = false }: { compact?: boolean }) {
  const [period, setPeriod] = useState("30 dias"),
    [creating, setCreating] = useState(false),
    [name, setName] = useState("");
  const [projects, setProjects] = useState([
    {
      id: 1,
      name: "Redesign da plataforma",
      type: "Design system",
      status: "Em andamento",
      owner: "JA",
    },
    { id: 2, name: "Dashboard analytics", type: "Interface", status: "Concluído", owner: "LC" },
    {
      id: 3,
      name: "Experiência de onboarding",
      type: "Motion design",
      status: "Em andamento",
      owner: "MR",
    },
  ]);
  const addProject = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    setProjects((items) => [
      ...items,
      { id: Date.now(), name: name.trim(), type: "Interface", status: "Em andamento", owner: "JA" },
    ]);
    setName("");
    setCreating(false);
    toast.success("Projeto adicionado ao workspace de demonstração");
  };
  return (
    <div className="ds-dashboard-demo">
      <div className="flex items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2">
          <span className="ds-status-dot" />
          <span className="ds-eyebrow !text-[8px]">WORKSPACE / ANALYTICS</span>
        </div>
        <div className="ds-segmented">
          {["7 dias", "30 dias"].map((value) => (
            <DsButton
              variant="ghost"
              key={value}
              className={period === value ? "ds-active" : ""}
              onClick={() => setPeriod(value)}
            >
              {value}
            </DsButton>
          ))}
        </div>
      </div>
      <div className="ds-metrics-row">
        {[
          {
            label: "Receita total",
            value: period === "30 dias" ? "R$ 24.580" : "R$ 8.720",
            change: "+12,8%",
          },
          {
            label: "Usuários ativos",
            value: period === "30 dias" ? "1.284" : "426",
            change: "+8,2%",
          },
          {
            label: "Taxa de conversão",
            value: period === "30 dias" ? "4,86%" : "5,12%",
            change: "+2,4%",
          },
        ].map((metric) => (
          <div className="ds-metric" key={metric.label}>
            <div className="flex justify-between">
              <small>{metric.label}</small>
              <ArrowUpRight className="ds-text-muted" size={12} />
            </div>
            <strong>{metric.value}</strong>
            <span className="ds-metric-change">
              <ArrowUpRight size={10} />
              {metric.change}
              <span className="ds-text-muted">vs. período anterior</span>
            </span>
          </div>
        ))}
      </div>
      {!compact && <RevenueChart period={period} />}
      <div className="flex items-center justify-between mt-6">
        <h3 className="text-xs font-medium">
          Projetos recentes
          <span className="ds-text-muted ml-2 ds-font-mono text-[9px]">
            {String(projects.length).padStart(2, "0")}
          </span>
        </h3>
        <DsButton variant="glass" size="sm" onClick={() => setCreating(true)}>
          <Plus size={12} />
          Novo projeto
        </DsButton>
      </div>
      <div className="overflow-x-auto">
        <table className="ds-demo-table">
          <thead>
            <tr>
              <th>PROJETO</th>
              <th className="ds-desktop-cell">CATEGORIA</th>
              <th>STATUS</th>
              <th className="ds-desktop-cell">RESPONSÁVEL</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {projects.map((project) => (
              <tr key={project.id}>
                <td>
                  <span className="flex items-center gap-2">
                    <FolderOpen className="ds-text-primary shrink-0" size={13} />
                    {project.name}
                  </span>
                </td>
                <td className="ds-text-muted ds-desktop-cell">{project.type}</td>
                <td>
                  <span
                    className={`ds-status-pill ${project.status === "Em andamento" ? "ds-pending" : ""}`}
                  >
                    {project.status}
                  </span>
                </td>
                <td className="ds-desktop-cell">
                  <span className="ds-avatar !size-6 !text-[7px]">{project.owner}</span>
                </td>
                <td>
                  <DsButton
                    variant="ghost"
                    size="icon"
                    className="ds-icon-control size-6"
                    title={project.status === "Concluído" ? "Reabrir projeto" : "Concluir projeto"}
                    onClick={() => {
                      setProjects((items) =>
                        items.map((item) =>
                          item.id === project.id
                            ? {
                                ...item,
                                status: item.status === "Concluído" ? "Em andamento" : "Concluído",
                              }
                            : item,
                        ),
                      );
                    }}
                  >
                    <Check size={12} />
                  </DsButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent className="ds-root">
          <DialogHeader>
            <DialogTitle>Novo projeto</DialogTitle>
            <DialogDescription>Workspace de demonstração · dados desta sessão</DialogDescription>
          </DialogHeader>
          <form onSubmit={addProject} className="space-y-5">
            <div>
              <label htmlFor="project-name" className="block text-xs mb-2">
                Nome do projeto
              </label>
              <input
                id="project-name"
                className="ds-input"
                required
                maxLength={80}
                placeholder="Ex.: Design system v2"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <DsButton variant="neon" type="submit" disabled={!name.trim()}>
              <Plus />
              Criar projeto
            </DsButton>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
