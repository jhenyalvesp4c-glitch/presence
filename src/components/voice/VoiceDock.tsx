import { useShownPath } from "@/lib/shown-path";
import { useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Mic } from "lucide-react";
import type { Panel } from "@/lib/voice/agent";

import { HudPanel } from "@/components/voice/HudPanel";
import { VoicePanel } from "@/components/voice/VoicePanel";
import { WhatsChat } from "@/components/voice/WhatsChat";
import { FocusMenu } from "@/components/voice/FocusMenu";
import { useVoice, type Phase } from "@/lib/voice/use-voice";

const LABEL: Record<Phase, string> = { idle: "Pronta", listening: "Ouvindo…", thinking: "Pensando…", speaking: "Falando…" };
const COLOR: Record<Phase, string> = { idle: "var(--violet)", listening: "var(--emerald)", thinking: "var(--amber, oklch(0.8 0.15 75))", speaking: "var(--cyan)" };

function Bars({ on, color }: { on: boolean; color: string }) {
  return (
    <span className="flex h-8 w-12 shrink-0 items-center justify-center gap-[3px]" aria-hidden>
      {Array.from({ length: 7 }).map((_, i) => (
        <span key={i} className="w-[3px] rounded-full" style={{ background: color, height: on ? `${35 + ((i * 41) % 60)}%` : "18%", boxShadow: on ? `0 0 8px ${color}` : "none", transition: "height .3s", animation: on ? `orion-wave .8s ease-in-out ${(i % 4) * 0.12}s infinite alternate` : "none" }} />
      ))}
    </span>
  );
}

const SUBTITLE_LABEL: Record<Phase, string> = { idle: "Toque para falar", listening: "Ouvindo…", thinking: "Pensando…", speaking: "Falando…" };

/** Mini esfera viva: muda de forma conforme ouve, pensa e fala. */
function MiniOrb({ phase, onClick }: { phase: Phase; onClick: () => void }) {
  const c = COLOR[phase];
  return (
    <button onClick={onClick} aria-label={phase === "idle" ? "Falar com o Orion" : "Parar ou interromper"} data-testid={phase === "idle" ? "voz-abrir" : "voz-esfera"}
      className="group relative grid h-16 w-16 max-md:h-[3.25rem] max-md:w-[3.25rem] place-items-center rounded-full outline-none transition hover:scale-105 focus-visible:ring-2 focus-visible:ring-cyan">
      <span className="absolute inset-0 rounded-full blur-xl transition-colors duration-700" style={{ background: `color-mix(in oklab, ${c} 45%, transparent)`, opacity: phase === "idle" ? 0.45 : 0.9 }} />
      {phase !== "idle" && <span className="absolute inset-0 animate-ping rounded-full" style={{ border: `1.5px solid ${c}`, animationDuration: phase === "listening" ? "1.8s" : phase === "speaking" ? "0.9s" : "2.6s" }} />}
      <span className="absolute inset-1.5 rounded-full border border-dashed opacity-70" style={{ borderColor: c, animation: `spin ${phase === "thinking" ? 1.1 : 12}s linear infinite` }} />
      <span className="relative grid h-11 w-11 max-md:h-9 max-md:w-9 place-items-center rounded-full shadow-[inset_0_0_14px_rgba(255,255,255,.25)] transition-all duration-500"
        style={{ background: `radial-gradient(circle at 35% 30%, ${c}, color-mix(in oklab, var(--violet) 70%, black))`, boxShadow: `0 0 26px -2px ${c}`, transform: phase === "speaking" ? "scale(1.12)" : phase === "listening" ? "scale(.94)" : "scale(1)" }}>
        {phase === "idle" || phase === "listening" ? <Mic size={18} className="text-white/90" /> : phase === "thinking" ? <span className="h-3 w-3 animate-pulse rounded-full bg-white/90" /> : <Bars on color="rgba(255,255,255,.95)" />}
      </span>
    </button>
  );
}

/** Esfera do assistente de voz nas outras páginas, legenda curta do que ela diz, avisos e painel com o que ela mostra. */
export function VoiceDock() {
  const v = useVoice();
  const router = useRouter();
  const path = useShownPath();
  const go = (href: string) => router.history.push(href);
  const onHome = path === "/assistente";
  // o painel de cartões sai com animação quando a voz o fecha (ex.: "obrigada")
  const [shown, setShown] = useState<Panel | null>(null), [leaving, setLeaving] = useState(false);
  useEffect(() => {
    if (v.panel) { setShown(v.panel); setLeaving(false); return; }
    if (!shown) return;
    setLeaving(true);
    const t = setTimeout(() => { setShown(null); setLeaving(false); }, 480);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.panel]);

  return (
    <>
      {!onHome && (
        <div className="fixed bottom-4 left-4 z-40 flex max-w-[min(86vw,22rem)] flex-col items-start gap-2 lift-b sm:bottom-5 sm:left-5" data-testid="voz-dock">
          {v.active && v.note && (
            <div className="space-y-1.5 animate-rise">
              {v.note && <p className="rounded-xl border border-amber/40 bg-amber/10 px-3 py-1.5 text-[0.72rem] leading-snug text-amber" role="alert" data-testid="voz-aviso">{v.note}</p>}
            </div>
          )}
          <div className="flex items-center gap-2">
            <MiniOrb phase={v.phase} onClick={v.toggle} />
            <FocusMenu />
            {v.active && <span className="mono-caps rounded-full border border-border bg-background/80 px-3 py-1 !text-[0.62rem] backdrop-blur" style={{ color: COLOR[v.phase] }} data-testid="voz-fase">{v.phase === "thinking" && v.status ? v.status : SUBTITLE_LABEL[v.phase]}</span>}
          </div>
        </div>
      )}
      {onHome && <FocusMenu className="fixed bottom-4 left-4 z-40 sm:bottom-5 sm:left-5" />}
      {onHome && v.active && v.note && (
        <p className="fixed bottom-4 left-1/2 z-40 w-[min(92vw,34rem)] -translate-x-1/2 rounded-xl border border-amber/40 bg-background/90 px-3 py-2 text-center text-[0.75rem] leading-snug text-amber backdrop-blur" role="alert" data-testid="voz-aviso">{v.note}</p>
      )}

      {shown && (shown.chat ? <WhatsChat panel={shown} onClose={v.closePanel} /> : shown.confirmar ? <VoicePanel panel={shown} onClose={v.closePanel} onOpen={go} /> : <HudPanel panel={shown} leaving={leaving} onClose={v.closePanel} onOpen={go} />)}
    </>
  );
}
