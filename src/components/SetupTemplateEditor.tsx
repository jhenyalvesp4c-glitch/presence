/** Editor do roteiro de implantação padrão do projeto: configurado uma vez, todo cliente novo já nasce com ele. */
import { useState, type CSSProperties } from "react";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, ChevronDown, Lightbulb, Loader2, Plus, RotateCcw, Rocket, Trash2 } from "lucide-react";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useClients } from "@/lib/data/clients";
import { useSetupPlaybookActions, type SetupPlaybook } from "@/lib/data/setup-playbooks";
import { useSetupTemplate, useSetupTemplateActions } from "@/lib/data/setup-templates";
import { SETUP_TEMPLATE, sanitizeTemplate, type SetupPhaseDef } from "@/lib/setup";

const tint = (v: string) => ({ "--glow": `var(--${v})` }) as CSSProperties;
const TONES = ["cyan", "violet", "emerald", "amber", "pink"] as const;
const rk = () => Math.random().toString(36).slice(2, 7);
const clone = (p: SetupPhaseDef[]): SetupPhaseDef[] => p.map((x) => ({ ...x, steps: x.steps.map((s) => ({ ...s })) }));

export function SetupTemplateEditor({ projectId, onClose }: { projectId: string; onClose: () => void }) {
  const q = useSetupTemplate(projectId), acts = useSetupTemplateActions(projectId), clients = useClients(projectId).data ?? [];
  const [asking, setAsking] = useState(false);
  const n = clients.filter((c) => !c.setupPlaybookId).length;
  if (q.isPending) return <Dialog open onOpenChange={(o) => { if (!o) onClose(); }}><DialogContent className="max-w-sm border-white/10 bg-background" aria-describedby={undefined}><DialogTitle className="sr-only">Carregando</DialogTitle><p className="py-6 text-center text-sm text-muted-foreground"><Loader2 size={14} className="mr-2 inline animate-spin" />Carregando…</p></DialogContent></Dialog>;
  if (asking) return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-w-md rounded-[2rem] border-white/10 bg-[oklch(0.14_0.035_265/0.92)] backdrop-blur-2xl" aria-describedby={undefined} data-testid="implantacao-aplicar">
        <DialogTitle className="font-display text-lg font-semibold">Padrão salvo. Alterar para todos?</DialogTitle>
        <p className="text-sm leading-relaxed text-muted-foreground">Os clientes <b className="text-foreground">novos</b> já nascem com o padrão atualizado. {n > 0 ? <>Quer também alterar os {n} {n === 1 ? "cliente atual" : "clientes atuais"}? Eles passam para o roteiro novo, mantendo o andamento dos passos que continuam.</> : "Você ainda não tem clientes neste padrão."}</p>
        <p className="text-xs text-muted-foreground">Se preferir, deixe como está e puxe só o que falta dentro de cada cliente, na aba Implantação.</p>
        <div className="flex flex-wrap justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} disabled={acts.applyAll.isPending} data-testid="implantacao-so-novos" className="rounded-full border border-white/15 px-5 py-2 text-sm text-muted-foreground transition hover:text-foreground">Só para novos</button>
          {n > 0 && <button type="button" disabled={acts.applyAll.isPending} data-testid="implantacao-aplicar-todos" onClick={() => acts.applyAll.mutate(undefined, { onSuccess: (r) => { toast.success(`Alterado em ${r.total} ${r.total === 1 ? "cliente" : "clientes"}${r.failed ? ` (${r.failed} com erro)` : ""}`); onClose(); }, onError: (e) => toast.error((e as Error).message) })} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan to-violet px-6 py-2 text-sm font-semibold text-background disabled:opacity-60">{acts.applyAll.isPending && <Loader2 size={13} className="animate-spin" />}Alterar para todos ({n})</button>}
        </div>
      </DialogContent>
    </Dialog>);
  return <Editor key={q.dataUpdatedAt} initial={q.data?.phases.length ? q.data.phases : q.data?.custom ? SETUP_TEMPLATE : [{ id: "p-novo", name: "", tone: "cyan", goal: "", steps: [{ key: "t-novo", title: "", hint: "" }] }]} custom={!!q.data?.custom} onClose={onClose} save={(p) => acts.save.mutate(p, { onSuccess: () => { toast.success("Padrão do projeto salvo (clientes atuais não mudaram)"); setAsking(true); }, onError: (e) => toast.error((e as Error).message) })} reset={() => acts.reset.mutate(undefined, { onSuccess: () => { toast.success("Modelo inicial restaurado (clientes atuais não mudaram)"); onClose(); }, onError: (e) => toast.error((e as Error).message) })} busy={acts.save.isPending || acts.reset.isPending} />;
}

/** Editor de um roteiro alternativo (criar ou editar): tem nome próprio e não altera clientes que já existem. */
export function SetupPlaybookEditor({ projectId, playbook, onClose }: { projectId: string; playbook: SetupPlaybook | null; onClose: () => void }) {
  const acts = useSetupPlaybookActions(projectId);
  const blank: SetupPhaseDef[] = [{ id: "p-novo", name: "", tone: "cyan", goal: "", steps: [{ key: "t-novo", title: "", hint: "" }] }];
  return <Editor initial={playbook?.phases.length ? playbook.phases : blank} custom={false} onClose={onClose} busy={acts.save.isPending || acts.remove.isPending} reset={() => undefined}
    alt={{ name: playbook?.name ?? "", isNew: !playbook, remove: playbook ? () => acts.remove.mutate(playbook.id, { onSuccess: () => { toast.success("Roteiro excluído"); onClose(); }, onError: (e) => toast.error((e as Error).message) }) : undefined }}
    save={(p, name) => acts.save.mutate({ ...(playbook ? { id: playbook.id } : {}), name: name ?? "", phases: p }, { onSuccess: () => { toast.success(playbook ? "Roteiro salvo" : "Roteiro criado"); onClose(); }, onError: (e) => toast.error((e as Error).message) })} />;
}

function Editor({ initial, custom, onClose, save, reset, busy, alt }: { initial: SetupPhaseDef[]; custom: boolean; onClose: () => void; save: (p: SetupPhaseDef[], name?: string) => void; reset: () => void; busy: boolean; alt?: { name: string; isNew: boolean; remove?: (() => void) | undefined } }) {
  const [pbName, setPbName] = useState(alt?.name ?? "");
  const [phases, setPhases] = useState(() => clone(initial)), [open, setOpen] = useState<number | null>(0), [hintOpen, setHintOpen] = useState<string | null>(null), [adding, setAdding] = useState<Record<number, string>>({});
  const mut = (fn: (p: SetupPhaseDef[]) => SetupPhaseDef[]) => setPhases((l) => fn(clone(l)));
  const total = phases.reduce((a, p) => a + p.steps.length, 0), valid = !!sanitizeTemplate(phases);
  const fld = "min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/50";
  return (
    <Dialog open onOpenChange={(o) => { if (!o && !busy) onClose(); }}>
      <DialogContent className="max-h-[92dvh] max-w-[38rem] overflow-hidden rounded-[2rem] border-white/10 bg-[oklch(0.14_0.035_265/0.84)] p-0 shadow-[0_40px_120px_-30px_var(--violet)] backdrop-blur-2xl [&>button]:right-5 [&>button]:top-5 [&>button]:rounded-full [&>button]:border [&>button]:border-white/10 [&>button]:p-1.5" data-testid="implantacao-modelo" aria-describedby={undefined}>
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden"><span className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-[var(--cyan)] opacity-[0.14] blur-3xl" style={{ animation: "fin-aurora 18s ease-in-out infinite" }} /><span className="absolute -bottom-28 -right-20 h-64 w-64 rounded-full bg-[var(--violet)] opacity-[0.18] blur-3xl" style={{ animation: "fin-aurora 22s ease-in-out infinite reverse" }} /></div>
        <div className="relative max-h-[92dvh] overflow-y-auto px-7 pb-6 pt-7 scroll-neon">
          <div className="mb-5 flex items-center gap-3"><span className="icon-tile h-10 w-10 shrink-0 !rounded-full shadow-[0_0_28px_-6px_var(--glow)]" style={tint("cyan")}><Rocket size={16} /></span><div className="min-w-0"><p className="mono-caps">{alt ? "Roteiro alternativo" : custom ? "Padrão do projeto" : "Modelo inicial"}</p><DialogTitle className="font-display text-lg font-semibold">{alt ? (alt.isNew ? "Novo roteiro de implantação" : "Editar roteiro") : "Roteiro de implantação"}</DialogTitle></div></div>
          {alt && <input value={pbName} onChange={(e) => setPbName(e.target.value)} maxLength={80} placeholder="Nome do roteiro (ex.: Checklist 2026)" aria-label="Nome do roteiro" data-testid="roteiro-nome" className="mb-4 w-full rounded-2xl border border-white/10 bg-black/25 px-4 py-2.5 text-sm outline-none transition focus:border-cyan/50" />}
          {alt ? <p className="mb-5 text-xs leading-relaxed text-muted-foreground">Na hora de criar um cliente você escolhe entre o padrão do projeto e este roteiro. Salvar aqui não altera clientes que já existem. {phases.length} fases · {total} passos.</p> : <p className="mb-5 text-xs leading-relaxed text-muted-foreground">Monte uma vez. Todo cliente novo (pelo playbook ou pela ficha) já começa com estas fases e passos, e você só ajusta o que for diferente. {phases.length} fases · {total} passos.</p>}

          <ol className="space-y-2.5">
            {phases.map((ph, i) => { const tone = TONES[i % TONES.length]!, on = open === i; return (
              <li key={i} className="rounded-2xl border border-white/10 bg-white/[0.03]" style={tint(tone)}>
                <div className="flex items-center gap-2 px-3 py-2.5">
                  <button onClick={() => setOpen(on ? null : i)} aria-expanded={on} aria-label={on ? "Recolher fase" : "Abrir fase"} className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[var(--glow)] bg-[color-mix(in_oklab,var(--glow)_18%,transparent)] text-[0.65rem] font-semibold">{i + 1}</button>
                  <input value={ph.name} onChange={(e) => mut((l) => { l[i]!.name = e.target.value; return l; })} aria-label={`Nome da fase ${i + 1}`} placeholder="Nome da fase" className={`${fld} font-medium`} />
                  <span className="shrink-0 text-[0.7rem] text-muted-foreground">{ph.steps.length}</span>
                  <button onClick={() => mut((l) => { if (i > 0) [l[i - 1], l[i]] = [l[i]!, l[i - 1]!]; return l; })} disabled={i === 0} aria-label="Subir fase" className="grid h-6 w-6 place-items-center rounded-md text-muted-foreground hover:text-foreground disabled:opacity-30"><ArrowUp size={12} /></button>
                  <button onClick={() => mut((l) => { if (i < l.length - 1) [l[i + 1], l[i]] = [l[i]!, l[i + 1]!]; return l; })} disabled={i === phases.length - 1} aria-label="Descer fase" className="grid h-6 w-6 place-items-center rounded-md text-muted-foreground hover:text-foreground disabled:opacity-30"><ArrowDown size={12} /></button>
                  <button onClick={() => { if (window.confirm(`Excluir a fase "${ph.name || i + 1}" e os ${ph.steps.length} passos dela?`)) mut((l) => l.filter((_, k) => k !== i)); }} aria-label="Excluir fase" className="grid h-6 w-6 place-items-center rounded-md text-muted-foreground hover:text-destructive"><Trash2 size={12} /></button>
                  <button onClick={() => setOpen(on ? null : i)} aria-label="Alternar" className="text-muted-foreground"><ChevronDown size={14} className={`transition ${on ? "rotate-180" : ""}`} /></button>
                </div>
                {on && <div className="space-y-1.5 border-t border-white/10 px-3 pb-3 pt-2.5" style={{ animation: "fin-rise .3s both" }}>
                  <input value={ph.goal} onChange={(e) => mut((l) => { l[i]!.goal = e.target.value; return l; })} placeholder="Objetivo da fase (opcional)" aria-label="Objetivo da fase" className={`${fld} w-full px-1 pb-1 text-xs text-muted-foreground`} />
                  {ph.steps.map((st, k) => { const hk = `${i}-${k}`; return (
                    <div key={st.key} className="group rounded-xl bg-black/20 px-2.5 py-1.5">
                      <div className="flex items-center gap-2"><span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--glow)]" />
                        <input value={st.title} onChange={(e) => mut((l) => { l[i]!.steps[k]!.title = e.target.value; return l; })} aria-label={`Passo ${k + 1} da fase ${i + 1}`} placeholder="Título do passo" className={fld} />
                        <button onClick={() => setHintOpen(hintOpen === hk ? null : hk)} aria-label="Editar como fazer" title="Como fazer" className={`grid h-6 w-6 place-items-center rounded-md transition ${hintOpen === hk || st.hint ? "text-cyan" : "text-muted-foreground hover:text-foreground"}`}><Lightbulb size={12} /></button>
                        <button onClick={() => mut((l) => { if (k > 0) [l[i]!.steps[k - 1], l[i]!.steps[k]] = [l[i]!.steps[k]!, l[i]!.steps[k - 1]!]; return l; })} disabled={k === 0} aria-label="Subir passo" className="grid h-6 w-6 place-items-center rounded-md text-muted-foreground opacity-0 hover:text-foreground disabled:opacity-0 group-hover:opacity-100"><ArrowUp size={11} /></button>
                        <button onClick={() => mut((l) => { const a = l[i]!.steps; if (k < a.length - 1) [a[k + 1], a[k]] = [a[k]!, a[k + 1]!]; return l; })} disabled={k === ph.steps.length - 1} aria-label="Descer passo" className="grid h-6 w-6 place-items-center rounded-md text-muted-foreground opacity-0 hover:text-foreground disabled:opacity-0 group-hover:opacity-100"><ArrowDown size={11} /></button>
                        <button onClick={() => mut((l) => { l[i]!.steps.splice(k, 1); return l; })} aria-label={`Excluir passo ${st.title}`} data-testid={`modelo-excluir-${i}-${k}`} className="grid h-6 w-6 place-items-center rounded-md text-muted-foreground hover:text-destructive"><Trash2 size={11} /></button></div>
                      {hintOpen === hk && <textarea value={st.hint} onChange={(e) => mut((l) => { l[i]!.steps[k]!.hint = e.target.value; return l; })} rows={3} placeholder="Como fazer este passo (aparece para você no modo guiado)" aria-label="Como fazer" className="mt-1.5 w-full rounded-lg border border-white/10 bg-black/30 p-2 text-xs outline-none focus:border-cyan/50" />}
                      {hintOpen === hk && <div className="mt-1.5 space-y-1.5 rounded-lg border border-amber/20 bg-amber/[0.04] p-2" data-testid={`modelo-cobranca-${i}-${k}`}>
                        <label className="flex items-center gap-2 text-[0.7rem] text-muted-foreground">Acompanhar dia a dia por
                          <select value={st.followDays ?? ""} onChange={(e) => mut((l) => { const x = l[i]!.steps[k]!; if (e.target.value) x.followDays = Number(e.target.value); else delete x.followDays; return l; })} aria-label="Dias de acompanhamento" data-testid={`modelo-acompanhar-${i}-${k}`} className="rounded-md border border-white/10 bg-black/30 px-1.5 py-0.5 text-[0.7rem] text-foreground"><option value="">não acompanhar</option>{[3, 5, 7, 10, 14].map((d) => <option key={d} value={d}>{d} dias</option>)}</select></label>
                        <label className="flex items-center gap-2 text-[0.7rem] text-muted-foreground">Cobrar de novo depois de
                          <select value={st.chaseDays ?? ""} onChange={(e) => mut((l) => { const x = l[i]!.steps[k]!; if (e.target.value) x.chaseDays = Number(e.target.value); else { delete x.chaseDays; delete x.chaseMsg; } return l; })} aria-label="Dias para cobrar de novo" className="rounded-md border border-white/10 bg-black/30 px-1.5 py-0.5 text-[0.7rem] text-foreground"><option value="">não cobrar</option>{[1, 2, 3, 5, 7, 14].map((d) => <option key={d} value={d}>{d} dia{d === 1 ? "" : "s"}</option>)}</select></label>
                        {st.chaseDays && <textarea value={st.chaseMsg ?? ""} onChange={(e) => mut((l) => { l[i]!.steps[k]!.chaseMsg = e.target.value.slice(0, 500); return l; })} rows={2} placeholder="Mensagem pronta da cobrança (opcional)" aria-label="Mensagem de cobrança" className="w-full rounded-md border border-white/10 bg-black/30 p-1.5 text-[0.7rem] outline-none focus:border-amber/50" />}
                      </div>}
                    </div>); })}
                  <form onSubmit={(e) => { e.preventDefault(); const t = (adding[i] ?? "").trim(); if (!t) return; mut((l) => { l[i]!.steps.push({ key: `t-${rk()}`, title: t, hint: "" }); return l; }); setAdding((a) => ({ ...a, [i]: "" })); }} className="flex items-center gap-2 rounded-full border border-dashed border-white/15 px-3 py-1.5 focus-within:border-cyan/50"><Plus size={13} className="text-cyan" /><input value={adding[i] ?? ""} onChange={(e) => setAdding((a) => ({ ...a, [i]: e.target.value }))} placeholder="Adicionar passo…" aria-label={`Novo passo na fase ${i + 1}`} data-testid={`modelo-novo-passo-${i}`} className={fld} /></form>
                </div>}
              </li>); })}
          </ol>
          <button onClick={() => { mut((l) => [...l, { id: `p-${rk()}`, name: "", tone: "cyan", goal: "", steps: [{ key: `t-${rk()}`, title: "", hint: "" }] }]); setOpen(phases.length); }} data-testid="modelo-nova-fase" className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 py-2.5 text-sm text-muted-foreground transition hover:border-cyan/50 hover:text-foreground"><Plus size={14} /> Nova fase</button>

          <div className="sticky -bottom-6 -mx-7 mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-[oklch(0.14_0.035_265/0.92)] px-7 pb-5 pt-4 backdrop-blur-xl">
            {alt ? <button onClick={() => { if (alt.remove && window.confirm("Excluir este roteiro? Clientes que já usam ele mantêm os passos que têm.")) alt.remove(); }} disabled={busy || !alt.remove} className="flex items-center gap-1.5 text-xs text-muted-foreground transition hover:text-destructive disabled:opacity-0"><Trash2 size={12} /> Excluir roteiro</button> : <button onClick={() => { if (window.confirm("Voltar ao modelo inicial? O padrão que você salvou será apagado (clientes que já têm roteiro não mudam).")) reset(); }} disabled={busy || !custom} className="flex items-center gap-1.5 text-xs text-muted-foreground transition hover:text-foreground disabled:opacity-40"><RotateCcw size={12} /> Restaurar modelo inicial</button>}
            {!alt && <p className="mr-auto max-w-xs text-[0.68rem] leading-snug text-muted-foreground">Ao salvar, os clientes <b className="text-foreground">novos</b> já nascem com o padrão. Para os atuais, você escolhe depois se quer alterar todos ou só puxar o que falta em cada cliente.</p>}
            <div className="flex items-center gap-2"><button onClick={onClose} disabled={busy} className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground">Cancelar</button><button onClick={() => save(phases, pbName)} disabled={busy || !valid || (!!alt && !pbName.trim())} data-testid="modelo-salvar" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan to-violet px-6 py-2.5 text-sm font-semibold text-background shadow-[0_0_32px_-8px_var(--cyan)] transition active:scale-[0.97] disabled:opacity-40 disabled:shadow-none">{busy ? <Loader2 size={14} className="animate-spin" /> : null} Salvar como padrão</button></div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
