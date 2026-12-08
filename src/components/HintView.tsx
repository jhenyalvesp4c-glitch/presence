/** Mostra o "Como fazer" de um passo organizado em blocos (O que fazer / Onde / Ligar / Deixar de fora), sem mudar o texto salvo. */
import type { ReactNode } from "react";

const LABELS: { re: RegExp; label: string; tone: string }[] = [
  { re: /^o que fazer/i, label: "O que fazer", tone: "violet" },
  { re: /^onde/i, label: "Onde", tone: "cyan" },
  { re: /^ligar \/ deixar de fora/i, label: "Ligar ou deixar de fora", tone: "amber" },
  { re: /^ligar/i, label: "Ligar", tone: "emerald" },
  { re: /^deixar de fora/i, label: "Deixar de fora", tone: "pink" },
  { re: /^antes/i, label: "Antes", tone: "violet" },
  { re: /^regra de ouro/i, label: "Regra de ouro", tone: "amber" },
];
type Block = { label: string; tone: string; text: string; items: string[] };

function parse(hint: string): Block[] | null {
  const out: Block[] = []; let cur: Block | null = null, any = false;
  for (const raw of hint.split("\n")) {
    const line = raw.trim(); if (!line) continue;
    const m = line.match(/^([^:]{2,40}):\s*(.*)$/), def = m ? LABELS.find((l) => l.re.test(m[1]!.trim())) : undefined;
    if (def && m) { any = true; cur = { label: def.label, tone: def.tone, text: m[2]!, items: [] }; out.push(cur); continue; }
    if (/^[•\-]\s*/.test(line) && cur) { cur.items.push(line.replace(/^[•\-]\s*/, "")); continue; }
    if (cur) { cur.text = `${cur.text} ${line}`.trim(); continue; }
    cur = { label: "", tone: "cyan", text: line, items: [] }; out.push(cur);
  }
  return any ? out : null;
}
/** [não verificado] vira uma pílula âmbar. */
const flag = (s: string): ReactNode[] => s.split(/(\[não verificado\])/gi).map((p, i) => /^\[não verificado\]$/i.test(p) ? <span key={i} className="mx-0.5 rounded-full border border-amber/40 bg-amber/10 px-1.5 py-px text-[0.6rem] text-amber">a confirmar</span> : <span key={i}>{p}</span>);
/** "A; B; C" com 2 ou mais itens vira lista. */
const split = (t: string) => { const parts = t.split(/;\s+/).map((x) => x.replace(/\.$/, "").trim()).filter(Boolean); return parts.length >= 2 ? parts : null; };

export function HintView({ hint }: { hint: string }) {
  const blocks = parse(hint);
  if (!blocks) return <p className="whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground">{flag(hint)}</p>;
  return (
    <div className="space-y-3" data-testid="como-fazer">
      {blocks.map((b, i) => { const list = b.label === "Ligar" || b.label.startsWith("Deixar") || b.label.startsWith("Ligar ") ? split(b.text) : null, trail = b.label === "Onde" && b.text.includes(" > ") ? b.text.replace(/\.$/, "").split(/\s*>\s*/) : null; return (
        <div key={i} className="space-y-1.5" style={{ "--glow": `var(--${b.tone})` } as React.CSSProperties}>
          {b.label && <p className="flex items-center gap-1.5 font-mono text-[0.6rem] uppercase tracking-[0.18em]" style={{ color: "var(--glow)" }}><span className="h-1 w-1 rounded-full" style={{ background: "var(--glow)", boxShadow: "0 0 8px var(--glow)" }} />{b.label}</p>}
          {trail ? <p className="flex flex-wrap items-center gap-1 text-xs">{trail.map((t, k) => <span key={k} className="flex items-center gap-1"><span className="rounded-md bg-white/[0.06] px-1.5 py-0.5 text-foreground/90">{t}</span>{k < trail.length - 1 && <span className="text-muted-foreground/50">›</span>}</span>)}</p>
            : list ? <ul className="space-y-1">{list.map((x, k) => <li key={k} className="flex gap-2 text-xs leading-relaxed text-foreground/80"><span aria-hidden className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full opacity-70" style={{ background: "var(--glow)" }} /><span>{flag(x)}</span></li>)}</ul>
            : b.text && <p className="text-xs leading-relaxed text-foreground/80">{flag(b.text)}</p>}
          {b.items.length > 0 && <ul className="space-y-1">{b.items.map((x, k) => <li key={k} className="flex gap-2 text-xs leading-relaxed text-foreground/80"><span aria-hidden className="mt-[0.45rem] h-1 w-1 shrink-0 rounded-full opacity-70" style={{ background: "var(--glow)" }} /><span>{flag(x)}</span></li>)}</ul>}
        </div>); })}
    </div>);
}
