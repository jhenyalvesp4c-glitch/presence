/* Demos Experimentais: escultura WebGL, superfície holográfica, camadas em perspectiva.
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { useState } from "react";
import { Pause, Play } from "lucide-react";

import { DsButton } from "../ds-button";
import { GlassSample } from "../glass-sample";
import { SculptureScene } from "../../effects/sculpture-scene";
import { PerspectiveTile } from "../../effects/perspective-tile";
import { TiltSurface } from "../../effects/tilt-surface";
import { DemoLabel } from "./demo-label";
import { useDs } from "../../hooks/ds-provider";

export function ExperimentalDemos() {
  const { motionEnabled } = useDs();
  const [rotating, setRotating] = useState(true);
  return (
    <>
      <DemoLabel title="Sculpture playground" tech="THREE.JS · WEBGL" />
      <div className="relative min-h-[390px] border-y border-[color:var(--ds-border)] ds-preview-grid">
        <SculptureScene enabled={motionEnabled && rotating} centered />
        <span className="ds-hero-tag">
          <span className="ds-status-dot" />
          REALTIME · INTERACTIVE
        </span>
      </div>
      <div className="ds-control-row mb-7">
        <span className="text-xs ds-text-muted">
          Torus knot · anéis orbitais · iluminação violeta e ciano
        </span>
        <DsButton variant="glass" size="sm" onClick={() => setRotating((value) => !value)}>
          {rotating ? <Pause /> : <Play />}
          {rotating ? "Pausar" : "Animar"}
        </DsButton>
      </div>
      <div className="ds-demo-grid">
        <div>
          <DemoLabel title="Holographic surface" tech="SPECTRUM · GLASS" />
          <div className="ds-demo-stage ds-preview-grid">
            <GlassSample holographic />
          </div>
        </div>
        <div>
          <DemoLabel title="Perspective layers" tech="DEPTH · POINTER" />
          <div className="ds-demo-stage ds-ambient-preview">
            <TiltSurface enabled={motionEnabled}>
              <PerspectiveTile />
            </TiltSurface>
          </div>
        </div>
      </div>
    </>
  );
}
