/* Demos de Cards: Glass surface, Iluminação dinâmica, Borda viva, Camadas & estados (flip).
 * Origem: Premium UI Lab, category-demos.tsx (CardsDemos). Usa as peças extraídas (EdgeCard, FlipCard…). */
import { useState } from "react";
import { Box, Layers3, RotateCcw, Zap } from "lucide-react";

import { EdgeCard } from "../../effects/edge-card";
import { FlipCard } from "../../effects/flip-card";
import { PointerSurface } from "../../effects/pointer-surface";
import { TiltSurface } from "../../effects/tilt-surface";
import { useDs } from "../../hooks/ds-provider";
import { DsButton } from "../ds-button";
import { GlassSample } from "../glass-sample";
import { DemoLabel } from "./demo-label";

export function CardsDemos() {
  const [flipped, setFlipped] = useState(false);
  const { motionEnabled } = useDs();
  return (
    <div className="ds-demo-grid">
      <div>
        <DemoLabel title="Glass surface" tech="BACKDROP · TILT" />
        <div className="ds-demo-stage ds-ambient-preview">
          <GlassSample />
        </div>
      </div>
      <div>
        <DemoLabel title="Iluminação dinâmica" tech="CURSOR · LIGHT" />
        <PointerSurface className="ds-demo-stage ds-preview-grid">
          <TiltSurface enabled={motionEnabled} className="ds-glass-sample">
            <Layers3 className="ds-text-primary mb-4" size={22} />
            <h3 className="text-sm">Uma nova perspectiva.</h3>
            <p className="text-[10px] mt-2 ds-text-muted">Precisão em cada camada.</p>
          </TiltSurface>
        </PointerSurface>
      </div>
      <div>
        <DemoLabel title="Borda viva" tech="GRADIENT · ROTATION" />
        <div className="ds-demo-stage ds-preview-grid">
          <EdgeCard>
            <Zap className="ds-text-primary mb-3" size={23} />
            <h3 className="text-sm">Energia em movimento.</h3>
            <span className="ds-card-tag mt-4 inline-block">LIVE SURFACE</span>
          </EdgeCard>
        </div>
      </div>
      <div>
        <DemoLabel title="Camadas & estados" tech="PERSPECTIVE · FLIP" />
        <div className="ds-demo-stage ds-ambient-preview">
          <div className="flex flex-col items-center gap-5">
            <FlipCard
              flipped={flipped}
              front={<FlipFace tag="FRONT" title="Além da superfície." text="Design que revela possibilidades." />}
              back={<FlipFace tag="BACK" title="Outra dimensão." text="Novas ideias em cada camada." />}
            />
            <DsButton variant="glass" size="sm" onClick={() => setFlipped((value) => !value)}>
              <RotateCcw size={13} />
              Virar card
            </DsButton>
          </div>
        </div>
      </div>
    </div>
  );
}

function FlipFace({ tag, title, text }: { tag: string; title: string; text: string }) {
  return (
    <>
      <div className="flex justify-between">
        <span className="ds-card-tag">{tag}</span>
        <Box className="ds-text-violet" size={17} />
      </div>
      <h3 className="text-base mt-4">{title}</h3>
      <p className="text-[9px] ds-text-muted mt-2">{text}</p>
    </>
  );
}
