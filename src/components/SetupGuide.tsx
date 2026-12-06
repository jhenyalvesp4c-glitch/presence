/**
 * Implantação do cliente: o roteiro aparece direto na ficha, organizado por etapas (fases), sem janela à parte.
 * Cada passo abre ali mesmo: como fazer, situação, solicitação/cobranças, anotações.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Bell, Check, ChevronDown, Lightbulb, Loader2, Pencil, Plus, Rocket, Sparkles, Trash2, Trophy, X } from "lucide-react";

import { ChasePanel } from "@/components/ChasePanel";
import { Ring } from "@/components/finance/charts";
import { useClientSetup, useSetupActions } from "@/lib/data/client-setup";
import { useSetupTemplate, useSetupTemplateActions } from "@/lib/data/setup-templates";
import { STATUS_LABEL, goalOfPhase, isFinished, progressOf, stepSince, templateFromSteps, toneOfPhase, type SetupStatus, type SetupStep } from "@/lib/setup";

const tint = (v: string) => ({ "--glow": `var(--${v})` }) as CSSProperties;
const TONE_OF: Record<SetupStatus, string> = { todo: "muted-foreground", doing: "cyan", done: "emerald", blocked: "destructive", na: "muted-foreground" };
type Acts = ReturnType<typeof useSetupActions>;

const err = (e: unknown) => toast.error(`Não consegui salvar: ${(e as Error).message}`);

/** Detalhe de um passo, aberto ali mesmo na lista. */
function StepDetail({ s, ordered, acts }: { s: SetupStep; ordered: SetupStep[]; acts: Acts }) {
  const [title, setTitle] = useState(s.title), [hint, setHint] = useState(s.hint), [note, setNote] = useState(s.note), [editHint, setEditHint] = useState(false);
  const busy = acts.chase.isPending || acts.request.isPending || acts.receive.isPending || acts.unchase.isPending || acts.unrequest.isPending;
  const saveTitle = () => { if (title.trim() && title.trim() !== s.title) acts.rename.mutate({ id: s.id, title }, { onError: err }); else setTitle(s.title); };
  const saveHint = () => { if (hint !== s.hint) acts.setHint.mutate({ id: s.id, hint }, { onError: err }); setEditHint(false); };
  const saveNote = () => { if (note !== s.note) acts.setNote.mutate({ id: s.id, note }, { onError: err }); };
  const samePhase = ordered.filter((x) => x.phase === s.phase), i = samePhase.findIndex((x) => x.id === s.id);
  const move = (dir: -1 | 1) => { const o = samePhase[i + dir]; if (o) acts.move.mutate({ a: { id: s.id, position: s.position }, b: { id: o.id, position: o.position } }, { onError: err }); };
  const remove = () => { if (window.confirm(`Excluir o passo "${s.title}"?`)) acts.remove.mutate(s.id, { onError: err }); };
  return (
    <div className="space-y-3 border-t border-white/10 px-3 pb-3 pt-3" style={{ animation: "fin-rise .3s both" }} data-testid={`passo-detalhe-${s.key}`}>
      <textarea value={title} rows={2} onChange={(e) => setTitle(e.target.value.replace(/\n/g, " "))} onBlur={saveTitle} aria-label="Título do passo" className="w-full resize-none rounded-lg border border-transparent bg-transparent text-sm font-semibold outline-none focus:border-cyan/40" />
      <div className="rounded-xl border border-cyan/25 bg-cyan/[0.05] p-3">
        <div className="mb-1 flex items-center justify-between"><p className="flex items-center gap-1.5 text-xs font-semibold text-cyan"><Lightbulb size={12} /> Como fazer</p>
          <button type="button" onClick={() => setEditHint((o) => !o)} aria-label="Editar como fazer" className="text-muted-foreground hover:text-foreground"><Pencil size={12} /></button></div>
        {editHint ? <textarea autoFocus value={hint} onChange={(e) => setHint(e.target.value)} onBlur={saveHint} rows={4} aria-label="Como fazer" className="w-full rounded-lg border border-cyan/40 bg-black/30 p-2 text-xs outline-none" />
          : <p className="whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">{s.hint || "Sem instruções ainda. Toque no lápis para escrever como fazer este passo."}</p>}
      </div>
      {s.chaseDays
        ? <ChasePanel key={`${s.id}-${s.chaseLog.length}-${s.chaseDays}`} chaseDays={s.chaseDays} chaseMsg={s.chaseMsg} chaseLog={s.chaseLog} since={stepSince(ordered, s.id)} busy={busy}
          onRequest={() => acts.request.mutate(s.id, { onSuccess: () => toast.success("Solicitação registrada: aguardando"), onError: err })}
          onReceive={() => acts.receive.mutate(s.id, { onSuccess: () => toast.success("Recebido: passo concluído"), onError: err })}
          onChase={() => acts.chase.mutate(s.id, { onSuccess: () => toast.success("Cobrança registrada"), onError: err })}
          onUndoChase={(at) => acts.unchase.mutate({ id: s.id, at }, { onSuccess: () => toast.success("Cobrança desfeita"), onError: err })} onUndoRequest={() => acts.unrequest.mutate(s.id, { onSuccess: () => toast.success("Solicitação desfeita"), onError: err })}
          onConfig={(days, msg) => acts.setChase.mutate({ id: s.id, days, msg }, { onError: err })} />
        : <button type="button" onClick={() => acts.setChase.mutate({ id: s.id, days: 1, msg: "" }, { onError: err })} data-testid="cobranca-ativar" className="inline-flex items-center gap-1.5 text-[0.7rem] text-muted-foreground transition hover:text-amber"><Bell size={11} /> Ativar solicitação e cobrança neste passo</button>}
      <div role="radiogroup" aria-label="Situação do passo" className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">{(["todo", "doing", "blocked", "na"] as SetupStatus[]).map((st) => <button key={st} type="button" role="radio" aria-checked={s.status === st} onClick={() => acts.setStatus.mutate({ id: s.id, status: st }, { onError: err })} className={`rounded-lg border px-2 py-1.5 text-[0.7rem] transition ${s.status === st ? "border-[var(--glow)] bg-[color-mix(in_oklab,var(--glow)_16%,transparent)] font-semibold" : "border-white/10 text-muted-foreground hover:text-foreground"}`} style={tint(TONE_OF[st])}>{s.chaseDays && st === "doing" ? "Aguardando" : STATUS_LABEL[st]}</button>)}</div>
      <label className="block space-y-1"><span className="mono-caps">Anotações deste cliente</span><textarea value={note} onChange={(e) => setNote(e.target.value)} onBlur={saveNote} rows={3} placeholder="O que foi combinado, acessos que faltam, quem respondeu…" className="w-full rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs outline-none placeholder:text-muted-foreground/50 focus:border-cyan/40" /></label>
      <div className="flex items-center justify-between text-muted-foreground">
        <span className="flex items-center gap-1"><button type="button" onClick={() => move(-1)} disabled={i <= 0} aria-label={`Subir ${s.title}`} className="grid h-7 w-7 place-items-center rounded-md hover:text-foreground disabled:opacity-30"><ArrowUp size={13} /></button><button type="button" onClick={() => move(1)} disabled={i < 0 || i >= samePhase.length - 1} aria-label={`Descer ${s.title}`} className="grid h-7 w-7 place-items-center rounded-md hover:text-foreground disabled:opacity-30"><ArrowDown size={13} /></button></span>
        <button type="button" onClick={remove} data-testid={`passo-excluir-${s.key}`} className="flex items-center gap-1 text-xs transition hover:text-destructive"><Trash2 size={12} /> Excluir passo</button>
      </div>
    </div>
  );
}

/** Implantação na ficha do cliente, organizada por etapas. */
export function SetupSummary({ clientId, projectId }: { clientId: string; clientName?: string; projectId: string }) {
  const q = useClientSetup(clientId), acts = useSetupActions(clientId, projectId), tpl = useSetupTemplate(projectId), tplActs = useSetupTemplateActions(projectId);
  const steps = q.data ?? [], prog = useMemo(() => progressOf(steps), [steps]);
  const ordered = useMemo(() => [...steps].sort((a, b) => a.phaseIndex - b.phaseIndex || a.position - b.position), [steps]);
  const [openStep, setOpenStep] = useState<string | null>(null), [phases, setPhases] = useState<Record<string, boolean>>({}), [adding, setAdding] = useState<Record<string, string>>({});
  const [renaming, setRenaming] = useState<string | null>(null), [phaseName, setPhaseName] = useState(""), [newPhase, setNewPhase] = useState<string | null>(null);
  // cliente sem roteiro (recém-criado ou importado): já cria a partir do padrão do projeto, sem precisar clicar
  const tried = useRef(false);
  useEffect(() => { if (q.isSuccess && steps.length === 0 && !tried.current && !tpl.isPending) { tried.current = true; acts.seed.mutate(undefined, { onError: () => undefined }); } }, [q.isSuccess, steps.length, tpl.isPending]); // eslint-disable-line react-hooks/exhaustive-deps
  if (q.isPending) return <p className="py-6 text-center text-sm text-muted-foreground"><Loader2 size={14} className="mr-2 inline animate-spin" />Carregando…</p>;
  if (q.isError) return <p className="py-4 text-center text-sm text-muted-foreground">Não consegui carregar a implantação agora.</p>;
  if (steps.length === 0 && acts.seed.isPending) return <p className="py-6 text-center text-sm text-muted-foreground"><Loader2 size={14} className="mr-2 inline animate-spin" />Montando o roteiro do projeto…</p>;
  if (steps.length === 0) return (
    <div className="space-y-3 rounded-2xl border border-dashed border-cyan/30 p-5 text-center" data-testid="implantacao-vazia">
      <span className="icon-tile mx-auto h-12 w-12 !rounded-2xl" style={tint("cyan")}><Rocket size={20} /></span>
      <p className="font-display text-base font-semibold">Roteiro de implantação</p>
      <p className="text-xs text-muted-foreground">{tpl.data?.phases.length ? <>Passo a passo para colocar o sistema do cliente no ar. {tpl.data.custom ? "Usa o padrão que você configurou neste projeto" : "Modelo inicial"}: {tpl.data.phases.length} etapas.</> : "Este projeto ainda não tem um roteiro padrão. Monte o playbook do projeto para os clientes já nascerem com a implantação."}</p>
      {!!tpl.data?.phases.length && <button onClick={() => acts.seed.mutate(undefined, { onSuccess: () => toast.success("Roteiro criado"), onError: (e) => toast.error(`Não consegui criar: ${(e as Error).message}`) })} disabled={acts.seed.isPending} className="rounded-full bg-gradient-to-r from-cyan to-violet px-5 py-2 text-sm font-semibold text-background disabled:opacity-60">Criar roteiro</button>}
    </div>);

  const complete = prog.total > 0 && prog.pct === 100, currentPhase = prog.next?.phase ?? null;
  const toggleStep = (s: SetupStep) => acts.setStatus.mutate({ id: s.id, status: isFinished(s.status) ? "todo" : "done" }, { onError: err });
  const savePhaseName = () => { const to = phaseName.trim(); if (renaming && to && to !== renaming) acts.renamePhase.mutate({ from: renaming, to }, { onError: err }); setRenaming(null); };
  const removePhase = (name: string) => { if (window.confirm(`Excluir a etapa "${name}" e todos os passos dela?`)) acts.removePhase.mutate(name, { onError: err }); };
  const createPhase = () => { const n = (newPhase ?? "").trim(); if (n) acts.addPhase.mutate({ name: n, phaseIndex: Math.max(-1, ...prog.phases.map((p) => p.index)) + 1 }, { onSuccess: () => setNewPhase(null), onError: err }); else setNewPhase(null); };

  return (
    <div className="space-y-4" data-testid="implantacao-resumo">
      <div className="flex items-center gap-4"><Ring pct={prog.pct} size={72} thickness={7} color={complete ? "var(--emerald)" : "var(--cyan)"}><span className="text-sm font-semibold tabular-nums">{prog.pct}%</span></Ring>
        <div className="min-w-0 flex-1"><p className="mono-caps">Implantação</p><p className="font-display text-base font-semibold">{prog.finished} de {prog.total} passos</p>{prog.next ? <p className="truncate text-xs text-muted-foreground">Próximo: {prog.next.title}</p> : <p className="text-xs text-emerald">Tudo concluído</p>}</div>
        <button onClick={() => { if (!window.confirm("Usar o roteiro deste cliente como padrão do projeto? Os próximos clientes começam com estas etapas, passos e \"como fazer\" (sem status nem anotações).")) return; tplActs.save.mutate(templateFromSteps(steps), { onSuccess: () => toast.success("Padrão do projeto salvo. Os próximos clientes já começam com ele."), onError: (e) => toast.error(`Não consegui salvar o padrão: ${(e as Error).message}`) }); }} disabled={tplActs.save.isPending} data-testid="implantacao-salvar-padrao" title="Usar o roteiro deste cliente como padrão do projeto" className="flex shrink-0 items-center gap-1.5 rounded-full border border-cyan/40 px-3 py-1.5 text-[0.7rem] text-cyan transition hover:bg-cyan/10 disabled:opacity-50"><Sparkles size={11} /> Padrão</button>
      </div>
      {complete && <div className="flex items-center gap-3 rounded-2xl border border-emerald/40 bg-emerald/10 p-3" data-testid="implantacao-completa"><Trophy size={20} className="text-emerald" /><p className="text-sm font-semibold text-emerald">Implantação concluída</p></div>}

      <ol className="space-y-2.5">
        {prog.phases.map((p, pi) => {
          const tone = toneOfPhase(p.name, pi), list = ordered.filter((x) => x.phase === p.name), isOpen = phases[p.name] ?? p.name === currentPhase, done = p.pct === 100;
          return (
            <li key={p.id} className="rounded-2xl border border-white/10 bg-white/[0.03]" style={{ ...tint(tone), animation: `fin-rise .4s ${pi * 0.05}s both` }} data-testid="implantacao-fase">
              <div className="flex items-center gap-2 px-3 py-2.5">
                <button type="button" onClick={() => setPhases((o) => ({ ...o, [p.name]: !isOpen }))} aria-expanded={isOpen} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                  <Ring pct={p.pct} size={38} thickness={4} color={`var(--${tone})`}>{done ? <Check size={13} className="text-emerald" /> : <span className="text-[0.6rem] font-semibold tabular-nums">{p.pct}%</span>}</Ring>
                  <span className="min-w-0 flex-1">{renaming === p.name
                    ? <input autoFocus value={phaseName} onClick={(e) => e.stopPropagation()} onChange={(e) => setPhaseName(e.target.value)} onBlur={savePhaseName} onKeyDown={(e) => { if (e.key === "Enter") savePhaseName(); if (e.key === "Escape") setRenaming(null); }} aria-label="Nome da etapa" className="w-full rounded-md border border-cyan/40 bg-black/30 px-2 py-0.5 text-sm outline-none" />
                    : <span className="block break-words text-sm font-semibold leading-tight">{p.name}</span>}
                    <span className="block text-[0.65rem] text-muted-foreground">{p.finished} de {p.total} passos{p.blocked > 0 ? ` · ${p.blocked} travado${p.blocked === 1 ? "" : "s"}` : ""}{p.name === currentPhase ? " · etapa atual" : ""}</span></span>
                  <ChevronDown size={14} className={`shrink-0 text-muted-foreground transition ${isOpen ? "rotate-180" : ""}`} />
                </button>
                {isOpen && <span className="flex shrink-0 items-center">
                  <button type="button" onClick={() => { setRenaming(p.name); setPhaseName(p.name); }} aria-label="Renomear etapa" data-testid="fase-renomear" className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:text-foreground"><Pencil size={12} /></button>
                  <button type="button" onClick={() => removePhase(p.name)} aria-label="Excluir etapa" data-testid="fase-excluir" className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:text-destructive"><X size={13} /></button></span>}
              </div>
              {isOpen && <div className="space-y-1.5 border-t border-white/10 px-2.5 pb-3 pt-2.5">
                {goalOfPhase(p.name) && <p className="px-1 pb-1 text-xs text-muted-foreground">{goalOfPhase(p.name)}</p>}
                {list.map((s) => { const fin = isFinished(s.status), cur = prog.next?.id === s.id, on = openStep === s.id; return (
                  <div key={s.id} className={`rounded-xl border transition ${on ? "border-cyan/50 bg-cyan/[0.06]" : cur ? "border-violet/50 bg-violet/[0.07]" : "border-white/10 bg-black/20"}`}>
                    <div className="flex items-center gap-2.5 px-2.5 py-2">
                      <button type="button" onClick={() => toggleStep(s)} aria-label={fin ? `Reabrir ${s.title}` : `Concluir ${s.title}`} data-testid={`passo-check-${s.key}`} className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border transition active:scale-90 ${fin ? "border-emerald bg-emerald/20 text-emerald" : "border-white/25 text-transparent hover:border-emerald hover:text-emerald/60"}`}><Check size={14} /></button>
                      <button type="button" onClick={() => setOpenStep(on ? null : s.id)} aria-expanded={on} data-testid={`passo-${s.key}`} className="min-w-0 flex-1 text-left">
                        {cur && !on && <span className="block text-[0.58rem] font-semibold uppercase tracking-[0.14em] text-violet">Etapa atual</span>}
                        <span className={`block break-words text-sm ${fin ? "text-muted-foreground line-through" : "font-medium"}`}>{s.title}</span></button>
                      <span className="tag shrink-0 !py-0 !text-[0.62rem]" style={tint(TONE_OF[s.status])}>{s.chaseDays && s.status === "doing" ? "Aguardando" : STATUS_LABEL[s.status]}</span>
                      <button type="button" onClick={() => setOpenStep(on ? null : s.id)} aria-label="Abrir detalhes" className="shrink-0 text-muted-foreground"><ChevronDown size={14} className={`transition ${on ? "rotate-180" : ""}`} /></button>
                    </div>
                    {on && <StepDetail key={s.id} s={s} ordered={ordered} acts={acts} />}
                  </div>); })}
                <form onSubmit={(e) => { e.preventDefault(); const t = (adding[p.name] ?? "").trim(); if (!t) return; acts.addStep.mutate({ phase: p.name, phaseIndex: p.index, title: t, position: Math.max(-1, ...list.map((x) => x.position)) + 1 }, { onSuccess: () => setAdding((a) => ({ ...a, [p.name]: "" })), onError: err }); }} className="flex items-center gap-2 rounded-full border border-dashed border-white/15 px-3 py-1.5 focus-within:border-cyan/50"><Plus size={13} className="text-cyan" /><input value={adding[p.name] ?? ""} onChange={(e) => setAdding((a) => ({ ...a, [p.name]: e.target.value }))} placeholder="Adicionar passo nesta etapa" aria-label="Novo passo" className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground/60" /></form>
              </div>}
            </li>); })}
      </ol>
      {newPhase === null
        ? <button onClick={() => setNewPhase("")} data-testid="fase-nova" className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 px-3 py-2 text-xs text-muted-foreground transition hover:border-cyan/50 hover:text-cyan"><Plus size={13} /> Nova etapa</button>
        : <input autoFocus value={newPhase} onChange={(e) => setNewPhase(e.target.value)} onBlur={createPhase} onKeyDown={(e) => { if (e.key === "Enter") createPhase(); if (e.key === "Escape") setNewPhase(null); }} placeholder="Nome da nova etapa" aria-label="Nome da nova etapa" className="w-full rounded-2xl border border-cyan/40 bg-black/30 px-3 py-2 text-sm outline-none" />}
    </div>
  );
}
