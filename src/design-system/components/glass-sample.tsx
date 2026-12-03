/* FX: GlassSample — superfície de vidro (blur 18px, reflexo, luz do cursor); `holographic` liga o espectro animado.
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { MoveUpRight, Sparkles } from "lucide-react";

import { TiltSurface } from "../effects/tilt-surface";

export function GlassSample({ holographic = false }: { holographic?: boolean }) {
  return (
    <TiltSurface className={`ds-glass-sample ${holographic ? "ds-hologram" : ""}`}>
      <div className="flex justify-between items-center">
        <label>RECEITA TOTAL</label>
        <Sparkles size={11} className="ds-text-primary" />
      </div>
      <strong>
        R$ 24.580<span className="text-xs ds-text-muted">,00</span>
      </strong>
      <div className="ds-trend">
        <MoveUpRight size={10} />
        12,8% <span className="ds-text-muted">vs. mês anterior</span>
      </div>
    </TiltSurface>
  );
}
