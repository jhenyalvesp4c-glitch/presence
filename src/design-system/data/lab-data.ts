/* Catálogo original do laboratório (coleções, prévias da galeria e exemplos de código por coleção). Origem: screenshot-match/src/lib/lab-data.ts.
 * Os exemplos de código foram atualizados para os caminhos da biblioteca (@/design-system/…). */
import {
  Layers3,
  MousePointer2,
  Orbit,
  Palette,
  Boxes,
  Sparkles,
  LayoutDashboard,
  BookOpen,
  Component,
  WandSparkles,
  type LucideIcon,
} from "lucide-react";

export type Category =
  "cards" | "buttons" | "motion" | "backgrounds" | "saas" | "experimental" | "tokens" | "docs";
export interface LabCategory {
  id: Category;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  count: number;
}
export const categories: LabCategory[] = [
  {
    id: "cards",
    title: "Cards & superfícies",
    subtitle: "Transparência, camadas e profundidade.",
    icon: Layers3,
    count: 4,
  },
  {
    id: "backgrounds",
    title: "Backgrounds & luz",
    subtitle: "Atmosferas vivas, iluminação integrada.",
    icon: WandSparkles,
    count: 4,
  },
  {
    id: "buttons",
    title: "Botões & interações",
    subtitle: "Microinterações que fazem a diferença.",
    icon: MousePointer2,
    count: 4,
  },
  {
    id: "motion",
    title: "Motion design",
    subtitle: "Movimento com intenção e personalidade.",
    icon: Orbit,
    count: 4,
  },
  {
    id: "saas",
    title: "Componentes SaaS",
    subtitle: "Interfaces reais. Possibilidades infinitas.",
    icon: LayoutDashboard,
    count: 4,
  },
  {
    id: "experimental",
    title: "Experimental",
    subtitle: "A próxima dimensão das interfaces.",
    icon: Sparkles,
    count: 3,
  },
  {
    id: "tokens",
    title: "Design tokens",
    subtitle: "Uma linguagem visual, infinitas combinações.",
    icon: Palette,
    count: 8,
  },
  {
    id: "docs",
    title: "Documentação",
    subtitle: "Do laboratório para o seu próximo produto.",
    icon: BookOpen,
    count: 0,
  },
];
export const previews = [
  {
    id: "glass",
    title: "Glassmorphism",
    description: "Transparência que cria profundidade.",
    category: "cards" as Category,
    group: "Interface",
    tag: "GLASS · TILT",
    icon: Layers3,
    fresh: false,
  },
  {
    id: "buttons",
    title: "Botões & interações",
    description: "Pequenos detalhes. Grandes sensações.",
    category: "buttons" as Category,
    group: "Interface",
    tag: "MAGNETIC · GLOW",
    icon: MousePointer2,
    fresh: false,
  },
  {
    id: "motion",
    title: "Motion design",
    description: "Movimento que conecta experiências.",
    category: "motion" as Category,
    group: "Motion",
    tag: "SPRING · TRANSITIONS",
    icon: Orbit,
    fresh: true,
  },
  {
    id: "aurora",
    title: "Backgrounds & luz",
    description: "Atmosferas que vão além do fundo.",
    category: "backgrounds" as Category,
    group: "Efeitos",
    tag: "AURORA · MESH",
    icon: WandSparkles,
    fresh: false,
  },
  {
    id: "dashboard",
    title: "Componentes SaaS",
    description: "Dados com uma nova perspectiva.",
    category: "saas" as Category,
    group: "Interface",
    tag: "CHARTS · METRICS",
    icon: Boxes,
    fresh: false,
  },
  {
    id: "perspective",
    title: "Experimental",
    description: "Explore a próxima dimensão.",
    category: "experimental" as Category,
    group: "Efeitos",
    tag: "3D · HOLOGRAPHIC",
    icon: Component,
    fresh: true,
  },
];
export const codeExamples: Record<Category, string> = {
  cards: `import { TiltSurface } from '@/design-system/effects/tilt-surface';\n\n<TiltSurface className="ds-glass-sample">\n  <label>Receita mensal</label>\n  <strong>R$ 24.580</strong>\n</TiltSurface>`,
  buttons: `import { MagneticButton } from '@/design-system/effects/magnetic-button';\nimport { RippleButton } from '@/design-system/effects/ripple-button';\n\n<MagneticButton>Explorar possibilidades</MagneticButton>\n<RippleButton>Experimentar ripple</RippleButton>`,
  motion: `import { motion } from 'motion/react';\nimport { useDsReducedMotion } from '@/design-system/hooks/use-reduced-motion';\n\nconst reduce = useDsReducedMotion();\n<motion.div\n  animate={{ y: reduce ? 0 : [0, -12, 0] }}\n  transition={{ duration: 4, repeat: Infinity }}\n/>`,
  backgrounds: `import { AmbientBackground } from '@/design-system/effects/ambient-background';\n\n<AmbientBackground variant="aurora" />\n// variants: aurora | mesh | particles | cursor`,
  saas: `import { DashboardDemo } from '@/design-system/components/saas/dashboard-demo';\nimport { KanbanDemo } from '@/design-system/components/saas/kanban-demo';\nimport { ChatDemo } from '@/design-system/components/saas/chat-demo';\n\n<DashboardDemo />\n<KanbanDemo />\n<ChatDemo />`,
  experimental: `import { SculptureScene } from '@/design-system/effects/sculpture-scene';\n\n<div className="relative min-h-[360px]">\n  <SculptureScene enabled={true} centered />\n</div>\n// Three.js é carregado só no navegador`,
  tokens: `/* src/design-system/styles/tokens.css — tokens semânticos (prefixo --ds-) */\n:root {\n  --ds-primary: oklch(0.68 0.23 302);\n  --ds-violet: oklch(0.68 0.23 298);\n  --ds-emerald: oklch(0.78 0.155 164);\n}\n/* Uso: var(--ds-primary), classes ds-text-primary, .ds-card */`,
  docs: `import "@/design-system/styles/index.css";\nimport { DsRoot } from "@/design-system/ds-root";\n\n// Envolva a tela com <DsRoot> (tokens, tipografia e movimento)\n// e importe só os efeitos que for usar.`,
};
export function getCategory(id: string) {
  return categories.find((category) => category.id === id);
}
export const componentCount = categories.slice(0, 6).reduce((total, item) => total + item.count, 0);
