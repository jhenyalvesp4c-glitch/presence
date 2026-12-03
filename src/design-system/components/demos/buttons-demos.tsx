/* Demos de Botões: Magnetic, Ripple, estados de carregamento, Glow & toggle.
 * Origem: Premium UI Lab, category-demos.tsx (ButtonsDemos). */
import { useState } from "react";
import { ArrowRight, Sparkles, Zap } from "lucide-react";
import { toast } from "sonner";

import { GlowToggleButton } from "../../effects/glow-toggle-button";
import { LoadingButton } from "../../effects/loading-button";
import { MagneticButton } from "../../effects/magnetic-button";
import { RippleButton } from "../../effects/ripple-button";
import { DemoLabel } from "./demo-label";

export function ButtonsDemos() {
  const [count, setCount] = useState(0);
  return (
    <div className="ds-demo-grid">
      <div>
        <DemoLabel title="Magnetic button" tech="SPRING · POINTER" />
        <div className="ds-demo-stage ds-preview-grid">
          <div className="flex flex-col items-center gap-6">
            <MagneticButton onClick={() => setCount((value) => value + 1)}>
              <Sparkles />
              Explorar possibilidades
              <ArrowRight />
            </MagneticButton>
            <span className="ds-eyebrow !text-[8px]" aria-live="polite">
              {String(count).padStart(2, "0")} INTERAÇÕES
            </span>
          </div>
        </div>
      </div>
      <div>
        <DemoLabel title="Ripple effect" tech="CLICK · FEEDBACK" />
        <div className="ds-demo-stage ds-ambient-preview">
          <RippleButton onClick={() => toast("Uma pequena onda. Uma grande diferença.", { icon: <Zap size={15} /> })}>
            <Zap />
            Sinta a interação
          </RippleButton>
        </div>
      </div>
      <div>
        <DemoLabel title="Estados de carregamento" tech="ASYNC · TRANSITION" />
        <div className="ds-demo-stage ds-preview-grid">
          <LoadingButton onDone={() => toast.success("Publicação de demonstração concluída")} />
        </div>
      </div>
      <div>
        <DemoLabel title="Glow & toggle" tech="LIGHT · STATE" />
        <div className="ds-demo-stage ds-ambient-preview">
          <GlowToggleButton />
        </div>
      </div>
    </div>
  );
}
