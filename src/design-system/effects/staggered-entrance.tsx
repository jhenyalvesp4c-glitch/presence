/* FX: StaggeredEntrance — filhos entram em sequência (staggerChildren 0,12 s, delayChildren 0,08 s; cada item sobe 18 px e aparece).
 * Origem: Premium UI Lab, overview.tsx (hero: variantes hidden/visible). Use <StaggerItem> em cada filho. */
import type { ReactNode } from "react";
import { motion } from "motion/react";

import { useDs } from "../hooks/ds-provider";

export function StaggeredEntrance({ children, className, replayKey = 0 }: { children: ReactNode; className?: string; replayKey?: number }) {
  const { motionEnabled } = useDs();
  return (
    <motion.div key={replayKey} className={className} initial="hidden" animate="visible" transition={{ staggerChildren: motionEnabled ? 0.12 : 0, delayChildren: motionEnabled ? 0.08 : 0 }}>
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: ReactNode; className?: string }) {
  const { motionEnabled } = useDs();
  const entry = { hidden: { opacity: motionEnabled ? 0 : 1, y: motionEnabled ? 18 : 0 }, visible: { opacity: 1, y: 0 } };
  return (
    <motion.div variants={entry} className={className} transition={{ duration: motionEnabled ? 0.8 : 0, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}
