/* FX: Reveal — entrada ao rolar (once, 10%, 700 ms, ease [0.22,1,0.36,1]).
 * Origem: Premium UI Lab (screenshot-match). Lógica, valores de movimento e timing preservados; classes com prefixo ds-. */
import { type ReactNode } from "react";
import { motion } from "motion/react";

import { useDs } from "../hooks/ds-provider";

export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const { motionEnabled } = useDs();
  const active = motionEnabled;
  return (
    <motion.div
      className={className}
      initial={{ opacity: active ? 0 : 1, y: active ? 28 : 0, rotateX: active ? 5 : 0 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: active ? 0.7 : 0,
        delay: active ? delay : 0,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}
