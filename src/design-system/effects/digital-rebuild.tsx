/* FX: DigitalRebuildInteraction — card que se fragmenta em partículas e se reconstrói em outra forma ao clicar.
 * Origem: Premium UI Lab (screenshot-match, commit e182327), futuristic-interactions.tsx. Lógica e tempos preservados; classes ds-. */
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Binary, RotateCcw } from "lucide-react";
import { useDs } from "../hooks/ds-provider";

type RebuildPhase = "idle" | "out" | "in";

const fragments = Array.from({ length: 22 }, (_, index) => ({
  id: index,
  left: 8 + ((index * 37) % 84),
  top: 12 + ((index * 53) % 72),
  x: ((index * 47) % 110) - 55,
  y: ((index * 31) % 90) - 45,
}));

export function DigitalRebuildInteraction() {
  const [shifted, setShifted] = useState(false);
  const [phase, setPhase] = useState<RebuildPhase>("idle");
  const timers = useRef<number[]>([]);
  const { motionEnabled } = useDs();

  useEffect(
    () => () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
    },
    [],
  );

  const rebuild = () => {
    if (phase !== "idle") return;
    if (!motionEnabled) {
      setShifted((value) => !value);
      return;
    }

    timers.current.forEach((timer) => window.clearTimeout(timer));
    setPhase("out");
    timers.current = [
      window.setTimeout(() => {
        setShifted((value) => !value);
        setPhase("in");
      }, 340),
      window.setTimeout(() => setPhase("idle"), 780),
    ];
  };

  return (
    <motion.button
      type="button"
      className={`ds-digital-rebuild ds-is-${phase} ${shifted ? "ds-is-shifted" : ""}`}
      aria-label={shifted ? "Restaurar composição digital original" : "Reconstruir card digital"}
      aria-busy={phase !== "idle"}
      disabled={phase !== "idle"}
      onClick={rebuild}
      whileTap={motionEnabled && phase === "idle" ? { scale: 0.98 } : { scale: 1 }}
    >
      <span className="ds-rebuild-grid" aria-hidden="true" />
      <span className="ds-interaction-topline">
        <span className="ds-card-tag">{shifted ? "FRGM // B-12" : "FRGM // A-07"}</span>
        {phase === "idle" ? <Binary size={14} /> : <RotateCcw size={14} />}
      </span>
      <span className="ds-rebuild-display">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            className="ds-rebuild-content"
            key={String(shifted)}
            initial={{
              opacity: 0,
              scale: motionEnabled ? 0.94 : 1,
              filter: motionEnabled ? "blur(7px)" : "blur(0px)",
            }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{
              opacity: 0,
              scale: motionEnabled ? 1.04 : 1,
              filter: motionEnabled ? "blur(7px)" : "blur(0px)",
            }}
            transition={{ duration: motionEnabled ? 0.3 : 0 }}
          >
            <span className="ds-rebuild-glyph" aria-hidden="true">
              <Binary />
            </span>
            <strong>{shifted ? "Nova frequência" : "Matéria digital"}</strong>
            <span>
              {shifted
                ? "Fragmentos realinhados em outra forma."
                : "Uma identidade pronta para mudar."}
            </span>
          </motion.span>
        </AnimatePresence>
      </span>
      {phase !== "idle" && motionEnabled && (
        <span className="ds-rebuild-fragments" aria-hidden="true">
          {fragments.map((fragment) => {
            const style = {
              left: `${fragment.left}%`,
              top: `${fragment.top}%`,
            };
            return (
              <motion.span
                key={fragment.id}
                style={style}
                initial={{
                  x: phase === "in" ? fragment.x : 0,
                  y: phase === "in" ? fragment.y : 0,
                  opacity: 0,
                  scale: 0.4,
                }}
                animate={{
                  x: phase === "out" ? fragment.x : 0,
                  y: phase === "out" ? fragment.y : 0,
                  opacity: [0, 1, 0],
                  scale: [0.4, 1, 0.2],
                }}
                transition={{ duration: 0.44, delay: fragment.id * 0.009, ease: "easeOut" }}
              />
            );
          })}
        </span>
      )}
      <span className="ds-interaction-footer">
        <span className="ds-interaction-status">
          <span className="ds-status-dot" />
          {phase === "idle" ? (shifted ? "FORMA ALTERNATIVA" : "FORMA ORIGINAL") : "RECONSTRUINDO"}
        </span>
        <span>{phase === "idle" ? "CLIQUE PARA RECONSTRUIR" : "AGUARDE"}</span>
      </span>
    </motion.button>
  );
}
