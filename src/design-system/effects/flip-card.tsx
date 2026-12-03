/* FX: FlipCard — troca de face com rotação 3D (rotateY ±70°, 0,3 s) usando AnimatePresence. Sem movimento, só troca o conteúdo.
 * Origem: Premium UI Lab, category-demos.tsx (CardsDemos → "Camadas & estados"). */
import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";

import { useDs } from "../hooks/ds-provider";

export function FlipCard({ flipped, front, back, className = "ds-glass-sample" }: { flipped: boolean; front: ReactNode; back: ReactNode; className?: string }) {
  const { motionEnabled } = useDs();
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={String(flipped)}
        initial={{ rotateY: motionEnabled ? -70 : 0, opacity: 0 }}
        animate={{ rotateY: 0, opacity: 1 }}
        exit={{ rotateY: motionEnabled ? 70 : 0, opacity: 0 }}
        transition={{ duration: 0.3 }}
        className={className}
      >
        {flipped ? back : front}
      </motion.div>
    </AnimatePresence>
  );
}
