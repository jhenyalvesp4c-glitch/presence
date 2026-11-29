/** MOCKUP (dados fictícios, nada é salvo): como a ficha do cliente poderia mostrar tarefas que acontecem ao mesmo tempo ("frentes") com subtarefas. */
import { AlarmClock, Check, ChevronDown, ListChecks, Plus, Rows3, Layers, Building2 } from "lucide-react";
import { useEffect, useMemo, useState, type CSSProperties } from "react";

import { Ring } from "@/components/finance/charts";

type Sub = { id: string; title: string; done: boolean };
type Front = { id: string; title: string; mode: "par" | "seq"; /** prazo em ms (momento); atrasado se já passou */ due: number | null; subs: Sub[] };
const H = 3600_000;
let n = 100;
const sub = (title: string, done = false): Sub => ({ id: `s${n++}`, title, done });

const scenarios = (now: number): Record<string, { label: string; client: string; fronts: Front[] }> => ({
  impl: {
    label: "Implantação com várias frentes",
    client: "Ampére",
    fronts: [
      { id: "f1", title: "Configurar o follow-up", mode: "seq", due: null, subs: [sub("Criar o fluxo de mensagens", true), sub("Definir os gatilhos"), sub("Testar com um contato")] },
      { id: "f2", title: "Configurar os usuários", mode: "par", due: null, subs: [sub("Criar usuário do gestor", true), sub("Criar usuário do vendedor"), sub("Enviar os acessos"), sub("Confirmar o acesso")] },
      { id: "f3", title: "Reunião de treinamento", mode: "seq", due: now + 26 * H, subs: [sub("Combinar horário"), sub("Realizar o treinamento"), sub("Enviar a gravação")] },
      { id: "f4", title: "Enviar os dados ao chefe", mode: "par", due: null, subs: [sub("Reunir a documentação"), sub("Enviar por e-mail")] },
    ],
  },
  camp: {
    label: "Campanha + reunião + relatório atrasado",
    client: "Ampére",
    fronts: [
      { id: "g1", title: "Campanha começa hoje", mode: "par", due: now + 2 * H, subs: [sub("Produto foi aprovado?", true), sub("Tem estoque?", true), sub("Preço está correto?"), sub("Foto está correta?"), sub("Descrição está correta?")] },
      { id: "g2", title: "Reunião sobre novas estratégias", mode: "seq", due: null, subs: [sub("Combinar o horário com o cliente"), sub("Agendar a reunião"), sub("Preparar a pauta")] },
      { id: "g3", title: "Relatório mensal (era para ontem)", mode: "seq", due: now - 20 * H, subs: [sub("Montar o relatório", true), sub("Revisar os números"), sub("Enviar ao cliente")] },
    ],
  },
});

const tone = (f: Front, now: number) => { const left = f.subs.filter((s) => !s.done).length; if (left === 0) return { c: "var(--emerald)", chip: "Concluída", kind: "done" as const }; if (f.due !== null && f.due < now) return { c: "var(--destructive)", chip: `atrasada ${fmt(now - f.due)}`, kind: "late" as const }; if (f.due !== null && f.due - now < 6 * H) return { c: "var(--amber)", chip: `em ${fmt(f.due - now)}`, kind: "soon" as const }; if (f.due !== null) return { c: "var(--cyan)", chip: `em ${fmt(f.due - now)}`, kind: "later" as const }; return { c: "var(--violet)", chip: "", kind: "open" as const }; };
const fmt = (ms: number) => { const m = Math.max(0, Math.round(ms / 60000)); return m < 60 ? `${m} min` : m < 24 * 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ""}` : `${Math.round(m / 1440)} d`; };
const rank = (f: Front, now: number) => ({ late: 0, soon: 1, later: 2, open: 3, done: 4 })[tone(f, now).kind];

export function FrentesMock() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 30_000); return () => clearInterval(t); }, []);
  const [cenario, setCenario] = useState<"impl" | "camp">("camp"), [vista, setVista] = useState<"par" | "seq">("par");
  const base = useMemo(() => scenarios(Date.now()), []);
  const [data, setData] = useState(base);
  const [open, setOpen] = useState<Set<string>>(new Set(["g1", "f2"])), [newFront, setNewFront] = useState("");
  const sc = data[cenario]!;
  const patch = (fn: (f: Front[]) => Front[]) => setData((d) => ({ ...d, [cenario]: { ...d[cenario]!, fronts: fn(d[cenario]!.fronts) } }));
  const toggle = (fid: string, sid: string) => patch((fs) => fs.map((f) => (f.id === fid ? { ...f, subs: f.subs.map((s) => (s.id === sid ? { ...s, done: !s.done } : s)) } : f)));
  const addSub = (fid: string, title: string) => patch((fs) => fs.map((f) => (f.id === fid ? { ...f, subs: [...f.subs, sub(title)] } : f)));
  const setMode = (fid: string, mode: Front["mode"]) => patch((fs) => fs.map((f) => (f.id === fid ? { ...f, mode } : f)));
  const flip = (id: string) => setOpen((o) => { const x = new Set(o); if (x.has(id)) x.delete(id); else x.add(id); return x; });
  const fronts = [...sc.fronts].sort((a, b) => rank(a, now) - rank(b, now));
  const allSubs = sc.fronts.flatMap((f) => f.subs), done = allSubs.filter((s) => s.done).length, pct = allSubs.length ? Math.round((done / allSubs.length) * 100) : 0;
  const late = sc.fronts.filter((f) => tone(f, now).kind === "late").length, soon = sc.fronts.filter((f) => ["soon"].includes(tone(f, now).kind)).length;
  const nextOf = (f: Front) => (f.mode === "seq" ? f.subs.find((s) => !s.done) : f.subs.find((s) => !s.done));

  return (
    <div className="space-y-6" data-testid="mock-frentes">
      <header className="space-y-2">
        <p className="mono-caps">Mockup · nada aqui é salvo</p>
        <h1 className="font-display text-3xl font-semibold leading-tight md:text-4xl">Tarefas <span className="text-gradient">ao mesmo tempo</span></h1>
        <p className="max-w-2xl text-sm text-muted-foreground">Cada <b className="text-foreground">frente</b> é uma tarefa-mãe com as suas subtarefas, o seu prazo e o seu andamento. As frentes andam em paralelo e a mais urgente sobe para o topo. Clique, marque, mude a ordem e crie para sentir como seria.</p>
        <div className="flex flex-wrap gap-2 pt-1" role="group" aria-label="Exemplo">
          {(Object.entries(data) as [keyof typeof data, (typeof data)[string]][]).map(([k, v]) => <button key={k} onClick={() => setCenario(k as "impl" | "camp")} aria-pressed={cenario === k} className={`rounded-full border px-4 py-1.5 text-xs transition ${cenario === k ? "border-cyan/60 bg-cyan/10 text-cyan" : "border-white/15 text-muted-foreground hover:text-foreground"}`}>{v.label}</button>)}
        </div>
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]">
        {/* CARD DO CLIENTE (lista de clientes) */}
        <section aria-label="Card do cliente" className="space-y-2">
          <p className="mono-caps">Como aparece no card do cliente</p>
          <div className="ex-card block w-full p-4" style={{ "--rail": "var(--violet)" } as CSSProperties}>
            <div className="flex items-start gap-3">
              <span className="icon-tile h-11 w-11 shrink-0 !rounded-2xl text-sm font-bold" style={{ "--glow": "var(--cyan)" } as CSSProperties}>A</span>
              <div className="min-w-0 flex-1"><p className="font-display text-base font-semibold">{sc.client}</p><p className="mt-1 flex flex-wrap gap-1.5 text-[0.68rem]">{late > 0 && <span className="rounded-full bg-rose-400/20 px-2 py-0.5 text-rose-300">{late} atrasada{late > 1 ? "s" : ""}</span>}{soon > 0 && <span className="rounded-full bg-amber/20 px-2 py-0.5 text-amber">{soon} para logo</span>}<span className="rounded-full bg-white/10 px-2 py-0.5 text-muted-foreground">{sc.fronts.filter((f) => f.subs.some((s) => !s.done)).length} frentes abertas</span></p></div>
              <Ring pct={pct} size={54} thickness={5}><span className="text-[0.62rem] font-semibold tabular-nums">{pct}%</span></Ring>
            </div>
            <ul className="mt-3 space-y-1.5" data-testid="mock-card-frentes">
              {fronts.map((f) => { const t = tone(f, now), nx = nextOf(f); return (
                <li key={f.id} className="flex items-center gap-2.5 rounded-xl border bg-white/[0.03] px-3 py-2" style={{ borderColor: `color-mix(in oklab, ${t.c} 35%, transparent)` }}>
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: t.c, boxShadow: `0 0 10px ${t.c}` }} />
                  <div className="min-w-0 flex-1"><p className="truncate text-xs font-medium">{f.title}{t.chip && <span className="ml-1.5 font-normal" style={{ color: t.c }}>· {t.chip}</span>}</p><p className="truncate text-[0.68rem] text-muted-foreground">{nx ? `Próxima: ${nx.title}` : "Tudo feito"}</p></div>
                  {nx && <button onClick={() => toggle(f.id, nx.id)} aria-label={`Concluir: ${nx.title}`} className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-emerald/60 text-emerald transition hover:bg-emerald/15 active:scale-90"><Check size={13} /></button>}
                </li>); })}
            </ul>
          </div>
          <p className="text-[0.7rem] text-muted-foreground">Cada frente mostra a sua próxima ação com o ✓: você conclui sem abrir a ficha, e tudo o que está atrasado ou perto do prazo aparece no topo.</p>
        </section>

        {/* FICHA → TAREFAS */}
        <section aria-label="Ficha do cliente" className="glass space-y-4 rounded-3xl p-5">
          <div className="flex items-start gap-4"><span className="icon-tile h-14 w-14 shrink-0 !rounded-3xl shadow-[0_0_34px_-4px_var(--glow)]" style={{ "--glow": "var(--cyan)" } as CSSProperties}><Building2 size={24} /></span><div className="min-w-0 flex-1"><h2 className="font-display text-xl font-semibold">{sc.client}</h2><p className="text-xs text-muted-foreground">{done} de {allSubs.length} subtarefas feitas</p></div></div>
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 font-display text-sm font-semibold"><ListChecks size={15} className="text-cyan" /> Tarefas <span className="font-normal text-muted-foreground">({sc.fronts.length} frentes)</span></h3>
            <div className="flex rounded-full border border-white/10 p-0.5 text-[0.68rem]" role="radiogroup" aria-label="Como ver">
              <button role="radio" aria-checked={vista === "par"} onClick={() => setVista("par")} data-testid="mock-vista-par" className={`flex items-center gap-1 rounded-full px-3 py-1 ${vista === "par" ? "bg-cyan/15 text-cyan" : "text-muted-foreground"}`}><Layers size={11} /> Em paralelo</button>
              <button role="radio" aria-checked={vista === "seq"} onClick={() => setVista("seq")} data-testid="mock-vista-seq" className={`flex items-center gap-1 rounded-full px-3 py-1 ${vista === "seq" ? "bg-cyan/15 text-cyan" : "text-muted-foreground"}`}><Rows3 size={11} /> Lista única (hoje)</button>
            </div>
          </div>

          {vista === "par" ? (
            <div className="space-y-3">
              {fronts.map((f) => <FrontCard key={f.id} f={f} now={now} open={open.has(f.id)} onFlip={() => flip(f.id)} onToggle={(sid) => toggle(f.id, sid)} onAdd={(t) => addSub(f.id, t)} onMode={(m) => setMode(f.id, m)} />)}
              <form onSubmit={(e) => { e.preventDefault(); const t = newFront.trim(); if (!t) return; const id = `n${n++}`; patch((fs) => [...fs, { id, title: t, mode: "par", due: null, subs: [] }]); setOpen((o) => new Set(o).add(id)); setNewFront(""); }} className="flex gap-2">
                <input value={newFront} onChange={(e) => setNewFront(e.target.value)} placeholder="Nova frente (ex.: Reunião de alinhamento)" aria-label="Nova frente" data-testid="mock-nova-frente" className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/25 px-3 py-2 text-base outline-none focus:border-cyan/60 md:text-sm" />
                <button type="submit" disabled={!newFront.trim()} className="flex items-center gap-1 rounded-full border border-cyan/60 px-4 text-sm text-cyan transition hover:bg-cyan/10 disabled:opacity-40"><Plus size={14} /> Frente</button>
              </form>
            </div>
          ) : (
            <div className="relative pl-7" data-testid="mock-lista-unica">
              <span aria-hidden className="absolute bottom-3 left-[0.45rem] top-3 w-px bg-gradient-to-b from-cyan/60 via-violet/40 to-transparent" />
              <div className="space-y-2">
                {sc.fronts.flatMap((f) => f.subs.map((s) => ({ f, s }))).map(({ f, s }, i, arr) => { const cur = !s.done && arr.findIndex((x) => !x.s.done) === i; return (
                  <div key={s.id} className="relative"><span aria-hidden className={`absolute left-[-1.3rem] top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ${s.done ? "h-1.5 w-1.5 bg-emerald/70" : cur ? "h-3 w-3 border-2 border-violet bg-background shadow-[0_0_12px_var(--violet)]" : "h-2.5 w-2.5 border border-cyan/60 bg-background"}`} />
                    <div className={cur ? "ai-border" : ""}><div className={`ex-card ex-glass flex items-center gap-3 px-3.5 py-2.5 ${s.done ? "opacity-55" : ""}`} style={{ "--rail": cur ? "var(--violet)" : "var(--cyan)" } as CSSProperties}><span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full border ${s.done ? "border-emerald bg-emerald/20 text-emerald" : "border-white/30"}`}>{s.done && <Check size={13} />}</span><div className="min-w-0 flex-1"><p className={`text-sm ${s.done ? "line-through text-muted-foreground" : ""}`}>{s.title}</p><p className="text-[0.66rem] text-muted-foreground">{f.title}</p></div></div></div>
                  </div>); })}
              </div>
              <p className="mt-3 text-[0.7rem] text-amber">Aqui só existe "uma etapa atual". Fica difícil enxergar o que é paralelo, o que está atrasado e o que tem hora marcada.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function FrontCard({ f, now, open, onFlip, onToggle, onAdd, onMode }: { f: Front; now: number; open: boolean; onFlip: () => void; onToggle: (sid: string) => void; onAdd: (t: string) => void; onMode: (m: Front["mode"]) => void }) {
  const t = tone(f, now), left = f.subs.filter((s) => !s.done), done = f.subs.length - left.length, pct = f.subs.length ? Math.round((done / f.subs.length) * 100) : 0;
  const [txt, setTxt] = useState(""), first = left[0];
  return (
    <div className={t.kind === "late" || t.kind === "soon" ? "ai-border" : ""} data-testid="mock-frente">
      <div className={`ex-card ex-glass card-sheen ${t.kind === "done" ? "opacity-60" : ""}`} style={{ "--rail": t.c } as CSSProperties}>
        <button onClick={onFlip} aria-expanded={open} className="flex w-full items-center gap-3 px-3.5 py-3 text-left">
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5"><span className={`text-sm font-medium ${t.kind === "done" ? "line-through text-muted-foreground" : ""}`}>{f.title}</span>{t.chip && <span className="flex items-center gap-1 text-[0.68rem] font-semibold" style={{ color: t.c }}><AlarmClock size={11} />{t.chip}</span>}</p>
            <p className="mt-0.5 truncate text-[0.7rem] text-muted-foreground">{first ? `Próxima: ${first.title}` : "Tudo feito"} · {done}/{f.subs.length}</p>
            <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.max(pct, 3)}%`, background: `linear-gradient(90deg, var(--cyan), ${t.c})` }} /></span>
          </div>
          <ChevronDown size={16} className={`shrink-0 text-muted-foreground transition ${open ? "rotate-180" : ""}`} />
        </button>
        {open && (
          <div className="space-y-2 border-t border-white/10 px-3.5 pb-3 pt-2.5">
            <div className="flex items-center justify-between"><p className="mono-caps">Subtarefas</p>
              <div className="flex rounded-full border border-white/10 p-0.5 text-[0.62rem]" role="radiogroup" aria-label="Ordem das subtarefas"><button role="radio" aria-checked={f.mode === "par"} onClick={() => onMode("par")} className={`rounded-full px-2.5 py-0.5 ${f.mode === "par" ? "bg-cyan/15 text-cyan" : "text-muted-foreground"}`}>Ao mesmo tempo</button><button role="radio" aria-checked={f.mode === "seq"} onClick={() => onMode("seq")} className={`rounded-full px-2.5 py-0.5 ${f.mode === "seq" ? "bg-violet/20 text-violet" : "text-muted-foreground"}`}>Em ordem</button></div>
            </div>
            <ul className="space-y-1">
              {f.subs.map((s) => { const locked = f.mode === "seq" && !s.done && s.id !== first?.id; return (
                <li key={s.id}><button onClick={() => !locked && onToggle(s.id)} disabled={locked} className={`flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left text-sm transition ${locked ? "opacity-40" : "hover:bg-white/[0.05]"}`}>
                  <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border ${s.done ? "border-emerald bg-emerald/20 text-emerald" : f.mode === "seq" && s.id === first?.id ? "border-violet shadow-[0_0_10px_var(--violet)]" : "border-white/30"}`}>{s.done && <Check size={11} style={{ animation: "ex-tick .45s both" }} />}</span>
                  <span className={s.done ? "text-muted-foreground line-through" : ""}>{s.title}</span></button></li>); })}
            </ul>
            <form onSubmit={(e) => { e.preventDefault(); if (!txt.trim()) return; onAdd(txt.trim()); setTxt(""); }} className="flex gap-2"><input value={txt} onChange={(e) => setTxt(e.target.value)} placeholder="+ subtarefa" aria-label={`Nova subtarefa de ${f.title}`} className="min-w-0 flex-1 rounded-lg border border-white/10 bg-black/25 px-2.5 py-1.5 text-base outline-none focus:border-cyan/60 md:text-xs" /></form>
          </div>)}
      </div>
    </div>
  );
}
