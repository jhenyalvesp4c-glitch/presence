/* FX: FloatingSquare — quadrado que flutua e gira (spring suave, y 0→-24→0, rotate -15→0→-15) sobre linhas de órbita com satélite.
 * Origem: Premium UI Lab, category-demos.tsx (MotionDemos → "Floating spring") + previews.tsx ("motion"). CSS: .ds-motion-square, .ds-orbit-lines, .ds-orbit-satellite. */
import { motion } from "motion/react";
import { Box } from "lucide-react";

import { useDs } from "../hooks/ds-provider";

export function FloatingSquare({ playing = true, duration = 4, distance = 24, satellite = false }: { playing?: boolean; duration?: number; distance?: number; satellite?: boolean }) {
  const { motionEnabled } = useDs();
  return (
    <>
      <div className="ds-orbit-lines">{satellite && <span className="ds-orbit-satellite" />}</div>
      <motion.div
        className="ds-motion-square"
        animate={playing && motionEnabled ? { y: [0, -distance, 0], rotate: [-15, 0, -15] } : { y: 0, rotate: 0 }}
        transition={{ duration, repeat: Infinity, ease: "easeInOut" }}
      >
        <Box size={25} />
      </motion.div>
    </>
  );
}
