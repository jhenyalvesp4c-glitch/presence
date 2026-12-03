/* FX: PageTransition — a cada troca de `routeKey`, o conteúdo entra com fade e subida de 12 px (0,45 s, ease [0.22,1,0.36,1]).
 * Origem: Premium UI Lab, lab-shell.tsx (motion.div key={pathname} ... className="page-transition"). */
import type { ReactNode } from "react";
import { motion } from "motion/react";

import { useDs } from "../hooks/ds-provider";

export function PageTransition({ routeKey, children, className }: { routeKey: string; children: ReactNode; className?: string }) {
  const { motionEnabled } = useDs();
  return (
    <motion.div
      key={routeKey}
      className={className}
      initial={{ opacity: motionEnabled ? 0 : 1, y: motionEnabled ? 12 : 0 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: motionEnabled ? 0.45 : 0, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
