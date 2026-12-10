import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { keepPlace, restorePlace } from "@/lib/reload-state";
import { signedUrls, syncMirrors, type Attachment, type Mirror } from "@/lib/data/brain";
import { defaultProjectId } from "@/lib/dossiers";
import { generalFolderId, loadLibraryRows, removeDocRow, removeFiles, removeFolderRow, saveDocRow, saveFolderRow, type DocRow, type FolderRow } from "@/lib/data/library";
import { DocEditor, type EditableDoc } from "@/components/library-doc-editor";
import { fieldsOf } from "@/lib/library-doc-fields";
import { toast } from "sonner";
import { loadProjectState } from "@/lib/data/project-data";
import { backdropProps } from "@/lib/backdrop";
import {
  BookOpen, Check, ChevronDown, ChevronRight, ClipboardList, Copy, Download, Link2, Rocket, Eye, EyeOff, FileText, FileVideo, Folder,
  FolderOpen, FolderPlus, GraduationCap, KeyRound, LayoutGrid, Lightbulb, List, MoreHorizontal, Plus, Search, Send,
  Sparkles, Star, Trash2, User, Users, X, LayoutTemplate, Files, Paperclip, ArrowRight, Pencil, ClipboardCopy, MonitorPlay, ExternalLink,
} from "lucide-react";
import { loginsKey, setLoginScope } from "@/lib/login-store";
import { Linkified } from "@/components/Linkified";
import { ExternalAnchor } from "@/components/ExternalLink";
import { splitLinks } from "@/lib/linkify";
import { TrainingScripts } from "@/components/TrainingScripts";
import { ClientsView } from "@/components/ClientsView";
import { DossierHub } from "@/components/DossierHub";
import { DocAi, type ApplyMode, type DictationDoc } from "@/components/DocAi";
import { descOf } from "@/lib/doc-organize";
import { PlaybooksView } from "@/components/PlaybooksView";
import { matchDossier, parseLogins, prettySlug } from "@/lib/login-import";
import { readLoginEmails } from "@/lib/login-emails.functions";
import { readFiles } from "@/components/inbox/files";
import { LearnCenter } from "@/components/learn/LearnCenter";
import { OrionPanel } from "@/components/orion/OrionPanel";

const tint = (v: string) => ({ "--glow": `var(--${v})` }) as CSSProperties;

type Doc = {
  id: string; title: string; desc: string; kind: string; color: string; updated: string; fav?: boolean;
  rules?: string[] | undefined; steps?: string[] | undefined; files?: { name: string; size: string; type: "video" | "pdf" }[];
  login?: { user: string; pass: string; owner: string; dossier?: string; /** Página de entrada (opcional). */ url?: string };
  /** Arquivos reais anexados (Storage) e o texto lido deles (para o Orion). */
  attachments?: Attachment[]; summary?: string;
};
type FolderT = { id: string; name: string; icon: typeof Folder; color: string; docs: Doc[]; subs?: FolderT[] | undefined; /** Dossiê a que a pasta está vinculada (a página do dossiê reúne tudo dele). */ dossierId?: string | null | undefined };

const mk = (id: string, title: string, desc: string, kind: string, color: string, extra: Partial<Doc> = {}): Doc => ({ id, title, desc, kind, color, updated: "30/10", ...extra });
const login = (polo: string, user: string, owner: string): Doc =>
  mk(`l-${polo}`, polo, `Acesso do polo ${polo} ao CRM e plataforma de disparo.`, "Login", "amber", { login: { user, pass: `P4c@${polo.slice(0, 3).toLowerCase()}2026`, owner, dossier: polo } });

const seedFolders: FolderT[] = [
  { id: "tut", name: "Tutoriais e Processos", icon: BookOpen, color: "cyan", docs: [
    mk("d1", "Disparo em massa", "Como funciona o arquivamento e desarquivamento dos leads.", "Tutorial", "violet", {
      fav: true,
      rules: ["Template com botões: arquivar o disparo. Quando o lead responder, desarquivar o contato.", "Template sem botões: os leads permanecem arquivados e podem ficar esquecidos."],
      steps: ["Acesse o módulo de Disparo em Massa.", "Escolha o template (verifique se possui botões).", "Realize o disparo e arquive conforme a regra do template.", "Monitore as respostas e desarquive os leads que responderem."],
      files: [{ name: "Tutorial_disparo.mp4", size: "12,4 MB", type: "video" }, { name: "Boas_praticas_disparo.pdf", size: "1,8 MB", type: "pdf" }],
    }),
    mk("d2", "Templates de mensagem", "Modelos aprovados, variações e boas práticas.", "Guia", "cyan", { steps: ["Abra a biblioteca de templates.", "Escolha o modelo aprovado.", "Personalize as variáveis do polo."] }),
    mk("d3", "Fluxos de atendimento", "Fluxos utilizados por polo e atualizações.", "Processo", "emerald", { steps: ["Receba o lead.", "Qualifique em até 5 minutos.", "Encaminhe para o consultor do polo."] }),
    mk("d4", "Boas práticas no CRM", "Padronização, organização e rotinas recomendadas.", "Manual", "amber", { rules: ["Nunca deixe lead sem etiqueta.", "Atualize o funil diariamente."] }),
    mk("d5", "Criação de usuários", "Passo a passo para criar, editar e gerenciar usuários.", "Tutorial", "violet"),
    mk("d6", "Configurações do sistema", "Ajustes importantes, permissões e integrações.", "Guia", "cyan"),
  ] },
  { id: "log", name: "Logins dos Dossiês", icon: KeyRound, color: "amber", docs: [
    login("Barra da Tijuca", "fernando@p4c.com", "Fernando"), login("Maceió", "laura@p4c.com", "Laura"),
    login("Niterói", "niteroi@p4c.com", "Equipe Niterói"), login("BH Centro", "bhcentro@p4c.com", "Marcos"),
    login("Santos", "santos@p4c.com", "Juliana"), login("Fortaleza", "fortaleza@p4c.com", "Rafael"),
  ] },
  { id: "reg", name: "Registros e Execuções", icon: ClipboardList, color: "emerald", docs: [
    mk("r1", "Disparo Black Friday · 28/10", "Executado em 14 polos, 3.240 leads alcançados.", "Registro", "emerald", { steps: ["Disparo iniciado às 09:00.", "Arquivamento aplicado.", "Relatório enviado à coordenação."] }),
    mk("r2", "Migração de etiquetas · 15/10", "Padronização das etiquetas em todos os polos.", "Registro", "emerald"),
  ], subs: [
    { id: "reg-out", name: "Outubro 2026", icon: Folder, color: "emerald", docs: [mk("r3", "Reunião de alinhamento", "Ata e decisões da reunião mensal.", "Ata", "cyan")] },
  ] },
  { id: "tpl", name: "Templates", icon: LayoutTemplate, color: "violet", docs: [
    mk("t1", "Boas-vindas ao aluno", "Mensagem inicial com botões de interesse.", "Template", "violet"),
    mk("t2", "Reengajamento 7 dias", "Lead sem resposta após uma semana.", "Template", "violet"),
  ] },
  { id: "tre", name: "Materiais de Treinamento", icon: GraduationCap, color: "pink", docs: [
    mk("m1", "Onboarding de consultores", "Trilha completa de 5 módulos em vídeo.", "Curso", "pink", { files: [{ name: "Modulo_1.mp4", size: "84 MB", type: "video" }] }),
  ] },
  { id: "ger", name: "Documentos Gerais", icon: Files, color: "cyan", docs: [
    mk("g1", "Contrato padrão de polos", "Versão vigente do contrato de parceria.", "Documento", "cyan", { files: [{ name: "Contrato_2026.pdf", size: "640 KB", type: "pdf" }] }),
  ] },
];

/** Logins ficam só neste navegador (senhas não vão para o banco). */
const loadLogins = (): Doc[] | null => {
  try { const raw = localStorage.getItem(loginsKey()); const v = raw ? JSON.parse(raw) : null; return Array.isArray(v) ? (v as Doc[]) : null; } catch { return null; }
};
const saveLogins = (docs: Doc[]) => { try { localStorage.setItem(loginsKey(), JSON.stringify(docs)); } catch { /* sem armazenamento */ } };
/** Dossiê (polo) a que o login pertence; logins antigos, sem vínculo gravado, usam o nome do cartão. */
const groupOf = (d: Doc) => d.login?.dossier?.trim() || d.title;
const groupLogins = (docs: Doc[]) => {
  const m = new Map<string, Doc[]>();
  for (const d of docs) if (d.login) { const k = groupOf(d); (m.get(k) ?? m.set(k, []).get(k)!).push(d); }
  return [...m.entries()].map(([name, logins]) => ({ name, logins }));
};
/** Copia para a área de transferência; se o navegador bloquear a API moderna, usa o método antigo. */
async function copyText(v: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(v); return true; } catch { /* tenta o método antigo */ }
  try {
    const ta = document.createElement("textarea");
    ta.value = v; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand("copy"); ta.remove(); return ok;
  } catch { return false; }
}
const newId = () => `l${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

const SEED_IDS = new Set(seedFolders.flatMap(function ids(f: FolderT): string[] { return [...f.docs.map((d) => d.id), ...(f.subs ?? []).flatMap(ids)]; }));
/** Pastas de exemplo do app que a usuária apagou: guardadas neste navegador (não existem no banco). */
const HIDDEN_KEY = "presence.docs.hiddenFolders.v1";
const hiddenSeeds = (): string[] => { try { const v = JSON.parse(localStorage.getItem(HIDDEN_KEY) ?? "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []; } catch { return []; } };
const hideSeedFolder = (id: string) => { try { localStorage.setItem(HIDDEN_KEY, JSON.stringify([...new Set([...hiddenSeeds(), id])])); } catch { /* sem armazenamento */ } };
const withoutHidden = (fs: FolderT[]): FolderT[] => { const h = hiddenSeeds(); return h.length ? fs.filter((f) => !h.includes(f.id)) : fs; };
const PROTECTED_FOLDERS = new Set(["log", "ger"]);
const todayLabel = () => new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" });

const docToRow = (d: Doc, folderId: string, deleted = false): DocRow => ({
  id: d.id, folder_id: folderId, title: d.title, description: d.desc, kind: d.kind, color: d.color, fav: !!d.fav,
  rules: d.rules ?? [], steps: d.steps ?? [], attachments: d.attachments ?? [], ai_summary: d.summary ?? "", deleted, updated_label: d.updated,
});
const rowToDoc = (r: DocRow, base?: Doc): Doc => ({
  ...(base ?? {}), id: r.id, title: r.title, desc: r.description, kind: r.kind, color: r.color, updated: r.updated_label || base?.updated || "—", fav: r.fav,
  ...(r.rules.length ? { rules: r.rules } : { rules: undefined }), ...(r.steps.length ? { steps: r.steps } : { steps: undefined }),
  attachments: r.attachments, summary: r.ai_summary,
} as Doc);
const dropDoc = (fs: FolderT[], id: string): FolderT[] => fs.map((f) => ({ ...f, docs: f.docs.filter((d) => d.id !== id), subs: f.subs && dropDoc(f.subs, id) }));
const folderIdOf = (fs: FolderT[], id: string): string | undefined => {
  for (const f of fs) { if (f.docs.some((d) => d.id === id)) return f.id; const s = folderIdOf(f.subs ?? [], id); if (s) return s; }
  return undefined;
};

/** Junta o que está salvo no banco (documentos e pastas da usuária) com os exemplos do app. */
function applyRows(base: FolderT[], rows: { docs: DocRow[]; folders: FolderRow[] }): FolderT[] {
  let out = base;
  for (const f of rows.folders) { if (!findFolder(out, f.id)) out = [...out, { id: f.id, name: f.name, icon: Folder, color: f.color, docs: [], dossierId: f.dossier_id ?? null }]; else if (f.dossier_id) out = mapFolders(out, f.id, (x) => ({ ...x, dossierId: f.dossier_id })); }
  for (const r of rows.docs) {
    const cur = allDocs(out).find((d) => d.id === r.id);
    if (r.deleted) { out = dropDoc(out, r.id); continue; }
    const target = findFolder(out, r.folder_id) ? r.folder_id : findFolder(out, "ger") ? "ger" : (out[0]?.id ?? "ger");
    const doc = rowToDoc(r, cur);
    if (cur && folderIdOf(out, r.id) === target) out = mapFolders(out, target, (f) => ({ ...f, docs: f.docs.map((d) => (d.id === r.id ? doc : d)) }));
    else out = mapFolders(dropDoc(out, r.id), target, (f) => ({ ...f, docs: [doc, ...f.docs] }));
  }
  return out;
}

const defaultKindOf = (name: string) => (/treinam/i.test(name) ? "Treinamento" : /tutor/i.test(name) ? "Tutorial" : /process/i.test(name) ? "Processo" : "Tutorial");
const allDocs = (fs: FolderT[]): (Doc & { folder: string })[] =>
  fs.flatMap((f) => [...f.docs.map((d) => ({ ...d, folder: f.name })), ...allDocs(f.subs ?? []).map((d) => d)]);
const countDocs = (f: FolderT): number => f.docs.length + (f.subs ?? []).reduce((a, s) => a + countDocs(s), 0);
const findFolder = (fs: FolderT[], id: string): FolderT | undefined => {
  for (const f of fs) { if (f.id === id) return f; const s = findFolder(f.subs ?? [], id); if (s) return s; }
  return undefined;
};
const mapFolders = (fs: FolderT[], id: string, fn: (f: FolderT) => FolderT): FolderT[] =>
  fs.map((f) => (f.id === id ? fn(f) : { ...f, subs: f.subs && mapFolders(f.subs, id, fn) }));

export function DocsLibrary({ projectId, initialSection, onOpenClients }: { projectId: string; initialSection?: "lib" | "tre" | "cli" | "pla" | "apr" | undefined; onOpenClients?: (() => void) | undefined }) {
  const [section, setSection] = useState<"lib" | "tre" | "pla" | "apr">(() => initialSection === "tre" || initialSection === "pla" || initialSection === "apr" ? initialSection : restorePlace("secao", (v): v is "tre" => v === "lib" || v === "tre" || v === "pla" || v === "apr") ?? "lib");
  useEffect(() => { keepPlace("secao", section); }, [section]);
  useEffect(() => { if (initialSection === "cli") onOpenClients?.(); else if (initialSection) setSection(initialSection); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSection]);
  return (
    <div className="space-y-4">
      <div className="glass inline-flex rounded-2xl p-1 animate-rise">
        {([["lib", "Biblioteca", BookOpen, "cyan"], ["tre", "Treinamentos", GraduationCap, "pink"], ["pla", "Playbooks", Rocket, "emerald"], ["apr", "Aprender", Sparkles, "violet"]] as const).map(([k, l, I, c]) => (
          <button key={k} onClick={() => setSection(k)} style={tint(c)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm transition ${section === k ? "bg-[color-mix(in_oklab,var(--glow)_15%,transparent)] text-[var(--glow)] shadow-[0_0_20px_-8px_var(--glow)]" : "text-muted-foreground hover:text-foreground"}`}>
            <I size={15} /> {l}
          </button>
        ))}
      </div>
      {section === "apr" ? <LearnCenter key={projectId} projectId={projectId} /> : section === "lib" ? <Library key={projectId} projectId={projectId} /> : section === "tre" ? <TrainingScripts projectId={projectId} /> : <PlaybooksView projectId={projectId} onOpenClients={() => onOpenClients?.()} onOpenLibrary={() => setSection("lib")} />}
    </div>
  );
}

function Library({ projectId }: { projectId: string }) {
  // Projeto padrão: pastas de exemplo do app. Outros projetos: começam só com a pasta "Geral", vazia.
  const isDefault = projectId === defaultProjectId();
  setLoginScope(isDefault ? null : projectId); // logins deste projeto (só neste navegador)
  const [folders, setFolders] = useState<FolderT[]>(() => (isDefault ? withoutHidden(seedFolders) : [{ id: generalFolderId(projectId), name: "Geral", icon: Folder, color: "cyan", docs: [] }, { id: "log", name: "Logins dos Dossiês", icon: KeyRound, color: "amber", docs: [] }]));
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [cur, setCur] = useState(isDefault ? "tut" : generalFolderId(projectId));
  const [selId, setSelId] = useState("d1");
  const [grid, setGrid] = useState(true);
  const [q, setQ] = useState("");
  const [newFolder, setNewFolder] = useState<string | null>(null);
  const [trash, setTrash] = useState<Doc[]>([]);
  const [touched, setTouched] = useState<Set<string>>(new Set());
  const [editDoc, setEditDoc] = useState<{ doc: Doc; isNew: boolean; folderId: string } | null>(null);
  const [urls, setUrls] = useState<Record<string, { view: string; download: string }>>({});
  const [dossiers, setDossiers] = useState<string[]>([]);
  const [dossierList, setDossierList] = useState<{ id: string; name: string }[]>([]), [newFolderDossier, setNewFolderDossier] = useState("");
  const [editing, setEditing] = useState<Doc | { preset: string } | null>(null);
  const [importing, setImporting] = useState(false);
  const [group, setGroup] = useState<string | null>(null);
  const [allGroups, setAllGroups] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const saved = loadLogins();
    if (saved) setFolders((fs) => mapFolders(fs, "log", (f) => ({ ...f, docs: saved })));
    setLoaded(true);
    loadLibraryRows(projectId).then((rows) => {
      setFolders((fs) => (isDefault ? withoutHidden(applyRows(fs, rows)) : applyRows(fs, rows)));
      setTouched(new Set(rows.docs.filter((d) => !d.deleted).map((d) => d.id)));
    }).catch((e: Error) => toast.error(`Não consegui carregar a Documentação: ${e.message}`));
    loadProjectState(projectId).then((st) => { setDossiers(st.ds.dossiers.map((d) => d.name)); setDossierList(st.ds.dossiers.map((d) => ({ id: d.id, name: d.name }))); }).catch(() => undefined);
  }, [projectId]);
  useEffect(() => { if (loaded) saveLogins(findFolder(folders, "log")?.docs ?? []); }, [folders, loaded]);
  // acessos criados na ficha do cliente entram aqui na hora
  useEffect(() => {
    const h = () => { const saved = loadLogins(); if (saved) setFolders((fs) => mapFolders(fs, "log", (f) => ({ ...f, docs: saved }))); };
    window.addEventListener("orion:logins", h);
    return () => window.removeEventListener("orion:logins", h);
  }, []);
  // Tudo da Documentação também vai para o segundo cérebro (Orion). Senhas NUNCA vão: ficam só neste navegador.
  useEffect(() => {
    if (!loaded) return;
    const list: Mirror[] = [];
    for (const d of findFolder(folders, "log")?.docs ?? []) {
      if (!d.login) continue;
      const g = groupOf(d), l = d.login;
      list.push({
        refId: isDefault ? `login:${d.id}` : `px:${projectId}:login:${d.id}`, title: `Login · ${g}${l.owner ? ` · ${l.owner}` : ""}`, dossier: g,
        text: `Login do dossiê ${g}. Usuário: ${l.user}. Responsável: ${l.owner || "não informado"}.${l.url ? ` Página: ${l.url}.` : ""} ${d.desc} (A senha fica guardada só neste navegador e não entra no segundo cérebro.)`,
      });
    }
    const dossierByFolder = new Map<string, string>();
    const walk = (fs: FolderT[]) => { for (const f of fs) { const dn = dossierList.find((x) => x.id === f.dossierId)?.name; if (dn) dossierByFolder.set(f.name, dn); walk(f.subs ?? []); } };
    walk(folders);
    for (const d of allDocs(folders)) {
      if (d.login || !touched.has(d.id)) continue; // só o que a usuária criou ou editou (os exemplos intactos não entram)
      list.push({
        refId: isDefault ? `doc:${d.id}` : `px:${projectId}:doc:${d.id}`, title: d.title, ...(dossierByFolder.get(d.folder) ? { dossier: dossierByFolder.get(d.folder)! } : {}),
        text: [`${d.kind} na pasta ${d.folder}.`, d.desc, d.rules?.length ? `${fieldsOf(d.kind).rules?.label ?? "Regras importantes"}:\n- ${d.rules.join("\n- ")}` : "", d.steps?.length ? `${fieldsOf(d.kind).steps?.label ?? "Passo a passo"}:\n${d.steps.map((x, i) => `${i + 1}. ${x}`).join("\n")}` : ""].filter(Boolean).join("\n"),
        attachments: d.attachments ?? [], summary: d.summary ?? "",
      });
    }
    const t = setTimeout(() => { syncMirrors(list, isDefault ? undefined : projectId).catch(() => undefined); }, 900);
    return () => clearTimeout(t);
  }, [folders, loaded, touched, dossierList, isDefault, projectId]);

  const saveLogin = (d: Doc) => {
    setFolders((fs) => mapFolders(fs, "log", (f) => ({ ...f, docs: f.docs.some((x) => x.id === d.id) ? f.docs.map((x) => (x.id === d.id ? d : x)) : [d, ...f.docs] })));
    setSelId(d.id); setCur("log"); setOpen((o) => ({ ...o, log: true })); setEditing(null);
  };
  const importLogins = (list: Doc[]) => {
    if (!list.length) return setImporting(false);
    setFolders((fs) => mapFolders(fs, "log", (f) => ({ ...f, docs: [...list, ...f.docs] })));
    setCur("log"); setOpen((o) => ({ ...o, log: true })); setImporting(false); setAllGroups(true); setGroup(null);
    toast.success(`${list.length} login${list.length === 1 ? "" : "s"} cadastrado${list.length === 1 ? "" : "s"} (as senhas ficam só neste navegador).`);
  };
  const removeLogin = (d: Doc) => {
    if (!window.confirm(`Excluir o login "${d.title}"? Esta ação não pode ser desfeita.`)) return;
    setFolders((fs) => mapFolders(fs, "log", (f) => ({ ...f, docs: f.docs.filter((x) => x.id !== d.id) })));
  };

  const docs = useMemo(() => allDocs(folders), [folders]);
  const logins = findFolder(folders, "log")?.docs ?? [];
  const groups = useMemo(() => groupLogins(logins), [logins]);
  const folder = findFolder(folders, cur) ?? folders[0]!;
  const sel = docs.find((d) => d.id === selId);
  const shown = (q ? docs.filter((d) => (d.title + d.desc + d.kind + d.folder).toLowerCase().includes(q.toLowerCase())) : folder.docs);

  const persist = (d: Doc, folderId: string) => {
    if (d.login) return;
    setTouched((t) => new Set(t).add(d.id));
    saveDocRow(docToRow(d, folderId)).catch((e: Error) => toast.error(`Não consegui salvar: ${e.message}`));
  };
  const toggleFav = (id: string) => {
    const d = docs.find((x) => x.id === id); if (!d) return;
    const next = { ...d, fav: !d.fav };
    setFolders((fs) => {
      const walk = (l: FolderT[]): FolderT[] => l.map((f) => ({ ...f, docs: f.docs.map((x) => (x.id === id ? { ...x, fav: next.fav } : x)), subs: f.subs && walk(f.subs) }));
      return walk(fs);
    });
    const fid = folderIdOf(folders, id); if (fid) persist(next, fid);
  };
  const addDoc = () => {
    if (cur === "log" && !q) { setEditing({ preset: "" }); return; }
    setEditDoc({ doc: mk(`n${Date.now().toString(36)}`, "", "", /treinam/i.test(folder.name) ? "Treinamento" : "Documento", /treinam/i.test(folder.name) ? "emerald" : "cyan", { updated: todayLabel() }), isNew: true, folderId: folder.id });
  };
  const editExisting = (id: string) => {
    const d = docs.find((x) => x.id === id); if (!d) return;
    setEditDoc({ doc: d, isNew: false, folderId: folderIdOf(folders, id) ?? folder.id });
  };
  const saveDoc = async (e: EditableDoc) => {
    if (!editDoc) return;
    const base = editDoc.doc;
    const removed = (base.attachments ?? []).filter((a) => !e.attachments.some((k) => k.path === a.path)).map((a) => a.path);
    const doc: Doc = { ...base, title: e.title, desc: e.desc, kind: e.kind, color: e.color, rules: e.rules.length ? e.rules : undefined, steps: e.steps.length ? e.steps : undefined, attachments: e.attachments, summary: e.summary, updated: todayLabel() };
    await saveDocRow(docToRow(doc, editDoc.folderId));
    if (removed.length) await removeFiles(removed).catch(() => undefined);
    setTouched((t) => new Set(t).add(doc.id));
    setFolders((fs) => {
      const exists = allDocs(fs).some((x) => x.id === doc.id);
      return exists ? mapFolders(fs, editDoc.folderId, (f) => ({ ...f, docs: f.docs.map((x) => (x.id === doc.id ? doc : x)) })) : mapFolders(fs, editDoc.folderId, (f) => ({ ...f, docs: [doc, ...f.docs] }));
    });
    setCur(editDoc.folderId); setOpen((o) => ({ ...o, [editDoc.folderId]: true })); setSelId(doc.id); setQ("");
    setEditDoc(null);
    toast.success(editDoc.isNew ? "Documento criado" : "Documento salvo");
  };
  /** A IA organizou o passo a passo: coloca NO documento aberto (substitui ou acrescenta os passos). */
  const applyToDoc = async (id: string, d: DictationDoc, mode: ApplyMode) => {
    const doc = allDocs(folders).find((x) => x.id === id), fid = folderIdOf(folders, id); if (!doc || !fid) throw new Error("Documento não encontrado.");
    const steps = mode === "append" ? [...(doc.steps ?? []), ...d.passos] : d.passos;
    const rules = d.antes.length ? (mode === "append" ? [...new Set([...(doc.rules ?? []), ...d.antes])] : d.antes) : doc.rules;
    const next: Doc = { ...doc, steps, ...(rules?.length ? { rules } : {}), ...(!doc.desc.trim() && d.descricao.trim() ? { desc: d.descricao.trim() } : {}), updated: todayLabel() };
    await saveDocRow(docToRow(next, fid));
    setTouched((t) => new Set(t).add(id));
    setFolders((fs) => mapFolders(fs, fid, (f) => ({ ...f, docs: f.docs.map((x) => (x.id === id ? next : x)) })));
  };
  /** Tutorial organizado a partir da fala/escrita: vira documento novo na pasta aberta. */
  const createFromDictation = async (d: DictationDoc) => {
    const doc: Doc = { id: `d${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, title: d.titulo.trim().slice(0, 200), desc: descOf(d), kind: d.kind, color: ({ Tutorial: "violet", Processo: "emerald", Guia: "cyan", Checklist: "emerald", Manual: "amber", Treinamento: "emerald" } as Record<string, string>)[d.kind] ?? "violet", updated: todayLabel(), ...(d.antes.length ? { rules: d.antes } : {}), steps: d.passos };
    await saveDocRow(docToRow(doc, folder.id));
    setTouched((t) => new Set(t).add(doc.id));
    setFolders((fs) => mapFolders(fs, folder.id, (f) => ({ ...f, docs: [doc, ...f.docs] })));
    setCur(folder.id); setOpen((o) => ({ ...o, [folder.id]: true })); setSelId(doc.id); setQ("");
  };
  const delDoc = (id: string) => {
    const d = docs.find((x) => x.id === id); if (!d) return;
    if (!window.confirm(`Excluir o documento "${d.title}"?${d.attachments?.length ? " Os arquivos anexados também serão apagados." : ""}`)) return;
    setTrash((t) => [d, ...t]);
    const fid = folderIdOf(folders, id) ?? "ger";
    setFolders((fs) => dropDoc(fs, id));
    if (!d.login) {
      setTouched((t) => { const n = new Set(t); n.delete(id); return n; });
      removeDocRow(docToRow(d, fid), SEED_IDS.has(id)).catch((e: Error) => toast.error(`Não consegui excluir: ${e.message}`));
    }
  };
  const createFolder = () => {
    if (!newFolder?.trim()) return setNewFolder(null);
    const id = `f${Date.now().toString(36)}`;
    const dossierId = newFolderDossier || null;
    setFolders((fs) => [...fs, { id, name: newFolder.trim(), icon: Folder, color: "cyan", docs: [], dossierId }]);
    saveFolderRow({ id, name: newFolder.trim(), color: "cyan", position: folders.length, dossier_id: dossierId, project_id: projectId }).catch((e: Error) => toast.error(`Não consegui salvar a pasta: ${e.message}`));
    setCur(id); setNewFolder(null); setNewFolderDossier("");
  };
  const deleteFolder = (f: FolderT) => {
    if (PROTECTED_FOLDERS.has(f.id)) return;
    const mine = f.docs.filter((d) => !d.login);
    if (!window.confirm(`Apagar a pasta "${f.name}"?${mine.length ? ` Os ${mine.length} documento(s) dentro dela também serão apagados (e os arquivos anexados).` : ""} Esta ação não pode ser desfeita.`)) return;
    mine.forEach((d) => { removeDocRow(docToRow(d, f.id), SEED_IDS.has(d.id)).catch((e: Error) => toast.error(`Não consegui excluir "${d.title}": ${e.message}`)); });
    if (seedFolders.some((x) => x.id === f.id)) hideSeedFolder(f.id);
    removeFolderRow(f.id).catch(() => undefined);
    setFolders((fs) => fs.filter((x) => x.id !== f.id));
    setCur(folders.find((x) => x.id !== f.id)?.id ?? "ger"); setQ("");
    toast.success(`Pasta "${f.name}" apagada`);
  };
  const linkFolder = (f: FolderT, dossierId: string | null) => {
    setFolders((fs) => mapFolders(fs, f.id, (x) => ({ ...x, dossierId })));
    saveFolderRow({ id: f.id, name: f.name, color: f.color, position: Math.max(0, folders.findIndex((x) => x.id === f.id)), dossier_id: dossierId }).then(() => toast.success(dossierId ? "Pasta vinculada ao dossiê" : "Vínculo removido")).catch((e: Error) => toast.error(`Não consegui vincular: ${e.message}`));
  };

  // Endereços temporários dos arquivos do documento aberto.
  const selPaths = (sel?.attachments ?? []).map((a) => a.path).join("|");
  useEffect(() => {
    const list = sel?.attachments ?? [];
    if (list.length) signedUrls(list.map((a) => a.path)).then((u) => setUrls((o) => ({ ...o, ...u }))).catch(() => undefined);
  }, [selPaths]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-4">
      {/* Orion */}
      <div className="animate-rise"><OrionPanel /></div>

      <div className="relative">
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <span className="absolute left-[4%] top-[18%] h-[18rem] w-[18rem] rounded-full bg-[var(--violet)] opacity-[0.12] blur-3xl" style={{ animation: "fin-aurora 18s ease-in-out infinite" }} />
          <span className="absolute left-[38%] top-[30%] h-[26rem] w-[32rem] rounded-full bg-[var(--cyan)] opacity-[0.13] blur-3xl" style={{ animation: "fin-aurora 22s ease-in-out infinite reverse" }} />
          <span className="absolute right-[4%] bottom-[6%] h-[24rem] w-[24rem] rounded-full bg-[var(--emerald)] opacity-[0.09] blur-3xl" style={{ animation: "fin-aurora 26s ease-in-out infinite" }} />
          <div className="absolute inset-x-[-20%] bottom-[-10%] h-[45%] opacity-40"><div className="fin-floor h-full w-full" /></div>
          <div className="absolute inset-0 opacity-[0.5]" style={{ backgroundImage: "linear-gradient(rgba(140,200,255,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(140,200,255,.12) 1px, transparent 1px)", backgroundSize: "56px 56px", maskImage: "linear-gradient(black, black)" }} />
          {Array.from({ length: 110 }, (_, i) => <span key={i} className="absolute rounded-full bg-white" style={{ left: `${(i * 37 + (i % 7) * 11) % 100}%`, top: `${(i * 53 + 11) % 100}%`, width: 1 + (i % 3), height: 1 + (i % 3), opacity: 0.8, animation: `fin-twinkle ${3 + (i % 5)}s ease-in-out ${(i % 6)}s infinite` }} />)}
        </div>
      <div className="grid gap-4 xl:grid-cols-[280px_1fr_380px]">
        {/* árvore */}
        <aside className="glass glass-clear flex flex-col rounded-3xl p-4 animate-rise">
          <div className="flex items-start gap-3">
            <span className="icon-tile h-11 w-11 shrink-0 !rounded-2xl shadow-[0_0_24px_-6px_var(--glow)]" style={tint("violet")}><FileText size={20} /></span>
            <div>
              <h2 className="font-display text-lg font-semibold">Documentação</h2>
              <p className="text-[0.7rem] leading-snug text-muted-foreground">Organize tutoriais, logins, processos e registros do projeto.</p>
            </div>
          </div>
          {newFolder === null ? (
            <button onClick={() => setNewFolder("")} className="mt-4 flex items-center justify-center gap-2 rounded-full border border-cyan/60 py-2.5 text-sm text-cyan shadow-[0_0_24px_-10px_var(--cyan)] transition hover:bg-cyan/10 hover:shadow-[0_0_30px_-6px_var(--cyan)]">
              <Plus size={15} /> Nova pasta
            </button>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); createFolder(); }} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) createFolder(); }} className="mt-4 space-y-2 rounded-2xl border border-cyan/60 px-3 py-2">
              <div className="flex items-center gap-2"><FolderPlus size={14} className="text-cyan" />
                <input autoFocus value={newFolder} onChange={(e) => setNewFolder(e.target.value)} placeholder="Nome da pasta" data-testid="pasta-nome" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" /></div>
              <select value={newFolderDossier} onChange={(e) => setNewFolderDossier(e.target.value)} aria-label="Vincular a um dossiê" data-testid="pasta-dossie" className="w-full rounded-lg border border-white/10 bg-black/30 px-2 py-1.5 text-xs text-muted-foreground"><option value="">Sem dossiê vinculado</option>{dossierList.map((d) => <option key={d.id} value={d.id}>Dossiê: {d.name}</option>)}</select>
            </form>
          )}
          <nav className="mt-4 space-y-1">
            {folders.map((f) => <TreeNode key={f.id} f={f} depth={0} open={open} setOpen={setOpen} cur={cur} selId={selId} onFolder={(id) => { setCur(id); setQ(""); }} onDoc={setSelId} />)}
          </nav>
          <button onClick={() => trash.length && alert(`${trash.length} item(ns) na lixeira`)} className="mt-auto flex items-center gap-2 border-t border-border px-2 pt-4 text-sm text-muted-foreground transition hover:text-foreground">
            <Trash2 size={15} /> Lixeira {trash.length > 0 && <span className="tag" style={tint("pink")}>{trash.length}</span>}
          </button>
        </aside>

        {/* centro */}
        <section className="space-y-4">
          <div className="glass glass-clear rounded-3xl p-4 animate-rise" style={{ animationDelay: ".05s" }}>
            <p className="mono-caps flex items-center gap-2"><Folder size={11} /> Documentação <ChevronRight size={10} /> <span className="text-foreground">{q ? "Resultados" : folder.name}</span></p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span className="icon-tile h-12 w-12 !rounded-2xl" style={tint(folder.color)}><FolderOpen size={22} /></span>
              <div className="mr-auto">
                <h3 className="font-display text-xl font-semibold">{q ? `Busca: "${q}"` : folder.name}</h3>
                <p className="text-xs text-muted-foreground">{shown.length} documentos</p>
              </div>
              {!q && <label className="glass flex items-center gap-2 rounded-xl px-3 py-2" title="Ligue a pasta a um dossiê para ver a página dele"><Link2 size={13} className={folder.dossierId ? "text-violet" : "text-muted-foreground"} />
                <select value={folder.dossierId ?? ""} onChange={(e) => linkFolder(folder, e.target.value || null)} aria-label="Dossiê vinculado à pasta" data-testid="pasta-vincular" className="max-w-[9.5rem] bg-transparent text-xs outline-none"><option value="">Sem dossiê</option>{dossierList.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>}
              {!q && !PROTECTED_FOLDERS.has(folder.id) && <button onClick={() => deleteFolder(folder)} data-testid="pasta-apagar" title="Apagar esta pasta" aria-label="Apagar pasta" className="glass grid h-9 w-9 place-items-center rounded-xl text-muted-foreground transition hover:text-destructive"><Trash2 size={14} /></button>}
              <label className="glass flex items-center gap-2 rounded-xl px-3 py-2">
                <Search size={13} className="text-muted-foreground" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar documentos…" className="w-36 bg-transparent text-xs outline-none placeholder:text-muted-foreground" />
                {q && <button onClick={() => setQ("")}><X size={11} /></button>}
              </label>
              <div className="glass flex rounded-xl p-1">
                {([[true, LayoutGrid], [false, List]] as const).map(([g, I]) => (
                  <button key={String(g)} onClick={() => setGrid(g)} className={`rounded-lg p-1.5 transition ${grid === g ? "bg-cyan/15 text-cyan" : "text-muted-foreground"}`}><I size={14} /></button>
                ))}
              </div>
              <button onClick={addDoc} className="flex items-center gap-1.5 rounded-xl bg-gradient-brand px-3 py-2 text-xs font-semibold text-primary-foreground transition hover:scale-105"><Plus size={13} /> Documento</button>
            </div>

            {!q && folder.dossierId && dossierList.find((d) => d.id === folder.dossierId) && (() => {
              const dos = dossierList.find((d) => d.id === folder.dossierId)!, key = dos.name.trim().toLowerCase();
              const flat = (f: FolderT): Doc[] => [...f.docs, ...(f.subs ?? []).flatMap(flat)];
              return <div className="mt-4"><DossierHub projectId={projectId} dossier={dos} docs={flat(folder).map((d) => ({ id: d.id, title: d.title, kind: d.kind, updated: d.updated }))}
                logins={logins.filter((l) => groupOf(l).trim().toLowerCase() === key).map((l) => ({ id: l.id, title: l.title, user: l.login?.user ?? "", owner: l.login?.owner ?? "" }))}
                onOpenDoc={(id) => setSelId(id)} onOpenLogin={(id) => { setCur("log"); setOpen((o) => ({ ...o, log: true })); setSelId(id); }} /></div>;
            })()}

            <div className={`mt-4 grid gap-3 ${grid ? "grid-cols-[repeat(auto-fill,minmax(15rem,1fr))]" : ""}`}>
              {shown.length === 0 && <div className="col-span-full"><p className="py-6 text-center text-sm text-muted-foreground">Pasta vazia. Crie o primeiro documento ✦</p>{!q && folder.id !== "log" && <DocAi create folderName={folder.name} defaultKind={defaultKindOf(folder.name)} onApply={async (d) => createFromDictation(d)} />}</div>}
              {shown.map((d, i) => {
                const on = d.id === selId;
                return (
                  <div key={d.id} role="button" tabIndex={0} onClick={() => setSelId(d.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelId(d.id); } }} style={{ ...tint(d.color), "--rail": `var(--${d.color})`, animationDelay: `${i * 0.05}s` } as CSSProperties}
                    className={`ex-card ex-glass group relative flex cursor-pointer items-start gap-2.5 !p-3 text-left animate-rise ${on ? "!border-[color-mix(in_oklab,var(--cyan)_60%,transparent)] shadow-[0_0_40px_-12px_var(--cyan)]" : ""}`}>
                    <span className="icon-tile h-9 w-9 shrink-0 transition group-hover:scale-110 group-hover:rotate-3">{d.login ? <KeyRound size={15} /> : <FileText size={15} />}</span>
                    <span className="min-w-0 flex-1 overflow-hidden">
                      <span className="line-clamp-2 break-words text-[0.82rem] font-semibold leading-tight">{d.title}</span>
                      <span className={`mt-0.5 text-[0.68rem] leading-snug text-muted-foreground [overflow-wrap:anywhere] ${grid ? "line-clamp-1" : "block truncate"}`}>{d.desc}</span>
                      <span className="mt-1.5 flex flex-wrap items-center gap-1.5"><span className="tag !px-2 !py-0.5 !text-[0.62rem]">{d.kind}</span>
                      {d.kind === "Treinamento" && !!d.steps?.length && (
                        <span className="contents" data-testid="card-links">
                          {d.steps.slice(0, 3).map((l) => { const { label, url, drive } = parseTrainingLink(l); return url ? (
                            <ExternalAnchor key={l} href={url} className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.68rem] font-semibold transition hover:-translate-y-0.5 ${drive ? "border-white/25 bg-white/10 text-foreground hover:bg-white/15 hover:shadow-[0_0_20px_-6px_#2684fc]" : "border-emerald/50 bg-emerald/10 text-emerald hover:bg-emerald/20 hover:shadow-[0_0_18px_-6px_var(--emerald)]"}`}>
                              {drive ? <DriveLogo size={12} /> : <ExternalLink size={10} className="shrink-0" />}<span className="truncate">{label}</span>
                            </ExternalAnchor>) : null; })}
                          {d.steps.length > 3 && <span className="self-center text-[0.68rem] text-muted-foreground">+{d.steps.length - 3}</span>}
                        </span>
                      )}
                      </span>
                    </span>
                    <span role="button" onClick={(e) => { e.stopPropagation(); toggleFav(d.id); }} className="transition hover:scale-125">
                      <Star size={15} className={d.fav ? "fill-amber text-amber drop-shadow-[0_0_6px_var(--amber)]" : "text-muted-foreground"} />
                    </span>
                    {d.login && <HoverActions onEdit={() => setEditing(d)} onDelete={() => removeLogin(d)} className="bottom-3 right-3" />}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Logins */}
          <div className="glass glass-clear rounded-3xl p-4 animate-rise" style={{ animationDelay: ".1s" }}>
            <div className="flex flex-wrap items-center gap-3">
              <span className="icon-tile h-11 w-11 !rounded-2xl" style={tint("violet")}><KeyRound size={19} /></span>
              <div className="mr-auto">
                <h3 className="font-display text-lg font-semibold">Logins dos Dossiês</h3>
                <p className="text-[0.7rem] text-muted-foreground">{groups.length} dossiê{groups.length === 1 ? "" : "s"} · {logins.length} login{logins.length === 1 ? "" : "s"}</p>
              </div>
              <button onClick={() => setImporting(true)} data-testid="importar-logins" className="flex items-center gap-1 rounded-full border border-violet/50 px-3 py-1.5 text-xs text-violet transition hover:bg-violet/10"><ClipboardCopy size={12} /> Importar lista</button>
              <button onClick={() => setEditing({ preset: group ?? "" })} data-testid="novo-login" className="flex items-center gap-1 rounded-full border border-amber/50 px-3 py-1.5 text-xs text-amber transition hover:bg-amber/10"><Plus size={12} /> Novo login</button>
              <button onClick={() => { setAllGroups((v) => !v); setGroup(null); }} data-testid="ver-tudo" aria-pressed={allGroups}
                className={`glass flex items-center gap-1 rounded-full px-3 py-1.5 text-xs transition hover:text-cyan ${allGroups ? "!border-cyan/60 text-cyan" : ""}`}>{allGroups ? "Recolher" : "Ver tudo"} <ArrowRight size={12} className={allGroups ? "-rotate-90" : ""} /></button>
            </div>

            {!allGroups && (
              <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-2" data-testid="grupos-login">
                {groups.map((g, i) => {
                  const on = group === g.name;
                  return (
                    <button key={g.name} onClick={() => setGroup(on ? null : g.name)} data-testid={`grupo-login-${g.name}`} aria-pressed={on} style={tint(["amber", "emerald", "violet", "cyan", "pink"][i % 5]!)}
                      className={`accent-card flex items-center gap-3 !rounded-2xl p-3 text-left transition ${on ? "!border-[var(--glow)] shadow-[0_0_28px_-8px_var(--glow)]" : ""}`}>
                      <span className="icon-tile h-9 w-9 shrink-0 !rounded-full"><Users size={15} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 break-words text-sm font-semibold">{g.name}</span>
                        <span className="line-clamp-2 text-[0.65rem] text-muted-foreground">{g.logins.length} usuário{g.logins.length === 1 ? "" : "s"} · {g.logins.map((l) => l.login!.owner).filter(Boolean).join(", ") || "sem responsável"}</span>
                      </span>
                      <ChevronRight size={14} className={`shrink-0 text-muted-foreground transition ${on ? "rotate-90 text-[var(--glow)]" : ""}`} />
                    </button>
                  );
                })}
                {!groups.length && <p className="col-span-full py-6 text-center text-sm text-muted-foreground">Nenhum login ainda. Use “Novo login”.</p>}
              </div>
            )}

            {(allGroups ? groups : groups.filter((g) => g.name === group)).map((g, gi) => (
              <div key={g.name} className="mt-4 rounded-2xl border border-border/70 bg-secondary/20 p-3 animate-rise" data-testid={`logins-de-${g.name}`}>
                <div className="flex items-center gap-2">
                  <Users size={14} className="text-amber" />
                  <h4 className="mr-auto text-sm font-semibold">{g.name} <span className="font-normal text-muted-foreground">· {g.logins.length} usuário{g.logins.length === 1 ? "" : "s"}</span></h4>
                  <button onClick={() => setEditing({ preset: g.name })} className="flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-[0.68rem] text-muted-foreground transition hover:border-amber/50 hover:text-amber"><Plus size={11} /> Usuário em {g.name}</button>
                  {!allGroups && <button onClick={() => setGroup(null)} aria-label="Fechar" className="text-muted-foreground hover:text-foreground"><X size={14} /></button>}
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {g.logins.map((d, i) => <LoginCard key={d.id} d={d} heading="usuario" color={["amber", "emerald", "violet", "cyan"][(gi + i) % 4]!} onOpen={() => setSelId(d.id)} onEdit={() => setEditing(d)} onDelete={() => removeLogin(d)} />)}
                </div>
              </div>
            ))}
            {!allGroups && !group && groups.length > 0 && <p className="mt-3 text-center text-[0.7rem] text-muted-foreground">Toque em um dossiê para ver todos os logins dele.</p>}
          </div>
        </section>

        {/* detalhes */}
        {editDoc && <DocEditor key={`edit-${editDoc.doc.id}`} isNew={editDoc.isNew} folderName={findFolder(folders, editDoc.folderId)?.name ?? "Documentos"} onSave={saveDoc} onClose={() => setEditDoc(null)}
          initial={{ title: editDoc.doc.title, desc: editDoc.doc.desc, kind: editDoc.doc.kind, color: editDoc.doc.color, rules: editDoc.doc.rules ?? [], steps: editDoc.doc.steps ?? [], attachments: editDoc.doc.attachments ?? [], summary: editDoc.doc.summary ?? "" }} />}
        {importing && <LoginImporter dossiers={dossiers} existing={logins.map((l) => (l.login?.user ?? "").toLowerCase())} onImport={importLogins} onClose={() => setImporting(false)} />}
        {editing && <LoginEditor initial={"id" in editing ? editing : null} preset={"preset" in editing ? editing.preset : ""} dossiers={dossiers} onSave={saveLogin} onClose={() => setEditing(null)} />}
        <DocDetail key={sel?.id} urls={urls} onEdit={() => { if (sel) editExisting(sel.id); }} onAi={(d, m) => (sel ? applyToDoc(sel.id, d, m) : Promise.resolve())} {...(sel ? { d: sel } : {})} onEditLogin={() => { if (sel?.login) setEditing(sel); }} onFav={() => { if (sel) toggleFav(sel.id); }} onDelete={() => { if (sel) delDoc(sel.id); }} />
      </div>
      </div>
    </div>
  );
}

/** Logo do Google Drive (3 cores). */
function DriveLogo({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 87.3 78" aria-hidden="true" className="shrink-0">
      <path d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z" fill="#0066da" />
      <path d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0-1.2 4.5h27.5z" fill="#00ac47" />
      <path d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.502l5.852 11.5z" fill="#ea4335" />
      <path d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z" fill="#00832d" />
      <path d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z" fill="#2684fc" />
      <path d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 28h27.45c0-1.55-.4-3.1-1.2-4.5z" fill="#ffba00" />
    </svg>
  );
}
const isDriveUrl = (u: string) => { try { const h = new URL(u).hostname; return h === "drive.google.com" || h === "docs.google.com" || h.endsWith(".googleusercontent.com"); } catch { return false; } };

/** Uma linha "Nome | link" (ou só o link) de um Treinamento. Link do Google Drive sem nome vira "Google Drive". */
function parseTrainingLink(l: string): { label: string; url?: string; drive: boolean } {
  const [a, ...b] = l.split("|"); const raw = b.length ? b.join("|").trim() : a!.trim(); const name = b.length ? a!.trim() : "";
  const url = splitLinks(raw).find((p) => p.url)?.url;
  const drive = !!url && isDriveUrl(url);
  return { label: name || (drive ? "Google Drive" : url ? url.replace(/^https?:\/\//, "").replace(/\/.*$/, "") : l), drive, ...(url ? { url } : {}) };
}

/** Links de um Treinamento ("Nome | link", um por linha): viram botões que abrem o Drive/vídeo. */
function TrainingLinks({ lines }: { lines: string[] }) {
  return (
    <div className="mt-4" data-testid="treinamento-links">
      <h4 className="font-semibold">Links do treinamento</h4>
      <ul className="mt-2 space-y-2">
        {lines.map((l) => {
          const { label, url, drive } = parseTrainingLink(l);
          return (
            <li key={l}>
              {url ? (
                <ExternalAnchor href={url} className="group/lk flex items-center gap-3 rounded-2xl border border-emerald/40 bg-emerald/5 p-3 text-[0.82rem] transition hover:-translate-y-0.5 hover:border-emerald/70 hover:bg-emerald/10 hover:shadow-[0_0_28px_-10px_var(--emerald)]">
                  <span className="icon-tile h-9 w-9 shrink-0 !rounded-xl" style={{ "--glow": "var(--emerald)" } as CSSProperties}>{drive ? <DriveLogo size={17} /> : <MonitorPlay size={15} />}</span>
                  <span className="min-w-0 flex-1"><span className="block truncate font-medium">{drive ? `Abrir no ${label}` : label}</span><span className="block truncate text-[0.62rem] text-muted-foreground">{drive ? "Abre em outra aba" : url}</span></span>
                  <ExternalLink size={14} className="text-emerald transition group-hover/lk:translate-x-0.5" />
                </ExternalAnchor>
              ) : <span className="block rounded-xl border border-border bg-secondary/25 px-3 py-2 text-[0.8rem]">{l}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function TreeNode({ f, depth, open, setOpen, cur, selId, onFolder, onDoc }: {
  f: FolderT; depth: number; open: Record<string, boolean>; setOpen: (fn: (o: Record<string, boolean>) => Record<string, boolean>) => void;
  cur: string; selId: string; onFolder: (id: string) => void; onDoc: (id: string) => void;
}) {
  const isOpen = !!open[f.id];
  const on = cur === f.id;
  return (
    <div style={tint(f.color)}>
      <button onClick={() => { setOpen((o) => ({ ...o, [f.id]: !o[f.id] })); onFolder(f.id); }}
        className={`group flex w-full items-center gap-2 rounded-xl px-2 py-2 text-left text-sm transition hover:bg-secondary/60 ${on ? "text-foreground" : "text-foreground/85"}`} style={{ paddingLeft: 8 + depth * 14 }}>
        <ChevronDown size={13} className={`shrink-0 text-muted-foreground transition-transform duration-300 ${isOpen ? "" : "-rotate-90"}`} />
        {isOpen ? <FolderOpen size={16} className="shrink-0 text-amber" /> : <Folder size={16} className="shrink-0 text-amber" />}
        <span className="min-w-0 flex-1 truncate">{f.name}</span>
        <span className={`rounded-full border border-border px-2 text-[0.6rem] tabular-nums ${on ? "border-[var(--glow)] text-[var(--glow)]" : "text-muted-foreground"}`}>{countDocs(f)}</span>
      </button>
      <div className={`grid transition-all duration-300 ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <div className="ml-5 border-l border-border/80 pl-2">
            {f.subs?.map((s) => <TreeNode key={s.id} f={s} depth={depth + 1} open={open} setOpen={setOpen} cur={cur} selId={selId} onFolder={onFolder} onDoc={onDoc} />)}
            {f.docs.map((d) => (
              <button key={d.id} onClick={() => onDoc(d.id)}
                className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[0.8rem] transition ${selId === d.id ? "border border-cyan/50 bg-cyan/10 text-foreground shadow-[0_0_18px_-8px_var(--cyan)]" : "text-muted-foreground hover:translate-x-0.5 hover:text-foreground"}`}>
                {d.login ? <KeyRound size={12} /> : <FileText size={12} />} <span className="truncate">{d.title}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function LoginCard({ d, color, onOpen, onEdit, onDelete, heading = "dossie" }: { d: Doc; color: string; onOpen: () => void; onEdit?: () => void; onDelete?: () => void; heading?: "dossie" | "usuario" }) {
  const [show, setShow] = useState(true); // a senha aparece (autorizado); o olho esconde
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (k: string, v: string, what: string) => {
    if (await copyText(v)) { setCopied(k); setTimeout(() => setCopied(null), 1400); toast.success(`${what} copiado`); }
    else toast.error("Não consegui copiar. Selecione o texto e copie manualmente.");
  };
  if (!d.login) return null;
  const l = d.login;
  const title = heading === "usuario" ? l.owner || l.user : d.title;
  const sub = heading === "usuario" ? d.title : l.owner || "—";
  return (
    <div className="accent-card group relative !rounded-2xl p-3" style={tint(color)} data-testid="login-card">
      <button onClick={onOpen} className="flex w-full items-center gap-2 pr-14 text-left">
        <span className="icon-tile h-9 w-9 shrink-0 !rounded-full transition group-hover:shadow-[0_0_18px_-4px_var(--glow)]"><User size={16} /></span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{title}</span>
          <span className="flex items-center gap-1 truncate text-[0.65rem] text-muted-foreground"><User size={9} /> {sub}</span>
        </span>
      </button>
      {onEdit && onDelete && <HoverActions onEdit={onEdit} onDelete={onDelete} className="right-2 top-2" />}
      {l.url && (
        <ExternalAnchor href={l.url} testId="abrir-login" className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[color-mix(in_oklab,var(--glow)_16%,transparent)] py-1.5 text-[0.7rem] font-semibold text-[var(--glow)] transition hover:-translate-y-0.5 hover:bg-[color-mix(in_oklab,var(--glow)_26%,transparent)] hover:shadow-[0_0_20px_-6px_var(--glow)]">
          <ExternalLink size={12} /> Abrir página de login
        </ExternalAnchor>
      )}
      <Cred label="Usuário" value={l.user} onCopy={() => copy("u", l.user, "Usuário")} copied={copied === "u"} testid="copiar-usuario" />
      <Cred label="Senha" value={show ? l.pass : "••••••••••"} onCopy={() => copy("p", l.pass, "Senha")} copied={copied === "p"} testid="copiar-senha"
        extra={<button onClick={() => setShow((v) => !v)} aria-label={show ? "Ocultar senha" : "Mostrar senha"} className="text-muted-foreground hover:text-[var(--glow)]">{show ? <EyeOff size={12} /> : <Eye size={12} />}</button>} />
      <button onClick={() => copy("all", `Usuário: ${l.user}\nSenha: ${l.pass}`, "Usuário e senha")} data-testid="copiar-tudo"
        className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-[color-mix(in_oklab,var(--glow)_40%,transparent)] py-1.5 text-[0.68rem] text-[var(--glow)] transition hover:bg-[color-mix(in_oklab,var(--glow)_10%,transparent)]">
        {copied === "all" ? <><Check size={12} /> Copiado</> : <><ClipboardCopy size={12} /> Copiar usuário e senha</>}
      </button>
    </div>
  );
}

function Cred({ label, value, onCopy, copied, extra, testid }: { label: string; value: string; onCopy: () => void; copied: boolean; extra?: React.ReactNode; testid?: string }) {
  return (
    <div className="mt-2 flex items-center gap-2 rounded-lg bg-secondary/50 px-2 py-1.5 text-[0.68rem]">
      <span className="text-muted-foreground">{label}:</span>
      <span className="min-w-0 flex-1 truncate font-mono">{value}</span>
      {extra}
      <button onClick={onCopy} aria-label={`Copiar ${label.toLowerCase()}`} data-testid={testid} className="text-muted-foreground hover:text-[var(--glow)]">{copied ? <Check size={12} className="text-emerald" /> : <Copy size={12} />}</button>
    </div>
  );
}

function DocDetail({ d, onFav, onDelete, onEditLogin, onEdit, onAi, urls }: { d?: Doc & { folder: string }; onAi: (d: DictationDoc, m: ApplyMode) => Promise<void>; onFav: () => void; onDelete: () => void; onEditLogin: () => void; onEdit: () => void; urls: Record<string, { view: string; download: string }> }) {
  const [menu, setMenu] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [done, setDone] = useState<number[]>([]);
  if (!d) return <aside className="glass glass-clear grid place-items-center rounded-3xl p-8 text-sm text-muted-foreground">Selecione um documento</aside>;
  return (
    <aside className="glass glass-clear relative overflow-hidden rounded-3xl p-5 animate-rise xl:sticky xl:top-4 xl:self-start" style={{ animationDelay: ".15s" }}>
      <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-violet/20 blur-3xl" />
      <div className="relative flex items-start gap-3">
        <span className="icon-tile h-12 w-12 shrink-0 !rounded-2xl shadow-[0_0_24px_-6px_var(--glow)]" style={tint(d.color)}>{d.login ? <KeyRound size={20} /> : <FileText size={20} />}</span>
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-xl font-semibold">{d.title}</h3>
          <p className="text-xs text-muted-foreground">{d.kind} · Atualizado em {d.updated}</p>
        </div>
        <button onClick={onFav} aria-label="Favoritar"><Star size={17} className={d.fav ? "fill-amber text-amber" : "text-muted-foreground"} /></button>
        {!d.login && <button onClick={onEdit} aria-label="Editar documento" title="Editar documento" data-testid="editar-documento" className="grid h-8 w-8 place-items-center rounded-lg border border-border text-muted-foreground transition hover:border-cyan/60 hover:text-cyan"><Pencil size={14} /></button>}
        <div className="relative">
          <button onClick={() => setMenu((m) => !m)} className="text-muted-foreground hover:text-foreground"><MoreHorizontal size={17} /></button>
          {menu && (
            <div className="glass absolute right-0 top-7 z-10 w-40 rounded-xl p-1 text-xs animate-rise">
              {!d.login && <button onClick={() => { onEdit(); setMenu(false); }} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-secondary"><Pencil size={12} /> Editar documento</button>}
              {d.login && <button onClick={() => { onEditLogin(); setMenu(false); }} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-secondary"><Pencil size={12} /> Editar login</button>}
              <button onClick={() => { onDelete(); setMenu(false); }} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-destructive hover:bg-secondary"><Trash2 size={12} /> Mover p/ lixeira</button>
            </div>
          )}
        </div>
      </div>

      <DocArt d={d} />

      {!d.login && <DocAi folderName={d.folder} docTitle={d.title} hasSteps={!!d.steps?.length} defaultKind={d.kind} onApply={onAi} />}
      <h4 className="mt-4 font-semibold">Descrição</h4>
      <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground [overflow-wrap:anywhere]"><Linkified text={d.desc} /></p>

      {d.kind === "Treinamento" && !!d.steps?.length && <TrainingLinks lines={d.steps} />}

      {d.login && (
        <div className="mt-4 space-y-1">
          <LoginCard d={d} color="amber" onOpen={() => {}} />
        </div>
      )}

      {d.rules && (
        <div className="mt-4 rounded-2xl border border-cyan/50 bg-cyan/5 p-4 shadow-[0_0_30px_-12px_var(--cyan)]">
          <p className="flex items-center gap-2 font-semibold"><Lightbulb size={16} className="text-cyan" /> {fieldsOf(d.kind).rules?.label ?? "Regras importantes"}</p>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[0.8rem] leading-snug text-foreground/85">{d.rules.map((r) => <li key={r}>{r}</li>)}</ul>
        </div>
      )}

      {d.steps && d.kind !== "Treinamento" && (
        <>
          <h4 className="mt-4 font-semibold">{fieldsOf(d.kind).steps?.label ?? "Passo a passo"}</h4>
          {d.kind === "FAQ" ? (
            <ul className="mt-2 space-y-2" data-testid="faq-lista">
              {d.steps.map((s) => { const [q, ...a] = s.split("|"); return (
                <li key={s} className="rounded-xl border border-border bg-secondary/25 px-3 py-2.5">
                  <p className="text-[0.82rem] font-semibold">{q?.trim()}</p>
                  {a.length > 0 && <p className="mt-1 text-[0.8rem] leading-snug text-foreground/80">{a.join("|").trim()}</p>}
                </li>); })}
            </ul>
          ) : (
          <ol className="mt-2 space-y-2">
            {d.steps.map((s, i) => {
              const ok = done.includes(i);
              return (
                <li key={s}>
                  <button onClick={() => setDone((x) => (ok ? x.filter((y) => y !== i) : [...x, i]))} className="flex w-full items-center gap-3 text-left text-[0.8rem]">
                    <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[0.65rem] transition ${ok ? "border-emerald bg-emerald/20 text-emerald" : "border-cyan/60 text-cyan"}`}>{ok ? <Check size={11} /> : i + 1}</span>
                    <span className={ok ? "text-muted-foreground line-through" : ""}>{s}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          )}
        </>
      )}

      {d.attachments && d.attachments.length > 0 && (
        <div className="mt-4 rounded-2xl border border-border p-3" data-testid="anexos-documento">
          <p className="flex items-center gap-2 text-sm font-semibold"><Paperclip size={13} /> Arquivos ({d.attachments.length})</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {d.attachments.map((a) => {
              const u = urls[a.path]; const img = a.mime.startsWith("image/");
              return (
                <div key={a.path} className="group/a overflow-hidden rounded-xl border border-border bg-secondary/30 transition hover:border-cyan/60 hover:shadow-[0_8px_24px_-14px_var(--cyan)]">
                  {img && u ? <a href={u.view} target="_blank" rel="noreferrer" aria-label={`Abrir ${a.name}`}><img src={u.view} alt={a.name} loading="lazy" className="h-28 w-full object-cover transition duration-500 group-hover/a:scale-105" /></a>
                    : <span className="grid h-16 place-items-center text-cyan"><FileText size={22} /></span>}
                  <div className="flex items-center gap-2 p-2"><span className="min-w-0 flex-1"><span className="block truncate text-[0.7rem]">{a.name}</span><span className="text-[0.6rem] text-muted-foreground">{a.size < 1048576 ? `${Math.max(1, Math.round(a.size / 1024))} KB` : `${(a.size / 1048576).toFixed(1).replace(".", ",")} MB`}</span></span>
                    {u && <a href={u.download} download={a.name} aria-label={`Baixar ${a.name}`} className="text-muted-foreground transition hover:text-cyan"><Download size={13} /></a>}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {d.files && (
        <div className="mt-4 rounded-2xl border border-border p-3">
          <p className="flex items-center gap-2 text-sm font-semibold"><Paperclip size={13} /> Anexos ({d.files.length})</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {d.files.map((f) => (
              <button key={f.name} onClick={() => setPreview(f.name)} className="glass group flex items-center gap-2 rounded-xl p-2 text-left transition hover:shadow-[0_0_20px_-8px_var(--glow)]" style={tint(f.type === "pdf" ? "pink" : "cyan")}>
                <span className="icon-tile h-8 w-8 shrink-0">{f.type === "pdf" ? <FileText size={14} /> : <FileVideo size={14} />}</span>
                <span className="min-w-0 flex-1"><span className="block truncate text-[0.7rem]">{f.name}</span><span className="text-[0.6rem] text-muted-foreground">{f.size}</span></span>
                <Download size={13} className="text-muted-foreground group-hover:text-[var(--glow)]" />
              </button>
            ))}
          </div>
        </div>
      )}

      {preview && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-background/80 p-6 backdrop-blur-md" {...backdropProps(() => setPreview(null))}>
          <div className="glass w-full max-w-lg rounded-3xl p-5 animate-rise" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between"><p className="font-semibold">{preview}</p><button onClick={() => setPreview(null)}><X size={16} /></button></div>
            <div className="relative mt-4 grid aspect-video place-items-center overflow-hidden rounded-2xl border border-border bg-secondary/40 scanline" style={tint("cyan")}>
              {preview.endsWith(".pdf") ? (
                <div className="w-2/3 space-y-2">{[90, 70, 85, 60, 75].map((w, i) => <div key={i} className="h-2 rounded bg-muted-foreground/30" style={{ width: `${w}%` }} />)}</div>
              ) : (
                <span className="grid h-16 w-16 place-items-center rounded-full border border-cyan/60 text-cyan shadow-[0_0_30px_-6px_var(--cyan)]">▶</span>
              )}
            </div>
            <p className="mono-caps mt-3 text-center">Pré-visualização demonstrativa</p>
          </div>
        </div>
      )}
    </aside>
  );
}

function DocArt({ d }: { d: Doc }) {
  return (
    <div className="relative mt-4 h-36 overflow-hidden rounded-2xl border border-violet/30 bg-[radial-gradient(80%_80%_at_20%_30%,color-mix(in_oklab,var(--violet)_35%,transparent),transparent),radial-gradient(60%_80%_at_90%_60%,color-mix(in_oklab,var(--cyan)_25%,transparent),transparent)]">
      <svg viewBox="0 0 320 140" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="dg" x1="0" x2="1"><stop offset="0" stopColor="var(--cyan)" /><stop offset="1" stopColor="var(--violet)" /></linearGradient>
          <filter id="dglow"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        </defs>
        {[...Array(8)].map((_, i) => <line key={i} x1={i * 45} y1="140" x2={i * 45 + 60} y2="0" stroke="var(--violet)" strokeOpacity=".12" />)}
        {d.login ? (
          <g filter="url(#dglow)" className="animate-float" style={{ transformOrigin: "160px 70px" }}>
            <rect x="120" y="55" width="80" height="60" rx="10" fill="none" stroke="url(#dg)" strokeWidth="3" />
            <path d="M138 55 v-14 a22 22 0 0 1 44 0 v14" fill="none" stroke="url(#dg)" strokeWidth="3" />
            <circle cx="160" cy="82" r="7" fill="var(--cyan)" /><rect x="157" y="86" width="6" height="14" fill="var(--cyan)" />
          </g>
        ) : (
          <>
            <g filter="url(#dglow)" className="animate-float">
              <path d="M40 80 L130 35 L100 115 L85 88 Z" fill="none" stroke="url(#dg)" strokeWidth="3" strokeLinejoin="round" />
              <path d="M85 88 L130 35" stroke="url(#dg)" strokeWidth="2" />
            </g>
            <g transform="translate(180 30) skewY(-6)">
              <rect width="110" height="80" rx="10" fill="oklch(0.2 0.04 262 / .8)" stroke="var(--cyan)" strokeOpacity=".4" />
              {[0, 1, 2].map((i) => (
                <g key={i} transform={`translate(12 ${16 + i * 22})`}>
                  <circle r="6" cx="6" cy="0" fill="var(--emerald)" opacity=".85" />
                  <rect x="18" y="-3" width={60 - i * 10} height="6" rx="3" fill="var(--muted-foreground)" opacity=".5" />
                </g>
              ))}
            </g>
          </>
        )}
        {[...Array(10)].map((_, i) => <circle key={i} cx={(i * 37) % 320} cy={(i * 53) % 140} r="1.2" fill="var(--cyan)" className="animate-pulse-ring" style={{ animationDelay: `${i * 0.3}s` }} />)}
      </svg>
    </div>
  );
}

/** Editar e excluir: ficam escondidos e aparecem ao passar o mouse sobre o cartão (sempre visíveis no toque). */
function HoverActions({ onEdit, onDelete, className }: { onEdit: () => void; onDelete: () => void; className: string }) {
  const btn = "grid h-6 w-6 place-items-center rounded-lg border border-border bg-background/80 text-muted-foreground backdrop-blur transition";
  return (
    <span className={`absolute z-10 flex gap-1 opacity-0 transition focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100 ${className}`}>
      <span role="button" tabIndex={0} aria-label="Editar login" data-testid="editar-login" onClick={(e) => { e.stopPropagation(); onEdit(); }}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); onEdit(); } }} className={`${btn} hover:border-cyan/60 hover:text-cyan`}><Pencil size={12} /></span>
      <span role="button" tabIndex={0} aria-label="Excluir login" data-testid="excluir-login" onClick={(e) => { e.stopPropagation(); onDelete(); }}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); onDelete(); } }} className={`${btn} hover:border-destructive/60 hover:text-destructive`}><Trash2 size={12} /></span>
    </span>
  );
}

/** Cola a lista de acessos (ex.: do WhatsApp) e cadastra um login por e-mail, já ligado ao dossiê do polo. Tudo acontece neste navegador. */
function LoginImporter({ dossiers, existing, onImport, onClose }: { dossiers: string[]; existing: string[]; onImport: (docs: Doc[]) => void; onClose: () => void }) {
  type Row = { email: string; polo: string; owner: string; pass: string; on: boolean; dup: boolean; matched: boolean };
  const [text, setText] = useState("");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [show, setShow] = useState(false);
  const [reading, setReading] = useState(false), [note, setNote] = useState("");
  /** Envia o print para a IA ler só os e-mails; as senhas continuam sendo montadas aqui, pelo padrão. */
  const fromPicture = async (list: FileList | null) => {
    if (!list?.length) return;
    setReading(true); setNote("");
    try {
      const { added, rejected } = await readFiles([...list], []);
      if (!added.length) { setNote(rejected.join(" · ") || "Não consegui ler esse arquivo."); return; }
      const r = await readLoginEmails({ data: { files: added.map(({ name, mime, size, data }) => ({ name, mime, size, data })) } });
      if (!r.ok) { setNote(r.error); return; }
      if (!r.emails.length) { setNote("Não achei e-mails nesse print. Tente um print mais nítido ou cole o texto."); return; }
      setText((t) => [t.trim(), ...r.emails].filter(Boolean).join("\n"));
      setNote(`${r.emails.length} e-mail${r.emails.length === 1 ? "" : "s"} lido${r.emails.length === 1 ? "" : "s"} do print — confira abaixo.${r.nota ? ` ${r.nota}` : ""}`);
    } catch (e) { setNote(e instanceof Error ? e.message : "Não consegui ler o print."); } finally { setReading(false); }
  };
  const analyze = () => {
    setRows(parseLogins(text).map((p) => {
      const m = matchDossier(p.polo, dossiers), dup = existing.includes(p.email);
      return { email: p.email, polo: m ?? prettySlug(p.polo), owner: p.owner, pass: p.pass, on: !dup, dup, matched: !!m };
    }));
  };
  const set = (i: number, patch: Partial<Row>) => setRows((r) => r && r.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const chosen = (rows ?? []).filter((r) => r.on && r.email && r.polo.trim());
  const field = "w-full rounded-lg border border-border bg-secondary/40 px-2 py-1 text-xs outline-none focus:border-violet/60";
  const submit = () => onImport(chosen.map((r) => mk(newId(), r.polo.trim(), `Acesso do polo ${r.polo.trim()} ao CRM e plataforma de disparo.`, "Login", "amber", { updated: "agora", login: { user: r.email, pass: r.pass, owner: r.owner.trim(), dossier: r.polo.trim() } })));
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-background/80 p-4 backdrop-blur-md" {...backdropProps(onClose)}>
      <div onClick={(e) => e.stopPropagation()} data-testid="importar-logins-painel" className="glass mx-auto my-8 w-full max-w-3xl rounded-3xl p-5 animate-rise" style={tint("violet")}>
        <div className="flex items-center gap-3">
          <span className="icon-tile h-10 w-10 !rounded-2xl"><ClipboardCopy size={18} /></span>
          <h3 className="mr-auto font-display text-lg font-semibold">Importar logins por polo</h3>
          <button type="button" onClick={onClose} aria-label="Fechar" className="text-muted-foreground hover:text-foreground"><X size={16} /></button>
        </div>
        {!rows ? <>
          <p className="mt-3 text-xs text-muted-foreground">Cole aqui o texto com os e-mails (um por linha, como na lista de acessos do WhatsApp). A senha de cada polo é montada pelo padrão <b>fecaf + nome do polo</b>, que é o trecho do e-mail entre o @ e o .com.br. Você confere tudo antes de cadastrar.</p>
          <label className="mt-3 flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-violet/50 px-3 py-2 text-xs text-violet transition hover:bg-violet/10">
            <Paperclip size={13} /> {reading ? "Lendo o print…" : "Ler os e-mails de um print ou PDF"}
            <input type="file" accept="image/*,application/pdf" className="hidden" disabled={reading} data-testid="importar-print" onChange={(e) => { void fromPicture(e.target.files); e.target.value = ""; }} />
          </label>
          {note && <p className="mt-2 text-[0.7rem] text-muted-foreground" data-testid="importar-nota">{note}</p>}
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={10} placeholder={"carla@fecafsinop.com.br\nleo@fecafbarra.com.br\n…"} data-testid="importar-texto" className="mt-3 w-full resize-y rounded-xl border border-border bg-secondary/40 px-3 py-2 font-mono text-xs outline-none focus:border-violet/60" />
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-xl border border-border px-4 py-2 text-sm text-muted-foreground hover:text-foreground">Cancelar</button>
            <button type="button" onClick={analyze} disabled={!text.trim()} data-testid="importar-conferir" className="rounded-xl bg-gradient-brand px-4 py-2 text-sm font-semibold text-primary-foreground transition enabled:hover:scale-105 disabled:opacity-40">Conferir</button>
          </div>
        </> : !rows.length ? <>
          <p className="mt-4 text-sm text-muted-foreground">Não achei nenhum e-mail nesse texto.</p>
          <div className="mt-3 flex justify-end"><button type="button" onClick={() => setRows(null)} className="rounded-xl border border-border px-4 py-2 text-sm">Voltar</button></div>
        </> : <>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span>{rows.length} e-mail{rows.length === 1 ? "" : "s"} encontrado{rows.length === 1 ? "" : "s"} · <b className="text-foreground">{chosen.length}</b> para cadastrar</span>
            <button type="button" onClick={() => setShow((v) => !v)} className="ml-auto flex items-center gap-1 hover:text-amber">{show ? <EyeOff size={12} /> : <Eye size={12} />} {show ? "Ocultar senhas" : "Mostrar senhas"}</button>
          </div>
          <div className="mt-2 overflow-x-auto" data-testid="importar-tabela">
            <table className="w-full min-w-[640px] border-separate border-spacing-y-1 text-left">
              <thead><tr className="text-[0.62rem] uppercase tracking-wider text-muted-foreground"><th className="w-8" /><th>E-mail</th><th>Polo / dossiê</th><th>Responsável</th><th>Senha</th></tr></thead>
              <tbody>{rows.map((r, i) => <tr key={r.email} className={r.on ? "" : "opacity-50"}>
                <td><input type="checkbox" checked={r.on} onChange={(e) => set(i, { on: e.target.checked })} aria-label={`Cadastrar ${r.email}`} /></td>
                <td className="pr-2 font-mono text-[0.7rem]">{r.email}{r.dup && <span className="ml-1 rounded bg-amber/15 px-1 text-[0.6rem] text-amber">já cadastrado</span>}</td>
                <td className="pr-2"><input list="dossies-importar" value={r.polo} onChange={(e) => set(i, { polo: e.target.value, matched: dossiers.includes(e.target.value) })} className={`${field} ${r.polo.trim() ? "" : "!border-destructive/60"}`} />{!r.matched && r.polo.trim() && <span className="block text-[0.58rem] text-amber">sem dossiê com esse nome</span>}</td>
                <td className="pr-2"><input value={r.owner} onChange={(e) => set(i, { owner: e.target.value })} className={field} /></td>
                <td><input type={show ? "text" : "password"} value={r.pass} onChange={(e) => set(i, { pass: e.target.value })} autoComplete="new-password" placeholder="preencher" className={`${field} font-mono`} /></td>
              </tr>)}</tbody>
            </table>
            <datalist id="dossies-importar">{dossiers.map((n) => <option key={n} value={n} />)}</datalist>
          </div>
          <p className="mt-2 text-[0.65rem] leading-snug text-muted-foreground">Os logins ficam salvos só neste navegador; as senhas não vão para o banco de dados nem para o segundo cérebro.</p>
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" onClick={() => setRows(null)} className="rounded-xl border border-border px-4 py-2 text-sm text-muted-foreground hover:text-foreground">Voltar</button>
            <button type="button" onClick={submit} disabled={!chosen.length} data-testid="importar-cadastrar" className="rounded-xl bg-gradient-brand px-4 py-2 text-sm font-semibold text-primary-foreground transition enabled:hover:scale-105 disabled:opacity-40">Cadastrar {chosen.length}</button>
          </div>
        </>}
      </div>
    </div>
  );
}

/** Endereço digitado: aceita sem https:// e ignora o que não parece um endereço. */
const normUrl = (v: string): string => { const t = v.trim(); if (!t) return ""; const u = /^https?:\/\//i.test(t) ? t : `https://${t}`; try { return new URL(u).hostname.includes(".") ? u : ""; } catch { return ""; } };

function LoginEditor({ initial, preset = "", dossiers, onSave, onClose }: { initial: Doc | null; preset?: string; dossiers: string[]; onSave: (d: Doc) => void; onClose: () => void }) {
  const l = initial?.login;
  const [dossier, setDossier] = useState(l?.dossier ?? preset);
  const [title, setTitle] = useState(initial?.title ?? preset);
  const [owner, setOwner] = useState(l?.owner ?? "");
  const [user, setUser] = useState(l?.user ?? "");
  const [pass, setPass] = useState(l?.pass ?? "");
  const [desc, setDesc] = useState(initial?.desc ?? "");
  const [url, setUrl] = useState(l?.url ?? "");
  const [show, setShow] = useState(true);
  const options = dossier && !dossiers.includes(dossier) ? [dossier, ...dossiers] : dossiers;
  const name = title.trim() || dossier;
  const ok = !!name && !!user.trim();
  const field = "mt-1 w-full rounded-xl border border-border bg-secondary/40 px-3 py-2 text-sm outline-none transition focus:border-amber/60";
  const submit = () => {
    if (!ok) return;
    const finalDesc = desc.trim() || (dossier ? `Acesso do polo ${dossier} ao CRM e plataforma de disparo.` : "Acesso ao sistema.");
    onSave({
      ...(initial ?? mk(newId(), name, finalDesc, "Login", "amber")),
      title: name, desc: finalDesc, updated: "agora",
      login: { user: user.trim(), pass, owner: owner.trim(), ...(dossier ? { dossier } : {}), ...(normUrl(url) ? { url: normUrl(url) } : {}) },
    });
  };
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-background/80 p-4 backdrop-blur-md" {...backdropProps(onClose)}>
      <form onSubmit={(e) => { e.preventDefault(); submit(); }} onClick={(e) => e.stopPropagation()} data-testid="editor-login"
        className="glass mx-auto my-8 w-full max-w-md rounded-3xl p-5 animate-rise" style={tint("amber")}>
        <div className="flex items-center gap-3">
          <span className="icon-tile h-10 w-10 !rounded-2xl"><KeyRound size={18} /></span>
          <h3 className="mr-auto font-display text-lg font-semibold">{initial ? "Editar login" : "Novo login"}</h3>
          <button type="button" onClick={onClose} aria-label="Fechar" className="text-muted-foreground hover:text-foreground"><X size={16} /></button>
        </div>
        <label className="mt-4 block text-xs text-muted-foreground">Vinculado ao dossiê
          <select value={dossier} onChange={(e) => { setDossier(e.target.value); if (!title.trim() || title === dossier) setTitle(e.target.value); }} className={`${field} [&>option]:bg-popover`} data-testid="login-dossie">
            <option value="">— sem vínculo —</option>
            {options.map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <label className="mt-3 block text-xs text-muted-foreground">Nome do cartão
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex.: Maceió" className={field} data-testid="login-nome" />
        </label>
        <label className="mt-3 block text-xs text-muted-foreground">Responsável
          <input value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="Quem usa este acesso" className={field} data-testid="login-responsavel" />
        </label>
        <label className="mt-3 block text-xs text-muted-foreground">Endereço da página de login (opcional)
          <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://chat.aloha.app.br" autoComplete="off" inputMode="url" className={`${field} font-mono`} data-testid="login-url" />
        </label>
        <label className="mt-3 block text-xs text-muted-foreground">Usuário
          <input value={user} onChange={(e) => setUser(e.target.value)} placeholder="usuario@p4c.com" autoComplete="off" className={`${field} font-mono`} data-testid="login-usuario" />
        </label>
        <label className="mt-3 block text-xs text-muted-foreground">Senha
          <span className="relative block">
            <input value={pass} onChange={(e) => setPass(e.target.value)} type={show ? "text" : "password"} autoComplete="new-password" className={`${field} pr-10 font-mono`} data-testid="login-senha" />
            <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Ocultar senha" : "Mostrar senha"} className="absolute right-3 top-1/2 mt-0.5 -translate-y-1/2 text-muted-foreground hover:text-amber">{show ? <EyeOff size={14} /> : <Eye size={14} />}</button>
          </span>
        </label>
        <label className="mt-3 block text-xs text-muted-foreground">Observação (opcional)
          <textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={2} className={`${field} resize-none`} data-testid="login-obs" />
        </label>
        <p className="mt-3 text-[0.65rem] leading-snug text-muted-foreground">Os logins ficam salvos só neste navegador; as senhas não vão para o banco de dados.</p>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-xl border border-border px-4 py-2 text-sm text-muted-foreground transition hover:text-foreground">Cancelar</button>
          <button type="submit" disabled={!ok} data-testid="salvar-login" className="rounded-xl bg-gradient-brand px-4 py-2 text-sm font-semibold text-primary-foreground transition enabled:hover:scale-105 disabled:opacity-40">Salvar</button>
        </div>
      </form>
    </div>
  );
}
