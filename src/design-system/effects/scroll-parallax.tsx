/* FX: ScrollParallax — o conteúdo desliza mais devagar que a página (y de 0 a `distance` px) conforme o bloco sai da tela.
 * Origem: Premium UI Lab, overview.tsx (hero: useScroll com offset ["start start","end start"] + useTransform [0,1]→[0,45]). Mesma técnica, extraída para um wrapper. */
import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "motion/react";

import { useDs } from "../hooks/ds-provider";

export function ScrollParallax({ children, distance = 45, className }: { children: ReactNode; distance?: number; className?: string }) {
  const { motionEnabled } = useDs();
  const host = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: host, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, distance]);
  return (
    <div ref={host} className={className}>
      <motion.div style={{ y: motionEnabled ? y : 0 }}>{children}</motion.div>
    </div>
  );
}
