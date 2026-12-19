/**
 * Implantação do cliente: o roteiro aparece direto na ficha, organizado por etapas (fases), sem janela à parte.
 * Cada passo abre ali mesmo: como fazer, situação, solicitação/cobranças, anotações.
 */
import { copyText } from "@/lib/clipboard";
import { useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { toast } from "sonner";
import { AlertTriangle, ArrowDown, ArrowUp, Bell, Check, ChevronDown, Copy, Lightbulb, Loader2, MapPin, Pencil, Play, Plus, Rocket, Sparkles, ToggleRight, Trash2, Trophy, X } from "lucide-react";

import { HintView, hintFacts } from "@/components/HintView";
import { ChasePanel } from "@/components/ChasePanel";
import { FollowStrip } from "@/components/FollowStrip";
import { followMsg } from "@/lib/data/client-setup";
import { Ring } from "@/components/finance/charts";
import { useClients } from "@/lib/data/clients";
import { useSetupPlaybooks } from "@/lib/data/setup-playbooks";
import { useClientSetup, useSetupActions } from "@/lib/data/client-setup";
import { useSetupTemplate, useSetupTemplateActions } from "@/lib/data/setup-templates";
import { ALOHA_PROJECT_ID, STATUS_LABEL, followInfo, goalOfPhase, isFinished, progressOf, stepSince, templateFromSteps, toneOfPhase, type SetupStatus, type SetupStep } from "@/lib/setup";

const tint = (v: string) => ({ "--glow": `var(--${v})` }) as CSSProperties;
const TONE_OF: Record<SetupStatus, string> = { todo: "violet", doing: "pink", done: "emerald", blocked: "destructive", na: "muted-foreground" };
type Acts = ReturnType<typeof useSetupActions>;

const err = (e: unknown) => toast.error(`Não consegui salvar: ${(e as Error).message}`);

/** Seletor de duas opções, fino e com pílula que desliza (violeta). */
function Seg2({ label, opts, value, onPick, disabled }: { label: string; opts: [string, string]; value: 0 | 1 | null; onPick: (i: 0 | 1) => void; disabled?: boolean }) {
  return (
    <div className="flex items-center gap-2.5" role="radiogroup" aria-label={label}>
      <span className="w-[4.6rem] shrink-0 text-[0.7rem] text-muted-foreground">{label}</span>
      <div className="relative grid h-7 flex-1 grid-cols-2 rounded-full ring-1 ring-white/10">
        {value !== null && <span aria-hidden className="pointer-events-none absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-full transition-transform duration-300 [transition-timing-function:cubic-bezier(.22,1,.36,1)]" style={{ transform: `translateX(${value * 100}%)`, background: "linear-gradient(120deg, color-mix(in oklab, var(--violet) 32%, transparent), color-mix(in oklab, var(--pink) 22%, transparent))", boxShadow: "0 0 16px -4px var(--violet), inset 0 0 0 1px color-mix(in oklab, var(--violet) 55%, transparent)" }} />}
        {opts.map((o, i) => <button key={o} type="button" role="radio" aria-checked={value === i} disabled={disabled} onClick={() => onPick(i as 0 | 1)} className={`relative z-10 rounded-full text-[0.72rem] transition duration-300 ${value === i ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground"}`}>{o}</button>)}
      </div>
    </div>);
}

/** Chips de relance de um passo (onde fica, textos, chaves, aviso), tirados do "Como fazer" sem mudar o texto. */
function StepChips({ s, aloha }: { s: SetupStep; aloha: boolean }) {
  const f = useMemo(() => hintFacts(s.hint), [s.hint]);
  const chips: { k: string; icon: ReactNode; text: string; tone: string }[] = [];
  if (f.where) chips.push({ k: "onde", icon: <MapPin size={9} />, text: f.where, tone: "cyan" });
  if (f.texts) chips.push({ k: "textos", icon: <Copy size={9} />, text: `${f.texts} ${f.texts === 1 ? "texto" : "textos"} para copiar`, tone: "pink" });
  if (aloha && f.toggles) chips.push({ k: "chaves", icon: <ToggleRight size={9} />, text: `${f.toggles} ${f.toggles === 1 ? "ajuste" : "ajustes"}`, tone: "emerald" });
  if (f.warn) chips.push({ k: "aviso", icon: <AlertTriangle size={9} />, text: "atenção", tone: "amber" });
  if (f.unverified) chips.push({ k: "conf", icon: null, text: "a confirmar", tone: "amber" });
  if (s.chaseDays && s.status === "doing") chips.push({ k: "espera", icon: <Bell size={9} />, text: s.waitKind === "equipe" ? "aguardando equipe" : "aguardando cliente", tone: s.waitKind === "equipe" ? "violet" : "amber" });
  if (!chips.length) return null;
  return <span className="mt-1.5 flex flex-wrap gap-1" data-testid="passo-chips">{chips.map((c) => <span key={c.k} className="inline-flex max-w-full items-center gap-1 truncate rounded-full border px-1.5 py-px font-mono text-[0.56rem] uppercase tracking-wider" style={{ color: `var(--${c.tone})`, borderColor: `color-mix(in oklab, var(--${c.tone}) 32%, transparent)`, background: `color-mix(in oklab, var(--${c.tone}) 9%, transparent)` }}>{c.icon}<span className="truncate">{c.text}</span></span>)}</span>;
}
const FILTERS = [["all", "Tudo"], ["todo", "A fazer"], ["doing", "Em andamento"], ["blocked", "Travados"], ["done", "Concluídos"]] as const;
type Filter = (typeof FILTERS)[number][0];
const matchFilter = (s: SetupStep, f: Filter) => f === "all" || (f === "done" ? isFinished(s.status) : s.status === f);
const SEG_BG: Record<SetupStatus, string> = { todo: "rgba(255,255,255,.12)", doing: "var(--pink)", done: "var(--emerald)", blocked: "var(--destructive)", na: "rgba(255,255,255,.22)" };

/** Detalhe de um passo, aberto ali mesmo na lista. */
function StepDetail({ s, ordered, acts, openHow }: { s: SetupStep; ordered: SetupStep[]; acts: Acts; openHow: boolean }) {
  const [title, setTitle] = useState(s.title), [hint, setHint] = useState(s.hint), [note, setNote] = useState(s.note), [editHint, setEditHint] = useState(false);
  const busy = acts.chase.isPending || acts.request.isPending || acts.receive.isPending || acts.unchase.isPending || acts.unrequest.isPending;
  const saveTitle = () => { if (title.trim() && title.trim() !== s.title) acts.rename.mutate({ id: s.id, title }, { onError: err }); else setTitle(s.title); };
  const saveHint = () => { if (hint !== s.hint) acts.setHint.mutate({ id: s.id, hint }, { onError: err }); setEditHint(false); };
  const saveNote = () => { if (note !== s.note) acts.setNote.mutate({ id: s.id, note }, { onError: err }); };
  const samePhase = ordered.filter((x) => x.phase === s.phase), i = samePhase.findIndex((x) => x.id === s.id);
  const move = (dir: -1 | 1) => { const o = samePhase[i + dir]; if (o) acts.move.mutate({ a: { id: s.id, position: s.position }, b: { id: o.id, position: o.position } }, { onError: err }); };
  const remove = () => { if (window.confirm(`Excluir o passo "${s.title}"?`)) acts.remove.mutate(s.id, { onError: err }); };
  const STS = ["todo", "doing", "blocked", "na"] as SetupStatus[], si = Math.max(0, STS.indexOf(s.status));
  const [howOpen, setHowOpen] = useState(openHow), [obsOpen, setObsOpen] = useState(false), [copied, setCopied] = useState(false);
  const copyNote = () => { void copyText(note).then((ok) => { if (!ok) { toast.error("Não consegui copiar. Selecione o texto e copie à mão."); return; } setCopied(true); setTimeout(() => setCopied(false), 1600); }); };
  return (
    <div className="relative space-y-4 px-3.5 pb-3.5 pt-1" style={{ animation: "fin-rise .3s both", ...tint(TONE_OF[s.status]) }} data-testid={`passo-detalhe-${s.key}`}>
      <textarea value={title} rows={2} onChange={(e) => setTitle(e.target.value.replace(/\n/g, " "))} onBlur={saveTitle} aria-label="Título do passo" className="w-full resize-none rounded-lg border border-transparent bg-transparent font-display text-[0.95rem] font-semibold leading-snug outline-none transition focus:border-violet/40" />
      <div role="radiogroup" aria-label="Situação do passo" data-testid="passo-situacao" className="relative grid grid-cols-4 rounded-full border border-white/10 bg-black/30 p-0.5">
        <span aria-hidden className="pointer-events-none absolute inset-y-0.5 left-0.5 w-[calc(25%-2px)] rounded-full transition-transform duration-300 [transition-timing-function:cubic-bezier(.22,1,.36,1)]" style={{ transform: `translateX(${si * 100}%)`, background: "color-mix(in oklab, var(--glow) 22%, transparent)", boxShadow: "0 0 14px -2px var(--glow), inset 0 0 0 1px color-mix(in oklab, var(--glow) 55%, transparent)" }} />
        {STS.map((st) => <button key={st} type="button" role="radio" aria-checked={s.status === st} onClick={() => acts.setStatus.mutate({ id: s.id, status: st }, { onError: err })} className={`relative z-10 truncate rounded-full px-1.5 py-1 text-[0.68rem] transition ${s.status === st ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground"}`}>{s.chaseDays && st === "doing" ? "Aguardando" : STATUS_LABEL[st]}</button>)}
      </div>
      <div>
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => setHowOpen((o) => !o)} aria-expanded={howOpen || editHint} className="mono-caps flex items-center gap-1.5 !text-violet/80 transition hover:!text-violet"><Lightbulb size={11} /> Como fazer <ChevronDown size={11} className={`transition ${howOpen || editHint ? "rotate-180" : ""}`} /></button>
          {(howOpen || editHint) && <button type="button" onClick={() => { setHowOpen(true); setEditHint((o) => !o); }} aria-label="Editar como fazer" className="text-muted-foreground transition hover:text-foreground"><Pencil size={12} /></button>}
        </div>
        {(howOpen || editHint) && <div className="mt-2 border-l-2 border-violet/40 pl-3" style={{ animation: "fin-rise .25s both" }}>
          {editHint ? <textarea autoFocus value={hint} onChange={(e) => setHint(e.target.value)} onBlur={saveHint} rows={4} aria-label="Como fazer" className="w-full rounded-lg border border-violet/40 bg-black/30 p-2 text-xs outline-none" />
            : s.hint ? <HintView hint={s.hint} toggles={openHow} /> : <p className="text-xs leading-relaxed text-muted-foreground">Sem instruções ainda. Toque no lápis para escrever como fazer este passo.</p>}
        </div>}
      </div>
      {!note.trim() && !obsOpen && <button type="button" onClick={() => setObsOpen(true)} data-testid="passo-obs-abrir" className="group inline-flex items-center gap-2 self-start rounded-full border border-dashed border-white/15 px-3 py-1.5 text-[0.72rem] text-muted-foreground transition hover:border-violet/50 hover:text-violet"><Plus size={12} className="text-violet" /> Adicionar observação ou mensagem</button>}
      {(note.trim() || obsOpen) && <div className="rounded-xl border border-white/10 bg-black/20 px-3 pb-2.5 pt-2 transition focus-within:border-violet/40 focus-within:shadow-[0_0_24px_-10px_var(--violet)]" data-testid="passo-obs">
        <div className="flex items-center justify-between"><span className="mono-caps">Observação ou mensagem</span>
          <button type="button" onClick={copyNote} disabled={!note.trim()} aria-label="Copiar observação" data-testid="passo-obs-copiar" className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.68rem] text-violet transition hover:bg-violet/10 disabled:opacity-30">{copied ? <><Check size={11} /> Copiado</> : <><Copy size={11} /> Copiar</>}</button></div>
        <textarea autoFocus={obsOpen && !note.trim()} value={note} onChange={(e) => setNote(e.target.value)} onBlur={() => { saveNote(); if (!note.trim()) setObsOpen(false); }} rows={4} aria-label="Observação ou mensagem deste passo" placeholder="Escreva aqui a mensagem, o texto ou o que foi combinado. Depois é só copiar e colar no CRM." className="mt-1 min-h-[5.5rem] w-full resize-y border-0 bg-transparent px-0 py-1 text-sm leading-relaxed outline-none placeholder:text-muted-foreground/50" />
      </div>}
      {s.followDays ? (() => { const fi = followInfo(s, Date.now()); return <FollowStrip info={fi} msg={followMsg(s.hint, fi.day)} busy={acts.followStart.isPending || acts.followMark.isPending}
        onStart={() => acts.followStart.mutate({ id: s.id, days: s.followDays! }, { onSuccess: () => toast.success("Acompanhamento iniciado: hoje é o Dia 1"), onError: err })}
        onMark={() => acts.followMark.mutate(s.id, { onSuccess: () => { toast.success("Dia marcado"); if (fi.marked.length + 1 >= fi.total) acts.setStatus.mutate({ id: s.id, status: "done" }, { onError: err }); }, onError: err })}
        onReset={() => { if (window.confirm("Reiniciar o acompanhamento? Os dias marcados serão apagados.")) acts.followReset.mutate(s.id, { onError: err }); }} />; })() : null}
      {s.chaseDays
        ? <ChasePanel key={`${s.id}-${s.chaseLog.length}-${s.chaseDays}`} chaseDays={s.chaseDays} chaseMsg={s.chaseMsg} chaseLog={s.chaseLog} since={stepSince(ordered, s.id)} busy={busy}
          onRequest={() => acts.request.mutate(s.id, { onSuccess: () => toast.success("Solicitação registrada: aguardando"), onError: err })}
          onReceive={() => acts.receive.mutate(s.id, { onSuccess: () => toast.success("Recebido: passo concluído"), onError: err })}
          onChase={() => acts.chase.mutate(s.id, { onSuccess: () => toast.success("Cobrança registrada"), onError: err })}
          onUndoChase={(at) => acts.unchase.mutate({ id: s.id, at }, { onSuccess: () => toast.success("Cobrança desfeita"), onError: err })} onUndoRequest={() => acts.unrequest.mutate(s.id, { onSuccess: () => toast.success("Solicitação desfeita"), onError: err })}
          onConfig={(days, msg) => acts.setChase.mutate({ id: s.id, days, msg }, { onError: err })} />
        : <button type="button" onClick={() => acts.setChase.mutate({ id: s.id, days: 1, msg: "" }, { onError: err })} data-testid="cobranca-ativar" className="group inline-flex items-center gap-2 text-[0.7rem] text-muted-foreground transition hover:text-amber"><span className="relative h-4 w-7 rounded-full border border-white/15 bg-black/30 transition group-hover:border-amber/60"><span className="absolute left-0.5 top-0.5 h-2.5 w-2.5 rounded-full bg-muted-foreground/60 transition group-hover:translate-x-3 group-hover:bg-amber" /></span><Bell size={11} /> Ativar solicitação e cobrança neste passo</button>}
      <div className="flex items-center justify-between text-muted-foreground opacity-70 transition hover:opacity-100">
        <span className="flex items-center gap-0.5"><button type="button" onClick={() => move(-1)} disabled={i <= 0} aria-label={`Subir ${s.title}`} className="grid h-7 w-7 place-items-center rounded-full transition hover:bg-white/10 hover:text-foreground disabled:opacity-30"><ArrowUp size={13} /></button><button type="button" onClick={() => move(1)} disabled={i < 0 || i >= samePhase.length - 1} aria-label={`Descer ${s.title}`} className="grid h-7 w-7 place-items-center rounded-full transition hover:bg-white/10 hover:text-foreground disabled:opacity-30"><ArrowDown size={13} /></button></span>
        <button type="button" onClick={remove} data-testid={`passo-excluir-${s.key}`} className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs transition hover:bg-destructive/10 hover:text-destructive"><Trash2 size={12} /> Excluir passo</button>
      </div>
    </div>
  );
}

/** Implantação na ficha do cliente, organizada por etapas. */
export function SetupSummary({ clientId, projectId }: { clientId: string; clientName?: string; projectId: string }) {
  const q = useClientSetup(clientId), acts = useSetupActions(clientId, projectId), tpl = useSetupTemplate(projectId), tplActs = useSetupTemplateActions(projectId);
  const pbs = useSetupPlaybooks(projectId).data ?? [], curPb = (useClients(projectId).data ?? []).find((c) => c.id === clientId)?.setupPlaybookId ?? null;
  const steps = q.data ?? [], prog = useMemo(() => progressOf(steps), [steps]);
  const ordered = useMemo(() => [...steps].sort((a, b) => a.phaseIndex - b.phaseIndex || a.position - b.position), [steps]);
  const [filter, setFilter] = useState<Filter>("all"), [openStep, setOpenStep] = useState<string | null>(null), [phases, setPhases] = useState<Record<string, boolean>>({}), [adding, setAdding] = useState<Record<string, string>>({});
  const [renaming, setRenaming] = useState<string | null>(null), [phaseName, setPhaseName] = useState(""), [newPhase, setNewPhase] = useState<string | null>(null);
  if (q.isPending) return <p className="py-6 text-center text-sm text-muted-foreground"><Loader2 size={14} className="mr-2 inline animate-spin" />Carregando…</p>;
  if (q.isError) return <p className="py-4 text-center text-sm text-muted-foreground">Não consegui carregar a implantação agora.</p>;
  if (steps.length === 0 && acts.seed.isPending) return <p className="py-6 text-center text-sm text-muted-foreground"><Loader2 size={14} className="mr-2 inline animate-spin" />Montando o roteiro do projeto…</p>;
  if (steps.length === 0) return (
    <div className="space-y-3 rounded-2xl border border-dashed border-violet/30 p-5 text-center" data-testid="implantacao-vazia">
      <span className="icon-tile mx-auto h-12 w-12 !rounded-2xl" style={tint("violet")}><Rocket size={20} /></span>
      <p className="font-display text-base font-semibold">Roteiro de implantação</p>
      <p className="text-xs text-muted-foreground">{tpl.data?.phases.length ? <>Passo a passo para colocar o sistema do cliente no ar. {tpl.data.custom ? "Usa o padrão que você configurou neste projeto" : "Modelo inicial"}: {tpl.data.phases.length} etapas.</> : "Este projeto ainda não tem um roteiro padrão. Monte o playbook do projeto para os clientes já nascerem com a implantação."}</p>
      {!!tpl.data?.phases.length && <button onClick={() => acts.seed.mutate(undefined, { onSuccess: () => toast.success("Roteiro criado"), onError: (e) => toast.error(`Não consegui criar: ${(e as Error).message}`) })} disabled={acts.seed.isPending} className="rounded-full bg-gradient-to-r from-violet to-pink px-5 py-2 text-sm font-semibold text-background disabled:opacity-60">Criar roteiro</button>}
    </div>);

  // o que o playbook (do cliente) tem e este cliente ainda não: passos e etapas novos
  const tplPhases = (curPb ? pbs.find((p) => p.id === curPb)?.phases : tpl.data?.phases) ?? [], have = new Set(steps.map((s) => s.key));
  const missing = tplPhases.reduce((n, ph) => n + ph.steps.filter((s) => !have.has(s.key)).length, 0), missingPhases = tplPhases.filter((ph) => ph.steps.some((s) => !have.has(s.key)) && !steps.some((s) => s.phase === ph.name)).length;
  // perfil do cliente: passos marcados na chave com ~ia / ~semia / ~api só valem para quem tem (ou não) IA e API Oficial
  const withTag = (tag: string) => steps.filter((s) => s.key.endsWith(`~${tag}`)), ia = withTag("ia"), semia = withTag("semia"), api = withTag("api");
  const hasProfile = ia.length + semia.length + api.length > 0, allNa = (l: SetupStep[]) => l.length > 0 && l.every((s) => s.status === "na");
  const setNa = (list: SetupStep[], na: boolean) => { const ids = list.filter((s) => (na ? s.status === "todo" : s.status === "na")).map((s) => s.id); if (ids.length) acts.setStatusMany.mutate({ ids, status: na ? "na" : "todo" }, { onError: err }); };
  const setIa = (com: boolean) => { setNa(ia, !com); setNa(semia, com); };
  const complete = prog.total > 0 && prog.pct === 100, currentPhase = prog.next?.phase ?? null;
  const toggleStep = (s: SetupStep) => acts.setStatus.mutate({ id: s.id, status: isFinished(s.status) ? "todo" : "done" }, { onError: err });
  const savePhaseName = () => { const to = phaseName.trim(); if (renaming && to && to !== renaming) acts.renamePhase.mutate({ from: renaming, to }, { onError: err }); setRenaming(null); };
  const removePhase = (name: string) => { if (window.confirm(`Excluir a etapa "${name}" e todos os passos dela?`)) acts.removePhase.mutate(name, { onError: err }); };
  const createPhase = () => { const n = (newPhase ?? "").trim(); if (n) acts.addPhase.mutate({ name: n, phaseIndex: Math.max(-1, ...prog.phases.map((p) => p.index)) + 1 }, { onSuccess: () => setNewPhase(null), onError: err }); else setNewPhase(null); };

  return (
    <div className="relative isolate space-y-4" data-testid="implantacao-resumo">
      <span aria-hidden className="pointer-events-none absolute -right-10 -top-12 -z-10 h-56 w-56 rounded-full bg-[var(--violet)] opacity-[0.16] blur-3xl" style={{ animation: "fin-aurora 20s ease-in-out infinite" }} />
      <span aria-hidden className="pointer-events-none absolute -bottom-10 -left-12 -z-10 h-48 w-48 rounded-full bg-[var(--pink)] opacity-[0.10] blur-3xl" style={{ animation: "fin-aurora 26s ease-in-out infinite reverse" }} />
      <div className="flex items-center gap-4"><Ring pct={prog.pct} size={72} thickness={7} color={complete ? "var(--emerald)" : "var(--pink)"}><span className="text-sm font-semibold tabular-nums">{prog.pct}%</span></Ring>
        <div className="min-w-0 flex-1"><p className="mono-caps">Implantação</p><p className="font-display text-base font-semibold">{prog.finished} de {prog.total} passos</p>{prog.next ? <p className="truncate text-xs text-muted-foreground">Próximo: {prog.next.title}</p> : <p className="text-xs text-emerald">Tudo concluído</p>}</div>
        <button onClick={() => { if (!window.confirm("Usar o roteiro deste cliente como padrão do projeto? Os próximos clientes começam com estas etapas, passos e \"como fazer\" (sem status nem anotações).")) return; tplActs.save.mutate(templateFromSteps(steps), { onSuccess: () => toast.success("Padrão do projeto salvo. Os próximos clientes já começam com ele."), onError: (e) => toast.error(`Não consegui salvar o padrão: ${(e as Error).message}`) }); }} disabled={tplActs.save.isPending} data-testid="implantacao-salvar-padrao" title="Usar o roteiro deste cliente como padrão do projeto" className="group/pad flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.7rem] text-violet/80 ring-1 ring-violet/25 transition duration-300 hover:text-violet hover:ring-violet/60 hover:shadow-[0_0_18px_-6px_var(--violet)] disabled:opacity-50"><Sparkles size={11} /> Padrão</button>
      </div>
      <div className="flex justify-end"><button type="button" data-testid="remover-implantacao" disabled={acts.clear.isPending} onClick={() => { if (window.confirm("Remover a implantação deste cliente? Os passos e anotações da implantação serão apagados. O cliente e as tarefas continuam.")) acts.clear.mutate(undefined, { onSuccess: () => toast.success("Implantação removida"), onError: err }); }} className="flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-[0.68rem] text-muted-foreground transition hover:border-rose-400/50 hover:text-rose-300"><Trash2 size={11} />Remover implantação</button></div>
      {pbs.length > 0 && <label className="group/rot relative flex items-center gap-3 border-b border-white/[0.08] pb-2 text-xs transition hover:border-violet/50 focus-within:border-violet/70" data-testid="implantacao-roteiro"><span className="mono-caps !text-[0.58rem]">Roteiro</span><span aria-hidden className="h-1 w-1 rounded-full bg-[var(--violet)] shadow-[0_0_8px_var(--violet)]" />
        <select value={curPb ?? ""} disabled={acts.switchPlaybook.isPending} onChange={(e) => { const to = e.target.value || null; if (!window.confirm("Trocar o roteiro deste cliente? O andamento dos passos que existem nos dois é mantido; passos antigos que ninguém mexeu saem.")) return; acts.switchPlaybook.mutate(to, { onSuccess: () => toast.success("Roteiro trocado"), onError: err }); }} aria-label="Roteiro de implantação do cliente" className="min-w-0 flex-1 cursor-pointer appearance-none bg-transparent text-[0.8rem] font-medium text-foreground outline-none"><option value="">Padrão do projeto</option>{pbs.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        <ChevronDown size={12} className="shrink-0 text-muted-foreground transition group-hover/rot:text-violet" /></label>}
      {hasProfile && <div className="space-y-2.5" data-testid="implantacao-perfil">
        <p className="flex items-center gap-2"><span className="mono-caps !text-[0.58rem]">Perfil do cliente</span><span aria-hidden className="h-px flex-1 bg-gradient-to-r from-violet/40 to-transparent" /></p>
        <div className="grid gap-x-4 gap-y-2 sm:grid-cols-2">
          {(ia.length > 0 || semia.length > 0) && <Seg2 label="Aloha IA" opts={["Com", "Sem"]} value={allNa(semia) && !allNa(ia) ? 0 : allNa(ia) && !allNa(semia) ? 1 : null} onPick={(i) => setIa(i === 0)} disabled={acts.setStatusMany.isPending} />}
          {api.length > 0 && <Seg2 label="API Oficial" opts={["Com", "Sem"]} value={allNa(api) ? 1 : 0} onPick={(i) => setNa(api, i === 1)} disabled={acts.setStatusMany.isPending} />}
        </div>
        <p className="text-[0.66rem] leading-snug text-muted-foreground/80">Os passos que não valem para este cliente ficam como “Não se aplica”.</p>
      </div>}
      {missing > 0 && <div className="flex items-center gap-3 rounded-2xl border border-violet/25 bg-violet/[0.06] px-3.5 py-2.5" data-testid="implantacao-faltam">
        <Sparkles size={15} className="shrink-0 text-violet" />
        <p className="min-w-0 flex-1 text-xs leading-snug text-muted-foreground"><b className="text-foreground">O playbook tem {missing} {missing === 1 ? "passo" : "passos"} que este cliente ainda não tem</b>{missingPhases > 0 ? ` (${missingPhases} ${missingPhases === 1 ? "etapa nova" : "etapas novas"})` : ""}. O que já existe não muda.</p>
        <button type="button" disabled={acts.syncMissing.isPending} onClick={() => acts.syncMissing.mutate(undefined, { onSuccess: (n) => toast.success(n ? `${n} ${n === 1 ? "passo adicionado" : "passos adicionados"} do playbook` : "Já está tudo em dia"), onError: err })} data-testid="implantacao-puxar" className="shrink-0 rounded-full border border-violet/40 px-3 py-1 text-[0.7rem] text-violet transition hover:bg-violet/10 disabled:opacity-50">{acts.syncMissing.isPending ? "Puxando…" : "Puxar o que falta"}</button>
      </div>}
      {complete && <div className="flex items-center gap-3 rounded-2xl border border-emerald/40 bg-emerald/10 p-3" data-testid="implantacao-completa"><Trophy size={20} className="text-emerald" /><p className="text-sm font-semibold text-emerald">Implantação concluída</p></div>}

      {!complete && prog.next && (() => { const n = prog.next, f = hintFacts(n.hint), idx = ordered.findIndex((x) => x.id === n.id) + 1; return (
        <section className="ex-card relative overflow-hidden rounded-2xl border border-violet/30 bg-gradient-to-br from-violet/[0.14] via-white/[0.03] to-pink/[0.08] p-4 shadow-[0_22px_50px_-30px_var(--violet)]" style={{ animation: "fin-rise .4s both" }} data-testid="implantacao-agora">
          <span aria-hidden className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[var(--violet)] to-transparent" />
          <p className="mono-caps flex items-center gap-2 !text-violet"><span className="relative grid h-2 w-2 place-items-center"><span className="absolute h-2 w-2 animate-ping rounded-full bg-[var(--violet)] opacity-60" /><span className="h-1.5 w-1.5 rounded-full bg-[var(--violet)]" /></span>Agora · passo {idx} de {prog.total}</p>
          <p className="mt-1.5 font-display text-[1.05rem] font-semibold leading-snug">{n.title}</p>
          <p className="mt-0.5 text-[0.7rem] text-muted-foreground">{n.phase}</p>
          {f.where && <p className="mt-2.5 flex flex-wrap items-center gap-1 text-[0.72rem]"><MapPin size={11} className="text-cyan" />{f.where.split(" › ").map((x, k, a) => <span key={k} className="flex items-center gap-1"><span className="rounded-md bg-white/[0.07] px-1.5 py-0.5">{x}</span>{k < a.length - 1 && <span className="text-muted-foreground">›</span>}</span>)}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => { setFilter("all"); setPhases((o) => ({ ...o, [n.phase]: true })); setOpenStep(n.id); setTimeout(() => document.getElementById(`passo-linha-${n.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 80); }} data-testid="agora-abrir" className="group inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet to-pink px-4 py-1.5 text-xs font-semibold text-background shadow-[0_8px_26px_-10px_var(--violet)] transition hover:brightness-110 active:scale-95"><Play size={11} className="transition group-hover:translate-x-0.5" /> Ver como fazer</button>
            <button type="button" onClick={() => toggleStep(n)} data-testid="agora-concluir" className="inline-flex items-center gap-1.5 rounded-full border border-emerald/40 px-3.5 py-1.5 text-xs text-emerald transition hover:bg-emerald/10 active:scale-95"><Check size={12} /> Concluir e avançar</button>
          </div>
        </section>); })()}

      <div className="-mx-1 flex items-start gap-0 overflow-x-auto px-1 pb-1 scroll-thin" data-testid="implantacao-trilha" role="navigation" aria-label="Etapas da implantação">
        {prog.phases.map((p, pi) => { const tone = toneOfPhase(p.name, pi), cur = p.name === currentPhase, done = p.pct === 100; return (
          <button key={p.id} type="button" onClick={() => { setFilter("all"); setPhases((o) => ({ ...o, [p.name]: true })); setTimeout(() => document.getElementById(`fase-${p.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 60); }} aria-label={`Ir para a etapa ${p.name}`} title={`${p.name} · ${p.finished}/${p.total}`} className="group/nd relative flex w-[3.1rem] shrink-0 flex-col items-center gap-1" style={tint(tone)}>
            {pi > 0 && <span aria-hidden className="absolute right-1/2 top-[0.95rem] h-px w-full" style={{ background: done || cur ? "var(--glow)" : "rgba(255,255,255,.12)", opacity: done ? 0.7 : 0.35 }} />}
            <span className={`relative z-10 grid h-[1.9rem] w-[1.9rem] place-items-center rounded-full border text-[0.62rem] font-semibold tabular-nums backdrop-blur transition duration-300 group-hover/nd:scale-110 ${done ? "border-emerald bg-emerald/20 text-emerald" : cur ? "border-violet bg-violet/20 text-foreground shadow-[0_0_18px_-2px_var(--violet)]" : "border-white/15 bg-black/30 text-muted-foreground group-hover/nd:border-white/40"}`}>{done ? <Check size={12} /> : pi + 1}</span>
            <span className={`text-[0.55rem] tabular-nums ${cur ? "text-violet" : "text-muted-foreground/70"}`}>{p.finished}/{p.total}</span>
          </button>); })}
      </div>

      <div className="flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label="Filtrar passos" data-testid="implantacao-filtro">
        {FILTERS.map(([id, label]) => { const n = id === "all" ? steps.length : steps.filter((x) => matchFilter(x, id)).length; if (id !== "all" && id !== "done" && n === 0 && filter !== id) return null; return (
          <button key={id} type="button" role="radio" aria-checked={filter === id} onClick={() => setFilter(id)} className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.68rem] transition active:scale-95 ${filter === id ? "border-violet/60 bg-violet/15 text-foreground shadow-[0_0_16px_-6px_var(--violet)]" : "border-white/10 text-muted-foreground hover:border-white/30 hover:text-foreground"}`}>{label}<span className="font-mono tabular-nums opacity-70">{n}</span></button>); })}
      </div>

      <ol className="space-y-2.5">
        {prog.phases.map((p, pi) => {
          const tone = toneOfPhase(p.name, pi), all = ordered.filter((x) => x.phase === p.name), list = all.filter((x) => matchFilter(x, filter)), isOpen = filter !== "all" ? true : (phases[p.name] ?? p.name === currentPhase), done = p.pct === 100;
          if (filter !== "all" && list.length === 0) return null;
          return (
            <li key={p.id} className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.05] to-white/[0.015] shadow-[0_18px_40px_-28px_var(--glow)] backdrop-blur-md" style={{ ...tint(tone), animation: `fin-rise .4s ${pi * 0.05}s both` }} id={`fase-${p.id}`} data-testid="implantacao-fase">
              <span aria-hidden className="pointer-events-none absolute inset-x-6 top-0 h-px" style={{ background: "linear-gradient(90deg, transparent, var(--glow), transparent)", opacity: isOpen ? 0.9 : 0.35 }} />
              <div className="flex items-center gap-2 px-3 py-2.5">
                <button type="button" onClick={() => setPhases((o) => ({ ...o, [p.name]: !isOpen }))} aria-expanded={isOpen} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                  <Ring pct={p.pct} size={38} thickness={4} color={`var(--${tone})`}>{done ? <Check size={13} className="text-emerald" /> : <span className="text-[0.6rem] font-semibold tabular-nums">{p.pct}%</span>}</Ring>
                  <span className="min-w-0 flex-1">{renaming === p.name
                    ? <input autoFocus value={phaseName} onClick={(e) => e.stopPropagation()} onChange={(e) => setPhaseName(e.target.value)} onBlur={savePhaseName} onKeyDown={(e) => { if (e.key === "Enter") savePhaseName(); if (e.key === "Escape") setRenaming(null); }} aria-label="Nome da etapa" className="w-full rounded-md border border-violet/40 bg-black/30 px-2 py-0.5 text-sm outline-none" />
                    : <span className="block break-words text-sm font-semibold leading-tight">{p.name}</span>}
                    <span aria-hidden className="mt-1 flex gap-0.5">{all.map((x) => <span key={x.id} className="h-[3px] flex-1 rounded-full transition-colors duration-500" style={{ background: SEG_BG[x.status], opacity: x.status === "todo" ? 1 : 0.9, boxShadow: x.id === prog.next?.id ? "0 0 8px var(--violet)" : undefined, outline: x.id === prog.next?.id ? "1px solid var(--violet)" : undefined }} />)}</span>
                    <span className="mt-1 block text-[0.65rem] text-muted-foreground">{p.finished} de {p.total} passos{p.blocked > 0 ? ` · ${p.blocked} travado${p.blocked === 1 ? "" : "s"}` : ""}{p.name === currentPhase ? " · etapa atual" : ""}</span></span>
                  <ChevronDown size={14} className={`shrink-0 text-muted-foreground transition ${isOpen ? "rotate-180" : ""}`} />
                </button>
                {isOpen && <span className="flex shrink-0 items-center">
                  <button type="button" onClick={() => { setRenaming(p.name); setPhaseName(p.name); }} aria-label="Renomear etapa" data-testid="fase-renomear" className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:text-foreground"><Pencil size={12} /></button>
                  <button type="button" onClick={() => removePhase(p.name)} aria-label="Excluir etapa" data-testid="fase-excluir" className="grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:text-destructive"><X size={13} /></button></span>}
              </div>
              {isOpen && <div className="space-y-1 border-t border-white/[0.06] px-2 pb-3 pt-2.5">
                {goalOfPhase(p.name) && <p className="px-1 pb-1 text-xs text-muted-foreground">{goalOfPhase(p.name)}</p>}
                {list.map((s) => { const fin = isFinished(s.status), cur = prog.next?.id === s.id, on = openStep === s.id; return (
                  <div key={s.id} id={`passo-linha-${s.id}`} className={`group/passo relative overflow-hidden rounded-xl transition duration-300 ${on ? "bg-white/[0.05] ring-1 ring-white/15 shadow-[0_10px_34px_-14px_var(--glow)]" : "bg-transparent ring-1 ring-transparent hover:bg-white/[0.035] hover:ring-white/10"}`} style={tint(on ? TONE_OF[s.status] : cur ? "violet" : TONE_OF[s.status])}>
                    <span aria-hidden className={`absolute inset-y-2 left-0 w-[3px] rounded-full transition-all duration-300 ${on || cur ? "opacity-100" : "opacity-0"}`} style={{ background: "var(--glow)", boxShadow: "0 0 12px var(--glow)" }} />
                    <div className="flex items-center gap-3 px-3 py-3">
                      <span aria-hidden className="w-5 shrink-0 text-center font-mono text-[0.6rem] tabular-nums tracking-wider text-muted-foreground/50">{String(all.indexOf(s) + 1).padStart(2, "0")}</span>
                      <button type="button" onClick={() => toggleStep(s)} aria-label={fin ? `Reabrir ${s.title}` : `Concluir ${s.title}`} data-testid={`passo-check-${s.key}`} className={`grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full border transition duration-300 active:scale-90 ${fin ? "border-emerald bg-emerald/20 text-emerald shadow-[0_0_14px_-2px_var(--emerald)]" : cur ? "border-violet/70 text-transparent shadow-[0_0_12px_-3px_var(--violet)] hover:border-emerald hover:text-emerald/60" : "border-white/20 text-transparent hover:border-emerald hover:text-emerald/60"}`}><Check size={13} /></button>
                      <button type="button" onClick={() => setOpenStep(on ? null : s.id)} aria-expanded={on} data-testid={`passo-${s.key}`} className="min-w-0 flex-1 text-left">
                        {cur && !on && <span className="mono-caps block !text-[0.58rem] !text-violet">Etapa atual</span>}
                        <span className={`block break-words text-sm ${fin ? "text-muted-foreground line-through decoration-white/20" : "font-medium"}`}>{s.title}</span>
                        {!on && !fin && <StepChips s={s} aloha={projectId === ALOHA_PROJECT_ID} />}</button>
                      {s.status !== "todo" && <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-white/[0.04] px-2 py-0.5 text-[0.6rem] uppercase tracking-wider text-muted-foreground"><span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--glow)", boxShadow: "0 0 8px var(--glow)" }} />{s.chaseDays && s.status === "doing" ? "Aguardando" : STATUS_LABEL[s.status]}</span>}
                      <button type="button" onClick={() => setOpenStep(on ? null : s.id)} aria-label="Abrir detalhes" className={`shrink-0 text-muted-foreground transition duration-300 ${on ? "opacity-100" : "opacity-40 group-hover/passo:opacity-100"}`}><ChevronDown size={14} className={`transition ${on ? "rotate-180" : ""}`} /></button>
                    </div>
                    {on && <StepDetail key={s.id} s={s} ordered={ordered} acts={acts} openHow={projectId === ALOHA_PROJECT_ID} />}
                  </div>); })}
                <form onSubmit={(e) => { e.preventDefault(); const t = (adding[p.name] ?? "").trim(); if (!t) return; acts.addStep.mutate({ phase: p.name, phaseIndex: p.index, title: t, position: Math.max(-1, ...list.map((x) => x.position)) + 1 }, { onSuccess: () => setAdding((a) => ({ ...a, [p.name]: "" })), onError: err }); }} className="flex items-center gap-2 rounded-full border border-dashed border-white/15 px-3 py-1.5 focus-within:border-violet/50"><Plus size={13} className="text-violet" /><input value={adding[p.name] ?? ""} onChange={(e) => setAdding((a) => ({ ...a, [p.name]: e.target.value }))} placeholder="Adicionar passo nesta etapa" aria-label="Novo passo" className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground/60" /></form>
              </div>}
            </li>); })}
      </ol>
      {newPhase === null
        ? <button onClick={() => setNewPhase("")} data-testid="fase-nova" className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-white/15 px-3 py-2 text-xs text-muted-foreground transition hover:border-violet/50 hover:text-violet"><Plus size={13} /> Nova etapa</button>
        : <input autoFocus value={newPhase} onChange={(e) => setNewPhase(e.target.value)} onBlur={createPhase} onKeyDown={(e) => { if (e.key === "Enter") createPhase(); if (e.key === "Escape") setNewPhase(null); }} placeholder="Nome da nova etapa" aria-label="Nome da nova etapa" className="w-full rounded-2xl border border-violet/40 bg-black/30 px-3 py-2 text-sm outline-none" />}
    </div>
  );
}
