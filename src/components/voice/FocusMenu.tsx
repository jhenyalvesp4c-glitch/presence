/** Botão rápido do modo foco: o Orion para de FALAR os avisos (continuam na tela). Escolhe por quanto tempo. */
import { useEffect, useRef, useState } from "react";
import { BellOff, Volume2 } from "lucide-react";

import { setQuiet, useQuiet } from "@/lib/voice/quiet";

const OPTS: { label: string; v: number | "sempre" }[] = [{ label: "30 minutos", v: 30 }, { label: "1 hora", v: 60 }, { label: "2 horas", v: 120 }, { label: "Até eu desligar", v: "sempre" }];
export const quietLabel = (q: { forever: boolean; until: number }) => q.forever ? "Em silêncio até você desligar" : `Em silêncio até ${new Date(q.until).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}`;

export function FocusMenu({ className = "" }: { className?: string }) {
  const q = useQuiet(), [open, setOpen] = useState(false), ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", off); return () => document.removeEventListener("pointerdown", off);
  }, [open]);
  return (
    <div ref={ref} className={`relative ${className}`} data-testid="modo-foco">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={q.quiet ? "Modo foco ligado: o Orion não fala os avisos" : "Modo foco: silenciar a voz do Orion"} title={q.quiet ? quietLabel(q) : "Modo foco (silenciar a voz dos avisos)"} data-testid="modo-foco-botao"
        className={`grid h-9 w-9 place-items-center rounded-full border backdrop-blur transition ${q.quiet ? "border-amber/50 bg-amber/15 text-amber shadow-[0_0_18px_-4px_var(--amber)]" : "border-white/15 bg-background/70 text-muted-foreground hover:text-foreground"}`}>
        {q.quiet ? <BellOff size={15} /> : <Volume2 size={15} />}
      </button>
      {open && <div role="menu" className="absolute bottom-11 left-0 z-50 w-56 rounded-2xl border border-white/10 bg-[oklch(0.15_0.035_265/0.92)] p-1.5 shadow-[0_20px_60px_-20px_var(--violet)] backdrop-blur-xl" style={{ animation: "fin-rise .2s both" }}>
        <p className="mono-caps px-2.5 pb-1 pt-1.5 !text-[0.58rem]">{q.quiet ? quietLabel(q) : "Orion sem falar os avisos"}</p>
        {OPTS.map((o) => <button key={o.label} role="menuitem" type="button" onClick={() => { setQuiet(o.v); setOpen(false); }} className="block w-full rounded-xl px-2.5 py-1.5 text-left text-xs text-muted-foreground transition hover:bg-white/[0.06] hover:text-foreground">{o.label}</button>)}
        {q.quiet && <button role="menuitem" type="button" onClick={() => { setQuiet(0); setOpen(false); }} data-testid="modo-foco-desligar" className="mt-1 block w-full rounded-xl border-t border-white/10 px-2.5 py-1.5 text-left text-xs text-emerald transition hover:bg-emerald/10">Voltar a falar</button>}
      </div>}
    </div>);
}
