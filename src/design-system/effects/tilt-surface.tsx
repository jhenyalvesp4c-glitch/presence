/* FX: TiltSurface — inclinação 3D que segue o ponteiro (springs 180/22) com luz do cursor.
 * Origem: Premium UI Lab (screenshot-match). Lógica, valores de movimento e timing preservados; classes com prefixo ds-. */
import { useEffect, type ReactNode, type PointerEvent } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

import { cn } from "@/lib/utils";
import { useDs } from "../hooks/ds-provider";

export function TiltSurface({
  children,
  className,
  enabled = true,
}: {
  children: ReactNode;
  className?: string;
  enabled?: boolean;
}) {
  const { motionEnabled } = useDs();
  const active = enabled && motionEnabled;
  const x = useMotionValue(0),
    y = useMotionValue(0);
  const rotateX = useSpring(x, { stiffness: 180, damping: 22 });
  const rotateY = useSpring(y, { stiffness: 180, damping: 22 });
  useEffect(() => {
    if (!active) {
      x.set(0);
      y.set(0);
    }
  }, [active, x, y]);
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (!active || event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set(-((event.clientY - rect.top) / rect.height - 0.5) * 10);
    y.set(((event.clientX - rect.left) / rect.width - 0.5) * 10);
    event.currentTarget.style.setProperty("--ds-cursor-x", `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty("--ds-cursor-y", `${event.clientY - rect.top}px`);
  };
  return (
    <motion.div
      className={cn("ds-tilt-surface", className)}
      onPointerMove={move}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      style={{
        rotateX: active ? rotateX : 0,
        rotateY: active ? rotateY : 0,
        transformPerspective: 800,
      }}
      whileHover={active ? { z: 8, y: -4 } : { z: 0, y: 0 }}
      transition={{ type: "spring", stiffness: 220, damping: 24 }}
    >
      {children}
    </motion.div>
  );
}
