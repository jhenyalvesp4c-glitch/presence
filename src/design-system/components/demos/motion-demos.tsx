/* Demos de Motion: Floating spring, Kinetic typography, Animated counter, Transições entre estados.
 * Origem: Premium UI Lab, category-demos.tsx (MotionDemos). Controles de duração e reprodução preservados. */
import { useState } from "react";
import { Check, Pause, Play, RotateCcw, Sparkles } from "lucide-react";

import { Switch } from "@/components/ui/switch";
import { useAnimatedCounter } from "../../effects/animated-counter";
import { FloatingSquare } from "../../effects/floating-square";
import { KineticText } from "../../effects/kinetic-text";
import { StateTransition } from "../../effects/state-transition";
import { DsButton } from "../ds-button";
import { DemoLabel } from "./demo-label";

export function MotionDemos() {
  const [playing, setPlaying] = useState(true),
    [speed, setSpeed] = useState(4),
    [kinetic, setKinetic] = useState(0),
    [countRun, setCountRun] = useState(0),
    [state, setState] = useState(false);
  const count = useAnimatedCounter(1284, countRun);
  return (
    <div className="ds-demo-grid">
      <div>
        <DemoLabel title="Floating spring" tech="FLOAT · EASING" />
        <div className="ds-demo-stage ds-preview-grid">
          <FloatingSquare playing={playing} duration={speed} />
        </div>
        <div className="ds-control-row">
          <DsButton size="sm" variant="glass" onClick={() => setPlaying((value) => !value)}>
            {playing ? <Pause /> : <Play />}
            {playing ? "Pausar" : "Reproduzir"}
          </DsButton>
          <label className="flex items-center gap-3 ds-text-muted text-[10px]">
            Duração
            <input aria-label="Duração da animação" type="range" min="1" max="8" step=".5" value={speed} onChange={(event) => setSpeed(Number(event.target.value))} className="ds-accent w-24" />
            <span className="ds-font-mono text-[9px] w-7">{speed}s</span>
          </label>
        </div>
      </div>
      <div>
        <DemoLabel title="Kinetic typography" tech="STAGGER · REVEAL" />
        <div className="ds-demo-stage ds-ambient-preview">
          <KineticText replayKey={kinetic} />
        </div>
        <div className="ds-control-row">
          <span className="text-xs ds-text-muted">Entradas em sequência</span>
          <DsButton variant="glass" size="sm" onClick={() => setKinetic((value) => value + 1)}>
            <RotateCcw />
            Repetir
          </DsButton>
        </div>
      </div>
      <div>
        <DemoLabel title="Animated counter" tech="VALUE · INTERPOLATION" />
        <div className="ds-demo-stage ds-preview-grid">
          <div className="text-center">
            <span className="ds-eyebrow ds-text-primary">USUÁRIOS ATIVOS</span>
            <div className="text-5xl ds-font-display font-semibold my-5" aria-live="polite">
              {count.toLocaleString("pt-BR")}
            </div>
            <DsButton variant="glass" size="sm" onClick={() => setCountRun((value) => value + 1)}>
              <Play />
              Iniciar contador
            </DsButton>
          </div>
        </div>
      </div>
      <div>
        <DemoLabel title="Transições entre estados" tech="PRESENCE · LAYOUT" />
        <div className="ds-demo-stage ds-ambient-preview">
          <div className="flex flex-col gap-7 items-center">
            <StateTransition state={state}>
              <span className={`ds-stat-icon mx-auto ${state ? "!text-[var(--ds-emerald)]" : "!text-[var(--ds-violet)]"}`}>{state ? <Check /> : <Sparkles />}</span>
              <h3 className="text-sm mt-4">{state ? "Tudo em sincronia." : "Ideias em movimento."}</h3>
            </StateTransition>
            <div className="flex items-center gap-3">
              <label htmlFor="ds-motion-state" className="text-xs ds-text-muted">
                Estado ativo
              </label>
              <Switch id="ds-motion-state" checked={state} onCheckedChange={setState} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
