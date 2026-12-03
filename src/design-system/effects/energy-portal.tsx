/* FX: EnergyPortalInteraction — card de portal: clique para abrir (anéis girando, linha de varredura, núcleo sincroniza).
 * Origem: Premium UI Lab (screenshot-match, commit e182327), futuristic-interactions.tsx. Lógica e tempos preservados; classes ds-. */
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Orbit, ScanLine } from "lucide-react";
import { useDs } from "../hooks/ds-provider";

export function EnergyPortalInteraction() {
  const [open, setOpen] = useState(false);
  const { motionEnabled } = useDs();

  return (
    <motion.button
      type="button"
      className={`ds-energy-portal ${open ? "ds-is-open" : ""}`}
      aria-label={open ? "Fechar portal de energia" : "Abrir portal de energia"}
      aria-pressed={open}
      onClick={() => setOpen((value) => !value)}
      whileTap={motionEnabled ? { scale: 0.98 } : { scale: 1 }}
    >
      <span className="ds-portal-grid" aria-hidden="true" />
      <span className="ds-portal-scan" aria-hidden="true" />
      <span className="ds-interaction-topline">
        <span className="ds-card-tag">QNTM // 01</span>
        <ScanLine size={14} />
      </span>
      <span className="ds-portal-display">
        <motion.span
          className="ds-portal-halo"
          aria-hidden="true"
          animate={{
            scale: open && motionEnabled ? 1.14 : 1,
            opacity: open ? 1 : 0.72,
          }}
          transition={{ duration: motionEnabled ? 0.45 : 0, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="ds-portal-ring ds-portal-ring-primary" />
          <span className="ds-portal-ring ds-portal-ring-secondary" />
          <span className="ds-portal-core">{open ? <Check /> : <Orbit />}</span>
        </motion.span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            className="ds-portal-copy"
            key={String(open)}
            initial={{
              opacity: 0,
              y: motionEnabled ? 7 : 0,
              filter: motionEnabled ? "blur(5px)" : "blur(0px)",
            }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: motionEnabled ? -5 : 0 }}
            transition={{ duration: motionEnabled ? 0.24 : 0 }}
          >
            <strong>{open ? "Núcleo sincronizado" : "Portal em espera"}</strong>
            <span>{open ? "Frequência estável · 98,4%" : "Uma nova camada aguarda"}</span>
          </motion.span>
        </AnimatePresence>
      </span>
      <span className="ds-interaction-footer">
        <span className="ds-interaction-status">
          <span className="ds-status-dot" />
          {open ? "CONEXÃO ATIVA" : "SISTEMA PRONTO"}
        </span>
        <span>{open ? "CLIQUE PARA FECHAR" : "CLIQUE PARA ABRIR"}</span>
      </span>
    </motion.button>
  );
}
