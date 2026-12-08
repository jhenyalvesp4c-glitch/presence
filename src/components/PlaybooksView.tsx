/** Documentação → Playbooks: executa um roteiro (ex.: onboarding de cliente) que cria dossiê, cliente, pasta, documentos, tarefas, demandas e checklist. */
import { useMemo, useState, type CSSProperties } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Building2, CalendarClock, Check, CheckCircle2, ChevronDown, ClipboardList, FileText, FolderOpen, ListChecks, Loader2, Pencil, Play, Plus, RotateCcw, Rocket, Trash2 } from "lucide-react";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { FinBackdrop, HeroPanel, OrbitArt, SectionTitle, Tilt } from "@/components/finance/fx";
import { todayBR, dateBR } from "@/lib/clients";
import { addDays } from "@/lib/central";
import { buildPlan, sanitizeSteps, stepsKey, summarizePlan, type Playbook, type PlaybookStep, type RunInput, type StepKind } from "@/lib/playbooks";
import { runPlaybook, type RunResult } from "@/lib/data/playbooks";
import { SetupPlaybookEditor, SetupTemplateEditor } from "@/components/SetupTemplateEditor";
import { useSetupPlaybooks, type SetupPlaybook } from "@/lib/data/setup-playbooks";
import { DefaultTasksDialog } from "@/components/DefaultTasksDialog";
import { useDefaultTemplate } from "@/lib/data/client-default-tasks";
import { useClients } from "@/lib/data/clients";
import { PlaybookEditor } from "@/components/PlaybookEditor";
import { usePlaybooks } from "@/lib/data/user-playbooks";
import { useSetupTemplate } from "@/lib/data/setup-templates";

const tint = (v: string) => ({ "--glow": `var(--${v})` }) as CSSProperties;
const BLANK: RunInput = { clientName: "", contactName: "", email: "", phone: "", monthlyValue: 0, contractEnd: null, start: todayBR() };

export function PlaybooksView({ projectId, onOpenClients, onOpenLibrary }: { projectId: string; onOpenClients: () => void; onOpenLibrary: () => void }) {
  const [run, setRun] = useState<Playbook | null>(null), [editTpl, setEditTpl] = useState(false), [editTasks, setEditTasks] = useState(false), tpl = useSetupTemplate(projectId), tasksTpl = useDefaultTemplate(projectId), clients = useClients(projectId).data ?? [];
  const pbs = usePlaybooks(projectId).data ?? [], [edit, setEdit] = useState<Playbook | "novo" | null>(null), altPbs = useSetupPlaybooks(projectId).data ?? [], [editAlt, setEditAlt] = useState<SetupPlaybook | "novo" | null>(null);
  const nPh = tpl.data?.phases.length ?? 0, nSt = (tpl.data?.phases ?? []).reduce((a, p) => a + p.steps.length, 0);
  return (
    <div className="relative space-y-5" data-testid="playbooks"><FinBackdrop />
      <HeroPanel glow="var(--cyan)">
        <div className="grid items-center gap-6 md:grid-cols-[1.4fr_auto]">
          <div><SectionTitle kicker="Documentação" title="Playbooks" accent="de processo" sub="Um clique cria tudo de um processo: dossiê, cliente, pasta com documentos, prazos, demandas e checklist, já ligados entre si." /></div>
          <div className="hidden md:block"><OrbitArt size={190}><Rocket size={30} className="text-cyan" /></OrbitArt></div>
        </div>
      </HeroPanel>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {pbs.map((p) => { const sum = summarizePlan(buildPlan(p, { ...BLANK, clientName: "x" })); return (
          <Tilt key={p.id} max={8}>
            <div className="relative">
              <button type="button" onClick={() => setEdit(p)} aria-label={`Editar ${p.name}`} data-testid={`playbook-editar-${p.id}`} className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-background/70 text-muted-foreground backdrop-blur transition hover:scale-110 hover:border-violet/50 hover:text-violet active:scale-95"><Pencil size={14} /></button>
            <button onClick={() => setRun(p)} data-testid={`playbook-${p.id}`} className="ex-card block w-full p-5 text-left" style={{ "--rail": `var(--${p.tone})` } as CSSProperties}>
              <div className="flex items-start gap-4"><span className="icon-tile h-14 w-14 shrink-0 !rounded-2xl shadow-[0_0_28px_-6px_var(--glow)]" style={tint(p.tone)}><Rocket size={24} /></span><div className="min-w-0"><p className="mono-caps">Processo</p><h3 className="font-display text-xl font-semibold">{p.name}</h3><p className="mt-1 text-xs text-muted-foreground">{p.tagline}</p></div></div>
              <div className="mt-4 grid grid-cols-4 gap-2 text-center">{[["Tarefas", sum.tarefas, ClipboardList], ["Demandas", sum.demandas, CalendarClock], ["Documentos", sum.documentos, FileText], ["Checklist", sum.checklist, ListChecks]].map(([l, n, I]) => { const Ic = I as typeof Check; return <div key={String(l)} className="rounded-xl border border-white/10 bg-black/20 py-2"><Ic size={13} className="mx-auto text-cyan" /><p className="font-display text-lg font-semibold tabular-nums">{String(n)}</p><p className="text-[0.6rem] text-muted-foreground">{String(l)}</p></div>; })}</div>
              <p className="mt-4 flex items-center gap-2 text-sm text-cyan"><Play size={14} /> Executar playbook</p>
            </button>
            </div>
          </Tilt>); })}
        <Tilt max={8}>
          <button onClick={() => setEditTpl(true)} data-testid="implantacao-editar-padrao" className="ex-card block w-full p-5 text-left" style={{ "--rail": "var(--violet)" } as CSSProperties}>
            <div className="flex items-start gap-4"><span className="icon-tile h-14 w-14 shrink-0 !rounded-2xl shadow-[0_0_28px_-6px_var(--glow)]" style={tint("violet")}><ListChecks size={24} /></span><div className="min-w-0"><p className="mono-caps">{tpl.data?.custom ? "Padrão do projeto" : "Modelo inicial"}</p><h3 className="font-display text-xl font-semibold">Roteiro de implantação</h3><p className="mt-1 text-xs text-muted-foreground">As fases e passos que todo cliente novo recebe (horário, assinatura, fluxo de atendimento, Kanban…). Configure uma vez.</p></div></div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-center">{[["Fases", nPh], ["Passos", nSt]].map(([l, n]) => <div key={String(l)} className="rounded-xl border border-white/10 bg-black/20 py-2"><p className="font-display text-lg font-semibold tabular-nums">{String(n)}</p><p className="text-[0.6rem] text-muted-foreground">{String(l)}</p></div>)}</div>
            <p className="mt-4 flex items-center gap-2 text-sm text-violet"><Pencil size={14} /> Editar padrão</p>
          </button>
        </Tilt>
        {altPbs.map((a) => <Tilt key={a.id} max={8}>
          <button onClick={() => setEditAlt(a)} data-testid={`roteiro-alt-${a.id}`} className="ex-card block w-full p-5 text-left" style={{ "--rail": "var(--emerald)" } as CSSProperties}>
            <div className="flex items-start gap-4"><span className="icon-tile h-14 w-14 shrink-0 !rounded-2xl shadow-[0_0_28px_-6px_var(--glow)]" style={tint("emerald")}><Rocket size={24} /></span><div className="min-w-0"><p className="mono-caps">Roteiro alternativo</p><h3 className="font-display text-xl font-semibold">{a.name}</h3><p className="mt-1 text-xs text-muted-foreground">{a.description || "Escolha este roteiro ao criar um cliente."}</p></div></div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-center">{[["Fases", a.phases.length], ["Passos", a.phases.reduce((n, p) => n + p.steps.length, 0)]].map(([l, n]) => <div key={String(l)} className="rounded-xl border border-white/10 bg-black/20 py-2"><p className="font-display text-lg font-semibold tabular-nums">{String(n)}</p><p className="text-[0.6rem] text-muted-foreground">{String(l)}</p></div>)}</div>
            <p className="mt-4 flex items-center gap-2 text-sm text-emerald"><Pencil size={14} /> Editar roteiro</p>
          </button>
        </Tilt>)}
        <Tilt max={8}>
          <button onClick={() => setEditAlt("novo")} data-testid="roteiro-alt-novo" className="ex-card flex min-h-[11rem] w-full flex-col items-center justify-center gap-2 border-dashed p-5 text-center" style={{ "--rail": "var(--emerald)" } as CSSProperties}>
            <span className="icon-tile h-12 w-12 !rounded-full" style={tint("emerald")}><Plus size={20} /></span>
            <p className="font-display text-base font-semibold">Novo roteiro de implantação</p>
            <p className="max-w-[16rem] text-xs text-muted-foreground">Crie outra versão e escolha qual usar ao cadastrar cada cliente.</p>
          </button>
        </Tilt>
        <Tilt max={8}>
          <button onClick={() => setEditTasks(true)} data-testid="tarefas-padrao-editar" className="ex-card block w-full p-5 text-left" style={{ "--rail": "var(--cyan)" } as CSSProperties}>
            <div className="flex items-start gap-4"><span className="icon-tile h-14 w-14 shrink-0 !rounded-2xl shadow-[0_0_28px_-6px_var(--glow)]" style={tint("cyan")}><ClipboardList size={24} /></span><div className="min-w-0"><p className="mono-caps">{tasksTpl.data?.saved ? "Padrão salvo" : "Modelo inicial"}</p><h3 className="font-display text-xl font-semibold">Tarefas padrão do cliente</h3><p className="mt-1 text-xs text-muted-foreground">As tarefas que todo cliente novo recebe (implantar, enviar acessos, criar usuários…). Depois você edita em cada cliente. É o mesmo modelo do botão “Tarefas padrão” em Clientes.</p></div></div>
            <div className="mt-4 grid grid-cols-2 gap-2 text-center">{[["Tarefas", tasksTpl.data?.titles.length ?? 0], ["Criar sozinho", tasksTpl.data?.auto === false ? "não" : "sim"]].map(([l, n]) => <div key={String(l)} className="rounded-xl border border-white/10 bg-black/20 py-2"><p className="font-display text-lg font-semibold tabular-nums">{String(n)}</p><p className="text-[0.6rem] text-muted-foreground">{String(l)}</p></div>)}</div>
            <p className="mt-4 flex items-center gap-2 text-sm text-cyan"><Pencil size={14} /> Editar padrão</p>
          </button>
        </Tilt>
        <button type="button" onClick={() => setEdit("novo")} data-testid="playbook-novo" className="group grid min-h-[12rem] place-items-center rounded-[1.25rem] border border-dashed border-white/15 p-5 text-center text-xs text-muted-foreground transition hover:-translate-y-0.5 hover:border-cyan/50 hover:text-foreground active:scale-[.99]"><span><span className="mx-auto mb-2 grid h-10 w-10 place-items-center rounded-full border border-white/15 text-cyan transition group-hover:scale-110 group-hover:shadow-[0_0_20px_-4px_var(--cyan)]"><Plus size={18} /></span><b className="block text-sm text-foreground">Novo playbook</b>Fechamento do mês, renovação, projeto… Monte o seu, ou diga o processo ao Orion.</span></button>
      </div>
      {edit && <PlaybookEditor key={edit === "novo" ? "novo" : edit.id} playbook={edit === "novo" ? null : edit} projectId={projectId} onClose={() => setEdit(null)} />}
      {editAlt && <SetupPlaybookEditor key={editAlt === "novo" ? "novo" : editAlt.id} projectId={projectId} playbook={editAlt === "novo" ? null : editAlt} onClose={() => setEditAlt(null)} />}
      {editTpl && <SetupTemplateEditor projectId={projectId} onClose={() => setEditTpl(false)} />}
      {editTasks && <DefaultTasksDialog clientIds={clients.map((c) => c.id)} projectId={projectId} onClose={() => setEditTasks(false)} />}
      {run && <RunDialog key={run.id} playbook={run} projectId={projectId} onClose={() => setRun(null)} onOpenClients={() => { setRun(null); onOpenClients(); }} onOpenLibrary={() => { setRun(null); onOpenLibrary(); }} />}
    </div>
  );
}

function RunDialog({ playbook, projectId, onClose, onOpenClients, onOpenLibrary }: { playbook: Playbook; projectId: string; onClose: () => void; onOpenClients: () => void; onOpenLibrary: () => void }) {
  const qc = useQueryClient();
  const [input, setInput] = useState<RunInput>({ ...BLANK, start: todayBR() }), [more, setMore] = useState(false), [editing, setEditing] = useState<string | null>(null);
  const [steps, setSteps] = useState<PlaybookStep[]>(() => { try { const raw = localStorage.getItem(stepsKey(playbook.id)); return raw ? sanitizeSteps(JSON.parse(raw), playbook.steps) : playbook.steps; } catch { return playbook.steps; } });
  const [custom, setCustom] = useState(() => { try { return !!localStorage.getItem(stepsKey(playbook.id)); } catch { return false; } });
  const [newTitle, setNewTitle] = useState(""), [newKind, setNewKind] = useState<StepKind>("tarefa");
  // as edições viram o modelo da usuária (neste navegador) e valem para os próximos clientes
  const change = (fn: (l: PlaybookStep[]) => PlaybookStep[]) => setSteps((l) => { const n = fn(l); try { localStorage.setItem(stepsKey(playbook.id), JSON.stringify(n)); setCustom(true); } catch { /* sem armazenamento */ } return n; });
  const restore = () => { try { localStorage.removeItem(stepsKey(playbook.id)); } catch { /* sem armazenamento */ } setSteps(playbook.steps); setCustom(false); toast.success("Modelo original restaurado"); };
  const addStep = () => { const t = newTitle.trim(); if (!t) return; change((l) => [...l, { id: `x-${Date.now().toString(36)}`, kind: newKind, title: t, days: (l.at(-1)?.days ?? 0) + 1, priority: "media", on: true }]); setNewTitle(""); };
  const [phase, setPhase] = useState<"form" | "running" | "done">("form"), [now, setNow] = useState(""), [result, setResult] = useState<RunResult | null>(null);
  const plan = useMemo(() => buildPlan(playbook, input, steps), [playbook, input, steps]), sum = summarizePlan(plan);
  const set = <K extends keyof RunInput>(k: K, v: RunInput[K]) => setInput((x) => ({ ...x, [k]: v }));
  const upd = (id: string, patch: Partial<PlaybookStep>) => change((l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)));
  const del = (id: string) => change((l) => l.filter((x) => x.id !== id));
  const ok = input.clientName.trim().length > 0 && !!input.start;
  const today = todayBR(), tomorrow = addDays(today, 1), monday = (() => { const d = new Date(`${today}T12:00:00`); const add = ((8 - d.getDay()) % 7) || 7; return addDays(today, add); })();
  const dateOf = (id: string) => plan.steps.find((x) => x.id === id)?.date;
  const fld = "w-full rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-sm outline-none transition placeholder:text-muted-foreground/70 focus:border-cyan/50 focus:bg-white/[0.05]";
  const go = async () => {
    setPhase("running");
    try {
      const r = await runPlaybook(projectId, plan, input, setNow);
      setResult(r); setPhase("done");
      await Promise.all(["tasks", "clients", "client-dossiers", "dossier-hub", "checklists", "central", "client-setup"].map((k) => qc.invalidateQueries({ queryKey: [k] })));
      toast.success("Playbook executado");
    } catch (e) { setPhase("form"); toast.error(`Não consegui terminar: ${(e as Error).message}. O que já foi criado não é duplicado se você tentar de novo.`); }
  };
  return (
    <Dialog open onOpenChange={(o) => { if (!o && phase !== "running") onClose(); }}>
      <DialogContent className="max-h-[92dvh] max-w-[34rem] overflow-hidden rounded-[2rem] border-white/10 bg-[oklch(0.14_0.035_265/0.82)] p-0 shadow-[0_40px_120px_-30px_var(--violet)] backdrop-blur-2xl [&>button]:right-5 [&>button]:top-5 [&>button]:rounded-full [&>button]:border [&>button]:border-white/10 [&>button]:p-1.5" data-testid="playbook-dialog" aria-describedby={undefined}>
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden"><span className="absolute -left-24 -top-24 h-64 w-64 rounded-full bg-[var(--cyan)] opacity-[0.16] blur-3xl" style={{ animation: "fin-aurora 18s ease-in-out infinite" }} /><span className="absolute -bottom-28 -right-20 h-64 w-64 rounded-full bg-[var(--violet)] opacity-[0.2] blur-3xl" style={{ animation: "fin-aurora 22s ease-in-out infinite reverse" }} /><div className="fin-dots absolute inset-0 opacity-25 [mask-image:radial-gradient(ellipse_at_top,#000,transparent_70%)]" /></div>
        <div className="relative max-h-[92dvh] overflow-y-auto px-7 pb-6 pt-7 scroll-neon">
          <DialogTitle className="sr-only">{playbook.name}</DialogTitle>
          {phase === "done" && result ? (
            <div className="space-y-6 py-2 text-center" data-testid="playbook-resultado">
              <span className="icon-tile mx-auto h-16 w-16 !rounded-full shadow-[0_0_50px_-8px_var(--emerald)]" style={tint("emerald")}><CheckCircle2 size={28} style={{ animation: "ex-tick .6s both" }} /></span>
              <div><p className="mono-caps">Tudo pronto</p><h2 className="mt-1 font-serif text-4xl leading-tight">{result.dossierName}</h2></div>
              <ul className="mx-auto flex max-w-sm flex-wrap justify-center gap-2">{[["Dossiê", result.created.dossie ? "novo" : "existia", Building2], ["Cliente", result.created.cliente ? "novo" : "existia", Building2], ["Pasta", result.created.pasta ? "nova" : "existia", FolderOpen], ["Documentos", String(result.created.docs), FileText], ["Tarefas", String(result.created.tarefas), ClipboardList], ["Demandas", String(result.created.demandas), CalendarClock], ["Checklist", result.created.checklist ? "novo" : "existia", ListChecks], ["Implantação", result.created.implantacao ? `${result.created.implantacao} passos` : "existia", Rocket]].map(([l, v, I], i) => { const Ic = I as typeof Check; return <li key={String(l)} className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs" style={{ animation: `fin-pop .4s ${i * 0.05}s both` }}><Ic size={12} className="text-cyan" />{String(l)} <b className="text-emerald">{String(v)}</b></li>; })}</ul>
              <div className="flex flex-wrap justify-center gap-2"><button onClick={onOpenClients} className="rounded-full bg-gradient-to-r from-cyan to-violet px-6 py-2.5 text-sm font-semibold text-background shadow-[0_0_34px_-8px_var(--cyan)]">Abrir cliente</button><button onClick={onOpenLibrary} className="rounded-full border border-white/15 px-5 py-2.5 text-sm">Pasta</button><button onClick={onClose} className="rounded-full px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground">Fechar</button></div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex items-center gap-3"><span className="icon-tile h-10 w-10 shrink-0 !rounded-full shadow-[0_0_28px_-6px_var(--glow)]" style={tint(playbook.tone)}><Rocket size={16} /></span><div><p className="mono-caps">Playbook</p><p className="font-display text-sm font-semibold">{playbook.name}</p></div></div>

              <label className="block"><span className="sr-only">Nome do cliente</span>
                <input autoFocus value={input.clientName} onChange={(e) => set("clientName", e.target.value)} placeholder="Nome do cliente" maxLength={160} data-testid="playbook-cliente" className="w-full border-0 border-b border-white/15 bg-transparent pb-2 font-serif text-4xl leading-tight outline-none transition placeholder:text-muted-foreground/40 focus:border-cyan/70 focus:shadow-[0_8px_24px_-16px_var(--cyan)]" /></label>

              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Início do onboarding"><span className="mono-caps mr-1">Início</span>
                {[[today, "Hoje"], [tomorrow, "Amanhã"], [monday, "Segunda"]].map(([d, l]) => <button key={d} onClick={() => set("start", d!)} aria-pressed={input.start === d} className={`rounded-full border px-3.5 py-1 text-xs transition ${input.start === d ? "border-cyan/60 bg-cyan/10 text-cyan shadow-[0_0_18px_-8px_var(--cyan)]" : "border-white/10 text-muted-foreground hover:text-foreground"}`}>{l}</button>)}
                <input type="date" value={input.start} onChange={(e) => set("start", e.target.value)} aria-label="Data de início" data-testid="playbook-inicio" className="rounded-full border border-white/10 bg-transparent px-3 py-1 text-xs text-muted-foreground outline-none focus:border-cyan/50" /></div>

              <div>
                <button onClick={() => setMore((v) => !v)} aria-expanded={more} className="flex items-center gap-1.5 text-xs text-muted-foreground transition hover:text-foreground"><ChevronDown size={13} className={`transition ${more ? "rotate-180" : ""}`} /> Contato, valor e contrato <span className="text-muted-foreground/60">(opcional)</span></button>
                {more && <div className="mt-3 grid gap-2.5 sm:grid-cols-2" style={{ animation: "fin-rise .3s both" }}>
                  <input value={input.contactName} onChange={(e) => set("contactName", e.target.value)} placeholder="Responsável" aria-label="Responsável" className={fld} />
                  <input type="email" value={input.email} onChange={(e) => set("email", e.target.value)} placeholder="E-mail" aria-label="E-mail" className={fld} />
                  <input value={input.phone} onChange={(e) => set("phone", e.target.value)} placeholder="Telefone" aria-label="Telefone" className={fld} />
                  <input type="number" min={0} step="0.01" value={input.monthlyValue || ""} onChange={(e) => set("monthlyValue", Number(e.target.value) || 0)} placeholder="Valor por mês (R$)" aria-label="Valor por mês" className={fld} />
                  <label className="flex items-center gap-2 sm:col-span-2"><span className="shrink-0 text-xs text-muted-foreground">Fim do contrato</span><input type="date" value={input.contractEnd ?? ""} onChange={(e) => set("contractEnd", e.target.value || null)} aria-label="Fim do contrato" className={`${fld} !w-auto`} /></label></div>}
              </div>

              <div>
                <div className="mb-3 flex items-center justify-between gap-3"><p className="mono-caps">Linha do tempo · {sum.tarefas + sum.demandas} passos</p>{custom && <button onClick={restore} className="flex items-center gap-1 text-[0.7rem] text-muted-foreground transition hover:text-foreground"><RotateCcw size={11} /> Restaurar original</button>}</div>
                <ol>
                  {steps.map((st, i) => { return (
                    <li key={st.id} className="group relative flex items-center gap-3 rounded-xl py-1 pr-1 transition hover:bg-white/[0.04]" style={{ animation: `fin-rise .4s ${Math.min(i, 12) * 0.03}s both` }}>
                      {/* conector só ENTRE as bolinhas (não passa por trás delas) */}
                      {i < steps.length - 1 && <span aria-hidden className="absolute left-[13px] top-[calc(50%+0.85rem)] h-[calc(100%-1.7rem+0.25rem)] w-px bg-gradient-to-b from-cyan/50 to-violet/35" />}
                      <button onClick={() => upd(st.id, { on: !st.on })} role="checkbox" aria-checked={st.on} aria-label={`Incluir ${st.title}`} className={`relative z-10 grid h-[1.65rem] w-[1.65rem] shrink-0 place-items-center rounded-full border transition ${st.on ? "border-[var(--glow)] bg-[color-mix(in_oklab,var(--glow)_26%,oklch(0.17_0.04_265))] shadow-[0_0_16px_-3px_var(--glow)]" : "border-white/20 bg-[oklch(0.17_0.04_265)]"}`} style={tint(st.kind === "demanda" ? "violet" : "cyan")}>{st.on && <Check size={12} className="text-[var(--glow)]" style={{ animation: "ex-tick .35s both" }} />}</button>
                      {editing === st.id ? <input autoFocus value={st.title} onChange={(e) => upd(st.id, { title: e.target.value })} onBlur={() => setEditing(null)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === "Escape") setEditing(null); }} aria-label="Título do passo" className="min-w-0 flex-1 border-b border-cyan/50 bg-transparent text-sm outline-none" />
                        : <button onClick={() => setEditing(st.id)} title="Clique para renomear" className={`min-w-0 flex-1 truncate text-left text-sm transition ${st.on ? "" : "text-muted-foreground/50 line-through"}`}>{st.title}</button>}
                      <button onClick={() => upd(st.id, { kind: st.kind === "demanda" ? "tarefa" : "demanda" })} title={st.kind === "demanda" ? "Demanda (clique para virar tarefa)" : "Tarefa (clique para virar demanda)"} aria-label={`Tipo: ${st.kind}. Trocar`} className="hidden shrink-0 rounded-full border border-white/10 px-2 py-0.5 text-[0.62rem] text-muted-foreground transition hover:border-white/30 hover:text-foreground sm:block" style={{ color: st.kind === "demanda" ? "var(--violet)" : "var(--cyan)" }}>{st.kind === "demanda" ? "demanda" : "tarefa"}</button>
                      <span className="flex shrink-0 items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-1 text-[0.7rem] text-muted-foreground">
                        <button onClick={() => upd(st.id, { days: Math.max(0, st.days - 1) })} aria-label="Um dia antes" className="grid h-5 w-5 place-items-center rounded-full hover:text-foreground">−</button>
                        <span className="min-w-[3.4rem] text-center tabular-nums" aria-label={`Dia ${st.days}`}>{st.on && dateOf(st.id) ? `${dateOf(st.id)!.slice(8)}/${dateOf(st.id)!.slice(5, 7)}` : `dia ${st.days}`}</span>
                        <button onClick={() => upd(st.id, { days: st.days + 1 })} aria-label="Um dia depois" className="grid h-5 w-5 place-items-center rounded-full hover:text-foreground">+</button></span>
                      <button onClick={() => del(st.id)} aria-label={`Excluir ${st.title}`} data-testid={`playbook-excluir-${i}`} className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-muted-foreground/60 transition hover:text-destructive sm:opacity-0 sm:group-hover:opacity-100 sm:focus:opacity-100"><Trash2 size={12} /></button>
                    </li>); })}
                  {steps.length === 0 && <li className="py-3 text-center text-xs text-muted-foreground">Nenhum passo. Adicione abaixo.</li>}
                </ol>
                <form onSubmit={(e) => { e.preventDefault(); addStep(); }} className="mt-3 flex items-center gap-2 rounded-full border border-dashed border-white/15 px-3 py-1.5 transition focus-within:border-cyan/50">
                  <Plus size={14} className="shrink-0 text-cyan" /><input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Adicionar passo…" aria-label="Novo passo" data-testid="playbook-novo-passo" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground/60" />
                  <span className="flex shrink-0 rounded-full border border-white/10 p-0.5 text-[0.65rem]" role="radiogroup" aria-label="Tipo do novo passo">{(["tarefa", "demanda"] as StepKind[]).map((k) => <button key={k} type="button" role="radio" aria-checked={newKind === k} onClick={() => setNewKind(k)} className={`rounded-full px-2 py-0.5 transition ${newKind === k ? "bg-white/10 text-foreground" : "text-muted-foreground"}`}>{k}</button>)}</span>
                  <button type="submit" disabled={!newTitle.trim()} aria-label="Adicionar" className="text-xs text-cyan disabled:opacity-40">Adicionar</button></form>
                <p className="mt-2 text-[0.65rem] text-muted-foreground/70">Suas edições ficam salvas como o seu modelo neste navegador e valem para os próximos clientes.</p>
              </div>

              <div className="sticky -bottom-6 -mx-7 space-y-3 border-t border-white/10 bg-[oklch(0.14_0.035_265/0.92)] px-7 pb-5 pt-4 backdrop-blur-xl">
                <p className="text-center text-[0.7rem] leading-relaxed text-muted-foreground">Cria dossiê, cliente, pasta com {sum.documentos} modelos, roteiro de implantação, {sum.tarefas} tarefas, {sum.demandas} demandas e checklist{sum.ultimaData ? ` até ${dateBR(sum.ultimaData)}` : ""}. O que já existe é reaproveitado.</p>
                <div className="flex items-center justify-between gap-3"><button onClick={onClose} disabled={phase === "running"} className="px-3 py-2 text-sm text-muted-foreground transition hover:text-foreground disabled:opacity-50">Cancelar</button>
                  <button onClick={() => void go()} disabled={!ok || phase === "running"} data-testid="playbook-executar" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan to-violet px-7 py-2.5 text-sm font-semibold text-background shadow-[0_0_36px_-8px_var(--cyan)] transition active:scale-[0.97] disabled:opacity-40 disabled:shadow-none">{phase === "running" ? <><Loader2 size={14} className="animate-spin" /> {now}…</> : <><Play size={14} /> Executar</>}</button></div>
              </div>
            </div>)}
        </div>
      </DialogContent>
    </Dialog>
  );
}
