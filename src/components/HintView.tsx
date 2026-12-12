/** Mostra o "Como fazer" de um passo organizado em blocos (O que fazer / Onde / Ligar / Mensagem…), sem mudar o texto salvo.
 *  Formato: linhas "Rótulo: texto"; itens com "- " ou "• " (os do tipo "Campo: valor" viram linhas de formulário); blocos ``` viram caixas com botão Copiar. */
import { copyText } from "@/lib/clipboard";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { AlertTriangle, Ban, Check, Copy, Lightbulb, ListChecks, MapPin, MessageSquare, Power, X } from "lucide-react";

const TONES: { re: RegExp; tone: string }[] = [
  { re: /^o que fazer/i, tone: "violet" }, { re: /^onde/i, tone: "cyan" }, { re: /^ligar \/ deixar/i, tone: "amber" }, { re: /^ligar/i, tone: "emerald" },
  { re: /^deixar de fora/i, tone: "pink" }, { re: /^(antes|regra de ouro|aten[cç][ãa]o|importante|cuidado)/i, tone: "amber" },
  { re: /^(mensagem|texto|resposta|pergunta|sem ia|com ia|quando|ent[ãa]o)/i, tone: "pink" }, { re: /^(campos|preencher|criar|configurar)/i, tone: "violet" },
];
const toneOf = (label: string) => TONES.find((t) => t.re.test(label))?.tone ?? "violet";
type Block = { label: string; tone: string; text: string; items: string[]; codes: { title: string; body: string }[] };

function parse(hint: string): Block[] | null {
  const out: Block[] = []; let cur: Block | null = null, any = false, fence: string[] | null = null, fenceTitle = "";
  const ensure = () => cur ?? (cur = out[out.push({ label: "", tone: "violet", text: "", items: [], codes: [] }) - 1]!);
  for (const raw of hint.split("\n")) {
    const line = raw.trim();
    if (line.startsWith("```")) {
      if (fence) { ensure().codes.push({ title: fenceTitle, body: fence.join("\n") }); fence = null; fenceTitle = ""; } else { fence = []; fenceTitle = line.slice(3).trim(); }
      continue;
    }
    if (fence) { fence.push(raw.replace(/\s+$/, "")); continue; }
    if (!line) continue;
    const bullet = /^[•\-]\s+/.test(line), m = !bullet ? line.match(/^([A-ZÀ-Ú][^:\n]{1,32}):\s*(.*)$/) : null;
    if (m) { any = true; const lab = m[1]!.replace(/\s*\(.*\)\s*$/, "").replace(/\s*\/\s*/g, " ou ").trim(); cur = { label: lab, tone: toneOf(m[1]!.trim()), text: m[2]!, items: [], codes: [] }; out.push(cur); continue; }
    if (bullet) { any = true; ensure().items.push(line.replace(/^[•\-]\s+/, "")); continue; }
    const c = ensure(); c.text = `${c.text} ${line}`.trim();
  }
  if (fence && cur) (cur as Block).codes.push({ title: fenceTitle, body: fence.join("\n") });
  return any || out.some((b) => b.codes.length) ? out : null;
}
/** [não verificado] / "a confirmar" vira uma pílula âmbar. */
const flag = (s: string): ReactNode[] => s.split(/(\[não verificado\]|\[a confirmar\])/gi).map((p, i) => /^\[(não verificado|a confirmar)\]$/i.test(p) ? <span key={i} className="mx-0.5 rounded-full border border-amber/40 bg-amber/10 px-1.5 py-px text-[0.6rem] text-amber">a confirmar</span> : <span key={i}>{p}</span>);
/** "A; B; C" com 2 ou mais itens vira lista. */
const split = (t: string) => { const parts = t.split(/;\s+/).map((x) => x.replace(/\.$/, "").trim()).filter(Boolean); return parts.length >= 2 ? parts : null; };
/** Chave liga/desliga (só visual): mostra se o passo pede para ATIVAR ou DESATIVAR algo. */
const ON_RE = /^(sempre |somente |apenas )?(ativad[oa]s?|ativo|ligad[oa]s?|habilitad[oa]s?|marcad[oa]s?)\b/i, OFF_RE = /^(sempre |somente |apenas )?(desativad[oa]s?|desligad[oa]s?|desabilitad[oa]s?|desmarcad[oa]s?|inativo)\b/i;
const ON_KEY = /^(ativar|ligar|habilitar|marcar|deixar (ativad|ligad|habilitad|marcad))/i, OFF_KEY = /^(desativar|desligar|desabilitar|desmarcar|deixar (desativad|desligad|desabilitad|desmarcad))/i;
const toggleOf = (k: string, v: string): boolean | null => OFF_RE.test(v) || OFF_KEY.test(k) ? false : ON_RE.test(v) || ON_KEY.test(k) ? true : null;
function Switch({ on }: { on: boolean }) {
  return (
    <span role="img" aria-label={on ? "Ativado" : "Desativado"} data-testid={on ? "chave-ativada" : "chave-desativada"} className={`relative inline-block h-[15px] w-[27px] shrink-0 rounded-full transition ${on ? "bg-gradient-to-r from-violet to-pink shadow-[0_0_12px_-2px_var(--violet)]" : "bg-white/12 ring-1 ring-white/15"}`}>
      <span className={`absolute top-[2px] h-[11px] w-[11px] rounded-full bg-white shadow transition-all ${on ? "left-[14px]" : "left-[2px] opacity-70"}`} />
    </span>);
}
const kv = (s: string) => { const m = s.match(/^([^:]{1,40}):\s+(.+)$/); return m ? { k: m[1]!, v: m[2]! } : null; };

function CodeBox({ code }: { code: { title: string; body: string } }) {
  const [done, setDone] = useState(false);
  const copy = () => { void copyText(code.body).then((ok) => { if (ok) { setDone(true); setTimeout(() => setDone(false), 1600); } }); };
  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-black/30" data-testid="como-fazer-texto">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-1"><span className="font-mono text-[0.58rem] uppercase tracking-[0.18em] text-muted-foreground">{code.title || "Texto"}</span>
        <button type="button" onClick={copy} aria-label={`Copiar ${code.title || "texto"}`} className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.65rem] text-violet transition hover:bg-violet/10">{done ? <><Check size={11} /> Copiado</> : <><Copy size={11} /> Copiar</>}</button></div>
      <pre className="whitespace-pre-wrap break-words px-3 py-2.5 font-sans text-xs leading-relaxed text-foreground/85">{code.body}</pre>
    </div>);
}

/** Resumo de um "Como fazer" para mostrar de relance, sem abrir: onde fica, quantos textos para copiar, quantas chaves liga/desliga, se há aviso. */
export function hintFacts(hint: string): { where: string | null; texts: number; toggles: number; warn: boolean; unverified: boolean } {
  const blocks = parse(hint) ?? [];
  const onde = blocks.find((b) => b.label === "Onde");
  const where = onde ? onde.text.replace(/\.$/, "").split(/\s*>\s*/).filter(Boolean).slice(-2).join(" › ") || null : null;
  const texts = blocks.reduce((n, b) => n + b.codes.length, 0);
  const toggles = blocks.reduce((n, b) => n + b.items.map(kv).filter((p) => p && toggleOf(p.k, p.v) !== null).length, 0);
  const warn = blocks.some((b) => b.tone === "amber" && /^(antes|regra de ouro|aten|importante|cuidado)/i.test(b.label));
  return { where, texts, toggles, warn, unverified: /\[(não verificado|a confirmar)\]/i.test(hint) };
}

type Kind = "what" | "where" | "list" | "warn" | "msg" | "fields" | "plain";
const kindOf = (b: Block): Kind => /^o que fazer/i.test(b.label) ? "what" : /^onde/i.test(b.label) ? "where" : /^(ligar|deixar de fora)/i.test(b.label) ? "list"
  : /^(antes|regra de ouro|aten|importante|cuidado)/i.test(b.label) ? "warn" : /^(mensagem|texto|resposta|pergunta|sem ia|com ia|quando|ent[ãa]o)/i.test(b.label) ? "msg" : /^(campos|preencher|criar|configurar)/i.test(b.label) ? "fields" : "plain";
const nodeIcon = (b: Block, k: Kind): ReactNode => k === "what" ? <Lightbulb size={10} /> : k === "where" ? <MapPin size={10} /> : k === "list" ? (/^deixar/i.test(b.label) ? <Ban size={10} /> : <Power size={10} />)
  : k === "warn" ? <AlertTriangle size={10} /> : k === "msg" ? <MessageSquare size={10} /> : <ListChecks size={10} />;

/** Marcações do passo a passo (quais campos já foram feitos), guardadas só nesta aba do navegador. */
const tickKey = (hint: string) => { let h = 0; for (let i = 0; i < hint.length; i++) h = (h * 31 + hint.charCodeAt(i)) | 0; return `como-fazer:${h}`; };
const loadTicks = (key: string): Set<string> => { try { return new Set(JSON.parse(sessionStorage.getItem(key) ?? "[]") as string[]); } catch { return new Set(); } };

/** Exemplo ("Ex.: …") em destaque, com botão de copiar. */
function Example({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  const copy = (e: React.MouseEvent) => { e.stopPropagation(); void copyText(text).then((ok) => { if (ok) { setDone(true); setTimeout(() => setDone(false), 1600); } }); };
  return (
    <span className="mt-1.5 flex items-start gap-2 rounded-lg border border-white/10 bg-black/30 py-1 pl-2 pr-1" data-testid="como-fazer-exemplo">
      <span className="mt-0.5 shrink-0 font-mono text-[0.52rem] uppercase tracking-[0.18em] text-muted-foreground">Ex.</span>
      <span className="min-w-0 flex-1 break-words text-[0.72rem] leading-snug text-foreground/90">{text}</span>
      <button type="button" onClick={copy} aria-label={`Copiar exemplo ${text}`} className="grid h-5 w-5 shrink-0 place-items-center rounded-full text-violet transition hover:bg-violet/15">{done ? <Check size={11} /> : <Copy size={11} />}</button>
    </span>);
}
/** Valor de um campo: o principal em destaque, notas entre parênteses mais discretas e o exemplo à parte. */
function Val({ v }: { v: string }) {
  // "(Ex.: …)" entre parênteses: o parêntese que abre fica no texto principal e o que fecha no exemplo, então separo com cuidado
  const m = v.match(/^(.*?)(\(\s*)?\bEx\.?:\s*(.*)$/is);
  let main = m ? m[1]!.trim() : v, ex: string | null = m ? m[3]!.trim() : null;
  if (m && m[2] && ex !== null) {
    let depth = 1, end = -1;
    for (let k = 0; k < ex.length; k++) { if (ex[k] === "(") depth++; else if (ex[k] === ")" && --depth === 0) { end = k; break; } }
    if (end >= 0) { const tail = ex.slice(end + 1).trim(); ex = ex.slice(0, end).trim(); if (tail) main = `${main} ${tail}`.trim(); }
  }
  if (ex !== null && !ex) ex = null;
  return (
    <>
      <span className="block break-words text-[0.8rem] leading-snug text-foreground">{main.split(/(\([^)]*\))/).filter(Boolean).map((x, i) => /^\(.*\)$/.test(x) ? <span key={i} className="text-[0.72rem] text-muted-foreground">{flag(x)}</span> : <span key={i}>{flag(x)}</span>)}</span>
      {ex && <Example text={ex} />}
    </>);
}

export function HintView({ hint, toggles = false }: { hint: string; toggles?: boolean }) {
  const blocks = parse(hint), key = tickKey(hint);
  const [ticks, setTicks] = useState<Set<string>>(() => loadTicks(key));
  useEffect(() => { setTicks(loadTicks(key)); }, [key]);
  const flip = (id: string) => setTicks((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); try { sessionStorage.setItem(key, JSON.stringify([...n])); } catch { /* sem armazenamento: só não lembra */ } return n; });
  if (!blocks) return <p className="whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">{flag(hint)}</p>;
  return (
    <div className="relative space-y-5 pl-7" data-testid="como-fazer">
      <span aria-hidden className="pointer-events-none absolute bottom-2 left-[9px] top-2 w-px bg-gradient-to-b from-violet/60 via-white/10 to-transparent" />
      {blocks.map((b, i) => {
        const kind = kindOf(b), trail = b.label === "Onde" && b.text.includes(" > ") ? b.text.replace(/\.$/, "").split(/\s*>\s*/) : null;
        const list = !trail && kind === "list" ? split(b.text) : null;
        const pairs = b.items.map(kv), allKv = b.items.length > 0 && pairs.every(Boolean), isDone = (k: number) => ticks.has(`${i}:${k}`), nDone = allKv ? pairs.filter((_, k) => isDone(k)).length : 0;
        const good = !/^deixar/i.test(b.label);
        return (
          <div key={i} className="relative space-y-2" style={{ "--glow": `var(--${b.tone})` } as CSSProperties}>
            <span aria-hidden className="absolute -left-7 -top-px grid h-[19px] w-[19px] place-items-center rounded-full border bg-background" style={{ color: "var(--glow)", borderColor: "color-mix(in oklab, var(--glow) 55%, transparent)", boxShadow: "0 0 12px -2px var(--glow)" }}>{nodeIcon(b, kind)}</span>
            {(b.label || allKv) && <p className="flex items-center justify-between gap-2 font-mono text-[0.62rem] uppercase tracking-[0.18em]" style={{ color: "var(--glow)" }}>
              <span>{b.label}</span>
              {allKv && <span className="flex items-center gap-1.5 normal-case tracking-normal" aria-label={`${nDone} de ${pairs.length} feitos`}><span aria-hidden className="h-[3px] w-10 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full transition-all duration-500" style={{ width: `${(nDone / pairs.length) * 100}%`, background: nDone === pairs.length ? "var(--emerald)" : "var(--glow)" }} /></span><span className="font-mono text-[0.6rem] tabular-nums text-muted-foreground">{nDone}/{pairs.length}</span></span>}
            </p>}
            {trail ? <p className="flex flex-wrap items-center gap-1.5">{trail.map((x, k) => <span key={k} className="flex items-center gap-1.5"><span className={`rounded-lg border px-2 py-1 text-xs ${k === trail.length - 1 ? "border-cyan/50 bg-cyan/15 font-medium text-foreground shadow-[0_0_14px_-6px_var(--cyan)]" : "border-white/10 bg-white/[0.05] text-foreground/80"}`}>{x}</span>{k < trail.length - 1 && <span className="text-muted-foreground">›</span>}</span>)}</p>
              : list ? <ul className="space-y-1.5">{list.map((x, k) => <li key={k} className="flex items-start gap-2 text-xs leading-relaxed text-foreground/85"><span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full" style={{ background: "color-mix(in oklab, var(--glow) 18%, transparent)", color: "var(--glow)" }}>{good ? <Check size={10} /> : <X size={10} />}</span><span>{flag(x)}</span></li>)}</ul>
              : b.text && (kind === "what" ? <p className="rounded-xl border-l-2 px-3 py-2 text-[0.82rem] leading-relaxed" style={{ borderColor: "var(--glow)", background: "color-mix(in oklab, var(--glow) 9%, transparent)" }}>{flag(b.text)}</p>
                : kind === "warn" ? <p className="flex items-start gap-2 rounded-xl border px-3 py-2 text-xs leading-relaxed" style={{ borderColor: "color-mix(in oklab, var(--glow) 32%, transparent)", background: "color-mix(in oklab, var(--glow) 8%, transparent)" }}><AlertTriangle size={13} className="mt-0.5 shrink-0" style={{ color: "var(--glow)" }} /><span>{flag(b.text)}</span></p>
                : <p className="text-xs leading-relaxed text-foreground/85">{flag(b.text)}</p>)}
            {b.items.length > 0 && (allKv
              ? <ul className="space-y-1.5" data-testid="como-fazer-campos">{pairs.map((p, k) => { const sw = toggles ? toggleOf(p!.k, p!.v) : null, ok = isDone(k); return (
                <li key={k} onClick={() => flip(`${i}:${k}`)} className={`group/campo flex cursor-pointer items-start gap-2.5 rounded-xl border px-2.5 py-2 transition duration-300 ${ok ? "border-emerald/25 bg-emerald/[0.05]" : "border-white/[0.08] bg-white/[0.025] hover:border-white/20 hover:bg-white/[0.045]"}`}>
                  <button type="button" role="checkbox" aria-checked={ok} aria-label={`${ok ? "Desmarcar" : "Marcar"} ${p!.k}`} onClick={(e) => { e.stopPropagation(); flip(`${i}:${k}`); }} className={`mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border transition duration-300 active:scale-90 ${ok ? "border-emerald bg-emerald/25 text-emerald shadow-[0_0_12px_-2px_var(--emerald)]" : "border-white/25 text-transparent group-hover/campo:border-violet/60"}`}><Check size={11} /></button>
                  <span className={`min-w-0 flex-1 transition ${ok ? "opacity-55" : ""}`}>
                    <span className="mb-0.5 block font-mono text-[0.56rem] uppercase tracking-[0.16em] text-muted-foreground">{p!.k}</span>
                    <span className="flex items-start gap-2">{sw !== null && <span className="mt-0.5"><Switch on={sw} /></span>}<span className="min-w-0 flex-1"><Val v={p!.v} /></span></span>
                  </span>
                </li>); })}</ul>
              : <ul className="space-y-1.5">{b.items.map((x, k) => <li key={k} className="flex items-start gap-2 text-xs leading-relaxed text-foreground/85"><span aria-hidden className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full" style={{ background: "var(--glow)" }} /><span>{flag(x)}</span></li>)}</ul>)}
            {b.codes.map((c, k) => <CodeBox key={k} code={c} />)}
          </div>);
      })}
    </div>);
}
