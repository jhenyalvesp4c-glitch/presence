/* FX: KineticText — tipografia cinética: cada palavra sobe e aparece em sequência (0,14 s entre palavras, 0,65 s, ease [0.22,1,0.36,1]).
 * Origem: Premium UI Lab, category-demos.tsx (MotionDemos → "Kinetic typography"). Troque `replayKey` para repetir a entrada. */
import { motion } from "motion/react";

import { useDs } from "../hooks/ds-provider";

export function KineticText({ text = "Make it move.", replayKey = 0, className = "ds-font-display text-3xl font-semibold" }: { text?: string; replayKey?: number; className?: string }) {
  const { motionEnabled } = useDs();
  return (
    <div key={replayKey} className="flex flex-wrap justify-center gap-x-2 overflow-hidden">
      {text.split(" ").map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          initial={{ opacity: 0, y: motionEnabled ? 35 : 0 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: motionEnabled ? index * 0.14 : 0, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className={className}
        >
          {word}
        </motion.span>
      ))}
    </div>
  );
}
