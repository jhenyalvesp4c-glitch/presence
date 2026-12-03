/* FX: MagneticButton — botão atraído pelo ponteiro (18% da distância, springs 240/18).
 * Origem: Premium UI Lab (screenshot-match). Lógica, valores de movimento e timing preservados; classes com prefixo ds-. */
import { useEffect } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

import { cn } from "@/lib/utils";
import { DsButton, type DsButtonProps } from "../components/ds-button";
import { useDs } from "../hooks/ds-provider";

export function MagneticButton({ children, className, ...props }: DsButtonProps) {
  const { motionEnabled } = useDs();
  const x = useMotionValue(0),
    y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 240, damping: 18 }),
    springY = useSpring(y, { stiffness: 240, damping: 18 });
  useEffect(() => {
    if (!motionEnabled) {
      x.set(0);
      y.set(0);
    }
  }, [motionEnabled, x, y]);
  return (
    <motion.div
      className="ds-magnetic-host"
      style={{ x: motionEnabled ? springX : 0, y: motionEnabled ? springY : 0 }}
      onMouseMove={(event) => {
        if (!motionEnabled || props.disabled) return;
        const rect = event.currentTarget.getBoundingClientRect();
        x.set((event.clientX - rect.left - rect.width / 2) * 0.18);
        y.set((event.clientY - rect.top - rect.height / 2) * 0.18);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      <DsButton variant="neon" className={cn("ds-magnetic-button", className)} {...props}>
        {children}
      </DsButton>
    </motion.div>
  );
}
