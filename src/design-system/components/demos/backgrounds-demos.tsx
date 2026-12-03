/* Demos de Backgrounds: Aurora, Mesh gradient, Partículas, Luz que segue o cursor (com intensidade e movimento).
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { useState } from "react";
import { motion } from "motion/react";

import { Switch } from "@/components/ui/switch";
import { AmbientBackground } from "../../effects/ambient-background";
import { DemoLabel } from "./demo-label";
import { useDs } from "../../hooks/ds-provider";

export function BackgroundDemos() {
  const [opacity, setOpacity] = useState(100);
  const { motionEnabled, setMotionEnabled } = useDs();
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4 border-y border-[color:var(--ds-border)] py-4 mb-7">
        <div className="flex items-center gap-3">
          <label htmlFor="background-motion" className="text-xs">
            Movimento ambiente
          </label>
          <Switch
            id="background-motion"
            checked={motionEnabled}
            onCheckedChange={setMotionEnabled}
          />
        </div>
        <label className="flex gap-3 items-center text-xs">
          Intensidade
          <input
            aria-label="Intensidade da iluminação"
            type="range"
            min="20"
            max="100"
            value={opacity}
            onChange={(event) => setOpacity(Number(event.target.value))}
            className="ds-accent w-28"
          />
          <span className="ds-text-muted ds-font-mono text-[10px] w-9">{opacity}%</span>
        </label>
      </div>
      <div className="ds-demo-grid">
        {(
          [
            { id: "aurora", title: "Aurora", label: "Desenhado pela luz." },
            { id: "mesh", title: "Mesh gradient", label: "Cor em outra dimensão." },
            { id: "particles", title: "Partículas", label: "Um universo de detalhes." },
            { id: "cursor", title: "Cursor-following light", label: "A luz acompanha você." },
          ] as const
        ).map((item) => (
          <div key={item.id}>
            <DemoLabel title={item.title} tech="AMBIENT · LIVE" />
            <div className="ds-demo-stage ds-tall">
              <motion.div className="absolute inset-0" animate={{ opacity: opacity / 100 }}>
                <AmbientBackground variant={item.id} />
              </motion.div>
              <h3 className="relative z-10 text-xl pointer-events-none">{item.label}</h3>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
