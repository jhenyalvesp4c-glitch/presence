/**
 * Documentação → Clientes: carteira real (banco), ligada aos dossiês, demandas e reuniões. Visual do Financeiro/Orion:
 * fundo animado, painel com moldura de luz, rosca de receita, radar de vencimentos, cartões 3D e anéis de progresso.
 */
import { clientInArea, type ClientArea } from "@/lib/client-area";
import { ALOHA_PROJECT_ID } from "@/lib/setup";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { MeetingResult } from "@/components/meetings/MeetingResult";
import { useMeeting } from "@/lib/data/meetings";
import { toast } from "sonner";
import { Briefcase, ClipboardCopy, Gavel, GraduationCap, ListChecks, MessagesSquare, Mic } from "lucide-react";
import { copyText } from "@/lib/clipboard";
import { UserCheck, PauseCircle } from "lucide-react";
import { PauseClient, fmtPause } from "@/components/PauseClient";
import { pauseActive, useClientPauses } from "@/lib/data/client-pause";
import { analysisToMarkdown } from "@/lib/meetings";
import { Workflow, LayoutDashboard, Columns3, Hourglass, Maximize2, Minimize2, ChevronDown, Rows3, GripVertical, Building2, CalendarClock, Check, ArrowRight, Bell, ClipboardList, Copy, Eye, EyeOff, Download, FileText, FlaskConical, FolderOpen, KeyRound, LayoutGrid, Link2, List, Loader2, MoreHorizontal, Paperclip, Pencil, Plus, Rocket, Search, Send, Sparkles, Trash2, Undo2, Users, X } from "lucide-react";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { motion } from "motion/react";
import "@/design-system/styles/index.css";
import { DsRoot } from "@/design-system/ds-root";
import { LivingAtmosphere } from "@/design-system/effects/living-atmosphere";
import { PointerSurface } from "@/design-system/effects/pointer-surface";
import { TiltSurface } from "@/design-system/effects/tilt-surface";
import { MagneticButton } from "@/design-system/effects/magnetic-button";
import { DsButton } from "@/design-system/components/ds-button";
import { Donut, Meter, Money, Ring, Sparkline } from "@/components/finance/charts";
import { accessFields, parseAccessPaste, type PastedAccess } from "@/lib/access-paste";
import { portfolioHealth } from "@/lib/portfolio";
import { useQueryClient } from "@tanstack/react-query";
import { createTaskRow, ensureClientCategory, nextClientOrder, saveClientOrder, useCategories, useCreateTask, useDeleteTask, useTasks, useToggleTask, useUpdateTask } from "@/lib/data/tasks";
import { TaskEditDialog } from "@/components/TaskEditDialog";
import { ApplyDefaultDialog, DefaultTasksDialog } from "@/components/DefaultTasksDialog";
import { createDefaultTasks } from "@/lib/data/client-default-tasks";
import { byUrgentThenName, urgentKey, clientSteps, clientTaskProgress, clientTaskStats, moveItem, nextDated, orderClientTasks, peopleLabel } from "@/lib/client-progress";
import { ClientCompactList, ClientLanes, ClientPanel, NextActionBar, type MiniItem } from "@/components/ClientMini";
import { clientFlags, inVisao, nextAction, type ActionKind, type Visao } from "@/lib/next-action";
import { RemindPicker } from "@/components/RemindPicker";
import { TaskFilePicker, TaskThumbs, useTaskFiles } from "@/components/TaskFiles";
import { beforeWords } from "@/lib/reminders";
import type { Task } from "@/lib/types";
import { applyDefaultToAll, useSetupSummaries } from "@/lib/data/client-setup";
import { loginsOfDossier, passwordOfAccess, removeAccessLogin, saveAccessLogin } from "@/lib/login-store";
import { FinBackdrop, HeroPanel, LiveDot, OrbitArt, SectionTitle, Tilt } from "@/components/finance/fx";
import { ClientsPreview } from "@/components/ClientsPreview";
import { SetupSummary } from "@/components/SetupGuide";
import { MAX_PENDING, readPending, sizeLabel, toPending, type Pending } from "@/lib/brain-files";
import { signedUrls } from "@/lib/data/brain";
import { useSetupPlaybooks } from "@/lib/data/setup-playbooks";
import { useAllClients, useSetClientNote, useClientActions, useClientExtras, useClientLinks, useClients, useFreeMeetings, useProjectDossiers } from "@/lib/data/clients";
import { Linkified } from "@/components/Linkified";
import { useQuickRecording } from "@/lib/quick-recording";
import type { MeetingKind } from "@/lib/meetings";
import { askClientsAI, groupTasksAI } from "@/lib/clients-ai.functions";
import { buildClientsSnapshot, groupPending, normalizeGroups, titlesKey, type ClientsAnswer, type TaskGroup } from "@/lib/clients-ai";
import { avisoWhen } from "@/lib/aviso-time";
import { createPortal } from "react-dom";
import { useClientPhotoActions, useClientPhotos } from "@/lib/data/client-photos";
import { ClientWhatsLinks } from "@/components/ClientWhatsLinks";
import { normWhatsappUrl, whatsappAppUrl } from "@/lib/whatsapp-link";
import { groupEtapas } from "@/lib/etapa-groups";
import { useDictation } from "@/lib/use-dictation";
import { FrontCard, FrontLines } from "@/components/FrontCard";
import { byUrgency, isFront, limitChip, parseSubLines, subsOf, nextSub } from "@/lib/fronts";
import { scheduleClientMeeting } from "@/lib/data/client-meetings";
import { useTrainings } from "@/lib/data/trainings";
import { trainingTitle } from "@/lib/trainings";
import { createNewUserTasks, createPerson, useAllPeople, usePeopleActions, type Person } from "@/lib/data/people";
import { ChaseBadge, ChaseLine } from "@/components/ChasePanel";
import { ClientTraining } from "@/components/ClientTraining";
import { matchesTraining, trainingInfo, type PeriodF, type TrainingF } from "@/lib/training-filter";
import { useTrainingWaits } from "@/lib/data/training-wait";
import { addChase, followFinishStep, followMarkToday, followStartStep, receiveStep, removeChase, requestStep, setChaseMsg, setStepNote, setWaitReason, undoRequest } from "@/lib/data/client-setup";
import { FollowStrip } from "@/components/FollowStrip";
import { WaitingPanel } from "@/components/WaitingPanel";
import { ClientFlow } from "@/components/ClientFlow";
import { QuickWait } from "@/components/StageChip";
import { WaitPicker, emptyWait, waitFields, type WaitDraft } from "@/components/WaitPicker";
import { keepPlace, restorePlace } from "@/lib/reload-state";
import { Masonry, useColumns } from "@/components/Masonry";
import { ClientTaskList } from "@/components/ClientTaskList";
import { SetupDoneButton, AddSetupButton, CreateDefaultButton, QuickTask, StepDoneButton, CardNotes, CardHowTo, MeetingBadge } from "@/components/ClientCardParts";
import { DOC_KINDS, STATUS_LABEL, STATUS_TONE, brl, dateBR, dueOf, quickAnswer, summarize, todayBR, type Client, type ClientStatus, type QuickAnswer } from "@/lib/clients";

const tint = (v: string) => ({ "--glow": `var(--${v})` }) as CSSProperties;
const COLORS = ["violet", "cyan", "emerald", "amber", "pink"] as const;
const colorOf = (id: string) => COLORS[[...id].reduce((a, ch) => a + ch.charCodeAt(0), 0) % COLORS.length]!;
const ini = (n: string) => n.split(" ").filter((w) => w.length > 2).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || n.slice(0, 2).toUpperCase();
const cssColor = (tone: string) => `var(--${tone})`;
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

type Tab = "docs" | "reun" | "dem" | "tar" | "pes" | "ace" | "lin" | "imp";
const BLANK: Omit<Client, "id" | "projectId"> = { dossierId: null, name: "", segment: "", contactName: "", email: "", phone: "", docNumber: "", status: "ativo", plan: "", monthlyValue: 0, contractEnd: null, notes: "" };

function StatusTag({ s }: { s: ClientStatus }) { return <span className="tag whitespace-nowrap !py-0.5 !text-[0.7rem]" style={tint(STATUS_TONE[s])}>{STATUS_LABEL[s]}</span>; }
function Venc({ c }: { c: Client }) {
  const d = dueOf(c);
  if (d.days === null) return <span className="text-muted-foreground">sem data</span>;
  const cor = d.level === "late" ? "text-destructive" : d.level === "soon" ? "text-amber" : "";
  return <span className={cor}>{dateBR(c.contractEnd)} <small className="text-muted-foreground">· {d.days < 0 ? `venceu há ${-d.days} d` : d.days === 0 ? "vence hoje" : `em ${d.days} d`}</small></span>;
}

/** Chave para trocar de projeto sem sair da lista de clientes. */
export function ProjectSwitch({ projects, current, onSwitch }: { projects: { id: string; name: string; color: string }[]; current: string; onSwitch: (id: string) => void }) {
  if (projects.length < 2) return null;
  return (
    <div className="flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-white/10 bg-white/[0.03] p-1 scroll-thin" role="group" aria-label="Projeto" data-testid="troca-projeto">
      {projects.map((p) => { const on = p.id === current; return (
        <button key={p.id} type="button" onClick={() => !on && onSwitch(p.id)} aria-pressed={on} data-testid={`projeto-${p.id}`} title={p.name}
          className={`flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold transition duration-300 ${on ? "text-foreground shadow-[0_0_18px_-6px_var(--glow)]" : "text-muted-foreground hover:text-foreground"}`}
          style={{ "--glow": `var(--${p.color === "rose" ? "pink" : p.color})`, background: on ? "linear-gradient(100deg, color-mix(in oklab, var(--glow) 28%, transparent), color-mix(in oklab, var(--glow) 8%, transparent))" : undefined } as CSSProperties}>
          <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: "var(--glow)", boxShadow: on ? "0 0 10px var(--glow)" : undefined }} />{p.name}
        </button>); })}
    </div>);
}

export function ClientsView({ projectId, projects, onSwitchProject }: { projectId: string; projects?: { id: string; name: string; color: string }[] | undefined; onSwitchProject?: ((id: string) => void) | undefined }) {
  const back = useMemo(() => restorePlace("cliente", (v): v is { id: string; tab: Tab } => !!v && typeof v === "object" && typeof (v as { id?: unknown }).id === "string" && typeof (v as { tab?: unknown }).tab === "string"), []);
  const clientsQ = useClients(projectId), clients = clientsQ.data ?? [];
  const extrasQ = useClientExtras(projectId, clients), ex = extrasQ.data, linksQ = useClientLinks(projectId, clients), links = linksQ.data ?? {};
  const dossiers = useProjectDossiers(projectId).data ?? [], acts = useClientActions(projectId);
  const [filtro] = useState<"todos" | ClientStatus>("todos"), [q, setQ] = useState(""), [vista] = useState<"tab" | "cards" | "pas">("cards"), [acoes, setAcoes] = useState(false);
  const [importing, setImporting] = useState(false), [selId, setSelId] = useState<string | null>(() => back?.id ?? null), [fichaFull, setFichaFull] = useState(false), [tab, setTab] = useState<Tab>(() => back?.tab ?? "tar"), [form, setForm] = useState<{ edit: Client | null } | null>(null), [exemplo, setExemplo] = useState(false);
  useEffect(() => { keepPlace("cliente", selId ? { id: selId, tab } : null); }, [selId, tab]);
  const colunas = useColumns(selId ? 2 : 3);
  const [ask, setAsk] = useState(""), [answer, setAnswer] = useState<QuickAnswer | null>(null), [active, setActive] = useState<string | null>(null);
  const [ai, setAi] = useState<ClientsAnswer | null>(null), [thinking, setThinking] = useState(false), [idsFilter, setIdsFilter] = useState<{ label: string; ids: string[] } | null>(null), [etapaOpen, setEtapaOpen] = useState(false), [etapaTab, setEtapaTab] = useState<"atual" | "todas">("atual"), [iaBusy, setIaBusy] = useState(false), [soFrente, setSoFrente] = useState(false), [iaSaved, setIaSaved] = useState<{ key: string; groups: TaskGroup[] } | null>(() => { try { const v = JSON.parse(localStorage.getItem("orion:grupos-tarefas") ?? "null"); return v && typeof v.key === "string" && Array.isArray(v.groups) ? v : null; } catch { return null; } }), dict = useDictation();

  const docs = ex?.docs ?? [], demands = ex?.demands ?? [];
  const peopleQ = useAllPeople(), setClientNote = useSetClientNote();
  const setupsQ = useSetupSummaries();
  const setupBy = useMemo(() => new Map((setupsQ.data ?? []).map((x) => [x.clientId, x])), [setupsQ.data]);
  const qc = useQueryClient(), [aplicando, setAplicando] = useState(false);
  const aplicarRoteiro = async () => {
    if (!clients.length) { toast.message("Cadastre clientes primeiro."); return; }
    if (!window.confirm(`Aplicar o roteiro de implantação padrão atual em ${clients.length} cliente(s)? Quem não tem recebe o roteiro; quem já tem o antigo passa para o novo, mantendo o andamento (status e anotações) dos passos que continuam. Passos antigos que ninguém mexeu são removidos; os que você marcou, anotou ou criou ficam.`)) return;
    setAplicando(true);
    try {
      const r = await applyDefaultToAll(clients.map((c) => c.id), projectId);
      await Promise.all([qc.invalidateQueries({ queryKey: ["client-setup"] }), qc.invalidateQueries({ queryKey: ["central"] })]);
      if (r.failed) toast.error(`${r.created + r.updated} cliente(s) atualizados; ${r.failed} falharam. Tente de novo.`); else toast.success(`Roteiro novo aplicado: ${r.created} criado(s), ${r.updated} atualizado(s).`);
    } finally { setAplicando(false); }
  };
  const sel = clients.find((c) => c.id === selId) ?? null;
  // celular e tablet: a ficha abre numa folha por cima da lista (em vez de ficar lá no fim, depois de 30 cards); a página de trás não rola
  useEffect(() => {
    if (!sel || typeof window === "undefined" || !window.matchMedia("(max-width: 1279px)").matches) return;
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [sel?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  // tarefas de cada cliente: filtro "quem precisa de mim" (atrasadas, hoje, pendentes, sem tarefas, em dia)
  const peopleByClient = useMemo(() => { const m = new Map<string, Person[]>(); for (const x of peopleQ.data ?? []) (m.get(x.client_id) ?? m.set(x.client_id, []).get(x.client_id)!).push(x); return m; }, [peopleQ.data]);
  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNowMs(Date.now()), 60_000); return () => clearInterval(t); }, []);
  const waits = useTrainingWaits().data ?? new Map<string, string>(), pausesQ = useClientPauses().data;
  const compCat = useCategories().data?.find((x) => x.slug === "comp")?.id, turmaIds = new Set((useTrainings().data ?? []).map((x) => x.taskId));
  const allTasks = useTasks().data ?? [], [visao, setVisao] = useState<Visao>("aresolver"), [modo, setModo] = useState<"painel" | "cartoes" | "compacto" | "quadro" | "fluxo">("painel"), [padrao, setPadrao] = useState(false), [ligarWa, setLigarWa] = useState(false);
  const photos = useClientPhotos(clients.map((c) => c.id)).data ?? {};
  const hoje = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; })();
  const stats = useMemo(() => new Map(clients.map((c) => [c.id, clientTaskStats(allTasks, c.id, hoje)] as const)), [clients, allTasks, hoje]);
  const [treinoOpen, setTreinoOpen] = useState(false), [treino, setTreino] = useState<TrainingF>("todos"), [periodo, setPeriodo] = useState<PeriodF>("tudo");
  const trainFor = useMemo(() => new Map(clients.map((c) => [c.id, trainingInfo(c.id, allTasks, turmaIds, compCat, waits.has(c.id))] as const)), [clients, allTasks, turmaIds, compCat, waits]);
  const treinoCount = (f: TrainingF) => clients.filter((c) => (filtro === "todos" || c.status === filtro) && matchesTraining(trainFor.get(c.id)!, f, periodo, hoje)).length;
  const areaOf = (id: string, a: ClientArea, all = false) => clientInArea(a, implementing(id), stats.get(id)?.pending ?? 0, all);
  const baseList = (filtro: "todos" | ClientStatus, all = false) => clients.filter((c) => (filtro === "todos" || c.status === filtro) && areaOf(c.id, area, all));
  // a implantação também é pendência: etapas ainda não concluídas contam como pendentes (e como "tem tarefas" no filtro)
  const filterStats = useMemo(() => new Map(clients.map((c) => { const t = stats.get(c.id)!, su = setupBy.get(c.id); return [c.id, su && su.total > 0 ? { ...t, total: t.total + su.total, done: t.done + su.finished, pending: t.pending + (su.total - su.finished) } : t] as const; })), [clients, stats, setupBy]);
  // o que fazer com cada cliente agora (uma frase) e em quais visões ele entra
  const actionBy = useMemo(() => new Map(clients.map((c) => { const mine = allTasks.filter((x) => x.client_id === c.id && !isFront(x)), su = setupBy.get(c.id); return [c.id, nextAction(mine, su, hoje, nowMs)] as const; })), [clients, allTasks, setupBy, hoje, nowMs]);
  const flagsBy = useMemo(() => new Map(clients.map((c) => [c.id, clientFlags(allTasks.filter((x) => x.client_id === c.id), setupBy.get(c.id), hoje, nowMs)] as const)), [clients, allTasks, setupBy, hoje, nowMs]);
  const pausedIds = useMemo(() => new Set([...(pausesQ ?? new Map<string, never>()).entries()].filter(([, p]) => pauseActive(p, hoje)).map(([id]) => id)), [pausesQ, hoje]);
  const visaoCount = (v: Visao) => v === "pausados" ? clients.filter((c) => pausedIds.has(c.id) && (filtro === "todos" || c.status === filtro)).length : baseList(filtro, v === "emdia").filter((c) => !pausedIds.has(c.id) && inVisao(flagsBy.get(c.id)!, v)).length;
  useEffect(() => { try { const m = localStorage.getItem("orion.clientes.modo"); if (m === "painel" || m === "compacto" || m === "quadro" || m === "cartoes" || m === "fluxo") setModo(m); } catch { /* sem armazenamento */ } }, []);
  const [area, setArea] = useState<ClientArea>("suporte");
  useEffect(() => { try { const a = localStorage.getItem("orion.clientes.area"); if (a === "suporte" || a === "implantacao") setArea(a); } catch { /* sem armazenamento */ } }, []);
  const escolherArea = (a: ClientArea) => { setArea(a); try { localStorage.setItem("orion.clientes.area", a); } catch { /* sem armazenamento */ } };
  const implementing = (id: string) => { const su = setupBy.get(id); return !!su && su.total > 0 && su.finished < su.total; };
  /** Implantação: só quem está implantando. Suporte: todos, menos quem só está implantando e não tem tarefa aberta. */
  const inArea = (id: string, a: ClientArea) => clientInArea(a, implementing(id), stats.get(id)?.pending ?? 0, !!q.trim() || visao === "emdia");
  const escolherModo = (m: "painel" | "cartoes" | "compacto" | "quadro" | "fluxo") => { setModo(m); try { localStorage.setItem("orion.clientes.modo", m); } catch { /* sem armazenamento */ } };
  const abrirCliente = (id: string, kind: ActionKind) => { setSelId(id); setTab(kind === "implantar" ? "imp" : "tar"); };
  // quem já apareceu neste filtro continua aparecendo (mesmo depois de concluir a última tarefa) até recarregar a página ou trocar o filtro: nada some nem sobe sozinho
  const latch = useRef<{ f: string; ids: Set<string> }>({ f: "", ids: new Set() });
  const shown = useMemo(() => {
    const n = norm(q.trim()); const only = idsFilter ? new Set(idsFilter.ids) : null;
    if (latch.current.f !== visao) latch.current = { f: visao, ids: new Set() };
    const keep = latch.current.ids;
    const list = clients.filter((c) => {
      const isPaused = pausedIds.has(c.id);
      if (visao === "pausados" && !only && !n) return isPaused && (filtro === "todos" || c.status === filtro);
      if (isPaused && !only && !n) return false;
      const hit = only ? only.has(c.id) : !!n || inVisao(flagsBy.get(c.id)!, visao);
      if (hit && !only) keep.add(c.id);
      return (hit || (!only && keep.has(c.id))) && inArea(c.id, area) && (filtro === "todos" || c.status === filtro) && matchesTraining(trainFor.get(c.id)!, treino, periodo, hoje) && (!n || norm([c.name, c.contactName, c.segment, c.email, ...docs.filter((d) => d.clientId === c.id).map((d) => d.title)].join(" ")).includes(n));
    });
    const key = new Map(list.map((c) => [c.id, urgentKey(allTasks, c.id, hoje)] as const));
    return [...list].sort((a, b) => byUrgentThenName({ key: key.get(a.id) ?? null, name: a.name }, { key: key.get(b.id) ?? null, name: b.name }));
  }, [clients, filtro, q, docs, visao, flagsBy, stats, idsFilter, allTasks, hoje, trainFor, treino, periodo, area, setupBy, visao, pausedIds]);
  const open = demands.filter((d) => d.status !== "done").length, sum = summarize(clients, open);
  const saude = useMemo(() => {
    const last: Record<string, string> = {}, bump = (id: string, d: string | null | undefined) => { if (d && (!last[id] || d > last[id]!)) last[id] = d; };
    (ex?.log ?? []).forEach((l) => bump(l.clientId, l.date)); (ex?.meetings ?? []).forEach((m) => bump(m.clientId, m.happenedOn));
    clients.forEach((c) => (links[c.id]?.meetings ?? []).forEach((m) => bump(c.id, m.happenedOn)));
    const od: Record<string, number> = {};
    clients.forEach((c) => { const dm = [...demands.filter((d) => d.clientId === c.id), ...(links[c.id]?.demands ?? []).filter((d) => !demands.some((x) => x.clientId === c.id && x.code === d.code))]; od[c.id] = dm.filter((d) => d.status !== "done").length; });
    return portfolioHealth({ clients, setups: setupsQ.data ?? [], lastContact: last, openDemands: od });
  }, [clients, ex, links, demands, setupsQ.data]);
  const dossierName = (id: string | null) => dossiers.find((d) => d.id === id)?.name;
  const slices = clients.filter((c) => c.status === "ativo" && c.monthlyValue > 0).map((c) => ({ id: c.id, name: c.name, color: cssColor(colorOf(c.id)), value: c.monthlyValue }));
  // o anel de cada cliente mostra quanto das tarefas criadas para ele já foi feito
  const taskProg = (id: string) => clientTaskProgress(allTasks, id);
  const perClient = (id: string) => { const dm = [...demands.filter((d) => d.clientId === id), ...(links[id]?.demands ?? []).filter((d) => !demands.some((x) => x.clientId === id && x.code === d.code))]; return { total: dm.length, done: dm.filter((d) => d.status === "done").length, pct: dm.length ? Math.round((dm.filter((d) => d.status === "done").length / dm.length) * 100) : 0 }; };

  const perguntar = (t: string) => {
    const text = t.trim(); if (!text) return; setAsk(text);
    const a = quickAnswer(text, { clients, docs, demands });
    if (a) { setAnswer(a); setAi(null); return; } // resposta pronta (contratos, vencimentos…): na hora
    setThinking(true); setAnswer(null); setAi(null);
    const snapshot = buildClientsSnapshot(clients.map((c) => ({ id: c.id, name: c.name, status: c.status, notes: c.notes })), allTasks, (peopleQ.data ?? []).map((x) => ({ client_id: x.client_id, name: x.name, role: x.role })), hoje, compCat);
    void askClientsAI({ data: { pergunta: text, hoje, resumo: JSON.stringify(snapshot) } }).then((r) => { if (r.ok) setAi(r.answer); else setAnswer({ title: "Não consegui responder", lines: [r.error] }); }).catch((e: Error) => setAnswer({ title: "Não consegui responder", lines: [e.message] })).finally(() => setThinking(false));
  };
  const nameOf = (id: string) => clients.find((c) => c.id === id)?.name ?? id;
  const pendAll = useMemo(() => { const ids = new Set(clients.map((c) => c.id)); return allTasks.flatMap((t) => { if (t.done || !t.client_id || !ids.has(t.client_id)) return []; const cid = t.client_id;
    if (isFront(t)) { const subs = subsOf(t).filter((x) => !x.done); return (subs.length ? subs.map((x) => x.title) : [t.title]).filter((x) => x.trim()).map((title) => ({ clientId: cid, title: title.trim(), front: true })); }
    return t.title.trim() ? [{ clientId: cid, title: t.title.trim(), front: false }] : []; }); }, [clients, allTasks]);
  const pendEntries = useMemo(() => pendAll.filter((e) => !soFrente || e.front), [pendAll, soFrente]);
  const pendTitles = useMemo(() => [...new Set(pendAll.map((e) => e.title))], [pendAll]);
  const pendKey = useMemo(() => titlesKey(pendTitles), [pendTitles]);
  const iaGroups = useMemo(() => (iaSaved ? groupPending(normalizeGroups(pendTitles, iaSaved.groups), pendEntries) : []), [iaSaved, pendTitles, pendEntries]);
  const iaStale = !!iaSaved && iaSaved.key !== pendKey;
  const organizarIA = () => {
    if (!pendTitles.length) { toast.message("Nenhuma tarefa pendente para organizar."); return; }
    setIaBusy(true);
    void groupTasksAI({ data: { titulos: pendTitles.slice(0, 500) } }).then((r) => {
      if (!r.ok) { toast.error(r.error); return; }
      const v = { key: pendKey, groups: r.grupos }; setIaSaved(v); try { localStorage.setItem("orion:grupos-tarefas", JSON.stringify(v)); } catch { /* sem armazenamento */ }
    }).catch((e: Error) => toast.error(e.message)).finally(() => setIaBusy(false));
  };
  const mostrarSo = (label: string, ids: string[]) => { setIdsFilter({ label, ids }); setEtapaOpen(false); setTimeout(() => document.querySelector('[data-testid="clientes-lista"]')?.scrollIntoView({ behavior: "smooth", block: "start" }), 120); };
  const etapaGroups = useMemo(() => groupEtapas(clients.flatMap((c) => {
    const plain = soFrente ? undefined : clientSteps(allTasks.filter((x) => !isFront(x)), c.id).next?.title;
    const fr = allTasks.filter((x) => x.client_id === c.id && isFront(x) && !x.done).flatMap((f) => { const n = f.sub_mode === "seq" ? nextSub(f) : null; const subs = n ? [n] : subsOf(f).filter((x) => !x.done); return subs.length ? subs.map((x) => x.title) : [f.title]; });
    return [...(plain ? [plain] : []), ...fr].filter((t) => t.trim()).map((title) => ({ clientId: c.id, title: title.trim() }));
  })), [clients, allTasks, soFrente]);
  const [doing, setDoing] = useState(false);
  const fazerAcoes = async (acoes: NonNullable<ClientsAnswer["acoes"]>) => {
    setDoing(true); let n = 0;
    try {
      for (const a of acoes) {
        if (!clients.some((c) => c.id === a.clienteId)) continue;
        if (a.tipo === "criar_tarefa") { const category_id = await ensureClientCategory().catch(() => null), client_order = await nextClientOrder(a.clienteId).catch(() => null); await createTaskRow({ title: a.titulo, category_id, due_date: a.data ?? null, due_time: null }, { client_id: a.clienteId, ...(client_order !== null ? { client_order } : {}) }); n++; }
        else { await setClientNote.mutateAsync({ id: a.clienteId, note: a.titulo }); n++; }
      }
      void qc.invalidateQueries({ queryKey: ["tasks"] }); void qc.invalidateQueries({ queryKey: ["clients"] });
      toast.success(`${n} ação${n === 1 ? "" : "ões"} feita${n === 1 ? "" : "s"}`); setAi((cur) => (cur ? { ...cur, acoes: [] } : cur));
    } catch (e) { toast.error((e as Error).message); } finally { setDoing(false); }
  };
  const err = (e: unknown) => toast.error(`Não consegui salvar: ${(e as Error).message}`);

  if (clientsQ.isPending) return <div className="glass grid place-items-center gap-3 rounded-3xl p-16 text-sm text-muted-foreground"><Loader2 size={22} className="animate-spin text-cyan" /> Carregando seus clientes…</div>;
  if (exemplo) return <div className="space-y-3"><button onClick={() => setExemplo(false)} className="rounded-full border border-cyan/50 px-4 py-1.5 text-xs text-cyan hover:bg-cyan/10">← Voltar para os meus clientes</button><ClientsPreview /></div>;

  return (
    <div className="relative space-y-5" data-testid="clientes">
      <FinBackdrop />
      {clients.length === 0 ? (
        <HeroPanel glow="var(--violet)" data-testid="clientes-vazio">
          <div className="grid items-center gap-6 md:grid-cols-[1.2fr_auto]">
            <div>
              <SectionTitle kicker="Clientes" title="Sua carteira" accent="começa aqui" sub="Cadastre um cliente e ligue ao dossiê dele: demandas, reuniões, documentos e vencimentos ficam numa ficha só." />
              <div className="mt-5 flex flex-wrap gap-2.5">
                <button onClick={() => setForm({ edit: null })} data-testid="cliente-novo" className="flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan to-violet px-5 py-2.5 text-sm font-semibold text-background shadow-[0_0_28px_-6px_var(--cyan)] transition active:scale-95"><Plus size={16} /> Cadastrar primeiro cliente</button>
                <button onClick={() => setImporting(true)} data-testid="clientes-importar" className="flex items-center gap-2 rounded-full border border-violet/50 px-5 py-2.5 text-sm text-violet transition hover:bg-violet/10"><Link2 size={15} /> Importar dos dossiês</button>
                <button onClick={() => setExemplo(true)} className="flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm text-muted-foreground transition hover:text-foreground"><FlaskConical size={15} /> Ver exemplo preenchido</button>
              </div>
            </div>
            <div className="hidden md:block"><OrbitArt size={230}><Users size={34} className="text-cyan" /></OrbitArt></div>
          </div>
        </HeroPanel>
      ) : (<>
        <form onSubmit={(e) => { e.preventDefault(); if (ask.trim() && !thinking) perguntar(ask); }} className="glass flex items-center gap-2 rounded-full py-1 pl-4 pr-1 animate-rise" data-testid="cliente-pergunta-form">
          {thinking ? <Loader2 size={15} className="shrink-0 animate-spin text-cyan" /> : <Sparkles size={15} className="shrink-0 text-cyan" />}
          <input value={dict.state === "gravando" ? `Ouvindo… ${dict.seconds}s` : dict.state === "transcrevendo" ? "Entendendo o que você falou…" : ask} onChange={(e) => setAsk(e.target.value)} readOnly={dict.state !== "parado"} placeholder="Pergunte ou fale: “quais estão aguardando horário de funcionamento?”" aria-label="Pergunte sobre seus clientes" data-testid="cliente-pergunta" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-sm" />
          {dict.supported && <button type="button" onClick={() => { if (dict.state === "gravando") dict.stop(); else if (dict.state === "parado") void dict.start((t) => { if (t) { setAsk(t); perguntar(t); } }); }} disabled={dict.state === "transcrevendo" || thinking} aria-label={dict.state === "gravando" ? "Parar e enviar" : "Falar a pergunta"} data-testid="cliente-pergunta-microfone" className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-full border transition active:scale-90 disabled:opacity-50 ${dict.state === "gravando" ? "border-rose-400/70 bg-rose-400/20 text-rose-200" : "border-white/15 text-muted-foreground hover:border-cyan/50 hover:text-cyan"}`}>{dict.state === "gravando" && <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-rose-400/30" />}<Mic size={15} className="relative" /></button>}
          <button type="submit" disabled={thinking || !ask.trim()} aria-label="Perguntar" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-r from-cyan to-violet text-background disabled:opacity-50"><Send size={15} /></button>
        </form>
        {dict.error && <p className="-mt-3 px-4 text-xs text-rose-300" role="alert">{dict.error}</p>}
        {ai && (
          <div className="fin-frame glass relative rounded-2xl p-4 text-sm" data-testid="cliente-resposta-ia" style={{ animation: "fin-rise .35s both" }}>
            <div className="flex items-start gap-2"><span className="mono-caps flex flex-1 items-center gap-1.5 text-cyan"><Sparkles size={11} /> Orion</span><button onClick={() => setAi(null)} aria-label="Fechar resposta" className="text-muted-foreground hover:text-foreground"><X size={14} /></button></div>
            <p className="mt-2 whitespace-pre-wrap text-[0.95rem] leading-snug">{ai.resposta}</p>
            {ai.clientes.length > 0 && (
              <div className="mt-3 space-y-2">
                <div className="flex flex-wrap gap-1.5">{ai.clientes.slice(0, 14).map((id) => <button key={id} onClick={() => { setSelId(id); setTab("tar"); }} className="rounded-full border border-white/15 bg-white/[0.04] px-2.5 py-1 text-[0.7rem] transition hover:border-cyan/50 hover:text-cyan">{nameOf(id)}</button>)}{ai.clientes.length > 14 && <span className="px-1 py-1 text-[0.7rem] text-muted-foreground">+{ai.clientes.length - 14}</span>}</div>
                <button onClick={() => mostrarSo(ai.tituloFiltro?.trim() || "Resultado da pergunta", ai.clientes)} data-testid="mostrar-so-esses" className="rounded-full border border-cyan/60 bg-cyan/10 px-4 py-1.5 text-xs font-medium text-cyan shadow-[0_0_22px_-8px_var(--cyan)] transition hover:bg-cyan/20">Mostrar só esses ({ai.clientes.length}) na lista</button>
              </div>)}
            {(ai.acoes?.length ?? 0) > 0 && (
              <div className="mt-3 space-y-2 rounded-xl border border-amber/30 bg-amber/[0.06] p-3" data-testid="cliente-acoes-ia">
                <p className="mono-caps !text-amber">O Orion vai fazer, se você confirmar</p>
                <ul className="space-y-1 text-xs">{ai.acoes!.map((a, i) => <li key={i}><b>{nameOf(a.clienteId)}</b> · {a.tipo === "criar_tarefa" ? `criar tarefa “${a.titulo}”${a.data ? ` (até ${a.data.slice(8, 10)}/${a.data.slice(5, 7)})` : ""}` : `aviso geral: “${a.titulo}”`}</li>)}</ul>
                <div className="flex gap-2"><button onClick={() => void fazerAcoes(ai.acoes!)} disabled={doing} data-testid="confirmar-acoes-ia" className="rounded-full border border-amber/60 px-4 py-1.5 text-xs font-medium text-amber transition hover:bg-amber/10 disabled:opacity-50">{doing ? "Fazendo…" : "Confirmar"}</button><button onClick={() => setAi((c) => (c ? { ...c, acoes: [] } : c))} className="rounded-full px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground">Descartar</button></div>
              </div>)}
          </div>)}
        {answer && (
          <div className="rounded-2xl border border-violet/30 bg-violet/10 p-4 text-sm" data-testid="cliente-resposta" style={{ animation: "fin-rise .35s both" }}>
            <div className="flex items-start gap-2"><b className="flex-1 font-display">{answer.title}</b><button onClick={() => setAnswer(null)} aria-label="Fechar resposta" className="text-muted-foreground hover:text-foreground"><X size={13} /></button></div>
            {answer.lines.map((l) => <p key={l} className="mt-1 text-xs text-muted-foreground">• {l}</p>)}
            <div className="mt-2 flex flex-wrap gap-2">{answer.clientId && <button onClick={() => { setSelId(answer.clientId ?? null); setTab("tar"); }} className="rounded-full border border-cyan/50 px-3 py-1 text-xs text-cyan hover:bg-cyan/10">Abrir ficha</button>}<Link to="/assistente" className="rounded-full border border-white/15 px-3 py-1 text-xs text-muted-foreground hover:text-foreground">Perguntar ao assistente</Link></div>
          </div>)}

        <div className="flex flex-wrap items-center gap-x-2 gap-y-2.5 md:gap-x-3" data-testid="clientes-barra">
          <label className="glass flex min-w-0 items-center gap-2 rounded-full px-3.5 py-2 max-md:order-1 max-md:flex-1 md:order-1 md:w-60"><Search size={14} className="shrink-0 text-muted-foreground" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar cliente…" aria-label="Buscar" className="w-full min-w-0 bg-transparent text-base outline-none placeholder:text-muted-foreground md:text-xs" />{q && <button onClick={() => setQ("")} aria-label="Limpar" className="shrink-0"><X size={12} /></button>}</label>
          <div className="flex shrink-0 items-center gap-2 max-md:order-2 md:order-3 md:ml-auto">
          <button onClick={() => setForm({ edit: null })} data-testid="cliente-novo" aria-label="Novo cliente" className="flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-cyan/60 px-3.5 text-sm text-cyan shadow-[0_0_24px_-10px_var(--cyan)] transition hover:bg-cyan/10 md:px-4"><Plus size={16} /><span className="max-md:hidden">Novo cliente</span></button>
          <span className="relative shrink-0">
            <button onClick={() => setAcoes((v) => !v)} aria-label="Mais ações" aria-expanded={acoes} data-testid="clientes-mais" className="grid h-10 w-10 place-items-center rounded-full border border-white/15 text-muted-foreground transition hover:border-cyan/40 hover:text-foreground"><MoreHorizontal size={17} /></button>
            {acoes && (<>
              <button aria-hidden tabIndex={-1} onClick={() => setAcoes(false)} className="fixed inset-0 z-30 cursor-default" />
              <div className="absolute right-0 top-full z-40 mt-2 w-64 rounded-2xl border border-white/10 bg-popover p-1.5 shadow-xl">
                <button onClick={() => { setAcoes(false); setImporting(true); }} data-testid="clientes-importar" className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition hover:bg-white/[0.06]"><Link2 size={15} className="text-violet" /> Importar dos dossiês</button>
                <button onClick={() => { setAcoes(false); setLigarWa(true); }} data-testid="ligar-grupos-abrir" className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition hover:bg-white/[0.06]"><MessagesSquare size={15} className="text-emerald" /> Ligar grupos do WhatsApp</button>
                <button onClick={() => { setAcoes(false); setPadrao(true); }} data-testid="tarefas-padrao-abrir" className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition hover:bg-white/[0.06]"><ListChecks size={15} className="text-cyan" /> Tarefas padrão</button>
                <button onClick={() => { setAcoes(false); aplicarRoteiro(); }} disabled={aplicando} data-testid="clientes-aplicar-roteiro" title="Aplica o roteiro de implantação padrão atual em todos os clientes (mantém o andamento dos passos que continuam)" className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition hover:bg-white/[0.06] disabled:opacity-60">{aplicando ? <Loader2 size={15} className="animate-spin" /> : <Rocket size={15} className="text-cyan" />} Aplicar roteiro padrão em todos</button>
              </div>
            </>)}
          </span>
          </div>
          {projects && onSwitchProject && <div className="max-md:order-1 max-md:w-full md:order-1"><ProjectSwitch projects={projects} current={projectId} onSwitch={onSwitchProject} /></div>}
          <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1 max-md:order-2 max-md:w-full md:order-1" role="group" aria-label="Suporte ou implantação" data-testid="clientes-area">
            {([["suporte", "Suporte", ListChecks, "pink"], ["implantacao", "Implantação", Rocket, "violet"]] as const).map(([k, l, Ic, tn]) => { const n = clients.filter((c) => areaOf(c.id, k)).length, on = area === k; return (
              <button key={k} type="button" onClick={() => escolherArea(k)} aria-pressed={on} data-testid={`area-${k}`} style={{ "--glow": `var(--${tn})` } as CSSProperties}
                className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition duration-300 active:scale-95 max-md:flex-1 max-md:justify-center ${on ? "bg-[color-mix(in_oklab,var(--glow)_22%,transparent)] text-foreground shadow-[0_0_18px_-6px_var(--glow)]" : "text-muted-foreground hover:text-foreground"}`}>
                <Ic size={14} style={{ color: "var(--glow)" }} />{l}<b className="font-display text-xs tabular-nums" style={{ color: "var(--glow)" }}>{n}</b></button>); })}
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-2 max-md:order-3 max-md:w-full md:order-2" data-testid="clientes-atencao">
            <div className="flex min-w-0 items-center gap-1.5 max-md:w-full max-md:overflow-x-auto max-md:pb-1 max-md:[scrollbar-width:none] max-md:[&::-webkit-scrollbar]:hidden md:flex-wrap" role="group" aria-label="Filtrar clientes pelo que preciso fazer">
              {([["aresolver", "A resolver", ListChecks, "pink"], ["hoje", "Hoje", CalendarClock, "amber"], ["minhavez", "Minha vez", UserCheck, "cyan"], ["aguardcliente", "Aguardando cliente", Hourglass, "amber"], ["aguardequipe", "Aguardando equipe", Users, "violet"], ["todos", "Todos", null, ""], ["emdia", "Em dia", Check, "emerald"], ["pausados", "Pausados", PauseCircle, "violet"]] as const).map(([k, l, Ic, tn]) => (
                <button key={k} onClick={() => setVisao(visao === k ? "aresolver" : k)} aria-pressed={visao === k} data-testid={`visao-${k}`} style={tn ? ({ "--glow": `var(--${tn})` } as CSSProperties) : undefined}
                  className={`group/v flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs transition duration-300 active:scale-95 ${visao === k ? "border-[color-mix(in_oklab,var(--glow,white)_55%,transparent)] bg-[color-mix(in_oklab,var(--glow,white)_14%,transparent)] text-foreground shadow-[0_0_18px_-8px_var(--glow,white)]" : "border-white/10 text-muted-foreground hover:border-white/25 hover:text-foreground"}`}>
                  {Ic && <Ic size={12} style={{ color: "var(--glow)" }} />}{l}<b className="font-display tabular-nums" style={visao === k || visaoCount(k) > 0 ? { color: tn ? "var(--glow)" : undefined } : undefined}>{visaoCount(k)}</b></button>))}
            </div>
            <div className="flex items-center gap-0.5 rounded-full border border-white/10 p-0.5" role="group" aria-label="Jeito de ver a lista" data-testid="clientes-modo">
              {([["painel", "Painel por situação", LayoutDashboard], ["cartoes", "Cartões", LayoutGrid], ["compacto", "Compacto", Rows3], ["quadro", "Quadro por situação", Columns3], ["fluxo", "Fluxo de atendimento", Workflow]] as const).map(([k, l, Ic]) => (
                <button key={k} type="button" onClick={() => escolherModo(k)} aria-pressed={modo === k} aria-label={l} title={l} data-testid={`modo-${k}`} className={`grid h-7 w-7 place-items-center rounded-full transition duration-300 ${modo === k ? "bg-violet/25 text-violet shadow-[0_0_14px_-4px_var(--violet)]" : "text-muted-foreground hover:text-foreground"}`}><Ic size={13} /></button>))}
            </div>
          </div>
        </div>

        {idsFilter && (
          <div className="flex flex-wrap items-center gap-2" data-testid="filtro-ativo">
            <span className="flex items-center gap-2 rounded-full border border-cyan/50 bg-cyan/10 py-1 pl-3.5 pr-1.5 text-xs text-cyan shadow-[0_0_22px_-10px_var(--cyan)]"><Sparkles size={12} /> Mostrando: <b className="font-medium">{idsFilter.label}</b> · {shown.length}<button onClick={() => setIdsFilter(null)} aria-label="Tirar o filtro" data-testid="tirar-filtro" className="grid h-6 w-6 place-items-center rounded-full transition hover:bg-cyan/20"><X size={12} /></button></span>
          </div>)}
        <div className="-mt-2 flex flex-wrap items-start gap-2">
          <button onClick={() => setEtapaOpen((v) => !v)} aria-expanded={etapaOpen} data-testid="filtro-etapa" className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs transition ${etapaOpen ? "border-violet/60 bg-violet/10 text-violet" : "border-white/10 text-muted-foreground hover:text-foreground"}`}><Rows3 size={13} /> Filtrar por etapa <ChevronDown size={12} className={`transition ${etapaOpen ? "rotate-180" : ""}`} /></button>
          <div className="relative" data-testid="clientes-treinamento">
            {(() => { const lbl = { falta: "Falta agendar", aguardando: "Aguardando confirmação", agendado: "Agendados", eu: "Feitos por mim", outros: "Feitos por outros", semnome: "Feitos sem nome", todos: "" }[treino], per = { tudo: "", semana: " · esta semana", mes: " · este mês", "30d": " · 30 dias" }[periodo];
              return (<button onClick={() => setTreinoOpen((v) => !v)} aria-expanded={treinoOpen} data-testid="filtro-treinamento" className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs transition ${treino !== "todos" ? "border-emerald/60 bg-emerald/10 text-emerald" : treinoOpen ? "border-cyan/60 bg-cyan/10 text-cyan" : "border-white/10 text-muted-foreground hover:text-foreground"}`}><GraduationCap size={13} /> {treino === "todos" ? "Treinamento" : `${lbl}${per} · ${treinoCount(treino)}`} <ChevronDown size={12} className={`transition ${treinoOpen ? "rotate-180" : ""}`} /></button>); })()}
            {treino !== "todos" && <button onClick={() => { setTreino("todos"); setPeriodo("tudo"); }} aria-label="Tirar o filtro de treinamento" data-testid="treino-limpar" className="ml-1 inline-grid h-6 w-6 place-items-center rounded-full border border-white/10 align-middle text-muted-foreground transition hover:text-foreground"><X size={11} /></button>}
            {treinoOpen && (
              <div className="ex-card ex-glass absolute left-0 top-full z-30 mt-2 w-72 space-y-2 p-2.5" style={{ "--rail": "var(--emerald)" } as CSSProperties} data-testid="treinamento-opcoes">
                <div className="space-y-0.5">
                  {([["falta", "Falta agendar", "text-amber"], ["aguardando", "Aguardando confirmação", "text-amber"], ["agendado", "Agendados", "text-cyan"], ["eu", "Feitos por mim", "text-emerald"], ["outros", "Feitos por outros", "text-violet"], ["semnome", "Feitos sem nome", "text-muted-foreground"]] as const).filter(([k]) => k !== "semnome" || treinoCount("semnome") > 0 || treino === "semnome").map(([k, l, cls]) => (
                    <button key={k} onClick={() => { const on = treino === k; setTreino(on ? "todos" : k); if (!on) setVisao("todos"); if (k !== "eu" && k !== "outros" && k !== "semnome") { setPeriodo("tudo"); setTreinoOpen(false); } }} aria-pressed={treino === k} data-testid={`treino-${k}`}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition hover:bg-white/[0.06] ${treino === k ? `bg-white/10 ${cls}` : "text-muted-foreground hover:text-foreground"}`}><span>{l}</span><b className="tabular-nums">{treinoCount(k)}</b></button>))}
                </div>
                {(treino === "eu" || treino === "outros" || treino === "semnome") && (
                  <div className="border-t border-white/10 pt-2" data-testid="treino-periodo">
                    <p className="mb-1 px-1 text-[0.62rem] uppercase tracking-wider text-muted-foreground">Quando foi feito</p>
                    <div className="flex flex-wrap gap-1">{([["tudo", "Tudo"], ["semana", "Esta semana"], ["mes", "Este mês"], ["30d", "30 dias"]] as const).map(([k, l]) => <button key={k} onClick={() => { setPeriodo(k); setTreinoOpen(false); }} aria-pressed={periodo === k} className={`rounded-full border px-2.5 py-0.5 text-[0.68rem] transition ${periodo === k ? "border-emerald/60 bg-emerald/15 text-emerald" : "border-white/10 text-muted-foreground hover:text-foreground"}`}>{l}</button>)}</div>
                  </div>)}
              </div>)}
          </div>

          {etapaOpen && (
            <div className="ex-card ex-glass order-last mt-2 w-full space-y-1 p-2" style={{ "--rail": "var(--violet)" } as CSSProperties} data-testid="etapas-grupos">
              <div className="flex items-center gap-1 px-1 pt-1" role="tablist">
                {([["atual", "Etapa atual"], ["todas", "Todas as pendentes (IA)"]] as const).map(([k, l]) => (
                  <button key={k} role="tab" aria-selected={etapaTab === k} onClick={() => setEtapaTab(k)} data-testid={`etapa-tab-${k}`} className={`rounded-full px-3 py-1 text-[0.7rem] transition ${etapaTab === k ? "bg-violet/15 text-violet" : "text-muted-foreground hover:text-foreground"}`}>{l}</button>))}
              </div>
              <div className="flex items-center gap-1 px-1" data-testid="filtro-frentes">
                {([[false, "Tudo"], [true, "Só frentes"]] as const).map(([v, l]) => (
                  <button key={l} onClick={() => setSoFrente(v)} aria-pressed={soFrente === v} className={`rounded-full border px-2.5 py-0.5 text-[0.65rem] transition ${soFrente === v ? "border-cyan/50 bg-cyan/10 text-cyan" : "border-white/10 text-muted-foreground hover:text-foreground"}`}>{l}</button>))}
                <span className="px-1 text-[0.6rem] text-muted-foreground">tarefas e frentes juntas</span>
              </div>
              {etapaTab === "atual" ? (<>
                <p className="px-2 pt-1 text-[0.65rem] text-muted-foreground">Etapas parecidas ficam juntas, mesmo escritas de jeitos diferentes.</p>
                {etapaGroups.length === 0 && <p className="px-2 py-3 text-xs text-muted-foreground">Nenhum polo com etapa em andamento.</p>}
                {etapaGroups.map((g) => (
                  <button key={g.label} onClick={() => mostrarSo(g.label, g.clientIds)} data-testid="etapa-grupo" className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-white/[0.06]">
                    <span className="min-w-0 flex-1"><span className="block break-words text-sm font-medium leading-snug">{g.label}</span>{g.titles.length > 1 && <span className="block text-[0.65rem] text-muted-foreground">+{g.titles.length - 1} jeito{g.titles.length - 1 === 1 ? "" : "s"} de escrever</span>}</span>
                    <span className="shrink-0 rounded-full bg-violet/15 px-2.5 py-0.5 font-display text-sm font-semibold tabular-nums text-violet">{g.count}</span>
                  </button>))}
              </>) : (<>
                <div className="flex items-center gap-2 px-2 pt-1">
                  <p className="min-w-0 flex-1 text-[0.65rem] text-muted-foreground">{iaStale ? "Há tarefas novas desde a última organização: reorganize." : "A IA junta as tarefas pendentes de todos os polos que têm o mesmo propósito. Só os títulos são enviados."}</p>
                  <button onClick={organizarIA} disabled={iaBusy} data-testid="organizar-ia" className="flex shrink-0 items-center gap-1.5 rounded-full border border-violet/50 bg-violet/10 px-3 py-1 text-[0.7rem] text-violet transition hover:bg-violet/20 disabled:opacity-60">{iaBusy ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}{iaBusy ? "Organizando…" : iaSaved ? "Reorganizar" : "Organizar com IA"}</button>
                </div>
                {!iaSaved && !iaBusy && <p className="px-2 py-3 text-xs text-muted-foreground">Clique em “Organizar com IA” para agrupar as {pendTitles.length} tarefa{pendTitles.length === 1 ? "" : "s"} pendente{pendTitles.length === 1 ? "" : "s"}.</p>}
                {iaGroups.map((g) => (
                  <button key={g.label} onClick={() => mostrarSo(g.label, g.clientIds)} data-testid="ia-grupo" className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-white/[0.06]">
                    <span className="min-w-0 flex-1"><span className="block break-words text-sm font-medium leading-snug">{g.label}</span>{g.titles.length > 1 && <span className="block text-[0.65rem] text-muted-foreground">+{g.titles.length - 1} jeito{g.titles.length - 1 === 1 ? "" : "s"} de escrever</span>}</span>
                    <span className="shrink-0 rounded-full bg-violet/15 px-2.5 py-0.5 font-display text-sm font-semibold tabular-nums text-violet">{g.count}</span>
                  </button>))}
              </>)}
            </div>)}
        </div>

        {ligarWa && <ClientWhatsLinks clients={clients} onClose={() => setLigarWa(false)} />}
        {padrao && <DefaultTasksDialog clientIds={clients.map((c) => c.id)} projectId={projectId} onClose={() => setPadrao(false)} />}
        <div className={`grid gap-4 grid-cols-[minmax(0,1fr)] ${""}`}>
          <section className={`${vista === "cards" ? "min-w-0" : "glass min-w-0 overflow-hidden rounded-3xl animate-rise"} ${sel && fichaFull ? "xl:hidden" : ""} ${sel && !fichaFull ? "xl:mr-[calc(min(640px,48vw)+1rem)]" : ""}`} data-testid="clientes-lista">
            {vista === "cards" && modo === "fluxo" ? <ClientFlow tasks={allTasks} clients={clients} todayIso={hoje} now={nowMs} onOpen={(id) => abrirCliente(id, "tarefa")} /> : shown.length === 0 ? <p className="glass rounded-3xl p-8 text-center text-sm text-muted-foreground">Nenhum cliente com esse filtro.</p> : vista === "cards" && modo !== "cartoes" ? (() => {
              const items: MiniItem[] = shown.map((c) => { const su = setupBy.get(c.id); return { id: c.id, name: c.name, initials: ini(c.name), photo: photos[c.id], color: `var(--${colorOf(c.id)})`, action: area === "implantacao" && su && su.total > 0 && su.finished < su.total && su.next ? { kind: "implantar" as const, label: su.next, detail: su.chase.requested ? `aguardando ${su.chase.kind} · etapa ${su.finished + 1} de ${su.total}` : `etapa ${su.finished + 1} de ${su.total}` } as NonNullable<ReturnType<typeof actionBy.get>> : actionBy.get(c.id)!, pct: area === "implantacao" && su && su.total > 0 ? Math.round((su.finished / Math.max(su.total, 1)) * 100) : taskProg(c.id).pct, selected: selId === c.id, impl: su && su.total > 0 && su.finished < su.total && su.next ? { kind: "implantar" as const, label: su.next, detail: su.chase.requested ? `aguardando ${su.chase.kind} · etapa ${su.finished + 1} de ${su.total}` : `etapa ${su.finished + 1} de ${su.total}` } : undefined }; });
              return modo === "painel" ? <ClientPanel items={items} onOpen={abrirCliente} /> : modo === "quadro" ? <ClientLanes items={items} onOpen={abrirCliente} /> : <ClientCompactList items={items} onOpen={abrirCliente} />;
            })() : vista === "cards" ? (
              <Masonry cols={colunas} testId="clientes-cards" linhas>{shown.map((c, i) => {
                const p = perClient(c.id), tone = colorOf(c.id), d = dueOf(c), nDocs = docs.filter((x) => x.clientId === c.id).length + (links[c.id]?.libDocs.length ?? 0);
                return (
                  <div key={c.id} style={{ animation: `fin-pop .55s ${Math.min(i, 8) * 0.06}s both` }}>
                    <Tilt max={9}>
                      <div role="button" tabIndex={0} onClick={() => { setSelId(c.id); setTab("tar"); }} onKeyDown={(e) => { if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); setSelId(c.id); setTab("tar"); } }} data-testid={`cliente-${c.id}`} className={`ex-card scroll-thin block h-[25rem] w-full cursor-pointer overflow-y-auto overscroll-contain p-4 text-left ${selId === c.id ? "ring-1 ring-cyan/60" : ""}`} style={{ "--rail": cssColor(tone) } as CSSProperties}>
                        <div className="flex items-start gap-3">
                          <span className="icon-tile h-11 w-11 shrink-0 overflow-hidden !rounded-2xl text-sm font-bold shadow-[0_0_20px_-6px_var(--glow)]" style={tint(tone)}>{photos[c.id] ? <img src={photos[c.id]} alt="" className="h-full w-full object-cover" /> : ini(c.name)}</span>
                          <div className="min-w-0 flex-1"><p className="truncate font-display text-base font-semibold">{c.name}</p><p className="truncate text-xs text-muted-foreground">{c.contactName || "sem contato"}{c.segment && ` · ${c.segment}`}</p><div className="mt-1.5 flex flex-wrap items-center gap-1.5"><StatusTag s={c.status} /><WhatsLink url={c.whatsappUrl} name={c.name} />{dossierName(c.dossierId) && <span className="tag !py-0.5 !text-[0.7rem]" style={tint("violet")}><Link2 size={9} className="mr-1 inline" />{dossierName(c.dossierId)}</span>}</div></div>
                          {(() => { const su = area === "implantacao" ? setupBy.get(c.id) : undefined, pct = su ? Math.round((su.finished / Math.max(su.total, 1)) * 100) : taskProg(c.id).pct, has = su ? su.total > 0 : taskProg(c.id).total > 0; return <span title={su ? `Implantação: ${su.finished} de ${su.total} etapas feitas` : has ? `${taskProg(c.id).done} de ${taskProg(c.id).total} tarefas feitas` : "Nenhuma tarefa criada para este cliente"} data-testid="cliente-progresso"><Ring pct={pct} color={cssColor(tone)} size={54} thickness={5}><span className="text-[0.62rem] font-semibold tabular-nums">{has ? `${pct}%` : "—"}</span></Ring></span>; })()}
                        </div>
                        {actionBy.get(c.id) && (area === "implantacao" ? actionBy.get(c.id)!.kind === "implantar" : actionBy.get(c.id)!.kind !== "implantar" && !((stats.get(c.id)?.pending ?? 0) > 0)) && <NextActionBar a={actionBy.get(c.id)!} onOpen={() => abrirCliente(c.id, actionBy.get(c.id)!.kind)} />}
                        {(() => {
                          const st = stats.get(c.id)!, sp = clientSteps(allTasks.filter((x) => !isFront(x)), c.id), frentes = allTasks.filter((x) => x.client_id === c.id && isFront(x));
                          const tone2 = sp.total === 0 ? "border-white/10 bg-white/[0.03]" : sp.current === 0 ? "border-emerald/50 bg-emerald/10" : st.overdue > 0 ? "border-rose-400/60 bg-rose-400/10" : "border-cyan/50 bg-cyan/10";
                          const su = setupBy.get(c.id), suCur = su ? Math.min(su.finished + 1, su.total) : 0; const listMode = !!(su && su.total > 0) || c.projectId === ALOHA_PROJECT_ID;
                          return (<>
                            {area === "suporte" && !(su && su.total > 0) && <div className="flex"><AddSetupButton clientId={c.id} projectId={c.projectId} /></div>}
                            {area === "implantacao" && su && su.total > 0 && <div role="button" tabIndex={0} onClick={(e) => { e.stopPropagation(); setSelId(c.id); setTab("imp"); }} onKeyDown={(e) => { if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); e.stopPropagation(); setSelId(c.id); setTab("imp"); } }} data-testid="cliente-implantacao" className={`mt-3 rounded-xl border px-3 py-2 transition hover:brightness-125 ${su.finished >= su.total ? "border-emerald/50 bg-emerald/10" : su.blocked > 0 ? "border-amber/60 bg-amber/10" : "border-violet/50 bg-violet/10"}`}>
                              {su.finished >= su.total ? (
                                <div className="flex items-center gap-3" data-testid="implantacao-concluida">
                                  <span className="flex shrink-0 items-center gap-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-emerald"><Rocket size={11} />Implantação</span>
                                  <i className="block h-1.5 flex-1 rounded-full bg-gradient-to-r from-violet to-cyan shadow-[0_0_10px_-2px_var(--cyan)]" aria-hidden />
                                  <span className="shrink-0 font-display text-xs font-semibold tabular-nums text-emerald">100%</span>
                                </div>
                              ) : (<>
                              <p className="flex items-center justify-between gap-2 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground"><span><Rocket size={10} className="mr-1 inline" />Implantação{su.finished < su.total ? ` · etapa ${suCur} de ${su.total}` : ""}</span><span className="flex items-center gap-1.5">{su.blocked > 0 && <span className="rounded-full bg-amber/20 px-2 py-0.5 normal-case tracking-normal text-amber">{su.blocked} bloqueada{su.blocked === 1 ? "" : "s"}</span>}{su.nextId && su.finished < su.total && <ChaseBadge chase={su.chase} />}</span></p>
                              <div className="mt-0.5 flex items-start gap-2"><p className={`min-w-0 flex-1 break-words text-sm font-semibold leading-snug ${su.finished >= su.total ? "text-emerald" : ""}`}>{su.finished >= su.total ? `✓ Todas as ${su.total} etapas feitas` : su.next ?? "—"}</p>{su.nextId && su.finished < su.total && <SetupDoneButton stepId={su.nextId} title={su.next ?? ""} />}</div>
                              {su.nextId && su.finished < su.total && <ChaseLine chase={su.chase} onSaveReason={(r) => { void setWaitReason(su.nextId!, r).then(() => { void qc.invalidateQueries({ queryKey: ["client-setup"] }); }).catch((er: Error) => toast.error(er.message)); }} onRequest={(kind, reason, days) => { void requestStep(su.nextId!, kind, reason, days).then(() => { void qc.invalidateQueries({ queryKey: ["client-setup"] }); toast.success(kind === "equipe" ? "Registrado: aguardando a equipe" : "Solicitação registrada: aguardando o cliente"); }).catch((er: Error) => toast.error(er.message)); }} onChase={() => { void addChase(su.nextId!).then(() => { void qc.invalidateQueries({ queryKey: ["client-setup"] }); toast.success("Cobrança registrada"); }).catch((er: Error) => toast.error(er.message)); }} onReceive={() => { void receiveStep(su.nextId!).then(() => { void qc.invalidateQueries({ queryKey: ["client-setup"] }); toast.success("Recebido: passo concluído"); }).catch((er: Error) => toast.error(er.message)); }} onUndoChase={() => { void removeChase(su.nextId!).then(() => { void qc.invalidateQueries({ queryKey: ["client-setup"] }); toast.success("Cobrança desfeita"); }).catch((er: Error) => toast.error(er.message)); }} onUndoRequest={() => { void undoRequest(su.nextId!).then(() => { void qc.invalidateQueries({ queryKey: ["client-setup"] }); toast.success("Solicitação desfeita"); }).catch((er: Error) => toast.error(er.message)); }} onSaveMsg={(m) => { void setChaseMsg(su.nextId!, m).then(() => { void qc.invalidateQueries({ queryKey: ["client-setup"] }); toast.success("Mensagem salva para este cliente"); }).catch((er: Error) => toast.error(er.message)); }} />}
                              {su.nextId && su.finished < su.total && su.follow.enabled && <div className="mt-2"><FollowStrip compact info={su.follow} msg={su.follow.msg}
                onStart={() => { void followStartStep(su.nextId!, su.follow.total).then(() => { void qc.invalidateQueries({ queryKey: ["client-setup"] }); toast.success("Acompanhamento iniciado: hoje é o Dia 1"); }).catch((er: Error) => toast.error(er.message)); }}
                onMark={() => { void followMarkToday(su.nextId!).then(async () => { if (su.follow.marked.length + 1 >= su.follow.total) await followFinishStep(su.nextId!); void qc.invalidateQueries({ queryKey: ["client-setup"] }); toast.success("Dia marcado"); }).catch((er: Error) => toast.error(er.message)); }} /></div>}
              {su.nextId && su.finished < su.total && <CardHowTo hint={su.nextHint} toggles={c.projectId === ALOHA_PROJECT_ID} />}
                              <CardNotes step={su.nextId && su.finished < su.total ? { note: su.nextNote, noteAt: su.nextNoteAt, save: async (v) => { await setStepNote(su.nextId!, v); await qc.invalidateQueries({ queryKey: ["client-setup"] }); } } : undefined} clientId={c.id} clientNote={c.notes} clientNoteAt={c.notesAt} taskLabel="Aviso da etapa" />
                              <p className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/15" aria-hidden><i className="block h-full rounded-full bg-gradient-to-r from-violet to-cyan transition-all duration-700" style={{ width: `${Math.round((su.finished / Math.max(su.total, 1)) * 100)}%` }} /></p>
                              </>)}
                            </div>}
                            {area === "suporte" && !(sp.total === 0 && (frentes.length > 0 || (su && su.total > 0))) && <div className={listMode && sp.total > 0 && sp.current > 0 ? "mt-3" : `mt-3 rounded-xl border px-3 py-2 ${tone2}`} data-testid="cliente-etapa">
                              {sp.total === 0 ? <><p className="text-[0.72rem] text-muted-foreground">Nenhuma etapa criada ainda.</p><CreateDefaultButton clientId={c.id} /></> : sp.current === 0 ? (
                                <div className="flex items-center gap-3" data-testid="tarefas-concluidas">
                                  <span className="flex shrink-0 items-center gap-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-emerald"><ListChecks size={11} />Tarefas</span>
                                  <i className="block h-1.5 flex-1 rounded-full bg-gradient-to-r from-emerald to-cyan shadow-[0_0_10px_-2px_var(--emerald)]" aria-hidden />
                                  <span className="shrink-0 font-display text-xs font-semibold tabular-nums text-emerald">100%</span>
                                </div>
                              ) : (
                                <>
                                  {listMode ? (
                                    <><ClientTaskList tasks={sp.missing.map((x) => allTasks.find((y) => y.id === x.id)).filter((x): x is Task => !!x)} clientId={c.id} clientNote={c.notes} clientNoteAt={c.notesAt} todayIso={hoje} overdue={st.overdue} today={st.today} onMoved={() => latch.current.ids.delete(c.id)}
                                      askWho={(x) => !!compCat && x.category_id === compCat && (turmaIds.has(x.id) || /treinamento|reuni/i.test(x.title))} />
                                    <QuickWait tasks={sp.missing.map((x) => allTasks.find((y) => y.id === x.id)).filter((x): x is Task => !!x)} onMoved={() => latch.current.ids.delete(c.id)} /></>
                                  ) : (<>
                                  <p className="flex items-center justify-between gap-2 text-[0.6rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground"><span>{su && su.total > 0 ? "Tarefa atual" : "Etapa atual"} · {sp.current} de {sp.total}</span>{st.overdue > 0 && <span className="rounded-full bg-rose-400/20 px-2 py-0.5 normal-case tracking-normal text-rose-300">{st.overdue} {st.overdue === 1 ? "atrasada" : "atrasadas"}</span>}{st.today > 0 && <span className="rounded-full bg-amber/20 px-2 py-0.5 normal-case tracking-normal text-amber">{st.today} para hoje</span>}</p>
                                  <div className="mt-0.5 flex items-start gap-2"><p className="min-w-0 flex-1 whitespace-pre-wrap break-words text-sm font-semibold leading-snug" title={sp.next!.title}>{sp.next!.title}</p><StepDoneButton taskId={sp.next!.id} title={sp.next!.title} askWho={!!compCat && (() => { const x = allTasks.find((y) => y.id === sp.next!.id); return x?.category_id === compCat && (turmaIds.has(x.id) || /treinamento|reuni/i.test(x.title)); })()} /></div>
                                  <CardNotes task={allTasks.find((x) => x.id === sp.next!.id) ?? { id: sp.next!.id }} clientId={c.id} clientNote={c.notes} clientNoteAt={c.notesAt} only={su && su.total > 0 ? "task" : undefined} taskLabel={su && su.total > 0 ? "Aviso da tarefa" : undefined} />
                                  {(() => { const wt = allTasks.find((x) => x.id === sp.next!.id); return wt ? <WaitingPanel task={wt} /> : null; })()}
                                  <p className="mt-1 flex items-center gap-0.5" aria-hidden>{sp.steps.map((x, k) => <i key={x.id} className={`h-1.5 flex-1 rounded-full ${x.done ? "bg-emerald" : k + 1 === sp.current ? "bg-cyan shadow-[0_0_8px_var(--cyan)]" : "bg-white/15"}`} />)}</p>
                                  {sp.missing.length > 1 && <p className="mt-1 truncate text-[0.66rem] text-muted-foreground" title={sp.missing.slice(1).map((x) => x.title).join(" · ")}>Depois: {sp.missing.slice(1, 3).map((x) => x.title).join(" · ")}{sp.missing.length > 3 ? ` · +${sp.missing.length - 3}` : ""}</p>}
                                  </>)}
                                </>
                              )}
                            </div>}
                            {area === "suporte" && <FrontLines fronts={frentes} now={nowMs} />}
                          </>);
                        })()}
                        {area === "suporte" && (() => {
                          const st = stats.get(c.id)!, hasStep = !!clientSteps(allTasks.filter((x) => !isFront(x)), c.id).next, nx = nextDated(allTasks, c.id), meet = compCat ? allTasks.filter((x) => x.client_id === c.id && x.category_id === compCat && !x.done && !!x.due_date && x.due_date >= hoje).sort((a, b) => (a.due_date ?? "").localeCompare(b.due_date ?? "") || (a.due_time ?? "").localeCompare(b.due_time ?? ""))[0] : undefined, who = (peopleByClient.get(c.id) ?? []).map((x) => x.name);
                          return (
                            <div className="mt-2.5 space-y-1.5" data-testid="cliente-resumo">
                              {meet && <MeetingBadge task={meet} todayIso={hoje} treino={turmaIds.has(meet.id)} />}
                              {(() => {
                                const fe = compCat ? allTasks.filter((x) => x.client_id === c.id && x.category_id === compCat && x.done) : [], isTr = (x: Task) => turmaIds.has(x.id) || /treinamento/i.test(x.title);
                                const last = (l: Task[]) => [...l].sort((a, b) => (b.due_date ?? "").localeCompare(a.due_date ?? ""))[0];
                                return ([["Treinamento concluído", last(fe.filter(isTr))], ["Reunião concluída", last(fe.filter((x) => !isTr(x)))]] as const).flatMap(([label, t]) => t ? [<p key={label} className="flex items-center gap-1.5 text-[0.7rem] font-medium text-emerald" data-testid="cliente-reuniao-concluida"><span className="grid h-4 w-4 place-items-center rounded-full bg-emerald/90 text-background"><Check size={10} strokeWidth={3} /></span>{label}{t.done_by && <span className="font-normal text-foreground/80">· por {t.done_by}</span>}{t.due_date && <span className="font-normal text-muted-foreground">· {dateBR(t.due_date)}</span>}</p>] : []);
                              })()}
                              {(() => { const su0 = setupBy.get(c.id); return !su0 || su0.total === 0 || su0.finished >= su0.total; })() && !(compCat && allTasks.some((x) => x.client_id === c.id && x.category_id === compCat && (turmaIds.has(x.id) || /treinamento/i.test(x.title)))) && <ClientTraining client={c} compId={compCat} waitingAt={waits.get(c.id) ?? null} />}
                              
                              {nx && nx.id !== meet?.id && st.pending === 0 && <p className="truncate text-[0.68rem] text-muted-foreground" title={nx.title}>Próxima: <span className="text-foreground/80">{nx.title}</span> · {dateBR(nx.due_date!)}{nx.due_time ? ` ${nx.due_time.slice(0, 5)}` : ""}</p>}
                              {who.length > 0 && <p className="truncate text-[0.68rem] text-muted-foreground" data-testid="cliente-pessoas-resumo"><Users size={10} className="mr-1 inline" />{peopleLabel(who)}</p>}
                              {(!hasStep || c.projectId === ALOHA_PROJECT_ID) && !((setupBy.get(c.id)?.total ?? 0) > 0) && <CardNotes clientId={c.id} clientNote={c.notes} clientNoteAt={c.notesAt} />}
                              <div className="flex flex-wrap items-center gap-2"><QuickTask clientId={c.id} /><PauseClient clientId={c.id} pause={pausedIds.has(c.id) ? pausesQ?.get(c.id) : undefined} todayIso={hoje} onChanged={() => latch.current.ids.delete(c.id)} />{pausedIds.has(c.id) && <span className="text-[0.68rem] text-violet" data-testid="cliente-pausado">Pausado {pausesQ?.get(c.id)?.until ? `até ${fmtPause(pausesQ.get(c.id)!.until!)}` : "até você retomar"}</span>}</div>
                            </div>);
                        })()}
                      </div>
                    </Tilt>
                  </div>);
              })}</Masonry>
            ) : vista === "tab" ? (
              <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-sm"><thead><tr className="border-b border-white/10 text-left">{["Cliente", "Situação", ...(sel ? [] : ["Plano", "Valor/mês"]), "Fim do contrato", ...(sel ? [] : ["Docs"])].map((h) => <th key={h} className="mono-caps whitespace-nowrap px-4 py-3 font-normal">{h}</th>)}</tr></thead>
                <tbody>{shown.map((c) => (
                  <tr key={c.id} onClick={() => { setSelId(c.id); setTab("tar"); }} onKeyDown={(e) => { if (e.key === "Enter") { setSelId(c.id); setTab("tar"); } }} tabIndex={0} data-testid={`cliente-${c.id}`} className={`cursor-pointer border-b border-white/5 transition last:border-0 hover:bg-white/[0.04] ${selId === c.id ? "bg-violet/10" : ""}`}>
                    <td className="px-4 py-3"><div className="flex items-center gap-3"><span className="icon-tile h-9 w-9 shrink-0 !rounded-xl text-[0.7rem] font-bold" style={tint(colorOf(c.id))}>{ini(c.name)}</span><div className="min-w-0"><p className="truncate font-medium">{c.name}</p><p className="truncate text-xs text-muted-foreground">{c.contactName || "sem contato"}{c.segment && ` · ${c.segment}`}</p></div></div></td>
                    <td className="px-4 py-3"><StatusTag s={c.status} /></td>
                    {!sel && <><td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{c.plan || "—"}</td><td className="px-4 py-3 tabular-nums">{c.monthlyValue ? brl(c.monthlyValue) : "—"}</td></>}
                    <td className="whitespace-nowrap px-4 py-3 tabular-nums"><Venc c={c} /></td>
                    {!sel && <td className="px-4 py-3 tabular-nums text-muted-foreground">{docs.filter((x) => x.clientId === c.id).length}</td>}
                  </tr>))}</tbody></table></div>
            ) : (
              <div className="space-y-1 p-3">{shown.map((c) => <div key={c.id}>
                <button onClick={() => { setSelId(selId === c.id ? null : c.id); setTab("tar"); }} aria-expanded={selId === c.id} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-white/[0.05]"><FolderOpen size={17} className="shrink-0 text-cyan" /><b className="min-w-0 flex-1 truncate font-medium">{c.name}</b><StatusTag s={c.status} /><span className="mono-caps">{docs.filter((x) => x.clientId === c.id).length} docs</span></button>
                {selId === c.id && <div className="ml-9 space-y-0.5 pb-2">{docs.filter((x) => x.clientId === c.id).map((d) => <div key={d.id} className="flex justify-between gap-3 rounded-lg px-3 py-1.5 text-xs text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"><span className="flex min-w-0 items-center gap-2"><FileText size={12} className="shrink-0" /><span className="truncate">{d.title}</span></span><span className="mono-caps shrink-0">{d.kind}</span></div>)}</div>}</div>)}</div>
            )}
          </section>

          {sel && typeof document !== "undefined" && createPortal(
            <div className={`fixed inset-0 z-[60] overflow-y-auto overscroll-contain bg-background px-3 pb-24 xl:inset-y-0 xl:overflow-visible xl:bg-transparent xl:p-0 xl:backdrop-blur-none ${fichaFull ? "xl:left-0 xl:right-0" : "xl:left-auto xl:right-0 xl:w-[min(640px,48vw)]"}`} style={{ paddingTop: "max(0.75rem, env(safe-area-inset-top))" }} onClick={(e) => { if (e.target === e.currentTarget) setSelId(null); }} data-testid="ficha-folha">
              <FinBackdrop contained className={`max-xl:!fixed ${fichaFull ? "" : "xl:rounded-l-[1.5rem]"}`} />
              <Ficha key={sel.id} photo={photos[sel.id]} links={links[sel.id]} projectId={projectId} client={sel} tab={tab} setTab={setTab} expanded={fichaFull} onToggleExpand={() => setFichaFull((v) => !v)} onClose={() => { setSelId(null); setFichaFull(false); }} onEdit={() => setForm({ edit: sel })} dossierName={dossierName(sel.dossierId)} acts={acts} extras={ex} err={err}
            onDelete={() => acts.remove.mutate(sel, { onSuccess: () => { setSelId(null); toast.success("Cliente apagado"); }, onError: err })} />
            </div>, document.body)}
        </div>
      </>)}

      {importing && <ImportDossiers dossiers={dossiers} existing={new Set(clients.map((c) => c.dossierId).filter((x): x is string => !!x))} onClose={() => setImporting(false)} onImport={(list) => acts.importDossiers.mutate(list, { onSuccess: (n) => { setImporting(false); toast.success(`${n} cliente${n === 1 ? "" : "s"} criado${n === 1 ? "" : "s"} a partir dos dossiês`); }, onError: err })} busy={acts.importDossiers.isPending} />}
      {form && <ClientForm key={form.edit?.id ?? "novo"} projectId={projectId} initial={form.edit} dossiers={dossiers} busy={acts.save.isPending} onClose={() => setForm(null)} onSave={(c) => acts.save.mutate(c, { onSuccess: (id) => { setForm(null); if (id) { setSelId(String(id)); setTab("tar"); } toast.success(c.id ? "Cliente atualizado" : "Cliente cadastrado"); }, onError: err })} />}
    </div>
  );
}

/** Cria clientes a partir dos dossiês do projeto (os que ainda não têm cliente), já ligados a eles. */
function ImportDossiers({ dossiers, existing, onClose, onImport, busy }: { dossiers: { id: string; name: string }[]; existing: Set<string>; onClose: () => void; onImport: (l: { id: string; name: string }[]) => void; busy: boolean }) {
  const free = dossiers.filter((d) => !existing.has(d.id)), [sel, setSel] = useState<Set<string>>(() => new Set(free.map((d) => d.id))), [q, setQ] = useState("");
  const shown = free.filter((d) => norm(d.name).includes(norm(q.trim())));
  const toggle = (id: string) => setSel((x) => { const n = new Set(x); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  return (
    <Dialog open onOpenChange={(o) => { if (!o && !busy) onClose(); }}>
      <DialogContent className="max-h-[88dvh] max-w-lg overflow-hidden rounded-[2rem] border-white/10 bg-[oklch(0.14_0.035_265/0.9)] p-0 backdrop-blur-2xl" data-testid="clientes-importar-dialogo" aria-describedby={undefined}>
        <div className="flex max-h-[88dvh] flex-col px-6 pb-5 pt-6">
          <div className="mb-3 flex items-center gap-3"><span className="icon-tile h-10 w-10 shrink-0 !rounded-full" style={tint("violet")}><Link2 size={16} /></span><div><p className="mono-caps">Clientes</p><DialogTitle className="font-display text-lg font-semibold">Importar dos dossiês</DialogTitle></div></div>
          {free.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">Todos os dossiês deste projeto já têm cliente.</p> : <>
            <p className="mb-3 text-xs text-muted-foreground">Cada dossiê marcado vira um cliente, já ligado a ele. Você completa contato, valor e contrato depois.</p>
            <div className="mb-2 flex items-center gap-2"><label className="glass flex min-w-0 flex-1 items-center gap-2 rounded-full px-3 py-1.5"><Search size={12} className="text-muted-foreground" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar dossiê…" aria-label="Buscar dossiê" className="min-w-0 flex-1 bg-transparent text-xs outline-none" /></label><button onClick={() => setSel(new Set(shown.map((d) => d.id)))} className="text-xs text-cyan hover:underline">Marcar todos</button><button onClick={() => setSel(new Set())} className="text-xs text-muted-foreground hover:text-foreground">Nenhum</button></div>
            <ul className="scroll-neon -mx-1 min-h-0 flex-1 space-y-1 overflow-y-auto px-1">{shown.map((d) => <li key={d.id}><button onClick={() => toggle(d.id)} role="checkbox" aria-checked={sel.has(d.id)} className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition hover:bg-white/[0.05]"><span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border ${sel.has(d.id) ? "border-cyan bg-cyan/20 text-cyan" : "border-white/25"}`}>{sel.has(d.id) && <Check size={12} />}</span><span className="min-w-0 flex-1 truncate text-sm">{d.name}</span></button></li>)}</ul>
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-4"><button onClick={onClose} disabled={busy} className="px-2 py-2 text-sm text-muted-foreground hover:text-foreground">Cancelar</button><button onClick={() => onImport(free.filter((d) => sel.has(d.id)))} disabled={busy || sel.size === 0} data-testid="clientes-importar-ok" className="rounded-full bg-gradient-to-r from-cyan to-violet px-6 py-2.5 text-sm font-semibold text-background shadow-[0_0_30px_-8px_var(--cyan)] disabled:opacity-40">{busy ? "Criando…" : `Criar ${sel.size} cliente${sel.size === 1 ? "" : "s"}`}</button></div></>}
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Radar de vencimentos: próximos 120 dias numa linha, com um ponto por contrato. */
function Radar({ clients, onPick }: { clients: Client[]; onPick: (id: string) => void }) {
  const pts = clients.filter((c) => c.contractEnd && c.status !== "pausa" && c.status !== "encerrado").map((c) => ({ c, d: dueOf(c).days ?? 999 })).filter((x) => x.d <= 120).sort((a, b) => a.d - b.d);
  return (
    <div className="min-w-0" data-testid="clientes-radar">
      <p className="mono-caps mb-2">Radar de vencimentos · 120 dias</p>
      <div className="relative h-24 rounded-2xl border border-white/10 bg-black/20 px-3">
        <span aria-hidden className="absolute inset-x-3 top-1/2 h-px bg-gradient-to-r from-cyan/70 via-violet/50 to-transparent" />
        {[0, 30, 60, 90, 120].map((t) => <span key={t} className="absolute top-1/2 -translate-x-1/2 text-[0.55rem] text-muted-foreground" style={{ left: `calc(0.75rem + (100% - 1.5rem) * ${t / 120})`, marginTop: 10 }}>{t === 0 ? "hoje" : `${t}d`}</span>)}
        {pts.map(({ c, d }, i) => { const x = Math.max(0, Math.min(120, d)) / 120, cor = d < 0 ? "var(--destructive)" : d <= 30 ? "var(--amber)" : "var(--cyan)"; return (
          <button key={c.id} onClick={() => onPick(c.id)} title={`${c.name} · ${dateBR(c.contractEnd)}`} aria-label={`${c.name}, vence ${dateBR(c.contractEnd)}`} className="absolute -translate-x-1/2 -translate-y-1/2 transition hover:scale-125" style={{ left: `calc(0.75rem + (100% - 1.5rem) * ${x})`, top: i % 2 ? "30%" : "70%" }}>
            <span className="block h-3 w-3 rounded-full" style={{ background: cor, boxShadow: `0 0 12px ${cor}`, animation: d <= 30 ? "fin-pulse 1.8s ease-out infinite" : undefined }} /></button>); })}
        {pts.length === 0 && <p className="absolute inset-0 grid place-items-center text-xs text-muted-foreground">Nenhum vencimento nos próximos 120 dias</p>}
      </div>
      <div className="mt-2 flex items-center gap-3 text-[0.65rem] text-muted-foreground"><Sparkline values={[3, 5, 4, 7, 6, 9, 8]} width={60} height={18} color="var(--cyan)" /><span>{pts.filter((x) => x.d <= 30).length} em até 30 dias</span></div>
    </div>
  );
}

type Acts = ReturnType<typeof useClientActions>;
function Ficha({ client: c, photo, links, projectId: _pid, tab, setTab, onClose, onEdit, onDelete, dossierName, acts, extras, err, expanded, onToggleExpand }: { expanded?: boolean | undefined; onToggleExpand?: (() => void) | undefined; photo?: string | undefined; links: import("@/lib/data/clients").ClientLinks | undefined; projectId: string; client: Client; tab: Tab; setTab: (t: Tab) => void; onClose: () => void; onEdit: () => void; onDelete: () => void; dossierName: string | undefined; acts: Acts; extras: ReturnType<typeof useClientExtras>["data"]; err: (e: unknown) => void }) {
  const docs = (extras?.docs ?? []).filter((d) => d.clientId === c.id), log = (extras?.log ?? []).filter((l) => l.clientId === c.id), access = (extras?.access ?? []).filter((a) => a.clientId === c.id);
  const ownMeets = (extras?.meetings ?? []).filter((m) => m.clientId === c.id);
  const meets = [...ownMeets, ...(links?.meetings ?? []).filter((m) => !ownMeets.some((x) => x.id === m.id)).map((m) => ({ id: m.id, clientId: c.id, title: m.title, happenedOn: m.happenedOn, summary: m.summary || "do polo" }))];
  const ownDem = (extras?.demands ?? []).filter((d) => d.clientId === c.id);
  const dem = [...ownDem, ...(links?.demands ?? []).filter((d) => !ownDem.some((x) => x.code === d.code)).map((d) => ({ ...d, clientId: c.id }))];
  const [loginTick, setLoginTick] = useState(0);
  useEffect(() => { const h = () => setLoginTick((n) => n + 1); window.addEventListener("orion:logins", h); return () => window.removeEventListener("orion:logins", h); }, []);
  // os acessos criados aqui (id "a-…") já aparecem na lista de acessos; aqui ficam só os cadastrados na Documentação
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const logins = useMemo(() => (dossierName ? loginsOfDossier(dossierName).filter((l) => !l.id.startsWith("a-")) : []), [dossierName, loginTick]);
  const tasksQ = useTasks(), clientTasks = useMemo(() => orderClientTasks((tasksQ.data ?? []).filter((t) => t.client_id === c.id)), [tasksQ.data, c.id]);
  const people = (useAllPeople().data ?? []).filter((p) => p.client_id === c.id);
  const [confirm, setConfirm] = useState(false), tone = colorOf(c.id);
  const [menu, setMenu] = useState(false);
  const tabs: [Tab, string, number, typeof FileText][] = [["imp", "Implantação", 0, Rocket], ["tar", "Tarefas", clientTasks.filter((t) => !t.done).length, ListChecks], ["pes", "Pessoas", people.length, Users], ["ace", "Acessos", access.length + logins.length, KeyRound], ["docs", "Documentos", docs.length + (links?.libDocs.length ?? 0), FileText], ["reun", "Reuniões", meets.length, CalendarClock], ["dem", "Demandas", dem.filter((d) => d.status !== "done").length, ClipboardList], ["lin", "Histórico", 0, Sparkles]];
  const cur = tabs.find((x) => x[0] === tab);
  return (
    <aside className={`ex-card ex-glass [backdrop-filter:none]! scroll-thin space-y-4 !rounded-3xl p-5 xl:h-full xl:!overflow-y-auto xl:!rounded-[1.5rem_0_0_1.5rem] xl:border-r-0 xl:shadow-[-30px_0_80px_-30px_rgba(0,0,0,.7),-1px_0_0_0_color-mix(in_oklab,var(--rail)_40%,transparent)] ${expanded ? "xl:mx-auto xl:w-full xl:max-w-6xl" : ""}`} style={{ "--rail": cssColor(tone), animation: "ficha-slide .45s cubic-bezier(.22,1,.36,1) backwards" } as CSSProperties} data-testid="cliente-ficha" data-expanded={!!expanded}>
      <div className="flex items-start gap-4">
        <ClientPhoto id={c.id} name={c.name} url={photo} tone={tint(tone)} />
        <div className="min-w-0 flex-1"><h3 className="break-words font-display text-xl font-semibold leading-tight">{c.name}</h3><div className="mt-2 flex flex-wrap items-center gap-1.5"><StatusTag s={c.status} /><WhatsLink url={c.whatsappUrl} name={c.name} onAdd={onEdit} />{dossierName ? <span className="tag !py-0.5 !text-[0.7rem]" style={tint("violet")}><Link2 size={9} className="mr-1 inline" />Dossiê {dossierName}</span> : <button onClick={onEdit} data-testid="cliente-vincular-dossie" className="rounded-full border border-dashed border-violet/50 px-2.5 py-0.5 text-[0.68rem] text-violet transition hover:bg-violet/10">+ Vincular a um dossiê</button>}</div></div>
        <div className="flex shrink-0 gap-1.5">
          {onToggleExpand && <button type="button" onClick={onToggleExpand} aria-label={expanded ? "Voltar ao painel lateral" : "Abrir a ficha em tela cheia"} aria-pressed={!!expanded} title={expanded ? "Voltar ao painel lateral" : "Abrir em tela cheia"} data-testid="ficha-expandir" className="hidden h-9 w-9 place-items-center rounded-full border border-white/10 text-muted-foreground transition hover:border-violet/50 hover:text-violet hover:shadow-[0_0_14px_-4px_var(--violet)] xl:grid">{expanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}</button>}
          <button onClick={onEdit} aria-label="Editar cliente" data-testid="cliente-editar" className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-muted-foreground transition hover:border-cyan/40 hover:text-foreground"><Pencil size={14} /></button>
          <span className="relative">
            <button onClick={() => setMenu((v) => !v)} aria-label="Mais opções" aria-expanded={menu} data-testid="cliente-mais" className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-muted-foreground transition hover:border-cyan/40 hover:text-foreground"><MoreHorizontal size={15} /></button>
            {menu && <div className="absolute right-0 top-full z-30 mt-1.5 w-48 rounded-2xl border border-white/10 bg-popover/95 p-1.5 shadow-xl backdrop-blur-xl"><button onClick={() => { setMenu(false); setConfirm(true); }} data-testid="cliente-apagar" className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs text-destructive transition hover:bg-destructive/10"><Trash2 size={13} /> Apagar cliente</button></div>}
          </span>
          <button onClick={onClose} aria-label="Fechar ficha" className="grid h-9 w-9 place-items-center rounded-full border border-white/10 text-muted-foreground transition hover:border-cyan/40 hover:text-foreground"><X size={15} /></button>
        </div>
      </div>
      {confirm && <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-destructive/40 bg-destructive/5 p-3 text-xs"><span className="text-muted-foreground">Apagar o cliente, documentos e histórico? Não dá para desfazer.</span><button onClick={onDelete} data-testid="cliente-apagar-ok" className="rounded-full border border-destructive/60 px-3 py-1 text-destructive hover:bg-destructive/10">Apagar</button><button onClick={() => setConfirm(false)} className="rounded-full border border-white/15 px-3 py-1">Cancelar</button></div>}
      {(c.contactName || c.segment || c.email || c.phone || c.docNumber || c.plan || c.monthlyValue || c.contractEnd || c.notes) && <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm" data-testid="ficha-dados">
        {([["Contato", c.contactName], ["Segmento", c.segment], ["E-mail", c.email], ["Telefone", c.phone], ["CNPJ/CPF", c.docNumber], ["Plano", c.plan ? `${c.plan}${c.monthlyValue ? ` · ${brl(c.monthlyValue)}/mês` : ""}` : c.monthlyValue ? `${brl(c.monthlyValue)}/mês` : ""]] as const).filter(([, v]) => !!v).map(([k, v]) => <div key={k} className="min-w-0"><dt className="mono-caps">{k}</dt><dd className="break-words font-medium">{v}</dd></div>)}
        {c.contractEnd && <div className="col-span-2"><dt className="mono-caps">Fim do contrato</dt><dd className="font-medium tabular-nums"><Venc c={c} /></dd></div>}
        {c.notes && <div className="col-span-2"><dt className="mono-caps">Observações{c.notesAt && <span className="ml-1.5 normal-case tracking-normal opacity-70">· {avisoWhen(c.notesAt)}</span>}</dt><dd className="whitespace-pre-wrap text-xs text-muted-foreground">{c.notes}</dd></div>}
      </dl>}
      <div role="tablist" className="flex items-stretch justify-between gap-0.5 border-b border-white/10">{tabs.map(([k, l, n, I]) => <button key={k} role="tab" aria-selected={tab === k} aria-label={n ? `${l} (${n})` : l} title={l} data-testid={`ficha-aba-${k}`} onClick={() => setTab(k)} className={`relative grid h-11 min-w-0 flex-1 place-items-center rounded-t-xl border-b-2 transition-all duration-300 ${tab === k ? "border-violet bg-gradient-to-b from-violet/15 to-transparent text-violet drop-shadow-[0_0_8px_var(--violet)]" : "border-transparent text-muted-foreground hover:-translate-y-0.5 hover:text-foreground"}`}><I size={17} />{n > 0 && <span className="absolute right-1/4 top-1 grid h-3.5 min-w-3.5 place-items-center rounded-full bg-violet/25 px-1 text-[0.55rem] font-semibold tabular-nums text-violet">{n}</span>}</button>)}</div>
      {tab !== "tar" && cur && <h4 className="flex items-center gap-2 font-display text-sm font-semibold">{(() => { const I = cur[3]; return <I size={15} className="text-cyan" />; })()} {cur[1]}{cur[2] > 0 && <span className="font-normal text-muted-foreground"> ({cur[2]})</span>}</h4>}
      {tab === "imp" && <SetupSummary clientId={c.id} clientName={c.name} projectId={c.projectId} />}
      {tab === "docs" && <><DocsTab client={c} docs={docs} acts={acts} err={err} />{(links?.libDocs.length ?? 0) > 0 && <div className="mt-4 space-y-2" data-testid="cliente-docs-dossie"><p className="mono-caps">Da pasta do dossiê (Biblioteca)</p>{links!.libDocs.map((d) => <div key={d.id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-black/20 px-3 py-2"><FileText size={14} className="shrink-0 text-cyan" /><div className="min-w-0 flex-1"><p className="truncate text-sm">{d.title}</p><p className="truncate text-xs text-muted-foreground">{d.kind}{d.folder && ` · ${d.folder}`}{d.updated && ` · ${d.updated}`}</p></div></div>)}</div>}</>}
      {tab === "reun" && <MeetingsTab client={c} meets={meets} tasks={clientTasks} acts={acts} err={err} />}
      {tab === "dem" && <div className="space-y-2">{!c.dossierId ? <p className="rounded-xl border border-dashed border-white/15 p-4 text-center text-xs text-muted-foreground">Vincule um dossiê a este cliente (botão de editar) e as demandas dele aparecem aqui.</p> : dem.length === 0 ? <p className="py-4 text-center text-sm text-muted-foreground">Nenhuma demanda neste dossiê.</p> : dem.map((d) => <button key={d.code} onClick={() => acts.setDemand.mutate({ code: d.code, status: d.status === "done" ? "todo" : "done" }, { onError: err })} className="ex-card flex w-full items-center gap-3 p-3 text-left" style={{ "--rail": "var(--emerald)" } as CSSProperties}><span className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border ${d.status === "done" ? "border-emerald bg-emerald/20 text-emerald" : "border-white/20"}`}>{d.status === "done" && <Check size={12} />}</span><div className="min-w-0"><p className={`truncate text-sm font-medium ${d.status === "done" ? "text-muted-foreground line-through" : ""}`}>{d.title}</p><p className="text-xs text-muted-foreground">{d.code}{d.deadline && ` · prazo ${d.deadline}`}</p></div></button>)}<Link to="/demandas" className="block text-center text-xs text-cyan hover:underline">Abrir todas as demandas</Link></div>}
      {tab === "tar" && <ClientTasks client={c} tasks={clientTasks} people={people} />}
      {tab === "pes" && <PeopleTab client={c} people={people} tasks={clientTasks} />}
      {tab === "ace" && <><AccessTab client={c} access={access} acts={acts} err={err} dossierName={dossierName} />{logins.length > 0 && <div className="mt-4 space-y-2" data-testid="cliente-logins-dossie"><p className="mono-caps">Logins do dossiê (Documentação)</p>{logins.map((l) => <div key={l.id} className="ex-card flex items-center gap-3 p-3" style={{ "--rail": "var(--amber)" } as CSSProperties}><KeyRound size={14} className="shrink-0 text-amber" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{l.title}</p><p className="truncate font-mono text-xs text-muted-foreground">{l.user}{l.owner && ` · ${l.owner}`}</p><p className="truncate font-mono text-xs text-amber" data-testid="cliente-login-senha">Senha: {l.pass || "—"}</p></div><CopyPass user={l.user} pass={l.pass} /></div>)}<p className="text-[0.65rem] text-muted-foreground">As senhas ficam só neste navegador (não vão para o banco nem para a IA).</p></div>}</>}
      {tab === "lin" && <><LogTab client={c} log={log} acts={acts} err={err} />{(links?.records.length ?? 0) > 0 && <div className="mt-4 space-y-2" data-testid="cliente-registros-dossie"><p className="mono-caps">Registros e notas do dossiê</p>{links!.records.slice(0, 12).map((r) => <div key={r.id} className="rounded-xl border border-white/10 bg-black/20 px-3 py-2"><p className="mono-caps">{r.kind === "nota" ? "Nota" : "Registro"} · {r.kind === "nota" ? r.date : dateBR(r.date)}</p><p className="line-clamp-2 whitespace-pre-wrap text-sm">{r.text}</p></div>)}</div>}</>}
          </aside>
  );
}

function DocsTab({ client, docs, acts, err }: { client: Client; docs: import("@/lib/clients").ClientDoc[]; acts: Acts; err: (e: unknown) => void }) {
  const [adding, setAdding] = useState(false), [title, setTitle] = useState(""), [kind, setKind] = useState<string>(DOC_KINDS[0]), [date, setDate] = useState(todayBR()), [files, setFiles] = useState<Pending[]>([]), [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null), [urls, setUrls] = useState<Record<string, { view: string; download: string }>>({});
  const pick = async (list: FileList | null) => { if (!list) return; const r = await toPending([...list], files, { maxFiles: MAX_PENDING, maxBytes: 25 * 1024 * 1024 }); setFiles((f) => [...f, ...r.added]); if (r.rejected.length) toast.error(r.rejected.join(" · ")); if (!title && r.added[0]) setTitle(r.added[0].name.replace(/\.[^.]+$/, "")); };
  const save = async () => {
    if (!title.trim()) return; setBusy(true);
    try { const read = files.length ? await readPending(files).catch(() => ({ summary: "" })) : { summary: "" }; await acts.addDoc.mutateAsync({ clientId: client.id, title, kind, docDate: date || null, files: files.map((p) => ({ name: p.name, mime: p.mime, blob: p.blob })), summary: read.summary }); setAdding(false); setTitle(""); setFiles([]); toast.success("Documento guardado", { description: files.length ? "O Orion leu o conteúdo para achar depois." : undefined }); } catch (e) { err(e); } finally { setBusy(false); }
  };
  const open = async (d: import("@/lib/clients").ClientDoc, a: import("@/lib/data/brain").Attachment) => { try { const u = urls[a.path] ?? (await signedUrls([a.path]))[a.path]; if (!u) throw new Error("arquivo não encontrado"); setUrls((o) => ({ ...o, [a.path]: u })); window.open(u.view, "_blank", "noopener"); } catch (e) { toast.error(`Não consegui abrir ${d.title}: ${(e as Error).message}`); } };
  return (
    <div className="space-y-2">
      {docs.length === 0 && !adding && <p className="py-4 text-center text-sm text-muted-foreground">Nenhum documento ainda. Anexe contratos, propostas, termos…</p>}
      {docs.map((d) => <div key={d.id} className="ex-card flex items-center gap-3 p-3" style={{ "--rail": "var(--cyan)" } as CSSProperties}><span className="icon-tile h-9 w-9 shrink-0 !rounded-lg" style={tint("cyan")}><FileText size={15} /></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{d.title}</p><p className="truncate text-xs text-muted-foreground">{d.kind}{d.docDate && ` · ${dateBR(d.docDate)}`}{d.attachments.length > 0 && ` · ${d.attachments.map((a) => `${a.name} (${sizeLabel(a.size)})`).join(", ")}`}</p></div>
        {d.attachments[0] && <button onClick={() => void open(d, d.attachments[0]!)} aria-label={`Abrir ${d.title}`} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-muted-foreground hover:text-foreground"><Download size={13} /></button>}
        <button onClick={() => { if (window.confirm(`Apagar "${d.title}"?`)) acts.removeDoc.mutate(d, { onError: err }); }} aria-label={`Apagar ${d.title}`} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-muted-foreground hover:text-destructive"><Trash2 size={13} /></button></div>)}
      {adding ? (
        <div className="space-y-2.5 rounded-2xl border border-cyan/30 bg-black/20 p-3" data-testid="cliente-doc-form">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nome do documento" aria-label="Nome do documento" className="w-full rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm outline-none focus:border-cyan/60" />
          <div className="flex gap-2"><select value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Tipo" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm">{DOC_KINDS.map((k) => <option key={k}>{k}</option>)}</select><input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Data" className="rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm" /></div>
          <input ref={input} type="file" multiple className="hidden" onChange={(e) => { void pick(e.target.files); e.target.value = ""; }} data-testid="cliente-doc-arquivo" />
          <button onClick={() => input.current?.click()} className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 py-2 text-xs text-muted-foreground hover:text-foreground"><Paperclip size={13} /> {files.length ? `${files.length} arquivo${files.length === 1 ? "" : "s"}: ${files.map((f) => f.name).join(", ")}` : "Escolher arquivos (PDF, imagem, planilha…)"}</button>
          <div className="flex gap-2"><button onClick={() => void save()} disabled={busy || !title.trim()} data-testid="cliente-doc-salvar" className="flex-1 rounded-full bg-gradient-to-r from-cyan to-violet py-2 text-sm font-semibold text-background disabled:opacity-50">{busy ? "Guardando…" : "Guardar"}</button><button onClick={() => { setAdding(false); setFiles([]); }} className="rounded-full border border-white/15 px-4 text-sm">Cancelar</button></div>
        </div>
      ) : <button onClick={() => setAdding(true)} data-testid="cliente-doc-novo" className="flex w-full items-center justify-center gap-2 rounded-full border border-cyan/60 py-2 text-sm text-cyan transition hover:bg-cyan/10"><Paperclip size={14} /> Anexar documento</button>}
    </div>
  );
}

/** Reunião inteira (ata, decisões, quem faz o quê) numa janela flutuante, sem sair da ficha do cliente. */
function MeetingViewer({ id, onClose }: { id: string; onClose: () => void }) {
  const q = useMeeting(id), m = q.data;
  const a = m?.analysis;
  const chips = a ? [
    { I: Users, v: a.participantes.length, l: "participantes", c: "var(--cyan)" },
    { I: Gavel, v: a.decisoes.length, l: "decisões", c: "var(--violet)" },
    { I: ListChecks, v: a.acoes.length, l: "ações", c: "var(--emerald)" },
    { I: MessagesSquare, v: a.topicos.length || a.grupos.length, l: m?.mode === "grupo" ? "grupos" : "tópicos", c: "var(--amber)" },
  ] : [];
  const copiar = async () => { if (!a || !m) return; if (await copyText(analysisToMarkdown(a, m.happenedOn))) toast.success("Ata copiada"); else toast.error("Não consegui copiar."); };
  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-h-[92dvh] max-w-3xl gap-0 overflow-hidden rounded-[2rem] border-white/15 bg-[oklch(0.13_0.04_268/0.82)] p-0 shadow-[0_40px_120px_-30px_var(--violet)] backdrop-blur-2xl" data-testid="reuniao-janela" aria-describedby={undefined}>
        {/* fundo vivo da janela */}
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <span className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[var(--violet)] opacity-30 blur-3xl" style={{ animation: "fin-aurora 18s ease-in-out infinite" }} />
          <span className="absolute -right-20 top-1/3 h-72 w-72 rounded-full bg-[var(--cyan)] opacity-[0.16] blur-3xl" style={{ animation: "fin-aurora 22s ease-in-out infinite reverse" }} />
          <div className="absolute inset-0 opacity-[0.35]" style={{ backgroundImage: "linear-gradient(rgba(140,200,255,.08) 1px, transparent 1px), linear-gradient(90deg, rgba(140,200,255,.08) 1px, transparent 1px)", backgroundSize: "44px 44px", maskImage: "linear-gradient(180deg, black, transparent 70%)", WebkitMaskImage: "linear-gradient(180deg, black, transparent 70%)" }} />
          {Array.from({ length: 24 }, (_, i) => <span key={i} className="absolute rounded-full bg-white" style={{ left: `${(i * 41 + 7) % 100}%`, top: `${(i * 29 + 5) % 100}%`, width: 1 + (i % 2), height: 1 + (i % 2), opacity: 0.6, animation: `fin-twinkle ${3 + (i % 4)}s ease-in-out ${i % 5}s infinite` }} />)}
        </div>
        <div className="relative max-h-[92dvh] overflow-y-auto p-5 sm:p-7">
          <DialogHeader className="space-y-0 text-left">
            <div className="flex items-start gap-4">
              <span className="relative grid h-14 w-14 shrink-0 place-items-center">
                <span aria-hidden className="absolute inset-0 rounded-2xl border border-violet/50" style={{ animation: "pulse-ring 2.4s ease-out infinite" }} />
                <span className="icon-tile h-14 w-14 !rounded-2xl shadow-[0_0_30px_-6px_var(--violet)]" style={tint("violet")}><Mic size={22} /></span>
              </span>
              <div className="min-w-0 flex-1 pr-8">
                <p className="mono-caps flex flex-wrap items-center gap-2 !text-[0.62rem]">{m ? `${dateBR(m.happenedOn)} · ${m.mode === "grupo" ? "resumo de grupos" : "reunião"}` : "Reunião"}<LiveDot color="var(--emerald)" label="ata do Orion" /></p>
                <DialogTitle className="mt-1.5 font-display text-2xl font-semibold leading-tight sm:text-3xl"><span className="text-gradient">{m?.title ?? (q.isPending ? "Carregando…" : "Reunião não encontrada")}</span></DialogTitle>
              </div>
            </div>
            {chips.length > 0 && <div className="mt-4 flex flex-wrap gap-2">{chips.map((c, i) => (
              <span key={c.l} className="group inline-flex items-center gap-2 rounded-full border bg-white/[0.04] px-3 py-1.5 text-xs backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:bg-white/[0.08]" style={{ borderColor: `color-mix(in oklab, ${c.c} 35%, transparent)`, animation: `fin-rise .5s ${0.1 + i * 0.06}s both` }}>
                <c.I size={13} className="transition group-hover:scale-125" style={{ color: c.c }} /><b className="tabular-nums">{c.v}</b><span className="text-muted-foreground">{c.l}</span>
              </span>))}</div>}
          </DialogHeader>
          <div className="mt-5 space-y-3">
            {q.isPending && <div className="grid place-items-center py-10"><Loader2 className="animate-spin text-cyan" /></div>}
            {m && <MeetingResult a={m.analysis} selected={new Set()} sent={new Set()} onToggle={() => undefined} onSelectAll={() => undefined} readOnly />}
          </div>
          {m && <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 border-t border-white/10 pt-4">
            <button onClick={() => void copiar()} data-testid="reuniao-copiar" className="inline-flex items-center gap-2 rounded-full border border-cyan/40 bg-cyan/10 px-5 py-2 text-sm text-cyan shadow-[0_0_26px_-10px_var(--cyan)] transition hover:-translate-y-0.5 hover:bg-cyan/20 active:scale-95"><ClipboardCopy size={14} /> Copiar ata</button>
            <Link to="/reunioes" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-2 text-sm text-muted-foreground transition hover:-translate-y-0.5 hover:border-violet/50 hover:text-foreground active:scale-95">Editar vínculo ou criar demandas</Link>
          </div>}
        </div>
      </DialogContent>
    </Dialog>
  );
}

function MeetingsTab({ client, meets, tasks, acts, err }: { client: Client; meets: { id: string; title: string; happenedOn: string; summary: string }[]; tasks: Task[]; acts: Acts; err: (e: unknown) => void }) {
  const free = useFreeMeetings().data ?? [], [pick, setPick] = useState(""), [view, setView] = useState<string | null>(null);
  const qc = useQueryClient(), cats = useCategories().data ?? [], compId = cats.find((x) => x.slug === "comp")?.id, toggle = useToggleTask(), turmaIds = new Set((useTrainings().data ?? []).map((x) => x.taskId));
  const quick = useQuickRecording(), [escolhendo, setEscolhendo] = useState(false), gravandoAqui = quick.active && quick.meta?.clientId === client.id;
  const [tipo, setTipo] = useState<"reuniao" | "treinamento">("reuniao"), [agendando, setAgendando] = useState(false), [titulo, setTitulo] = useState(""), [data, setData] = useState(todayBR()), [hora, setHora] = useState(""), [local, setLocal] = useState(""), [notas, setNotas] = useState(""), [editId, setEditId] = useState<string | null>(null), [lembrar, setLembrar] = useState<number[]>([]), [busy, setBusy] = useState(false), delTask = useDeleteTask();
  const agendadas = tasks.filter((t) => !!compId && t.category_id === compId && !t.done).sort((a, b) => (a.due_date ?? "").localeCompare(b.due_date ?? "") || (a.due_time ?? "").localeCompare(b.due_time ?? ""));
  // quem realizou: "Jheny" por padrão (lembra o último nome usado); pode escrever outra pessoa
  const KEY_QUEM = "orion.quemRealiza";
  const lastWho = () => { try { return localStorage.getItem(KEY_QUEM) || "Jheny"; } catch { return "Jheny"; } };
  const [concluindo, setConcluindo] = useState<string | null>(null), [quem, setQuem] = useState("");
  const nomes = [...new Set(["Jheny", lastWho(), ...tasks.map((t) => t.done_by ?? "")].map((x) => x.trim()).filter(Boolean))].slice(0, 5);
  const concluir = (id: string) => { const by = quem.trim() || lastWho(); try { localStorage.setItem(KEY_QUEM, by); } catch { /* sem armazenamento */ } toggle.mutate({ id, done: true, by }, { onSuccess: () => setConcluindo(null), onError: (e) => toast.error(e.message) }); };
  const concluidas = tasks.filter((t) => !!compId && t.category_id === compId && t.done).sort((a, b) => (b.due_date ?? "").localeCompare(a.due_date ?? "") || (b.due_time ?? "").localeCompare(a.due_time ?? ""));
  const field = "min-w-0 flex-1 rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-base outline-none focus:border-cyan/60 [color-scheme:dark] md:text-sm";
  const gravar = (kind: MeetingKind, agendada?: string) => { setEscolhendo(false); void quick.start({ tipo: kind, clientId: client.id, clientName: client.name, agendada: agendada ?? null }); };
  const limpar = () => { setTipo("reuniao"); setTitulo(""); setHora(""); setLocal(""); setNotas(""); setLembrar([]); setEditId(null); setData(todayBR()); setAgendando(false); };
  const editar = (t: Task) => { setTipo(turmaIds.has(t.id) ? "treinamento" : "reuniao"); setEditId(t.id); setTitulo(t.title); setData(t.due_date ?? todayBR()); setHora(t.due_time?.slice(0, 5) ?? ""); setLocal(t.place ?? ""); setNotas(t.description ?? ""); setLembrar(t.remind_before ?? []); setAgendando(true); };
  const agendar = async () => {
    if (busy || !data) return; setBusy(true);
    try {
      await scheduleClientMeeting({ clientId: client.id, clientName: client.name, projectId: client.projectId, dossierId: client.dossierId, compId, kind: tipo, title: titulo.trim() || (tipo === "treinamento" ? trainingTitle(client.name) : `Reunião — ${client.name}`), date: data, time: hora, place: local, notes: notas, remind: lembrar, ...(editId ? { id: editId } : {}) });
      void qc.invalidateQueries({ queryKey: ["tasks"] }); void qc.invalidateQueries({ queryKey: ["schedule"] }); void qc.invalidateQueries({ queryKey: ["trainings"] }); void qc.invalidateQueries({ queryKey: ["meeting-board"] });
      toast.success(editId ? "Atualizado" : tipo === "treinamento" ? "Treinamento agendado" : "Reunião agendada", { description: tipo === "treinamento" ? "Aparece nas Tarefas, no Calendário e em Turmas." : "Aparece nas Tarefas e no Calendário." }); limpar();
    } catch (e) { err(e); } finally { setBusy(false); }
  };
  return (
    <div className="space-y-3" data-testid="cliente-reunioes">
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => { if (!gravandoAqui) setEscolhendo((v) => !v); }} disabled={quick.active && !gravandoAqui} aria-expanded={escolhendo} data-testid="reuniao-iniciar-agora" className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-sm font-medium transition active:scale-[0.98] disabled:opacity-50 ${gravandoAqui ? "border-rose-400/60 bg-rose-400/15 text-rose-200" : "border-violet/60 bg-violet/15 text-violet shadow-[0_0_28px_-8px_var(--violet)] hover:bg-violet/25"}`}>{gravandoAqui ? <><span className="h-2.5 w-2.5 animate-pulse rounded-full bg-rose-400" /> Gravando…</> : <><Mic size={16} /> Iniciar agora</>}</button>
        <button type="button" onClick={() => { if (agendando) limpar(); else setAgendando(true); }} aria-expanded={agendando} data-testid="reuniao-agendar-abrir" className="flex items-center justify-center gap-2 rounded-2xl border border-cyan/50 px-3 py-3 text-sm font-medium text-cyan transition hover:bg-cyan/10 active:scale-[0.98]"><CalendarClock size={16} /> Agendar</button>
      </div>
      {escolhendo && (
        <div className="ex-card ex-glass space-y-1.5 p-2.5" style={{ "--rail": "var(--violet)" } as CSSProperties} data-testid="gravar-tipos">
          <p className="px-1.5 pt-0.5 text-[0.68rem] text-muted-foreground">O que vai ser? Ao escolher, a gravação já começa.</p>
          <div className="grid grid-cols-2 gap-2">
            {([["reuniao", "Reunião", "Pauta, decisões e quem faz o quê", Users], ["entrevista", "Entrevista", "Vaga, salário, benefícios", Briefcase], ["treinamento", "Treinamento", "Passo a passo e o que enviar", GraduationCap], ["livre", "Livre", "Sem formato fixo", Sparkles]] as const).map(([k, l, d, I]) => (
              <button key={k} type="button" onClick={() => gravar(k)} data-testid={`gravar-${k}`} className="group flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] p-2.5 text-left transition hover:border-violet/50 hover:bg-violet/10 active:scale-[0.98]">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-violet/15 text-violet transition group-hover:scale-110"><I size={15} /></span>
                <span className="min-w-0"><span className="block text-sm font-medium leading-tight">{l}</span><span className="block text-[0.64rem] leading-snug text-muted-foreground">{d}</span></span>
              </button>))}
          </div>
        </div>)}
      {agendando && (
        <form onSubmit={(e) => { e.preventDefault(); void agendar(); }} className="space-y-2 rounded-2xl border border-cyan/30 bg-black/25 p-3 backdrop-blur" data-testid="reuniao-agendar-form">
          <div className="flex gap-4 text-sm" role="radiogroup" aria-label="Tipo">{([["reuniao", "Reunião"], ["treinamento", "Treinamento (turma)"]] as const).map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={tipo === k} onClick={() => setTipo(k)} data-testid={`agendar-tipo-${k}`} className={`border-b pb-1 transition ${tipo === k ? (k === "treinamento" ? "border-amber text-amber" : "border-violet text-violet") : "border-transparent text-muted-foreground hover:text-foreground"}`}>{l}</button>)}</div>
          <input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder={tipo === "treinamento" ? trainingTitle(client.name) : `Reunião — ${client.name}`} aria-label="Título" maxLength={200} autoFocus className={`${field} w-full`} />
          <div className="flex gap-2"><input type="date" value={data} onChange={(e) => setData(e.target.value)} aria-label="Data da reunião" required className={field} /><input type="time" value={hora} onChange={(e) => setHora(e.target.value)} aria-label="Hora da reunião" data-testid="reuniao-hora" className={field} /></div>
          <input value={local} onChange={(e) => setLocal(e.target.value)} placeholder="Local ou link da videochamada (opcional)" aria-label="Local ou link" maxLength={2000} data-testid="reuniao-local" className={`${field} w-full`} />
          <textarea value={notas} onChange={(e) => setNotas(e.target.value)} rows={2} placeholder="Detalhes (opcional)" aria-label="Detalhes da reunião" maxLength={2000} className={`${field} w-full resize-none`} />
          <div><p className="mb-1 text-[0.7rem] text-muted-foreground">Lembrar antes {!hora && "(precisa de hora)"}</p><RemindPicker value={lembrar} onChange={setLembrar} disabled={!hora} /></div>
          <div className="flex gap-2"><button type="button" onClick={limpar} className="rounded-full border border-white/10 px-4 py-1.5 text-sm text-muted-foreground hover:text-foreground">Cancelar</button><button type="submit" disabled={busy || !data} data-testid="reuniao-agendar-ok" className="flex-1 rounded-full border border-cyan/60 py-1.5 text-sm text-cyan transition hover:bg-cyan/10 disabled:opacity-40">{busy ? "Salvando…" : editId ? "Salvar alterações" : "Agendar reunião"}</button></div>
        {editId && <button type="button" onClick={() => { if (window.confirm("Excluir esta reunião agendada?")) delTask.mutate(editId, { onSuccess: () => { toast.success("Reunião excluída"); limpar(); }, onError: (e) => toast.error((e as Error).message) }); }} data-testid="reuniao-excluir" className="flex items-center gap-1.5 text-xs text-muted-foreground transition hover:text-destructive"><Trash2 size={12} /> Excluir esta reunião</button>}
        </form>)}
      {agendadas.length > 0 && (
        <div className="space-y-1.5" data-testid="reunioes-agendadas">
          <p className="mono-caps">Agendadas</p>
          {agendadas.map((t) => (
            <div key={t.id} className="ex-card ex-glass flex flex-wrap items-center gap-3 px-3.5 py-2.5" style={{ "--rail": "var(--cyan)" } as CSSProperties}>
              <button type="button" onClick={() => { setQuem(lastWho()); setConcluindo(concluindo === t.id ? null : t.id); }} aria-label={`Concluir ${t.title}`} aria-expanded={concluindo === t.id} data-testid="reuniao-concluir" className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border transition active:scale-90 ${concluindo === t.id ? "border-cyan bg-cyan/20" : "border-white/30 hover:border-cyan"}`} />
              <div className="min-w-0 flex-1"><p className="break-words text-sm font-medium leading-snug">{t.title}{turmaIds.has(t.id) && <span className="ml-2 rounded-full bg-amber/15 px-2 py-0.5 align-middle text-[0.56rem] font-semibold uppercase tracking-wider text-amber" data-testid="agendada-turma">Turma</span>}</p><p className="text-[0.7rem] text-muted-foreground">{[t.due_date && dateBR(t.due_date), t.due_time?.slice(0, 5)].filter(Boolean).join(" · ")}</p>
                {t.place && <p className="mt-0.5 line-clamp-3 whitespace-pre-wrap break-words text-[0.7rem] text-muted-foreground" data-testid="reuniao-local-texto"><Linkified text={t.place} /></p>}
                {t.description && <p className="mt-0.5 line-clamp-3 whitespace-pre-wrap break-words text-[0.7rem] text-muted-foreground/90"><Linkified text={t.description} /></p>}</div>
              <button type="button" onClick={() => editar(t)} aria-label={`Editar ${t.title}`} data-testid="reuniao-agendada-editar" className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted-foreground/70 transition hover:bg-white/10 hover:text-foreground"><Pencil size={14} /></button>
<button type="button" onClick={() => gravar(turmaIds.has(t.id) ? "treinamento" : "reuniao", t.id)} disabled={quick.active} aria-label={`Gravar: ${t.title}`} data-testid="reuniao-agendada-iniciar" className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-violet transition hover:bg-violet/15 disabled:opacity-40"><Mic size={15} /></button>
              {concluindo === t.id && (
                <div className="basis-full space-y-2 border-t border-white/10 pt-2.5" data-testid="reuniao-quem" style={{ animation: "fin-rise .25s both" }}>
                  <p className="text-[0.7rem] text-muted-foreground">Quem realizou?</p>
                  <div className="flex flex-wrap gap-1.5">{nomes.map((n) => <button key={n} type="button" onClick={() => setQuem(n)} aria-pressed={quem.trim() === n} className={`rounded-full border px-2.5 py-0.5 text-xs transition ${quem.trim() === n ? "border-cyan/60 bg-cyan/10 text-cyan" : "border-white/10 text-muted-foreground hover:text-foreground"}`}>{n}</button>)}</div>
                  <div className="flex gap-2"><input value={quem} onChange={(e) => setQuem(e.target.value.slice(0, 80))} placeholder="Ou escreva o nome de quem fez" aria-label="Quem realizou" data-testid="reuniao-quem-nome" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); concluir(t.id); } }} className={`${field} w-full`} />
                    <button type="button" onClick={() => concluir(t.id)} data-testid="reuniao-concluir-ok" className="shrink-0 rounded-full border border-emerald/60 px-4 text-xs text-emerald transition hover:bg-emerald/10">Concluir</button></div>
                </div>)}
            </div>))}
        </div>)}
      {concluidas.length > 0 && (
        <div className="space-y-1.5" data-testid="reunioes-concluidas">
          <p className="mono-caps">Concluídas</p>
          {concluidas.map((t) => { const turma = turmaIds.has(t.id) || /treinamento/i.test(t.title); return (
            <div key={t.id} className="ex-card ex-glass flex items-center gap-3 px-3.5 py-2.5" style={{ "--rail": "var(--emerald)" } as CSSProperties}>
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald/90 text-background shadow-[0_0_14px_-2px_var(--emerald)]" aria-hidden><Check size={13} strokeWidth={3} /></span>
              <div className="min-w-0 flex-1"><p className="break-words text-sm font-medium leading-snug text-foreground/90">{t.title}</p><p className="text-[0.7rem] text-muted-foreground"><span className="font-semibold text-emerald" data-testid="reuniao-concluida-rotulo">{turma ? "Treinamento concluído" : "Reunião concluída"}</span>{t.done_by && <span className="text-foreground/90" data-testid="reuniao-realizada-por"> · por {t.done_by}</span>}{[t.due_date && dateBR(t.due_date), t.due_time?.slice(0, 5)].filter(Boolean).length > 0 && ` · ${[t.due_date && dateBR(t.due_date), t.due_time?.slice(0, 5)].filter(Boolean).join(" · ")}`}</p></div>
              <button type="button" onClick={() => toggle.mutate({ id: t.id, done: false }, { onError: (e) => toast.error(e.message) })} aria-label={`Reabrir ${t.title}`} title="Reabrir (voltar para agendadas)" data-testid="reuniao-reabrir" className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted-foreground/70 transition hover:bg-white/10 hover:text-foreground"><Undo2 size={14} /></button>
            </div>); })}
        </div>)}
      {meets.length === 0 && agendadas.length === 0 && concluidas.length === 0 && <p className="py-2 text-center text-sm text-muted-foreground">Nenhuma reunião ainda.</p>}
      {meets.length > 0 && <p className="mono-caps">Gravadas</p>}
      {meets.map((m) => <div key={m.id} className="ex-card flex items-center gap-3 p-3" style={{ "--rail": "var(--violet)" } as CSSProperties}><span className="icon-tile h-9 w-9 shrink-0 !rounded-lg font-mono text-[0.6rem]" style={tint("violet")}>ATA</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{m.title}</p><p className="truncate text-xs text-muted-foreground">{dateBR(m.happenedOn)}{m.summary && ` · ${m.summary}`}</p></div><button onClick={() => setView(m.id)} data-testid={`reuniao-abrir-${m.id}`} className="shrink-0 text-[0.7rem] text-violet hover:underline">Abrir</button><button onClick={() => acts.linkMeeting.mutate({ meetingId: m.id, clientId: null }, { onError: err })} aria-label="Desvincular reunião" className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-muted-foreground hover:text-foreground"><X size={13} /></button></div>)}
      {free.length > 0 && <div className="flex gap-2"><select value={pick} onChange={(e) => setPick(e.target.value)} aria-label="Reunião para vincular" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-xs"><option value="">Vincular uma reunião…</option>{free.map((m) => <option key={m.id} value={m.id}>{dateBR(m.happened_on)} · {m.title}</option>)}</select><button disabled={!pick} onClick={() => { acts.linkMeeting.mutate({ meetingId: pick, clientId: client.id }, { onSuccess: () => setPick(""), onError: err }); }} className="rounded-full border border-cyan/60 px-4 text-xs text-cyan disabled:opacity-40">Vincular</button></div>}
      <Link to="/reunioes" className="block text-center text-xs text-cyan hover:underline">Abrir Reuniões</Link>
      {view && <MeetingViewer id={view} onClose={() => setView(null)} />}
    </div>
  );
}

/** Copiar a senha. */
function CopyPass({ user, pass }: { user: string; pass: string }) {
  const [ok, setOk] = useState(false);
  if (!user && !pass) return null;
  // pronto para colar e enviar: usuário e senha, um embaixo do outro
  const text = [user && `Usuário: ${user}`, pass && `Senha: ${pass}`].filter(Boolean).join("\n");
  return <button type="button" onClick={() => { void copyText(text).then((done) => { if (done) { setOk(true); toast.success(pass ? "Usuário e senha copiados" : "Usuário copiado"); setTimeout(() => setOk(false), 1400); } else toast.error("Não consegui copiar. Selecione o texto e copie manualmente."); }); }} aria-label="Copiar usuário e senha" title="Copiar usuário e senha" data-testid="copiar-usuario-senha" className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 text-muted-foreground transition hover:text-cyan active:scale-90">{ok ? <Check size={13} className="text-emerald" /> : <Copy size={13} />}</button>;
}

/** Tarefas, compromissos, treinamentos e implantações ligados ao cliente — e um jeito rápido de criar mais, já vinculadas. */
function ClientTasks({ client, tasks: every, people }: { client: Client; tasks: Task[]; people: Person[] }) {
  const tasks = every.filter((t) => !isFront(t)), fronts = every.filter(isFront);
  const [nowMs, setNowMs] = useState(() => Date.now()), [closedFronts, setClosedFronts] = useState<Set<string>>(new Set()), [kind, setKind] = useState<"tarefa" | "frente">("tarefa"), [subMode, setSubMode] = useState<"par" | "seq">("par"), [subsText, setSubsText] = useState("");
  useEffect(() => { const t = setInterval(() => setNowMs(Date.now()), 60_000); return () => clearInterval(t); }, []);
  const qc = useQueryClient(), create = useCreateTask(), toggle = useToggleTask(), cats = useCategories().data ?? [], files = useTaskFiles(), update = useUpdateTask(), del = useDeleteTask(), allClients = useAllClients().data ?? [], allPeople = useAllPeople().data ?? [], [editing, setEditing] = useState<Task | null>(null), [applying, setApplying] = useState(false), [dragId, setDragId] = useState<string | null>(null);
  const move = (from: number, to: number) => { const ids = moveItem(tasks, from, to).map((t) => t.id); if (ids.join() === tasks.map((t) => t.id).join()) return; void saveClientOrder(ids).then(() => qc.invalidateQueries({ queryKey: ["tasks"] })).catch((e: Error) => toast.error(e.message)); };
  const [wait, setWait] = useState<WaitDraft>(emptyWait), [title, setTitle] = useState(""), [date, setDate] = useState(""), [time, setTime] = useState(""), [limit, setLimit] = useState(""), [cat, setCat] = useState(""), [remind, setRemind] = useState<number[]>([]), [open, setOpen] = useState(false), [filtro, setFiltro] = useState<"abertas" | "todas" | "feitas">("abertas"), [adding, setAdding] = useState(false), [bell, setBell] = useState(false), [menuId, setMenuId] = useState<string | null>(null), [personId, setPersonId] = useState(""), [newName, setNewName] = useState(""), [newRole, setNewRole] = useState("");
  const field = "min-w-0 flex-1 rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm outline-none focus:border-cyan/60 [color-scheme:dark]";
  const catName = (id: string | null | undefined) => cats.find((x) => x.id === id)?.name;
  // sem categoria escolhida, a tarefa vai para "Clientes" (não para "Demandas"): assim, nas Tarefas, dá para separar tudo o que é para os clientes
  const add = async () => {
    if (!title.trim() || create.isPending) return;
    const category_id = cat || (await ensureClientCategory().catch(() => null));
    let attachments: Awaited<ReturnType<typeof files.upload>> = [];
    try { attachments = await files.upload(); } catch (e) { toast.error(`Não consegui enviar o arquivo: ${(e as Error).message}`); return; }
    const client_order = await nextClientOrder(client.id).catch(() => null);
    let person_id: string | null = personId && personId !== NEW ? personId : null;
    if (personId === NEW && newName.trim()) { try { person_id = (await createPerson(client.id, newName, newRole)).id; void qc.invalidateQueries({ queryKey: ["client-people"] }); } catch (e) { toast.error(`Não consegui criar a pessoa: ${(e as Error).message}`); return; } }
    const front = kind === "frente";
    create.mutate({ title: title.trim(), category_id, ...(front ? { sub_mode: subMode, subtasks: parseSubLines(subsText) } : {}), ...(person_id ? { person_id } : {}), ...(client_order !== null && !front ? { client_order } : {}), ...(attachments.length ? { attachments } : {}), due_date: date || null, due_time: time || null, end_time: limit || null, remind_before: time && date && remind.length ? remind : null, client_id: client.id, ...(front ? {} : waitFields(wait)) },
      { onSuccess: () => { setWait(emptyWait); setTitle(""); setDate(""); setTime(""); setLimit(""); setRemind([]); setPersonId(""); setNewName(""); setNewRole(""); setSubsText(""); files.clear(); void qc.invalidateQueries({ queryKey: ["categories"] }); toast.success(front ? `Frente criada · ${client.name}` : `Tarefa criada em Clientes · ${client.name}`); }, onError: (e) => toast.error((e as Error).message) });
  };
  return (
    <div className="space-y-3" data-testid="cliente-tarefas">
      <div className="flex items-center justify-between gap-2">
        <h4 className="flex items-center gap-2 font-display text-sm font-semibold"><ListChecks size={15} className="text-cyan" /> Tarefas <span className="font-normal text-muted-foreground">({every.length})</span></h4>
        {every.length > 0 && <select value={filtro} onChange={(e) => setFiltro(e.target.value as typeof filtro)} aria-label="Mostrar tarefas" data-testid="cliente-tarefas-filtro" className="rounded-full border border-white/15 bg-black/25 px-3 py-1 text-xs outline-none focus:border-cyan/60"><option value="abertas" className="bg-popover">Abertas</option><option value="todas" className="bg-popover">Todas</option><option value="feitas" className="bg-popover">Concluídas</option></select>}
      </div>
      {every.length === 0 && (
        <div className="space-y-2 py-3 text-center">
          <p className="text-sm text-muted-foreground">Nenhuma tarefa vinculada a este cliente ainda.</p>
          <button type="button" data-testid="criar-tarefas-padrao" onClick={() => { void createDefaultTasks(client.id, { force: true }).then((n) => { void qc.invalidateQueries({ queryKey: ["tasks"] }); toast.success(n ? `${n} tarefas padrão criadas` : "Nada novo para criar"); }).catch((e: Error) => toast.error(e.message)); }} className="rounded-full border border-cyan/50 px-4 py-1.5 text-xs text-cyan transition hover:bg-cyan/10">Criar as tarefas padrão</button>
        </div>
      )}
      {every.length > 0 && every.every((t) => t.done) && filtro === "abertas" && <p className="py-2 text-center text-sm text-emerald">✓ Todas as tarefas concluídas</p>}
      {(() => {
        const visible = byUrgency(fronts.filter((f) => (filtro === "todas" ? true : filtro === "abertas" ? !f.done : f.done)), nowMs);
        return visible.length > 0 ? (
          <div className="space-y-2.5" data-testid="cliente-frentes-lista">
            {visible.map((f) => <FrontCard key={f.id} task={f} now={nowMs} open={!closedFronts.has(f.id)} onFlip={() => setClosedFronts((o) => { const n = new Set(o); if (n.has(f.id)) n.delete(f.id); else n.add(f.id); return n; })} onEdit={() => setEditing(f)} onDelete={() => { if (window.confirm(`Excluir a frente "${f.title}" e as subtarefas dela?`)) del.mutate(f.id, { onSuccess: () => toast.success("Frente excluída"), onError: (e) => toast.error((e as Error).message) }); }} />)}
            {tasks.length > 0 && <p className="mono-caps pt-1">Etapas em ordem</p>}
          </div>
        ) : null;
      })()}
      {tasks.length > 0 && <div className="relative pl-7">
        <span aria-hidden className="absolute bottom-3 left-[0.45rem] top-3 w-px bg-gradient-to-b from-cyan/60 via-violet/40 to-transparent" />
        <div className="space-y-2.5">
          {tasks.map((t, idx) => (filtro === "todas" || (filtro === "abertas" ? !t.done : t.done)) && (
            <div key={t.id} draggable onDragStart={() => setDragId(t.id)} onDragOver={(e) => { if (dragId) e.preventDefault(); }} onDrop={() => { if (dragId) { move(tasks.findIndex((x) => x.id === dragId), idx); setDragId(null); } }} onDragEnd={() => setDragId(null)} className={`relative ${dragId === t.id ? "opacity-50" : ""}`} data-testid="cliente-tarefa">
              {(() => {
                const cur = !t.done && t.id === tasks.find((x) => !x.done)?.id, rail = t.done ? "var(--emerald)" : cur ? "var(--violet)" : "var(--cyan)";
                const lim = limitChip(t, Date.now());
                const sub = [t.due_date && dateBR(t.due_date), t.due_time?.slice(0, 5), t.end_time && t.due_date ? `até ${t.end_time.slice(0, 5)}` : "", t.remind_before?.length ? `avisa ${t.remind_before.map(beforeWords).join(", ")} antes` : "", t.person_id && people.find((x) => x.id === t.person_id) ? `Para ${people.find((x) => x.id === t.person_id)!.name}` : ""].filter(Boolean).join(" · ");
                const ghost = "grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted-foreground/70 transition hover:bg-white/10 hover:text-foreground";
                return (<>
                  <span aria-hidden className={`absolute left-[-1.3rem] top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full ${t.done ? "h-1.5 w-1.5 bg-emerald/70" : cur ? "h-3 w-3 border-2 border-violet bg-background shadow-[0_0_12px_var(--violet)]" : "h-2.5 w-2.5 border border-cyan/60 bg-background"}`} />
                  <div className={cur ? "ai-border" : ""}>
                    <div className={`ex-card ex-glass card-sheen px-3.5 py-3 ${t.done ? "opacity-55" : ""}`} style={{ "--rail": rail } as CSSProperties}>
                      <div className="flex items-center gap-3">
                        <button onClick={() => toggle.mutate({ id: t.id, done: !t.done })} aria-label={t.done ? "Reabrir" : "Concluir"} className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border transition active:scale-90 ${t.done ? "border-emerald bg-emerald/20 text-emerald" : "border-white/30 hover:border-[var(--rail)] hover:shadow-[0_0_14px_-2px_var(--rail)]"}`}>{t.done && <Check size={13} style={{ animation: "ex-tick .45s both" }} />}</button>
                        <div className="min-w-0 flex-1">
                          {cur && <p className="mono-caps !text-[0.58rem] text-violet">Etapa atual</p>}
                          <p className={`break-words text-[0.92rem] font-medium leading-snug tracking-tight ${t.done ? "text-muted-foreground line-through" : ""}`}>{t.title}</p>
                          <TaskThumbs files={t.attachments ?? []} title={t.title} />
                          {sub && <p className="mt-0.5 break-words text-[0.7rem] text-muted-foreground">{sub}</p>}{lim && <p className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[0.68rem] font-medium ${lim.kind === "late" ? "bg-destructive/15 text-destructive" : lim.kind === "soon" ? "bg-amber/15 text-amber" : "bg-cyan/10 text-cyan"}`} data-testid="tarefa-limite-chip">{lim.chip}</p>}
                          {t.description?.trim() && !t.done && <p className="mt-1 whitespace-pre-wrap break-words border-l-2 border-amber/60 pl-2 text-[0.7rem] leading-snug text-amber/90" data-testid="tarefa-aviso">{t.description.trim()}</p>}
                        </div>
                        <button type="button" onClick={() => setEditing(t)} aria-label={`Editar ${t.title}`} data-testid="cliente-tarefa-editar" className={ghost}><Pencil size={14} /></button>
                        <button type="button" onClick={() => setMenuId(menuId === t.id ? null : t.id)} aria-label={`Mais opções de ${t.title}`} aria-expanded={menuId === t.id} className={ghost}><MoreHorizontal size={15} /></button>
                      </div>
                      {menuId === t.id && <div className="mt-2.5 flex justify-end border-t border-white/10 pt-2"><button type="button" data-testid="cliente-tarefa-excluir" onClick={() => { setMenuId(null); if (window.confirm(`Excluir a tarefa "${t.title}"?`)) del.mutate(t.id, { onSuccess: () => toast.success("Tarefa excluída"), onError: (e) => toast.error((e as Error).message) }); }} className="flex items-center gap-1.5 rounded-full px-3 py-1 text-xs text-destructive transition hover:bg-destructive/10"><Trash2 size={12} /> Excluir tarefa</button></div>}
                    </div>
                  </div>
                </>);
              })()}
            </div>))}
        </div>
      </div>}
      {adding && (
      <form onSubmit={(e) => { e.preventDefault(); void add(); }} onPaste={files.onPaste} onDrop={files.onDrop} onDragOver={files.onDragOver} className="ex-card ex-glass space-y-4 px-4 py-4" style={{ "--rail": kind === "frente" ? "var(--violet)" : "var(--cyan)" } as CSSProperties} data-testid="cliente-tarefa-form">
        <div className="flex items-center justify-between">
          <div className="flex gap-5 text-sm" role="radiogroup" aria-label="O que criar">
            {([["tarefa", "Tarefa"], ["frente", "Frente"]] as const).map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => setKind(k)} data-testid={k === "frente" ? "nova-frente-tipo" : "nova-tarefa-tipo"} className={`border-b pb-1 transition ${kind === k ? (k === "frente" ? "border-violet text-violet" : "border-cyan text-cyan") : "border-transparent text-muted-foreground hover:text-foreground"}`}>{l}</button>)}
          </div>
          <button type="button" onClick={() => setAdding(false)} aria-label="Fechar" className="grid h-7 w-7 place-items-center rounded-full text-muted-foreground/70 transition hover:bg-white/10 hover:text-foreground"><X size={14} /></button>
        </div>
        <div className="flex items-end gap-3">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={kind === "frente" ? "Nome da frente" : "O que precisa ser feito?"} aria-label="Nova tarefa do cliente" data-testid="cliente-tarefa-titulo" autoFocus maxLength={200} className="min-w-0 flex-1 border-0 border-b border-white/15 bg-transparent pb-2 font-display text-lg outline-none transition placeholder:text-muted-foreground/50 focus:border-cyan focus:shadow-[0_1px_0_0_var(--cyan)]" />
          <button type="submit" disabled={!title.trim() || create.isPending || files.busy} aria-label="Criar" data-testid="cliente-tarefa-criar" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-cyan to-violet text-background shadow-[0_0_22px_-4px_var(--cyan)] transition hover:scale-105 active:scale-95 disabled:opacity-30 disabled:shadow-none">{files.busy || create.isPending ? <Loader2 size={16} className="animate-spin" /> : <ArrowRight size={17} />}</button>
        </div>
        {kind !== "frente" && <WaitPicker value={wait} onChange={setWait} />}
        {kind === "frente" && (
          <div className="space-y-2" data-testid="nova-frente-campos">
            <textarea value={subsText} onChange={(e) => setSubsText(e.target.value)} rows={3} placeholder={"Subtarefas, uma por linha\nProduto aprovado?\nTem estoque?"} aria-label="Subtarefas, uma por linha" data-testid="nova-frente-subs" className="w-full resize-none border-0 border-l border-violet/40 bg-transparent pl-3 text-sm leading-relaxed outline-none placeholder:text-muted-foreground/50 focus:border-violet" />
            <div className="flex items-center gap-2 text-[0.7rem]" role="radiogroup" aria-label="Ordem das subtarefas">
              <button type="button" role="radio" aria-checked={subMode === "par"} onClick={() => setSubMode("par")} className={subMode === "par" ? "text-cyan" : "text-muted-foreground hover:text-foreground"}>Ao mesmo tempo</button><span className="text-white/20">·</span>
              <button type="button" role="radio" aria-checked={subMode === "seq"} onClick={() => setSubMode("seq")} className={subMode === "seq" ? "text-violet" : "text-muted-foreground hover:text-foreground"}>Em ordem</button>
            </div>
          </div>)}
        <div className="flex flex-wrap items-center gap-2">
          <TaskFilePicker files={files} compact />
          <label className={`${PILL} focus-within:border-cyan/60`}><input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Data" className="w-[7.8rem] bg-transparent outline-none [color-scheme:dark]" /></label>
          <label className={`${PILL} focus-within:border-cyan/60`}><input type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Hora" className="w-[5.2rem] bg-transparent outline-none [color-scheme:dark]" /></label>
          <label className={`${PILL} focus-within:border-cyan/60`} title="Entregar até (limite): o card mostra quanto falta"><span className="text-[0.66rem] text-muted-foreground">até</span><input type="time" value={limit} onChange={(e) => setLimit(e.target.value)} aria-label="Entregar até" data-testid="tarefa-limite" className="w-[5.2rem] bg-transparent outline-none [color-scheme:dark]" /></label>
          <button type="button" onClick={() => setBell((v) => !v)} aria-pressed={bell || remind.length > 0} aria-label="Lembrar antes" className={`${PILL} ${bell || remind.length > 0 ? "!border-cyan/50 !text-cyan" : ""}`}><Bell size={13} />{remind.length > 0 && <b className="tabular-nums">{remind.length}</b>}</button>
          <button type="button" onClick={() => setOpen((o) => !o)} aria-pressed={open} aria-label="Mais opções" className={`${PILL} ${open ? "!border-cyan/50 !text-cyan" : ""}`}><MoreHorizontal size={14} /></button>
        </div>
        {(bell || remind.length > 0) && <div className="space-y-1.5"><RemindPicker value={remind} onChange={setRemind} disabled={!date || !time} />{(!date || !time) && <p className="text-[0.66rem] text-muted-foreground">Escolha a data e a hora para poder ser lembrada antes.</p>}</div>}
        {open && (
          <div className="flex flex-wrap gap-2">
            <label className={PILL}><Users size={13} /><select value={personId} onChange={(e) => setPersonId(e.target.value)} aria-label="Para quem?" data-testid="tarefa-para-quem" className="max-w-[10rem] bg-transparent outline-none"><option value="" className="bg-popover">Para quem?</option>{people.map((p) => <option key={p.id} value={p.id} className="bg-popover">{p.name}{p.role ? ` · ${p.role}` : ""}</option>)}<option value={NEW} className="bg-popover">+ nova pessoa…</option></select></label>
            <label className={PILL}><ListChecks size={13} /><select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Categoria" className="max-w-[10rem] bg-transparent outline-none"><option value="" className="bg-popover">Clientes</option>{cats.map((x) => <option key={x.id} value={x.id} className="bg-popover">{x.name}</option>)}</select></label>
            {personId === NEW && <div className="flex w-full gap-2"><input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Nome" aria-label="Nome da pessoa" maxLength={120} className="min-w-0 flex-1 border-0 border-b border-white/15 bg-transparent pb-1 text-sm outline-none focus:border-cyan" /><input value={newRole} onChange={(e) => setNewRole(e.target.value)} placeholder="Função" aria-label="Função da pessoa" maxLength={120} className="min-w-0 flex-1 border-0 border-b border-white/15 bg-transparent pb-1 text-sm outline-none focus:border-cyan" /></div>}
          </div>
        )}
      </form>
      )}
      <div className="relative flex flex-col items-center pt-3">
        <svg aria-hidden viewBox="0 0 400 40" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-3 h-10 w-full opacity-70"><defs><linearGradient id="onda-ficha" x1="0" x2="1"><stop offset="0" stopColor="var(--cyan)" stopOpacity="0" /><stop offset=".5" stopColor="var(--cyan)" stopOpacity=".8" /><stop offset="1" stopColor="var(--violet)" stopOpacity="0" /></linearGradient></defs><path d="M0 24 C 50 6, 100 40, 150 22 S 250 6, 300 22 S 370 36, 400 20" fill="none" stroke="url(#onda-ficha)" strokeWidth="1.5" /></svg>
        <button type="button" onClick={() => setAdding((a) => !a)} aria-label="Nova tarefa" aria-expanded={adding} data-testid="cliente-tarefa-nova" className="relative grid h-14 w-14 place-items-center rounded-full border border-cyan/60 bg-background/80 text-cyan shadow-[0_0_30px_-4px_var(--cyan)] backdrop-blur transition hover:scale-105 active:scale-95"><span aria-hidden className="absolute inset-0 animate-pulse rounded-full bg-cyan/10" /><Plus size={24} className={`relative transition ${adding ? "rotate-45" : ""}`} /></button>
      </div>
      {editing && (
        <TaskEditDialog task={every.find((x) => x.id === editing.id) ?? editing} categories={cats} clients={allClients} people={allPeople} saving={update.isPending} onClose={() => setEditing(null)}
          onSave={(patch) => update.mutate({ id: editing.id, patch }, { onSuccess: () => { setEditing(null); toast.success("Tarefa atualizada"); }, onError: (e) => toast.error((e as Error).message) })}
          onDelete={() => { if (window.confirm(`Excluir a tarefa "${editing.title}"?`)) del.mutate(editing.id, { onSuccess: () => { setEditing(null); toast.success("Tarefa excluída"); }, onError: (e) => toast.error((e as Error).message) }); }} />
      )}
      {tasks.length > 0 && <button type="button" onClick={() => setApplying(true)} data-testid="aplicar-tarefas-padrao" className="mx-auto flex items-center gap-1.5 rounded-full border border-cyan/50 px-4 py-1.5 text-xs text-cyan transition hover:bg-cyan/10"><ListChecks size={13} /> Aplicar as tarefas padrão</button>}
      {applying && <ApplyDefaultDialog client={client} tasks={tasks.map((t) => ({ id: t.id, title: t.title, done: t.done }))} onClose={() => setApplying(false)} />}
      <Link to="/tarefas" className="block text-center text-xs text-cyan hover:underline">Abrir todas as tarefas</Link>
    </div>
  );
}

const NEW = "__nova";
const PILL = "flex h-8 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 text-xs text-muted-foreground transition hover:border-cyan/40 hover:text-foreground";

/** Pessoas do cliente (nome e função). Dá para criar de uma vez as tarefas de "novo usuário" de cada uma. */
function PeopleTab({ client, people, tasks }: { client: Client; people: Person[]; tasks: Task[] }) {
  const qc = useQueryClient(), act = usePeopleActions(), [name, setName] = useState(""), [role, setRole] = useState(""), [edit, setEdit] = useState<Person | null>(null);
  const field = "min-w-0 flex-1 rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm outline-none focus:border-cyan/60";
  const err = (e: unknown) => toast.error((e as Error).message);
  const refresh = () => void qc.invalidateQueries({ queryKey: ["tasks"] });
  return (
    <div className="space-y-2" data-testid="cliente-pessoas">
      <form onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; act.add.mutate({ clientId: client.id, name, role }, { onSuccess: () => { setName(""); setRole(""); }, onError: err }); }} className="flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-black/20 p-3">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome" aria-label="Nome da pessoa" data-testid="pessoa-nome" maxLength={120} className={field} />
        <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="Função (ex.: Gerente)" aria-label="Função da pessoa" maxLength={120} className={field} />
        <button type="submit" disabled={!name.trim() || act.add.isPending} data-testid="pessoa-adicionar" className="rounded-full border border-cyan/60 px-4 text-sm text-cyan transition hover:bg-cyan/10 disabled:opacity-40">Adicionar</button>
      </form>
      {people.length === 0 && <p className="py-3 text-center text-sm text-muted-foreground">Nenhuma pessoa cadastrada neste cliente ainda.</p>}
      {people.map((p) => edit?.id === p.id ? (
        <form key={p.id} onSubmit={(e) => { e.preventDefault(); if (!edit.name.trim()) return; act.update.mutate({ id: p.id, name: edit.name, role: edit.role }, { onSuccess: () => setEdit(null), onError: err }); }} className="flex flex-wrap gap-2 rounded-2xl border border-cyan/50 bg-black/20 p-3">
          <input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} aria-label="Editar nome" className={field} /><input value={edit.role} onChange={(e) => setEdit({ ...edit, role: e.target.value })} aria-label="Editar função" className={field} />
          <button type="button" onClick={() => setEdit(null)} className="rounded-full border border-white/10 px-3 text-sm text-muted-foreground">Cancelar</button><button type="submit" className="rounded-full border border-cyan/60 px-4 text-sm text-cyan">Salvar</button>
        </form>
      ) : (
        <div key={p.id} className="ex-card flex items-center gap-3 p-3" style={{ "--rail": "var(--cyan)" } as CSSProperties} data-testid="pessoa">
          <div className="min-w-0 flex-1"><p className="break-words text-sm font-medium">{p.name}</p><p className="text-xs text-muted-foreground">{p.role || "Sem função"} · {tasks.filter((t) => t.person_id === p.id && !t.done).length} tarefa(s) aberta(s)</p></div>
          <button type="button" onClick={() => { void createNewUserTasks(client.id, p).then(() => { refresh(); toast.success(`Passos de novo usuário criados para ${p.name}`); }).catch(err); }} data-testid="pessoa-novo-usuario" title="Criar usuário, enviar acessos e confirmar acesso" className="rounded-full border border-cyan/40 px-3 py-1 text-xs text-cyan transition hover:bg-cyan/10">Novo usuário</button>
          <button type="button" onClick={() => setEdit(p)} aria-label={`Editar ${p.name}`} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 text-muted-foreground hover:text-foreground"><Pencil size={13} /></button>
          <button type="button" onClick={() => { if (window.confirm(`Excluir ${p.name}? As tarefas continuam, só perdem o "para quem".`)) act.remove.mutate(p.id, { onError: err }); }} aria-label={`Excluir ${p.name}`} className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-white/10 text-muted-foreground hover:text-destructive"><Trash2 size={13} /></button>
        </div>))}
    </div>
  );
}

/** Cola uma lista de acessos (nome, tipo, e-mail, senha) e distribui nos campos. Lê tudo aqui no navegador: as senhas não vão para a IA nem para a rede. */
function PasteAccess({ client, access, acts, err, dossierName }: { client: Client; access: import("@/lib/clients").ClientAccess[]; acts: Acts; err: (e: unknown) => void; dossierName: string | undefined }) {
  const [open, setOpen] = useState(false), [text, setText] = useState(""), [system, setSystem] = useState(""), [read, setRead] = useState<PastedAccess[] | null>(null), [skip, setSkip] = useState<Set<number>>(new Set()), [busy, setBusy] = useState(false), [show, setShow] = useState(false);
  const exists = (a: PastedAccess) => { const f = accessFields(a, system); return access.some((x) => x.label.trim() === f.label && x.username.trim() === f.username.trim()); };
  const ler = () => { const r = parseAccessPaste(text); setRead(r); setSkip(new Set(r.flatMap((a, i) => (exists(a) ? [i] : [])))); if (!r.length) toast.error("Não encontrei e-mail/usuário nem senha no texto."); };
  const adicionar = async () => {
    if (!read) return; setBusy(true); let n = 0;
    try {
      for (const [i, a] of read.entries()) {
        if (skip.has(i)) continue;
        const f = accessFields(a, system);
        const id = await acts.addAccess.mutateAsync({ clientId: client.id, label: f.label, username: f.username, note: f.note });
        saveAccessLogin({ accessId: id, label: f.label, user: f.username, pass: f.pass, owner: client.contactName, dossier: dossierName ?? client.name, note: f.note }); n++;
      }
      toast.success(`${n} acesso${n === 1 ? "" : "s"} adicionado${n === 1 ? "" : "s"}`); setText(""); setRead(null); setOpen(false);
    } catch (e) { err(e); } finally { setBusy(false); }
  };
  if (!open) return <button type="button" onClick={() => setOpen(true)} data-testid="colar-acessos-abrir" className="flex w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-cyan/40 px-3 py-2.5 text-sm text-cyan transition hover:bg-cyan/10"><Sparkles size={14} /> Colar e organizar acessos automaticamente</button>;
  const field = "min-w-0 flex-1 rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-base outline-none focus:border-cyan/60 md:text-sm";
  return (
    <div className="space-y-2 rounded-2xl border border-cyan/40 bg-black/20 p-3" data-testid="colar-acessos">
      <p className="text-[0.7rem] text-muted-foreground">Cole o texto como veio, com ou sem rótulos (nome, e-mail e senha; o que tem @ é o e-mail e a linha seguinte é a senha). Eu separo cada pessoa e mostro antes de salvar. <b className="text-foreground">Nada é enviado para a internet</b>: a leitura é feita aqui no navegador.</p>
      <textarea value={text} onChange={(e) => { setText(e.target.value); setRead(null); }} rows={7} placeholder={"1. Nome\n* Tipo de acesso: Gestor\n* E-mail: ...\n* Senha: ..."} aria-label="Acessos colados" data-testid="colar-acessos-texto" className={`${field} w-full resize-y font-mono`} />
      <input value={system} onChange={(e) => { setSystem(e.target.value); setRead(null); }} placeholder="Onde é esse acesso? (opcional, ex.: Painel de matrículas)" aria-label="Onde são esses acessos" className={`${field} w-full`} />
      {read && read.length > 0 && (
        <div className="space-y-1.5" data-testid="colar-acessos-previa">
          <div className="flex items-center justify-between"><p className="mono-caps">{read.length - skip.size} de {read.length} para adicionar</p><button type="button" onClick={() => setShow((v) => !v)} className="flex items-center gap-1 text-[0.7rem] text-muted-foreground hover:text-cyan">{show ? <EyeOff size={12} /> : <Eye size={12} />} {show ? "Ocultar senhas" : "Mostrar senhas"}</button></div>
          {read.map((a, i) => { const f = accessFields(a, system), dup = exists(a); return (
            <label key={i} className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-xs ${skip.has(i) ? "border-white/10 opacity-50" : "border-cyan/30 bg-cyan/5"}`}>
              <input type="checkbox" checked={!skip.has(i)} onChange={() => setSkip((o) => { const n = new Set(o); if (n.has(i)) n.delete(i); else n.add(i); return n; })} className="mt-0.5" aria-label={`Adicionar ${f.note || f.label}`} />
              <span className="min-w-0 flex-1"><b className="block text-sm">{f.label}{f.note && <span className="font-normal text-muted-foreground"> · {f.note}</span>}</b><span className="block break-all font-mono text-muted-foreground">{f.username || "— sem e-mail/usuário —"}</span><span className="block font-mono text-amber">Senha: {f.pass ? (show ? f.pass : "••••••••") : "—"}{/\s/.test(f.pass) && <span className="ml-1.5 font-sans text-[0.65rem] text-rose-300">tem espaço — confira</span>}</span>{dup && <span className="text-[0.65rem] text-muted-foreground">já existe neste cliente</span>}</span>
            </label>); })}
        </div>)}
      <div className="flex gap-2">
        <button type="button" onClick={() => { setOpen(false); setRead(null); setText(""); }} className="rounded-full border border-white/10 px-4 py-1.5 text-sm text-muted-foreground hover:text-foreground">Cancelar</button>
        {!read || read.length === 0 ? <button type="button" onClick={ler} disabled={!text.trim()} data-testid="colar-acessos-ler" className="flex-1 rounded-full border border-cyan/60 py-1.5 text-sm text-cyan transition hover:bg-cyan/10 disabled:opacity-40">Ler o texto</button>
          : <button type="button" onClick={() => void adicionar()} disabled={busy || skip.size === read.length} data-testid="colar-acessos-adicionar" className="flex-1 rounded-full border border-cyan/60 py-1.5 text-sm text-cyan transition hover:bg-cyan/10 disabled:opacity-40">{busy ? "Adicionando…" : `Adicionar ${read.length - skip.size}`}</button>}
      </div>
    </div>
  );
}

function AccessTab({ client, access, acts, err, dossierName }: { client: Client; access: import("@/lib/clients").ClientAccess[]; acts: Acts; err: (e: unknown) => void; dossierName: string | undefined }) {
  const [label, setLabel] = useState(""), [user, setUser] = useState(""), [pass, setPass] = useState(""), [note, setNote] = useState(""), [shown, setShown] = useState<Record<string, boolean>>({});
  const [edit, setEdit] = useState<{ id: string; label: string; user: string; pass: string; note: string } | null>(null);
  const saveEdit = () => {
    if (!edit || !edit.label.trim()) return;
    acts.updateAccess.mutate({ id: edit.id, label: edit.label, username: edit.user, note: edit.note }, { onSuccess: () => { saveAccessLogin({ accessId: edit.id, label: edit.label, user: edit.user, pass: edit.pass, owner: client.contactName, dossier: dossierName ?? client.name, note: edit.note }); setEdit(null); }, onError: err });
  };
  const field = "min-w-0 flex-1 rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm outline-none focus:border-cyan/60";
  return (
    <div className="space-y-2">
      <p className="rounded-xl border border-amber/25 bg-amber/5 px-3 py-2 text-[0.7rem] text-muted-foreground">Guarde aqui <b className="text-foreground">onde</b> fica cada acesso, o usuário e a <b className="text-foreground">senha</b>. A senha fica <b className="text-foreground">só neste navegador</b> (não vai para o banco nem para a IA) e o acesso já aparece em <b className="text-foreground">Logins e senhas</b>, na Documentação.</p>
      {access.map((a) => { const pw = passwordOfAccess(a.id); const on = shown[a.id] !== false; return edit?.id === a.id ? (
        <form key={a.id} onSubmit={(e) => { e.preventDefault(); saveEdit(); }} className="space-y-2 rounded-2xl border border-cyan/50 bg-black/20 p-3" data-testid="acesso-editando">
          <input value={edit.label} onChange={(e) => setEdit({ ...edit, label: e.target.value })} placeholder="Onde" aria-label="Editar onde" className="w-full rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm outline-none focus:border-cyan/60" />
          <div className="flex gap-2"><input value={edit.user} onChange={(e) => setEdit({ ...edit, user: e.target.value })} placeholder="Usuário" aria-label="Editar usuário" autoComplete="off" className={field} /><input value={edit.pass} onChange={(e) => setEdit({ ...edit, pass: e.target.value })} placeholder="Senha" aria-label="Editar senha" autoComplete="new-password" className={`${field} font-mono`} /></div>
          <input value={edit.note} onChange={(e) => setEdit({ ...edit, note: e.target.value })} placeholder="Observação (opcional)" aria-label="Editar observação" className="w-full rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm outline-none focus:border-cyan/60" />
          <div className="flex gap-2"><button type="button" onClick={() => setEdit(null)} className="flex-1 rounded-full border border-white/10 py-1.5 text-sm text-muted-foreground hover:text-foreground">Cancelar</button><button type="submit" disabled={!edit.label.trim() || acts.updateAccess.isPending} className="flex-1 rounded-full border border-cyan/60 py-1.5 text-sm text-cyan transition hover:bg-cyan/10 disabled:opacity-40">Salvar</button></div>
        </form>
      ) : (
        <div key={a.id} className="ex-card flex items-center gap-3 p-3" style={{ "--rail": "var(--amber)" } as CSSProperties}>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{a.label}</p><p className="truncate font-mono text-xs text-muted-foreground">{a.username || "—"}{a.note && ` · ${a.note}`}</p>
            {pw !== null && <p className="mt-0.5 flex items-center gap-1.5 truncate font-mono text-xs text-amber" data-testid="acesso-senha"><span className="text-muted-foreground">Senha:</span> {pw ? (on ? pw : "••••••••••") : "—"}{pw && <button type="button" onClick={() => setShown((m) => ({ ...m, [a.id]: !on }))} aria-label={on ? "Ocultar senha" : "Mostrar senha"} className="text-muted-foreground transition hover:text-cyan">{on ? <EyeOff size={12} /> : <Eye size={12} />}</button>}</p>}</div>
          <CopyPass user={a.username} pass={pw ?? ""} />
          <button onClick={() => setEdit({ id: a.id, label: a.label, user: a.username, pass: pw ?? "", note: a.note })} aria-label={`Editar ${a.label}`} data-testid="acesso-editar" className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-muted-foreground hover:text-foreground"><Pencil size={13} /></button>
          <button onClick={() => acts.removeAccess.mutate(a.id, { onSuccess: () => removeAccessLogin(a.id), onError: err })} aria-label={`Apagar ${a.label}`} className="grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-muted-foreground hover:text-destructive"><Trash2 size={13} /></button>
        </div>); })}
      <PasteAccess client={client} access={access} acts={acts} err={err} dossierName={dossierName} />
      <form onSubmit={(e) => { e.preventDefault(); if (!label.trim()) return; acts.addAccess.mutate({ clientId: client.id, label, username: user, note }, { onSuccess: (id) => { saveAccessLogin({ accessId: id, label, user, pass, owner: client.contactName, dossier: dossierName ?? client.name, note }); setLabel(""); setUser(""); setPass(""); setNote(""); }, onError: err }); }} className="space-y-2 rounded-2xl border border-white/10 bg-black/20 p-3">
        <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Onde (ex.: painel de anúncios)" aria-label="Onde" className="w-full rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm outline-none focus:border-cyan/60" />
        <div className="flex gap-2"><input value={user} onChange={(e) => setUser(e.target.value)} placeholder="Usuário" aria-label="Usuário" autoComplete="off" className={field} /><input value={pass} onChange={(e) => setPass(e.target.value)} placeholder="Senha" aria-label="Senha" autoComplete="new-password" data-testid="acesso-nova-senha" className={`${field} font-mono`} /></div>
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Observação (opcional)" aria-label="Observação" className="w-full rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm outline-none focus:border-cyan/60" />
        <button type="submit" disabled={!label.trim()} className="w-full rounded-full border border-cyan/60 py-1.5 text-sm text-cyan transition hover:bg-cyan/10 active:scale-[.99] disabled:opacity-40">Adicionar acesso</button>
      </form>
    </div>
  );
}

function LogTab({ client, log, acts, err }: { client: Client; log: import("@/lib/clients").ClientLog[]; acts: Acts; err: (e: unknown) => void }) {
  const [text, setText] = useState("");
  return (
    <div className="space-y-3">
      <form onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; acts.addLog.mutate({ clientId: client.id, text }, { onSuccess: () => setText(""), onError: err }); }} className="flex gap-2"><input value={text} onChange={(e) => setText(e.target.value)} placeholder="Anotar o que aconteceu…" aria-label="Anotação" data-testid="cliente-log-texto" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-sm outline-none focus:border-cyan/60" /><button type="submit" disabled={!text.trim()} className="rounded-full border border-cyan/60 px-4 text-sm text-cyan disabled:opacity-40">Anotar</button></form>
      {log.length === 0 ? <p className="py-3 text-center text-sm text-muted-foreground">Sem histórico ainda.</p> : <ol className="ml-1.5 space-y-3.5 border-l border-white/10 pl-5">{log.map((l) => <li key={l.id} className="group relative"><span className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full bg-violet shadow-[0_0_10px_var(--violet)]" /><p className="mono-caps">{dateBR(l.date)}</p><p className="text-sm">{l.text}</p><button onClick={() => acts.removeLog.mutate(l.id, { onError: err })} aria-label="Apagar anotação" className="absolute right-0 top-0 text-muted-foreground opacity-0 transition hover:text-destructive group-hover:opacity-100"><Trash2 size={11} /></button></li>)}</ol>}
    </div>
  );
}

function ClientForm({ projectId, initial, dossiers, busy, onClose, onSave }: { projectId: string; initial: Client | null; dossiers: { id: string; name: string }[]; busy: boolean; onClose: () => void; onSave: (c: Omit<Client, "id" | "projectId"> & { id?: string | undefined }) => void }) {
  const [f, setF] = useState<Omit<Client, "id" | "projectId">>(initial ? { dossierId: initial.dossierId, name: initial.name, segment: initial.segment, contactName: initial.contactName, email: initial.email, phone: initial.phone, docNumber: initial.docNumber, status: initial.status, plan: initial.plan, monthlyValue: initial.monthlyValue, contractEnd: initial.contractEnd, notes: initial.notes, whatsappUrl: initial.whatsappUrl ?? "" } : BLANK);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));
  const pbs = useSetupPlaybooks(projectId).data ?? [];

  const inp = "cf-input";
  const lab = (t: string, node: React.ReactNode) => <label className="cf-field block space-y-1.5"><span className="cf-label mono-caps">{t}</span>{node}</label>;
  /** Campos pouco usados: ocultos, mas intactos no código e no estado (os valores já salvos são preservados). Troque para `true` para reexibir. */
  const SHOW_EXTRA_FIELDS = false;
  const waOk = !!normWhatsappUrl(f.whatsappUrl ?? "");
  const rise = { hidden: { opacity: 0, y: 14, filter: "blur(6px)" }, show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const } } };
  const initialLetter = (f.name.trim()[0] ?? "•").toUpperCase();
  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="cf-dialog max-w-xl border-0 bg-transparent p-0 shadow-none" data-testid="cliente-form">
        <DsRoot className="cf-root">
          <div className="ds-edge-sample cf-edge">
            <PointerSurface className="ds-edge-content cf-surface">
              <div className="cf-atmosphere"><LivingAtmosphere hero /></div>
              <motion.div className="cf-body" initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 0.08 } } }}>
                <DialogHeader className="sr-only"><DialogTitle>{initial ? "Editar cliente" : "Novo cliente"}</DialogTitle></DialogHeader>
                <motion.div variants={rise}>
                  <TiltSurface className="cf-id ds-hologram">
                    <div className="cf-avatar" aria-hidden="true"><span>{initialLetter}</span></div>
                    <div className="min-w-0">
                      <p className="mono-caps cf-eyebrow">{initial ? "Editar cliente" : "Novo cliente"}</p>
                      <p className="cf-id-name font-display">{f.name.trim() || "Nome do cliente"}</p>
                      <p className="cf-id-status"><span className="ds-status-dot" data-s={f.status} />{STATUS_LABEL[f.status]}</p>
                    </div>
                  </TiltSurface>
                </motion.div>
                <div className="cf-grid">
                  <motion.div variants={rise}>{lab("Nome do cliente", <input autoFocus value={f.name} onChange={(e) => set("name", e.target.value)} className={inp} data-testid="cliente-nome" maxLength={160} />)}</motion.div>
                  <motion.div variants={rise} className="cf-two">
                    {lab("Dossiê vinculado", <select value={f.dossierId ?? ""} onChange={(e) => set("dossierId", e.target.value || null)} className={inp} data-testid="cliente-dossie"><option value="">Nenhum</option>{dossiers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select>)}
                    {lab("Responsável / contato", <input value={f.contactName} onChange={(e) => set("contactName", e.target.value)} className={inp} />)}
                  </motion.div>
                  <motion.div variants={rise}>
                    <span className="cf-label mono-caps">Situação</span>
                    <div className="ds-segmented cf-seg" role="radiogroup" aria-label="Situação">
                      {(Object.keys(STATUS_LABEL) as ClientStatus[]).map((st) => (
                        <button key={st} type="button" role="radio" aria-checked={f.status === st} onClick={() => set("status", st)} className={f.status === st ? "ds-active" : ""} data-testid={`cliente-situacao-${st}`}>
                          {f.status === st && <motion.span layoutId="cf-seg-pill" className="cf-seg-pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                          <span className="relative">{STATUS_LABEL[st]}</span>
                        </button>
                      ))}
                    </div>
                  </motion.div>
                  {!initial && pbs.length > 0 && <motion.div variants={rise} data-testid="cliente-roteiro">
                    <span className="cf-label mono-caps">Roteiro de implantação</span>
                    <div className="mt-1.5 flex flex-wrap gap-2" role="radiogroup" aria-label="Roteiro de implantação">
                      {[{ id: null as string | null, name: "Padrão do projeto" }, ...pbs].map((o) => { const on = (f.setupPlaybookId ?? null) === o.id; return (
                        <button key={o.id ?? "padrao"} type="button" role="radio" aria-checked={on} onClick={() => set("setupPlaybookId", o.id)} data-testid={`cliente-roteiro-${o.id ?? "padrao"}`} className={`rounded-full border px-3.5 py-1.5 text-xs transition duration-300 ${on ? "border-cyan/60 bg-cyan/10 text-foreground shadow-[0_0_18px_-6px_var(--cyan)]" : "border-white/10 text-muted-foreground hover:border-white/25 hover:text-foreground"}`}>{o.name}</button>); })}
                    </div>
                  </motion.div>}
                  <motion.div variants={rise}>
                    {lab("Grupo do WhatsApp (link de convite)", <span className="cf-wa"><input value={f.whatsappUrl ?? ""} onChange={(e) => set("whatsappUrl", e.target.value)} placeholder="https://chat.whatsapp.com/…  ou whatsapp://chat?code=…" data-testid="cliente-whatsapp" className={inp} />{waOk && <Check className="cf-wa-ok" aria-label="Link válido" />}</span>)}
                    {(f.whatsappUrl ?? "").trim() && !waOk && <p className="mt-1 text-[0.7rem] text-destructive">Esse não parece um link do WhatsApp (chat.whatsapp.com, wa.me ou whatsapp://).</p>}
                  </motion.div>
                  {SHOW_EXTRA_FIELDS && (
                    <motion.div variants={rise} className="cf-two">
                      {lab("Segmento", <input value={f.segment} onChange={(e) => set("segment", e.target.value)} className={inp} />)}
                      {lab("E-mail", <input type="email" value={f.email} onChange={(e) => set("email", e.target.value)} className={inp} />)}
                      {lab("Telefone", <input value={f.phone} onChange={(e) => set("phone", e.target.value)} className={inp} />)}
                      {lab("CNPJ / CPF", <input value={f.docNumber} onChange={(e) => set("docNumber", e.target.value)} className={inp} />)}
                      {lab("Plano ou serviço", <input value={f.plan} onChange={(e) => set("plan", e.target.value)} className={inp} />)}
                      {lab("Valor por mês (R$)", <input type="number" min={0} step="0.01" value={f.monthlyValue || ""} onChange={(e) => set("monthlyValue", Number(e.target.value) || 0)} className={inp} data-testid="cliente-valor" />)}
                      {lab("Fim do contrato", <input type="date" value={f.contractEnd ?? ""} onChange={(e) => set("contractEnd", e.target.value || null)} className={inp} data-testid="cliente-fim" />)}
                    </motion.div>
                  )}
                  <motion.div variants={rise}>{lab("Observações", <textarea value={f.notes} onChange={(e) => set("notes", e.target.value)} rows={3} className={inp} />)}</motion.div>
                </div>
                <motion.div variants={rise} className="cf-actions">
                  <DsButton variant="glass" onClick={onClose} type="button">Cancelar</DsButton>
                  <MagneticButton onClick={() => f.name.trim() && onSave({ ...f, ...(initial ? { id: initial.id } : {}) })} disabled={busy || !f.name.trim()} data-testid="cliente-salvar">{busy ? "Salvando…" : "Salvar"}</MagneticButton>
                </motion.div>
              </motion.div>
            </PointerSurface>
          </div>
        </DsRoot>
      </DialogContent>
    </Dialog>
  );
}


/** Chama o aplicativo do WhatsApp (whatsapp://). Em janela de aplicativo instalado o clique em link às vezes é ignorado; por isso tenta por um quadro invisível e, em seguida, pelo endereço da página. */
function launchApp(url: string) {
  try { const f = document.createElement("iframe"); f.style.display = "none"; f.src = url; document.body.appendChild(f); setTimeout(() => f.remove(), 3000); } catch { /* segue */ }
  setTimeout(() => { try { const a = document.createElement("a"); a.href = url; a.rel = "noopener"; document.body.appendChild(a); a.click(); a.remove(); } catch { /* segue */ } }, 150);
}

/** Ícone do grupo do WhatsApp do cliente: tenta abrir o aplicativo instalado; se nada acontecer, oferece alternativas. Sem link, só a ficha mostra "+ Grupo do WhatsApp" (onAdd). */
function WhatsLink({ url, name, onAdd }: { url?: string | null | undefined; name: string; onAdd?: (() => void) | undefined }) {
  const href = normWhatsappUrl(url ?? ""), [fallback, setFallback] = useState(false);
  if (!href) return onAdd ? <button type="button" onClick={onAdd} data-testid="cliente-add-whatsapp" className="rounded-full border border-dashed border-emerald/50 px-2.5 py-0.5 text-[0.68rem] text-emerald transition hover:bg-emerald/10">+ Grupo do WhatsApp</button> : null;
  const app = whatsappAppUrl(href) || href;
  // o link é um <a href="whatsapp://…"> simples (como no Win + R, sem mexer no endereço); só vigia se a janela perdeu o foco
  const watch = (e: React.MouseEvent) => {
    e.stopPropagation(); let left = false; const gone = () => { left = true; };
    window.addEventListener("blur", gone, { once: true }); document.addEventListener("visibilitychange", gone, { once: true });
    setTimeout(() => { window.removeEventListener("blur", gone); document.removeEventListener("visibilitychange", gone); if (!left) setFallback(true); }, 2000);
  };
  /** Atalho do Windows (.url): dar dois cliques nele abre o aplicativo do WhatsApp direto no grupo, sem depender do navegador. */
  const baixarAtalho = () => { const blob = new Blob([`[InternetShortcut]\r\nURL=${whatsappAppUrl(href) || href}\r\n`], { type: "application/octet-stream" }), u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = `WhatsApp - ${name.replace(/[\\/:*?"<>|]+/g, " ").trim().slice(0, 60)}.url`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast.success("Atalho baixado", { description: "Dê dois cliques nele (na barra de downloads do Chrome) para abrir o WhatsApp no grupo." }); setFallback(false); };
  const copyCmd = () => { void navigator.clipboard?.writeText(whatsappAppUrl(href) || href).then(() => toast.success("Copiado", { description: "Aperte Win + R, cole e dê Enter." }), () => toast.error("Não consegui copiar.")); setFallback(false); };
  const copy = () => { void navigator.clipboard?.writeText(href).then(() => toast.success("Link copiado"), () => toast.error("Não consegui copiar.")); setFallback(false); };
  return (
    <>
      <a href={app} onClick={watch} onKeyDown={(e) => e.stopPropagation()} title={`Abrir o grupo de ${name} no WhatsApp`} aria-label={`Abrir o grupo de ${name} no WhatsApp`} data-testid="cliente-whatsapp-abrir"
        className="grid h-6 w-6 place-items-center rounded-full border border-emerald/50 bg-emerald/10 text-emerald transition hover:scale-110 hover:bg-emerald/20"><MessagesSquare size={12} /></a>
      {fallback && createPortal(
        <div className="fixed inset-0 z-[95] grid place-items-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-label="Abrir o WhatsApp" data-testid="whatsapp-fallback" onClick={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) setFallback(false); }}>
          <div className="glass w-full max-w-sm space-y-3 rounded-3xl p-5 animate-rise">
            <h3 className="font-display text-lg font-semibold">O WhatsApp não abriu?</h3>
            <p className="text-xs leading-snug text-muted-foreground">Se o WhatsApp abriu, é só ignorar este aviso. Se não, tente de novo. Dentro do Orion instalado como aplicativo o Windows pode bloquear: abra o Orion numa aba normal do Chrome, ou use o link.</p>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => { setFallback(false); launchApp(app); }} className="flex-1 rounded-full bg-gradient-brand px-4 py-2 text-sm font-semibold text-primary-foreground">Tentar de novo</button>
              <button onClick={baixarAtalho} data-testid="whatsapp-atalho" className="rounded-full border border-emerald/50 px-4 py-2 text-sm text-emerald transition hover:bg-emerald/10">Baixar atalho</button>
              <button onClick={copyCmd} className="rounded-full border border-white/15 px-4 py-2 text-sm text-muted-foreground hover:text-foreground">Copiar p/ Win + R</button>
              <button onClick={copy} className="rounded-full border border-white/15 px-4 py-2 text-sm text-muted-foreground hover:text-foreground">Copiar link</button>
              <button onClick={() => { window.open(href, "_blank", "noopener,noreferrer"); setFallback(false); }} className="rounded-full border border-white/15 px-4 py-2 text-sm text-muted-foreground hover:text-foreground">Abrir convite</button>
            </div>
          </div>
        </div>, document.body)}
    </>);
}


/** Foto do cliente na ficha: clique para colocar ou trocar; o ✕ (ao passar o mouse) tira. Sem foto, o ícone de sempre. */
function ClientPhoto({ id, name, url, tone }: { id: string; name: string; url?: string | undefined; tone: CSSProperties }) {
  const { save, remove } = useClientPhotoActions();
  const pick = (f: File | undefined) => { if (f) save.mutate({ id, file: f }, { onSuccess: () => toast.success("Foto atualizada"), onError: (e) => toast.error((e as Error).message) }); };
  return (
    <div className="group/foto relative shrink-0" data-testid="cliente-foto">
      <label className="icon-tile relative grid h-16 w-16 cursor-pointer place-items-center overflow-hidden !rounded-3xl shadow-[0_0_34px_-4px_var(--glow)] transition hover:scale-105" style={tone} title={url ? `Trocar a foto de ${name}` : `Colocar uma foto em ${name}`} aria-label={url ? `Trocar a foto de ${name}` : `Colocar uma foto em ${name}`}>
        {url ? <img src={url} alt={`Foto de ${name}`} className="h-full w-full object-cover" /> : <Building2 size={26} />}
        {save.isPending && <span className="absolute inset-0 grid place-items-center bg-black/55 text-[0.6rem] font-medium text-white">Enviando…</span>}
        <input type="file" accept="image/*" className="sr-only" data-testid="cliente-foto-arquivo" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
      {url && <button type="button" onClick={() => { if (window.confirm(`Tirar a foto de ${name}?`)) remove.mutate(id, { onSuccess: () => toast.success("Foto removida"), onError: (e) => toast.error((e as Error).message) }); }} aria-label="Remover a foto" title="Remover a foto" className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full border border-white/20 bg-background/90 text-muted-foreground opacity-0 transition hover:text-destructive group-hover/foto:opacity-100"><X size={11} /></button>}
    </div>
  );
}
