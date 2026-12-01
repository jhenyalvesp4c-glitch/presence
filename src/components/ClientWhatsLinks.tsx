/** Preenche o link do grupo do WhatsApp de cada cliente casando o nome dos grupos (lidos pela ponte do WhatsApp, só no computador). */
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, MessagesSquare, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { toast } from "sonner";

import { must, supabase } from "@/lib/data/db";
import { matchGroups, type GroupMatch, type WaGroup } from "@/lib/whatsapp-link";
import { waGet } from "@/lib/whatsapp/client";

type Resp = { ok: boolean; erro?: string; pronto?: boolean; total?: number; feitos?: number; grupos?: WaGroup[] };

export function ClientWhatsLinks({ clients, onClose }: { clients: { id: string; name: string; whatsappUrl?: string | null | undefined }[]; onClose: () => void }) {
  const qc = useQueryClient(), [resp, setResp] = useState<Resp | null>(null), [erro, setErro] = useState(""), [pick, setPick] = useState<Set<string>>(new Set()), [saving, setSaving] = useState(false);
  const todo = useMemo(() => clients.filter((c) => !c.whatsappUrl), [clients]);

  useEffect(() => {
    let alive = true, first = true, timer: ReturnType<typeof setTimeout>;
    const tick = async () => {
      const r = await waGet<Resp>("grupos", first ? { atualizar: "1" } : {}); first = false;
      if (!alive) return;
      if (!r.ok) { setErro(r.erro); return; }
      if (!r.data.ok) { setErro(r.data.erro ?? "Não consegui ler os grupos."); return; }
      setResp(r.data);
      if (!r.data.pronto) timer = setTimeout(() => void tick(), 2000);
    };
    void tick();
    return () => { alive = false; clearTimeout(timer); };
  }, []);

  const matches: GroupMatch[] = useMemo(() => (resp?.pronto ? matchGroups(todo, resp.grupos ?? []) : []), [resp, todo]);
  useEffect(() => { setPick(new Set(matches.filter((m) => m.reason === "ok").map((m) => m.clientId))); }, [matches]);

  const apply = async () => {
    const list = matches.filter((m) => pick.has(m.clientId) && m.group?.code);
    if (!list.length) return;
    setSaving(true);
    try {
      for (const m of list) must(await supabase.from("clients").update({ whatsapp_url: `https://chat.whatsapp.com/${m.group!.code}` }).eq("id", m.clientId).select("id"));
      await qc.invalidateQueries({ queryKey: ["clients"] });
      toast.success(`${list.length} link${list.length === 1 ? "" : "s"} de grupo salvo${list.length === 1 ? "" : "s"}.`); onClose();
    } catch (e) { toast.error((e as Error).message); } finally { setSaving(false); }
  };
  const label = (m: GroupMatch) => m.reason === "ok" ? m.group!.nome : m.reason === "sem-link" ? `${m.group!.nome} · você não é administradora (cadastre o link à mão)` : m.reason === "varios" ? "mais de um grupo parecido (cadastre à mão)" : "nenhum grupo com esse nome";

  return createPortal(
    <div className="fixed inset-0 z-[90] grid place-items-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-label="Ligar grupos do WhatsApp" data-testid="ligar-grupos" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="glass flex max-h-[85dvh] w-full max-w-lg flex-col gap-3 rounded-3xl p-5 animate-rise">
        <div className="flex items-start gap-3"><span className="icon-tile h-10 w-10 shrink-0 !rounded-2xl" style={{ "--glow": "var(--emerald)" } as React.CSSProperties}><MessagesSquare size={18} /></span><div className="mr-auto"><h3 className="font-display text-lg font-semibold">Ligar os grupos do WhatsApp</h3><p className="text-xs text-muted-foreground">O Orion casa o nome do grupo com o do cliente. Só lê o link que já existe; não cria nem troca nada no WhatsApp.</p></div><button onClick={onClose} aria-label="Fechar" className="grid h-8 w-8 place-items-center rounded-full text-muted-foreground hover:text-foreground"><X size={15} /></button></div>
        {erro && <p className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive" data-testid="ligar-grupos-erro">{erro} Isto só funciona com o Orion aberto no computador onde a ponte do WhatsApp está ligada (Configurações → WhatsApp).</p>}
        {!erro && !resp?.pronto && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 size={15} className="animate-spin text-emerald" /> Lendo os grupos{resp?.total ? ` (${resp.feitos ?? 0} de ${resp.total})` : ""}…</p>}
        {!todo.length && <p className="text-sm text-muted-foreground">Todos os clientes já têm link de grupo.</p>}
        {resp?.pronto && todo.length > 0 && <ul className="scroll-neon -mx-1 min-h-0 flex-1 space-y-1 overflow-y-auto px-1">
          {matches.map((m) => (
            <li key={m.clientId}><label className={`flex items-start gap-3 rounded-xl px-3 py-2 ${m.reason === "ok" ? "cursor-pointer hover:bg-white/[0.05]" : "opacity-60"}`}>
              <input type="checkbox" disabled={m.reason !== "ok"} checked={pick.has(m.clientId)} onChange={(e) => setPick((s) => { const n = new Set(s); if (e.target.checked) n.add(m.clientId); else n.delete(m.clientId); return n; })} className="mt-1 accent-emerald-400" />
              <span className="min-w-0"><span className="block text-sm font-medium">{m.clientName}</span><span className="block break-words text-[0.7rem] text-muted-foreground">{label(m)}</span></span>
            </label></li>))}
        </ul>}
        <div className="flex justify-end gap-2"><button onClick={onClose} className="rounded-full px-4 py-2 text-sm text-muted-foreground hover:text-foreground">Fechar</button>
          <button onClick={() => void apply()} disabled={saving || !pick.size} data-testid="ligar-grupos-salvar" className="rounded-full bg-gradient-brand px-5 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">{saving ? "Salvando…" : `Salvar ${pick.size || ""} link${pick.size === 1 ? "" : "s"}`}</button></div>
      </div>
    </div>, document.body);
}
