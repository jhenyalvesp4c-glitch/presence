/* FX: StateTransition — troca de conteúdo com escala (0,8→1→1,1) e fade, via AnimatePresence mode="wait".
 * Origem: Premium UI Lab, category-demos.tsx (MotionDemos → "Transições entre estados"). */
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";

import { useDs } from "../hooks/ds-provider";

export function StateTransition({ state, children, className = "ds-glass-sample text-center" }: { state: boolean; children: ReactNode; className?: string }) {
  const { motionEnabled } = useDs();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={String(state)}
        initial={{ opacity: 0, scale: motionEnabled ? 0.8 : 1 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: motionEnabled ? 1.1 : 1 }}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
