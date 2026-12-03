/* Prévias da galeria (glass, botões, motion, aurora, dashboard, perspective).
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Box, Check, Sparkles, Zap } from "lucide-react";
import { toast } from "sonner";

import { AmbientBackground } from "../effects/ambient-background";
import { MagneticButton } from "../effects/magnetic-button";
import { RippleButton } from "../effects/ripple-button";
import { GlassSample } from "./glass-sample";
import { MiniChart } from "./mini-chart";
import { PerspectiveTile } from "../effects/perspective-tile";
import { useDs } from "../hooks/ds-provider";

export function CollectionPreview({ id }: { id: string }) {
  const { motionEnabled } = useDs();
  const [activated, setActivated] = useState(false);
  switch (id) {
    case "glass":
      return (
        <>
          <GlassSample />
          <svg className="ds-sample-spark" viewBox="0 0 52 30">
            <path
              d="M0 25L8 20L14 23L22 12L28 15L36 7L43 11L52 0"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
            />
          </svg>
        </>
      );
    case "buttons":
      return (
        <div className="ds-preview-buttons">
          <MagneticButton onClick={() => toast.success("Novas possibilidades desbloqueadas")}>
            <Sparkles size={12} />
            Explorar possibilidades
            <ArrowRight size={12} />
          </MagneticButton>
          <RippleButton onClick={() => setActivated((value) => !value)}>
            {activated ? <Check size={12} /> : <Zap size={12} />}
            {activated ? "Interação ativada" : "Sinta a interação"}
          </RippleButton>
        </div>
      );
    case "motion":
      return (
        <>
          <div className="ds-orbit-lines">
            <span className="ds-orbit-satellite" />
          </div>
          <motion.div
            className="ds-motion-square"
            animate={motionEnabled ? { y: [0, -9, 0], rotate: [-12, 0, -12] } : { y: 0, rotate: 0 }}
            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          >
            <Box size={24} strokeWidth={1} />
          </motion.div>
          <span className="ds-preview-caption">motion in every detail.</span>
        </>
      );
    case "aurora":
      return (
        <>
          <AmbientBackground />
          <span className="ds-aurora-word">Beyond the surface.</span>
        </>
      );
    case "dashboard":
      return <MiniChart />;
    default:
      return <PerspectiveTile layers />;
  }
}
