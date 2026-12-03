/* FX: useAnimatedCounter — contador animado: interpola de 0 até `to` em 1,8 s (easeOut); sem movimento, vai direto ao valor.
 * Origem: Premium UI Lab, category-demos.tsx (MotionDemos → "Animated counter"). Aumente `run` para disparar de novo. */
import { useEffect, useState } from "react";
import { animate } from "motion/react";

import { useDs } from "../hooks/ds-provider";

export function useAnimatedCounter(to = 1284, run = 0, duration = 1.8): number {
  const { motionEnabled } = useDs();
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (run === 0) return;
    const controller = animate(0, to, { duration: motionEnabled ? duration : 0, onUpdate: (v) => setValue(Math.round(v)), ease: "easeOut" });
    return () => controller.stop();
  }, [run, motionEnabled, to, duration]);
  return value;
}
