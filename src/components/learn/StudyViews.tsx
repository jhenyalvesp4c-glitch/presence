/* Estudar: cola rápida (tudo que importa, por módulo) e flashcards (cartas que viram — FlipCard 017 + TiltSurface 012). */
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Check, ClipboardCopy, RotateCcw, X } from "lucide-react";
import { FlipCard } from "@/design-system/effects/flip-card";
import { TiltSurface } from "@/design-system/effects/tilt-surface";
import { allModules, moduleOf, type Lesson } from "@/lib/learn";

const tint = (v: string) => ({ "--glow": `var(--${v})` }) as React.CSSProperties;

export function CheatSheet({ lessons }: { lessons: Lesson[] }) {
  const groups = allModules(lessons).map((m) => ({ m, ls: lessons.filter((l) => l.module === m.id && (l.concepts.length || l.actions.length || l.cautions.length || l.glossary.length)) })).filter((g) => g.ls.length);
  const text = groups.map((g) => `# ${g.m.name}\n${g.ls.map((l) => `## ${l.title}\n${[...l.concepts.map((c) => `- ${c.title}: ${c.text}`), ...l.actions.map((a) => `- Fazer: ${a.text}`), ...l.cautions.map((c) => `- Cuidado: ${c}`), ...l.glossary.map((t) => `- ${t.term}: ${t.meaning}`)].join("\n")}`).join("\n\n")}`).join("\n\n");
  return (
    <div className="lc-view" data-testid="aprender-cola">
      <div className="flex items-center gap-2"><p className="mono-caps flex-1">Cola rápida</p>
        <button type="button" className="lc-ghost" onClick={() => { void navigator.clipboard.writeText(text).then(() => toast.success("Cola copiada")); }} disabled={!text}><ClipboardCopy size={13} /> Copiar</button></div>
      {!groups.length && <p className="text-xs text-muted-foreground">Salve aulas com ações, cuidados ou glossário para montar sua cola.</p>}
      {groups.map(({ m, ls }) => (
        <section key={m.id} className="lc-box" style={tint(m.color)}>
          <p className="mono-caps" style={{ color: "var(--glow)" }}>{m.name}</p>
          {ls.map((l) => (
            <div key={l.id}><p className="font-display text-sm">{l.title}</p>
              <ul>{l.concepts.map((c, i) => <li key={`k${i}`}><b>{c.title}:</b> {c.text}</li>)}{l.actions.map((a, i) => <li key={`a${i}`}><b>Fazer:</b> {a.text}</li>)}{l.cautions.map((c, i) => <li key={`c${i}`}><b>Cuidado:</b> {c}</li>)}{l.glossary.map((g) => <li key={g.term}><b>{g.term}:</b> {g.meaning}</li>)}</ul></div>
          ))}
        </section>
      ))}
    </div>
  );
}

type Card = { front: string; back: string; module: string; from: string };
const deckOf = (ls: Lesson[]): Card[] => ls.flatMap((l) => [
  ...l.glossary.map((g) => ({ front: `O que é “${g.term}”?`, back: g.meaning, module: l.module, from: l.title })),
  ...l.cautions.map((c) => ({ front: `Qual cuidado em “${l.title}”?`, back: c, module: l.module, from: l.title })),
  ...l.concepts.map((c) => ({ front: `“${l.title}”: ${c.title.replace(/[?.:]+$/, "")}?`, back: c.text, module: l.module, from: l.title })),
  ...l.steps.map((s, i) => ({ front: `“${l.title}”: qual é o passo ${i + 1}?`, back: `${s.title}. ${s.text}`, module: l.module, from: l.title })),
]);

export function Flashcards({ lessons }: { lessons: Lesson[] }) {
  const [deck, setDeck] = useState(() => shuffle(deckOf(lessons)).slice(0, 30));
  const [i, setI] = useState(0), [flip, setFlip] = useState(false), [known, setKnown] = useState(0), [again, setAgain] = useState<Card[]>([]);
  const total = useMemo(() => deck.length, [deck]);
  const card = deck[i];
  const next = (ok: boolean) => { if (ok) setKnown((n) => n + 1); else if (card) setAgain((a) => [...a, card]); setFlip(false); setI((n) => n + 1); };
  const restart = (cards: Card[]) => { setDeck(shuffle(cards)); setI(0); setKnown(0); setAgain([]); setFlip(false); };
  if (!total) return <div className="lc-view"><p className="mono-caps">Flashcards</p><p className="text-xs text-muted-foreground">Salve aulas com glossário, passos ou cuidados para gerar as cartas.</p></div>;
  return (
    <div className="lc-view" data-testid="aprender-cards">
      <div className="flex items-center gap-2"><p className="mono-caps flex-1">Flashcards · {Math.min(i + 1, total)}/{total}</p><span className="mono-caps">{known} sei</span></div>
      <div className="lc-meter" aria-hidden><span style={{ width: `${(i / total) * 100}%` }} /></div>
      {card ? (
        <>
          <TiltSurface className="lc-card-t">
            <div style={tint(moduleOf(card.module).color)} onClick={() => setFlip((f) => !f)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); setFlip((f) => !f); } }} aria-label="Virar carta">
              <FlipCard flipped={flip} className="lc-card" front={<div className="lc-card-in"><p className="mono-caps">{moduleOf(card.module).name}</p><p className="font-display text-lg">{card.front}</p><p className="text-[0.7rem] text-muted-foreground">Toque para virar</p></div>}
                back={<div className="lc-card-in"><p className="mono-caps">Resposta</p><p className="text-sm leading-relaxed">{card.back}</p><p className="text-[0.7rem] text-muted-foreground">{card.from}</p></div>} />
            </div>
          </TiltSurface>
          <div className="flex gap-2"><button type="button" className="lc-ghost" onClick={() => next(false)}><X size={13} /> Revisar de novo</button><button type="button" className="lc-new" onClick={() => next(true)}><Check size={13} /> Já sei</button></div>
        </>
      ) : (
        <div className="lc-box"><p className="font-display text-base">Rodada concluída: {known} de {total}</p>
          <div className="flex gap-2">{!!again.length && <button type="button" className="lc-new" onClick={() => restart(again)}><RotateCcw size={13} /> Revisar {again.length} difíc{again.length === 1 ? "il" : "eis"}</button>}<button type="button" className="lc-ghost" onClick={() => restart(deckOf(lessons).slice(0, 60))}>Nova rodada</button></div></div>
      )}
    </div>
  );
}
function shuffle<T>(l: T[]): T[] { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; } return a; }
