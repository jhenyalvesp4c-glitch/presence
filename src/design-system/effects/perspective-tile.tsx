/* FX: PerspectiveTile — placa em perspectiva (rotateX 30 / rotateY -25 / rotateZ -12) com camadas atrás e flutuação (layer-float, 7 s).
 * Origem: Premium UI Lab, previews.tsx (default) e category-demos.tsx (ExperimentalDemos → "Perspective layers"). CSS: styles/three-d.css. */
import type { ReactNode } from "react";
import { Box } from "lucide-react";

export function PerspectiveTile({ layers = false, children }: { layers?: boolean; children?: ReactNode }) {
  return (
    <div className="ds-perspective-tile">
      {layers && (
        <>
          <span className="ds-perspective-layer" />
          <span className="ds-perspective-layer ds-second" />
        </>
      )}
      {children ?? <Box className="ds-text-primary" size={layers ? 30 : 35} strokeWidth={layers ? 1.2 : 1} />}
    </div>
  );
}
