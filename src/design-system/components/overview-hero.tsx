/* FX: OverviewHero — hero com atmosfera viva, cubo 3D com parallax de rolagem, entradas em sequência, faixa de números e galeria.
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import {
  ArrowUpRight,
  ArrowRight,
  Sparkles,
  Component,
  Orbit,
  Layers3,
  Zap,
  Play,
} from "lucide-react";
import { DsButton } from "./ds-button";
import { componentCount, type Category } from "../data/lab-data";
import { SculptureScene } from "../effects/sculpture-scene";
import { LibraryGrid } from "./library-grid";
import { DashboardDemo } from "./saas/dashboard-demo";
import { useDs } from "../hooks/ds-provider";
import { MagneticButton } from "../effects/magnetic-button";
import { Reveal } from "../effects/reveal";
import { LivingAtmosphere } from "../effects/living-atmosphere";

export function OverviewHero({ onNavigate }: { onNavigate?: (category: Category) => void }) {
  const { motionEnabled } = useDs();
  const hero = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: hero, offset: ["start start", "end start"] });
  const sceneY = useTransform(scrollYProgress, [0, 1], [0, 45]);
  const entry = {
    hidden: { opacity: motionEnabled ? 0 : 1, y: motionEnabled ? 18 : 0 },
    visible: { opacity: 1, y: 0 },
  };
  return (
    <>
      <div className="ds-page-heading">
        <div>
          <h1>
            Premium UI Lab<span className="ds-text-primary">.</span>
          </h1>
          <p>Seu espaço para experimentar o extraordinário.</p>
        </div>
        <span className="ds-version-badge">
          <span className="ds-status-dot" />
          V1.0 · CREATIVE WORKSPACE
        </span>
      </div>
      <section ref={hero} className="ds-hero" aria-label="Design e experimentação">
        <LivingAtmosphere hero />
        <motion.div className="ds-hero-depth" style={{ y: motionEnabled ? sceneY : 0 }}>
          <SculptureScene enabled={motionEnabled} />
        </motion.div>
        <motion.div
          className="ds-hero-copy"
          initial="hidden"
          animate="visible"
          transition={{
            staggerChildren: motionEnabled ? 0.12 : 0,
            delayChildren: motionEnabled ? 0.08 : 0,
          }}
        >
          <motion.span variants={entry} className="ds-eyebrow">
            <span className="size-1 rounded-full bg-[var(--ds-primary)]" />
            PREMIUM UI LAB / NEXT DIMENSION
          </motion.span>
          <motion.h2
            variants={entry}
            transition={{ duration: motionEnabled ? 0.8 : 0, ease: [0.22, 1, 0.36, 1] }}
          >
            Além da interface.
            <br />
            <span>Dentro da experiência.</span>
          </motion.h2>
          <motion.p variants={entry}>
            Design, movimento e tecnologia em um só lugar.
            <br />
            Explore. Experimente. Crie o próximo nível.
          </motion.p>
          <motion.div variants={entry} className="ds-hero-actions flex flex-wrap gap-3">
            <MagneticButton variant="neon" size="sm" asChild>
              <a href="#cards" onClick={(event) => { event.preventDefault(); onNavigate?.("cards"); }}>
                <Sparkles size={13} />
                Explorar componentes
                <ArrowUpRight size={13} />
              </a>
            </MagneticButton>
            <MagneticButton variant="glass" size="sm" asChild>
              <a href="#experimental" onClick={(event) => { event.preventDefault(); onNavigate?.("experimental"); }}>
                <Play size={11} />
                Abrir playground
              </a>
            </MagneticButton>
          </motion.div>
        </motion.div>
        <span className="ds-hero-tag">
          <span className="ds-status-dot" />
          LIVE RENDER <span className="ds-text-primary">/</span> WEBGL · INTERACTIVE
        </span>
      </section>
      <Reveal className="ds-stat-strip" delay={0.12}>
        {[
          {
            value: String(componentCount).padStart(2, "0"),
            label: "Componentes interativos",
            icon: Component,
          },
          { value: "06", label: "Coleções para explorar", icon: Layers3 },
          { value: "100%", label: "Feito para experimentar", icon: Orbit },
          { value: "∞", label: "Possibilidades criativas", icon: Zap },
        ].map((item) => (
          <div className="ds-stat-item" key={item.label}>
            <span className="ds-stat-icon">
              <item.icon size={16} />
            </span>
            <div>
              <strong>{item.value}</strong>
              <small>{item.label}</small>
            </div>
          </div>
        ))}
      </Reveal>
      <LibraryGrid />
      <Reveal className="ds-playground-section">
        <div className="ds-section-heading">
          <div>
            <div className="ds-eyebrow !text-[8px] ds-text-primary mb-2">IN ACTION</div>
            <h2>Do conceito ao produto.</h2>
            <p>Uma pequena amostra do que vem depois.</p>
          </div>
          <DsButton variant="glass" size="sm" asChild>
            <a href="#saas" onClick={(event) => { event.preventDefault(); onNavigate?.("saas"); }}>
              Explorar workspace
              <ArrowRight size={12} />
            </a>
          </DsButton>
        </div>
        <DashboardDemo compact />
      </Reveal>
    </>
  );
}
