/** Ações rápidas dentro do card do cliente (sem abrir a ficha): concluir a etapa, criar tarefa e criar as tarefas padrão. */
import { copyText } from "@/lib/clipboard";
import { avisoWhen } from "@/lib/aviso-time";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarClock, Check, ChevronDown, Copy, Lightbulb, Pencil, Plus, Rocket, X } from "lucide-react";
import { useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import { toast } from "sonner";

import { HintView } from "@/components/HintView";
import { ExternalAnchor } from "@/components/ExternalLink";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { splitLinks } from "@/lib/linkify";
import { relDay } from "@/lib/rel-day";
import { useSetClientNote } from "@/lib/data/clients";
import { createDefaultTasks } from "@/lib/data/client-default-tasks";
import { receiveStep, seedSetup } from "@/lib/data/client-setup";
import { WaitPicker, emptyWait, waitFields, type WaitDraft } from "@/components/WaitPicker";
import { ensureClientCategory, nextClientOrder, useCreateTask, useToggleTask, useUpdateTask } from "@/lib/data/tasks";

const stop = (e: MouseEvent | KeyboardEvent) => e.stopPropagation();

/** "Quem realizou?" (reunião/treinamento): padrão Jheny, lembra o último nome e aceita outra pessoa. */
export const WHO_KEY = "orion.quemRealiza";
export const lastWho = () => { try { return localStorage.getItem(WHO_KEY) || "Jheny"; } catch { return "Jheny"; } };
export const rememberWho = (n: string) => { try { localStorage.setItem(WHO_KEY, n); } catch { /* sem armazenamento */ } };

export function WhoPicker({ value, onChange, onSubmit, names = [] }: { value: string; onChange: (v: string) => void; onSubmit: () => void; names?: string[] }) {
  const opts = [...new Set(["Jheny", lastWho(), ...names].map((x) => x.trim()).filter(Boolean))].slice(0, 5);
  return (
    <div className="space-y-2" data-testid="quem-realizou">
      <div className="flex flex-wrap gap-1.5">{opts.map((n) => <button key={n} type="button" onClick={() => onChange(n)} aria-pressed={value.trim() === n} className={`rounded-full border px-2.5 py-0.5 text-xs transition ${value.trim() === n ? "border-cyan/60 bg-cyan/10 text-cyan" : "border-white/10 text-muted-foreground hover:text-foreground"}`}>{n}</button>)}</div>
      <input value={value} onChange={(e) => onChange(e.target.value.slice(0, 80))} placeholder="Ou escreva o nome de quem fez" aria-label="Quem realizou" data-testid="quem-realizou-nome" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onSubmit(); } }} className="w-full rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-base outline-none focus:border-cyan/60 md:text-sm" />
    </div>
  );
}

export function StepDoneButton({ taskId, title, askWho = false }: { taskId: string; title: string; askWho?: boolean }) {
  const toggle = useToggleTask(), [ask, setAsk] = useState(false), [quem, setQuem] = useState("");
  const done = (by?: string) => toggle.mutate({ id: taskId, done: true, ...(by ? { by } : {}) }, { onSuccess: () => { setAsk(false); toast.success(askWho ? "Concluído" : "Etapa concluída"); }, onError: (er) => toast.error(er.message) });
  const confirm = () => { const by = quem.trim() || lastWho(); rememberWho(by); done(by); };
  return (<>
    <button type="button" onClick={(e) => { stop(e); if (askWho) { setQuem(lastWho()); setAsk(true); } else done(); }} disabled={toggle.isPending} aria-label={`Concluir: ${title}`} title="Concluir esta etapa" data-testid="cliente-etapa-concluir" className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-emerald/60 text-emerald transition hover:bg-emerald/15 active:scale-90 disabled:opacity-50"><Check size={15} /></button>
    {ask && (
      <Dialog open onOpenChange={(o) => { if (!o) setAsk(false); }}>
        <DialogContent className="max-w-sm" onClick={stop}>
          <DialogHeader><DialogTitle>Quem realizou?</DialogTitle></DialogHeader>
          <p className="-mt-2 truncate text-xs text-muted-foreground">{title}</p>
          <WhoPicker value={quem} onChange={setQuem} onSubmit={confirm} />
          <button type="button" onClick={confirm} disabled={toggle.isPending} data-testid="quem-realizou-ok" className="rounded-full border border-emerald/60 py-2 text-sm text-emerald transition hover:bg-emerald/10 disabled:opacity-50">Concluir</button>
        </DialogContent>
      </Dialog>)}
  </>);
}

export function CreateDefaultButton({ clientId }: { clientId: string }) {
  const qc = useQueryClient(), [busy, setBusy] = useState(false);
  return <button type="button" disabled={busy} data-testid="cartao-criar-padrao" onClick={(e) => { stop(e); setBusy(true); void createDefaultTasks(clientId, { force: true }).then((n) => { void qc.invalidateQueries({ queryKey: ["tasks"] }); toast.success(n ? `${n} tarefas padrão criadas` : "Nada novo para criar"); }).catch((er: Error) => toast.error(er.message)).finally(() => setBusy(false)); }} className="mt-1.5 rounded-full border border-cyan/50 px-3 py-1 text-[0.7rem] text-cyan transition hover:bg-cyan/10 disabled:opacity-50">{busy ? "Criando…" : "Criar as tarefas padrão"}</button>;
}

/** Conclui a etapa atual da implantação direto no card (como nas tarefas). */
export function SetupDoneButton({ stepId, title }: { stepId: string; title: string }) {
  const qc = useQueryClient(), [busy, setBusy] = useState(false);
  return <button type="button" disabled={busy} onClick={(e) => { stop(e); setBusy(true); void receiveStep(stepId).then(() => { void qc.invalidateQueries({ queryKey: ["client-setup"] }); toast.success("Etapa da implantação concluída"); }).catch((er: Error) => toast.error(er.message)).finally(() => setBusy(false)); }} aria-label={`Concluir etapa da implantação: ${title}`} title="Concluir esta etapa da implantação" data-testid="cliente-implantacao-concluir" className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-emerald/60 text-emerald transition hover:bg-emerald/15 active:scale-90 disabled:opacity-50"><Check size={15} /></button>;
}

/** Cliente sem implantação: cria o roteiro do playbook do projeto (só se ele ainda não tem). */
export function AddSetupButton({ clientId, projectId }: { clientId: string; projectId: string }) {
  const qc = useQueryClient(), [busy, setBusy] = useState(false);
  return <button type="button" disabled={busy} data-testid="cartao-adicionar-implantacao" onClick={(e) => { stop(e); setBusy(true); void seedSetup(clientId, projectId).then((n) => { void qc.invalidateQueries({ queryKey: ["client-setup"] }); toast[n ? "success" : "info"](n ? `Implantação adicionada (${n} etapas)` : "O playbook deste projeto ainda não tem etapas, ou o cliente já tem implantação"); }).catch((er: Error) => toast.error(er.message)).finally(() => setBusy(false)); }} className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-violet/50 px-3 py-1 text-[0.7rem] text-violet transition hover:bg-violet/10 disabled:opacity-50"><Rocket size={11} />{busy ? "Adicionando…" : "Adicionar implantação"}</button>;
}

export function QuickTask({ clientId }: { clientId: string }) {
  const [wait, setWait] = useState<WaitDraft>(emptyWait), [open, setOpen] = useState(false), [title, setTitle] = useState(""), create = useCreateTask(), qc = useQueryClient();
  const add = async () => {
    if (!title.trim() || create.isPending) return;
    const category_id = await ensureClientCategory().catch(() => null), client_order = await nextClientOrder(clientId).catch(() => null);
    create.mutate({ title: title.trim(), category_id, client_id: clientId, ...(client_order !== null ? { client_order } : {}), ...waitFields(wait) }, { onSuccess: () => { setTitle(""); setWait(emptyWait); setOpen(false); void qc.invalidateQueries({ queryKey: ["categories"] }); toast.success("Tarefa criada"); }, onError: (er) => toast.error(er.message) });
  };
  if (!open) return <button type="button" onClick={(e) => { stop(e); setOpen(true); }} data-testid="cartao-mais-tarefa" className="flex items-center gap-1 rounded-full border border-white/15 px-2.5 py-1 text-[0.68rem] text-muted-foreground transition hover:border-cyan/50 hover:text-cyan"><Plus size={11} /> tarefa</button>;
  return (
    <span className="flex w-full flex-col gap-1.5" onClick={stop}>
      <span className="flex items-center gap-1.5">
      <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); void add(); } if (e.key === "Escape") setOpen(false); }} placeholder="Nova tarefa…" aria-label="Nova tarefa rápida" maxLength={200} data-testid="cartao-tarefa-titulo" className="min-w-0 flex-1 rounded-lg border border-white/15 bg-black/25 px-2.5 py-1 text-base outline-none focus:border-cyan/60 md:text-xs" />
      <button type="button" onClick={(e) => { stop(e); void add(); }} disabled={!title.trim() || create.isPending} className="rounded-full border border-cyan/60 px-2.5 py-1 text-[0.68rem] text-cyan disabled:opacity-40">Criar</button>
      </span>
      <WaitPicker value={wait} onChange={setWait} />
    </span>
  );
}

/**
 * Avisos no card do cliente, editáveis ali mesmo: um da ETAPA atual (guardado nos detalhes da tarefa e some quando a etapa é concluída)
 * e um GERAL do polo (o campo Observações do cliente, que fica até você apagar). "+ aviso" pergunta qual dos dois.
 */
export function CardNotes({ task, clientId, clientNote, clientNoteAt, only, taskLabel, step }: { task?: { id: string; description?: string | null | undefined; description_at?: string | null | undefined } | undefined; clientId: string; clientNote: string; clientNoteAt?: string | null | undefined; /** "task": só o aviso da tarefa (sem o aviso geral do polo), como na frente */ only?: "task" | undefined; taskLabel?: string | undefined; /** aviso de uma etapa da implantação (no lugar do aviso de tarefa) */ step?: { note: string; noteAt: string | null; save: (v: string) => Promise<void> } | undefined }) {
  const [stepBusy, setStepBusy] = useState(false), updateTask = useUpdateTask(), setNote = useSetClientNote();
  const stepNote = ((step ? step.note : task?.description) ?? "").trim(), generalNote = only ? "" : clientNote.trim();
  const [choose, setChoose] = useState(false), [edit, setEdit] = useState<"etapa" | "geral" | null>(null), [txt, setTxt] = useState("");
  const pending = updateTask.isPending || setNote.isPending || stepBusy;
  const open = (which: "etapa" | "geral") => (e: MouseEvent) => { stop(e); setTxt(which === "etapa" ? ((step ? step.note : task?.description) ?? "") : clientNote); setEdit(which); setChoose(false); };
  const save = (value: string) => {
    const done = { onSuccess: () => setEdit(null), onError: (er: Error) => toast.error(er.message) };
    if (edit === "etapa" && step) { setStepBusy(true); void step.save(value.trim()).then(() => setEdit(null)).catch((er: Error) => toast.error(er.message)).finally(() => setStepBusy(false)); }
    else if (edit === "etapa" && task) updateTask.mutate({ id: task.id, patch: { description: value.trim() || null } }, done);
    else setNote.mutate({ id: clientId, note: value.trim() }, done);
  };
  const stamp = () => { const d = new Date(), tag = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")} · `; setTxt((v) => (v.trim() ? `${v.replace(/\s+$/, "")}\n${tag}` : tag)); };
  const has = edit === "etapa" ? !!stepNote : !!generalNote;
  const [more, setMore] = useState<{ etapa?: boolean; geral?: boolean }>({}), [copied, setCopied] = useState<"etapa" | "geral" | null>(null);
  const copy = (which: "etapa" | "geral", text: string) => (e: MouseEvent) => { stop(e); void copyText(text).then((ok) => { if (!ok) { toast.error("Não consegui copiar. Abra o aviso e copie à mão."); return; } setCopied(which); setTimeout(() => setCopied((c) => (c === which ? null : c)), 1600); }); };
  const strip = (which: "etapa" | "geral", text: string) => { const when = avisoWhen(which === "etapa" ? (step ? step.noteAt : task?.description_at) : clientNoteAt), long = text.length > 180 || text.split("\n").length > 4, expanded = !!more[which]; return (
    <div key={which} data-testid={`${which === "etapa" ? "etapa-aviso" : "aviso-geral"}-caixa`} className={`mt-2 rounded-lg border-l-2 px-2.5 py-1.5 transition ${which === "etapa" ? "border-amber/70 bg-amber/[0.08] hover:bg-amber/[0.14]" : "border-violet/70 bg-violet/[0.10] hover:bg-violet/[0.17]"}`}>
      <div className="flex items-start gap-2">
        <button type="button" onClick={open(which)} title={which === "etapa" ? "Aviso desta etapa (some quando ela for concluída)" : "Aviso geral do polo"} data-testid={which === "etapa" ? "etapa-aviso" : "aviso-geral"} className="min-w-0 flex-1 text-left">
          <span className={`block text-[0.52rem] font-semibold uppercase tracking-[0.16em] ${which === "etapa" ? "text-amber/70" : "text-violet/80"}`}>{which === "etapa" ? (taskLabel ?? "Aviso da etapa") : "Aviso geral"}{when && <span className="ml-1.5 font-normal normal-case tracking-normal opacity-80" data-testid="aviso-quando">· {when}</span>}</span>
          <span className={`block whitespace-pre-wrap break-words text-[0.72rem] leading-snug ${which === "etapa" ? "text-amber/95" : "text-violet-100/95"}`} style={long && !expanded ? { display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" } : undefined} data-testid="aviso-conteudo">{text}</span>
        </button>
        <span className="flex shrink-0 items-center gap-1.5 pt-0.5 text-muted-foreground/70">
          <button type="button" onClick={copy(which, text)} aria-label="Copiar aviso" title="Copiar" data-testid="aviso-copiar" className="flex items-center gap-0.5 text-[0.62rem] transition hover:text-foreground">{copied === which ? <><Check size={11} className="text-emerald" /> copiado</> : <Copy size={11} />}</button>
          <button type="button" onClick={open(which)} aria-label="Editar aviso" className="transition hover:text-foreground"><Pencil size={11} /></button>
        </span>
      </div>
      {long && <button type="button" onClick={(e) => { stop(e); setMore((m) => ({ ...m, [which]: !expanded })); }} data-testid="aviso-ver-mais" className={`mt-0.5 text-[0.64rem] font-medium transition hover:underline ${which === "etapa" ? "text-amber/80" : "text-violet/80"}`}>{expanded ? "ver menos" : "ver mais"}</button>}
    </div>); };
  if (edit) return (
    <div className="mt-2 space-y-1.5" onClick={stop} data-testid="aviso-editor">
      <p className={`text-[0.58rem] font-semibold uppercase tracking-[0.16em] ${edit === "etapa" ? "text-amber/80" : "text-violet/80"}`}>{edit === "etapa" ? (taskLabel ?? "Aviso desta etapa") : "Aviso geral do polo"}</p>
      <textarea autoFocus value={txt} onChange={(e) => setTxt(e.target.value)} onKeyDown={(e) => { e.stopPropagation(); if (e.key === "Escape") setEdit(null); }} rows={3} maxLength={1000} placeholder={edit === "etapa" ? "Ex.: Pedi de novo hoje, eles ficaram de enviar" : "Ex.: Só atende de manhã · falar com a Ana"} aria-label="Aviso" data-testid="aviso-texto" className={`w-full resize-none rounded-lg border bg-black/25 px-2.5 py-1.5 text-base leading-snug outline-none md:text-xs ${edit === "etapa" ? "border-amber/30 focus:border-amber/60" : "border-violet/30 focus:border-violet/60"}`} />
      <div className="flex flex-wrap items-center gap-1.5 text-[0.68rem]">
        <button type="button" onClick={(e) => { stop(e); stamp(); }} className="rounded-full border border-white/15 px-2.5 py-1 text-muted-foreground transition hover:text-amber">+ data de hoje</button>
        <span className="grow" />
        {has && <button type="button" onClick={(e) => { stop(e); save(""); }} className="rounded-full px-2.5 py-1 text-muted-foreground transition hover:text-destructive">Limpar</button>}
        <button type="button" onClick={(e) => { stop(e); setEdit(null); }} className="rounded-full px-2.5 py-1 text-muted-foreground transition hover:text-foreground">Cancelar</button>
        <button type="button" onClick={(e) => { stop(e); save(txt); }} disabled={pending} data-testid="aviso-salvar" className="rounded-full border border-cyan/50 px-3 py-1 text-cyan transition hover:bg-cyan/10 disabled:opacity-50">Salvar</button>
      </div>
    </div>);
  // o que ainda dá para adicionar: aviso da etapa (se há etapa e ainda não tem) e aviso geral (se ainda não tem)
  const addable = [...((task || step) && !stepNote ? (["etapa"] as const) : []), ...(!generalNote && !only ? (["geral"] as const) : [])];
  return (
    <div data-testid="cartao-avisos">
      {stepNote && strip("etapa", stepNote)}
      {generalNote && strip("geral", generalNote)}
      {choose ? (
        <div className="mt-2 flex flex-wrap items-center gap-1.5" onClick={stop} data-testid="aviso-escolha">
          <span className="text-[0.66rem] text-muted-foreground">Aviso:</span>
          {addable.map((w) => <button key={w} type="button" onClick={open(w)} data-testid={`aviso-${w}`} className={`rounded-full border px-3 py-1 text-[0.68rem] transition ${w === "etapa" ? "border-amber/50 text-amber hover:bg-amber/10" : "border-violet/50 text-violet hover:bg-violet/10"}`}>{w === "etapa" ? "Desta etapa" : "Geral"}</button>)}
          <button type="button" onClick={(e) => { stop(e); setChoose(false); }} aria-label="Cancelar" className="px-1 text-muted-foreground hover:text-foreground"><X size={12} /></button>
        </div>
      ) : addable.length > 0 && (
        <button type="button" onClick={(e) => { stop(e); if (addable.length === 1) open(addable[0]!)(e); else setChoose(true); }} data-testid="etapa-aviso-abrir" className="mt-1.5 flex items-center gap-1 text-[0.68rem] text-muted-foreground transition hover:text-amber"><Plus size={11} /> aviso</button>
      )}
    </div>
  );
}

/** Reunião/treinamento agendado em destaque no card: quando é ("Amanhã · 09:00"), com o link da videochamada à mão. */
export function MeetingBadge({ task, todayIso, treino = false }: { task: { id: string; title: string; due_date?: string | null | undefined; due_time?: string | null | undefined; place?: string | null | undefined; description?: string | null | undefined }; todayIso: string; treino?: boolean }) {
  const rel = relDay(task.due_date ?? todayIso, todayIso), hot = rel.tone === "hoje" || rel.tone === "amanha";
  const url = splitLinks(`${task.place ?? ""} ${task.description ?? ""}`).find((p) => p.url)?.url;
  const pill = { hoje: "bg-rose-400/20 text-rose-300", amanha: "bg-cyan/20 text-cyan", semana: "bg-violet/20 text-violet", depois: "bg-white/10 text-muted-foreground" }[rel.tone];
  const hora = task.due_time?.slice(0, 5);
  return (
    <div className={hot ? "ai-border" : ""} data-testid="cartao-reuniao">
      <div className="ex-card ex-glass flex items-center gap-3 px-3 py-2.5" style={{ "--rail": "var(--violet)" } as CSSProperties}>
        <span className="icon-tile h-9 w-9 shrink-0 !rounded-xl shadow-[0_0_18px_-4px_var(--glow)]" style={{ "--glow": "var(--violet)" } as CSSProperties}><CalendarClock size={16} /></span>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5"><span className={`text-[0.52rem] font-semibold uppercase tracking-[0.16em] ${treino ? "text-amber/90" : "text-violet/80"}`}>{treino ? "Treinamento" : "Reunião"}</span><span className={`rounded-full px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-wider ${pill}`} data-testid="cartao-reuniao-quando">{rel.label}{hora ? ` · ${hora}` : ""}</span></p>
          <p className="break-words text-[0.8rem] font-semibold leading-snug">{task.title}</p>
        </div>
        {url && <ExternalAnchor href={url} testId="cartao-reuniao-entrar" className="shrink-0 rounded-full border border-violet/50 px-3 py-1 text-[0.68rem] font-medium text-violet transition hover:bg-violet/15">Entrar</ExternalAnchor>}
      </div>
    </div>
  );
}

/** "Como fazer" da etapa atual direto no card: abre o passo a passo e os textos prontos (com botão Copiar), sem entrar na ficha. */
export function CardHowTo({ hint, toggles = false }: { hint: string; toggles?: boolean }) {
  const [open, setOpen] = useState(false);
  if (!hint.trim()) return null;
  const stop = { onClick: (e: React.SyntheticEvent) => e.stopPropagation(), onKeyDown: (e: React.KeyboardEvent) => e.stopPropagation() };
  return (
    <div className="mt-1.5" {...stop} data-testid="card-como-fazer">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} data-testid="card-como-fazer-botao" className="mono-caps flex items-center gap-1.5 !text-[0.6rem] !text-cyan/80 transition hover:!text-cyan"><Lightbulb size={10} /> Como fazer <ChevronDown size={10} className={`transition ${open ? "rotate-180" : ""}`} /></button>
      {open && <div className="mt-2 max-h-[22rem] overflow-y-auto border-l-2 border-cyan/40 pl-3 scroll-thin" style={{ animation: "fin-rise .25s both" }}><HintView hint={hint} toggles={toggles} /></div>}
    </div>);
}
