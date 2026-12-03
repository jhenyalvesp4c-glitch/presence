/* Catálogo de efeitos da biblioteca (Premium UI Lab → Orion). Fonte única: o Showcase, a documentação (VISUAL_EFFECTS_LIBRARY.md) e o
 * inventário (VISUAL_EFFECTS_INVENTORY.md) saem daqui, e src/test/design-system.test.ts confere que tudo continua conectado.
 * Somente dados (sem React nem imports), para o gerador de documentação poder ler este arquivo direto no Node. */

export type EffectCategory =
  | "backgrounds" | "lighting" | "particles" | "cursor" | "glass" | "holographic" | "cards" | "borders" | "buttons" | "hover"
  | "microinteractions" | "motion" | "transitions" | "scroll" | "typography" | "3d" | "dataviz" | "navigation" | "tokens" | "accessibility";

export const CATEGORY_LABEL: Record<EffectCategory, string> = {
  backgrounds: "Backgrounds", lighting: "Lighting", particles: "Particles", cursor: "Cursor Effects", glass: "Glassmorphism", holographic: "Holographic Effects",
  cards: "Cards", borders: "Borders & Gradients", buttons: "Buttons", hover: "Hover Effects", microinteractions: "Microinteractions", motion: "Motion Design",
  transitions: "Transitions", scroll: "Scroll Animations", typography: "Typography", "3d": "3D Effects", dataviz: "Data Visualization", navigation: "Layout & Navigation",
  tokens: "Design Tokens", accessibility: "Accessibility & Performance",
};

export interface EffectParam { name: string; type: string; default: string; description: string }
export interface EffectMeta {
  id: string; name: string; category: EffectCategory;
  description: string; behavior: string;
  /** Técnicas: CSS, Canvas 2D, Motion, Three.js, SVG, Recharts… */
  tech: string[];
  /** Bibliotecas externas necessárias (além de React). */
  libraries: string[];
  /** Arquivos da biblioteca (relativos a src/design-system) que implementam o efeito: todos precisam existir. */
  files: string[];
  /** Onde o efeito está no Premium UI Lab (repositório screenshot-match). */
  origin: string[];
  params: EffectParam[];
  /** Exemplo de uso copiável. */
  usage: string;
  performance: string; limitations: string;
  related: string[];
  /** Demonstrações originais (DEMO-xx) em que o efeito aparece. */
  demos: string[];
}

const STYLES = (f: string) => `styles/${f}.css`;
const O = {
  effects: "src/components/lab/effects.tsx", atmosphere: "src/components/lab/atmosphere.tsx", sculpture: "src/components/lab/sculpture-scene.tsx",
  previews: "src/components/lab/previews.tsx", cat: "src/components/lab/category-demos.tsx", saas: "src/components/lab/saas-demos.tsx", overview: "src/components/lab/overview.tsx",
  shell: "src/components/lab/lab-shell.tsx", doc: "src/components/lab/documentation.tsx", code: "src/components/lab/code-dialog.tsx", css: "src/styles.css", data: "src/lib/lab-data.ts",
  futuristic: "src/components/lab/futuristic-interactions.tsx", hook: "src/hooks/use-lab-reduced-motion.ts", ctx: "src/components/lab/lab-context.tsx", button: "src/components/ui/button.tsx",
};

export const EFFECTS: EffectMeta[] = [
  {
    id: "EFFECT-001", name: "Living Atmosphere (ondas + partículas em canvas)", category: "backgrounds",
    description: "Atmosfera viva de linhas luminosas ondulantes violeta/magenta/ciano com partículas, desenhada em um único canvas.",
    behavior: "3 camadas de curvas senoidais animadas (14 linhas no fundo da página, 20 no hero, 9 em telas de toque) mais 38–44 partículas que sobem devagar; o ponteiro desloca as ondas com suavização (0,07). Roda a ~24 fps, pausa fora da tela e com a aba oculta, e limita o pixel ratio.",
    tech: ["Canvas 2D", "IntersectionObserver", "ResizeObserver", "CSS"], libraries: [],
    files: ["effects/living-atmosphere.tsx", STYLES("backgrounds")], origin: [O.atmosphere, `${O.css} (.living-atmosphere, .hero-atmosphere)`],
    params: [{ name: "hero", type: "boolean", default: "false", description: "Variante do hero: mais linhas, mais opacidade e curva mais baixa; o ponteiro é lido no elemento pai." }],
    usage: `<div className="relative min-h-[320px] overflow-hidden">\n  <LivingAtmosphere hero />\n</div>`,
    performance: "Canvas limitado (sem estado React por quadro), 24 fps, pausa fora da tela; pixel ratio ≤ 1,5 (1 em toque).", limitations: "A variante sem `hero` usa posição `fixed` (cobre a janela): em demonstrações contidas, o contêiner precisa de `contain: layout paint`.",
    related: ["EFFECT-002", "EFFECT-006"], demos: ["DEMO-01", "DEMO-35", "DEMO-39"],
  },
  {
    id: "EFFECT-002", name: "Luz do ponteiro na atmosfera", category: "lighting",
    description: "Halo violeta de 380 px que acompanha o ponteiro por cima da atmosfera.",
    behavior: "O componente grava --ds-light-x/--ds-light-y e marca data-ds-pointer=\"active\"; o CSS acende a luz (opacity 0→1 em 0,6 s). Some em dispositivos de toque.",
    tech: ["CSS custom properties", "Canvas 2D"], libraries: [], files: ["effects/living-atmosphere.tsx", STYLES("backgrounds")], origin: [O.atmosphere, `${O.css} (.atmosphere-light)`],
    params: [{ name: "--ds-light-x / --ds-light-y", type: "CSS var", default: "65% / 50%", description: "Posição da luz (definida pelo componente)." }],
    usage: "// já faz parte de <LivingAtmosphere />", performance: "Sem re-render: só variáveis CSS.", limitations: "Escondida em `pointer: coarse`.", related: ["EFFECT-001", "EFFECT-007"], demos: ["DEMO-01", "DEMO-39"],
  },
  {
    id: "EFFECT-003", name: "Aurora", category: "backgrounds",
    description: "Duas cortinas de luz cônicas desfocadas que balançam (12 s).",
    behavior: "Dois pseudo-elementos com conic-gradient (violeta/turquesa), blur 20 px, rotação e deslocamento alternados (@keyframes ds-aurora).",
    tech: ["CSS conic-gradient", "CSS animation"], libraries: [], files: ["effects/ambient-background.tsx", STYLES("backgrounds")], origin: [O.effects, `${O.css} (.aurora-art, @keyframes aurora)`],
    params: [{ name: "variant", type: '"aurora"|"mesh"|"particles"|"cursor"', default: '"aurora"', description: "Escolhe o fundo." }],
    usage: `<div className="relative min-h-80 overflow-hidden">\n  <AmbientBackground variant="aurora" />\n</div>`, performance: "Blur de 20 px em elemento grande: evite empilhar várias auroras.", limitations: "O ancestral precisa de position relativa e altura definida.",
    related: ["EFFECT-004", "EFFECT-005"], demos: ["DEMO-06", "DEMO-22"],
  },
  {
    id: "EFFECT-004", name: "Mesh gradient", category: "backgrounds",
    description: "Dois radiais (violeta e turquesa) sobre o fundo que deslizam (14 s).",
    behavior: "background-size 150% com background-position animado de 0 a 100% (@keyframes ds-mesh), alternando.", tech: ["CSS gradients", "CSS animation"], libraries: [],
    files: ["effects/ambient-background.tsx", STYLES("backgrounds")], origin: [O.effects, `${O.css} (.mesh-art, @keyframes mesh)`], params: [{ name: "variant", type: "string", default: '"mesh"', description: "Use <AmbientBackground variant=\"mesh\" />." }],
    usage: `<AmbientBackground variant="mesh" />`, performance: "Só CSS, barato.", limitations: "Cores fixas nos tokens --ds-violet/--ds-turquoise.", related: ["EFFECT-003"], demos: ["DEMO-23"],
  },
  {
    id: "EFFECT-005", name: "Partículas em CSS", category: "particles",
    description: "Duas grades de pontos (primário e violeta) que sobem em paralaxe (16 s).",
    behavior: "Dois radial-gradient pontuais com tamanhos 47×43 e 71×59 px e background-position animado em direções opostas, opacidade 0,4.", tech: ["CSS gradients", "CSS animation"], libraries: [],
    files: ["effects/ambient-background.tsx", STYLES("backgrounds")], origin: [O.effects, `${O.css} (.particle-art, @keyframes particles)`],
    params: [{ name: "variant", type: "string", default: '"particles"', description: "No original a classe usada era `particles-art` (inexistente no CSS); aqui o nome foi corrigido para `.ds-particle-art`." }],
    usage: `<AmbientBackground variant="particles" />`, performance: "Só CSS.", limitations: "Padrão repetitivo (grade); para partículas orgânicas veja EFFECT-006.", related: ["EFFECT-006"], demos: ["DEMO-24"],
  },
  {
    id: "EFFECT-006", name: "Partículas em canvas (com cruzes de mira)", category: "particles",
    description: "Pontos luminosos que sobem com leve oscilação e, de tempos em tempos, uma cruz de mira.",
    behavior: "Dentro do desenho do LivingAtmosphere: posição pela razão áurea (0,618…/0,414…), subida com t*(5+i%4), alfa pulsante; a cada 11ª partícula, desenha uma cruz de 8 px.", tech: ["Canvas 2D"], libraries: [],
    files: ["effects/living-atmosphere.tsx"], origin: [`${O.atmosphere} (laço de partículas)`], params: [], usage: "// parte de <LivingAtmosphere />", performance: "44 partículas no máximo (15 em toque).", limitations: "Não é um componente separado: vem junto da atmosfera.", related: ["EFFECT-001", "EFFECT-005"], demos: ["DEMO-01", "DEMO-39"],
  },
  {
    id: "EFFECT-007", name: "Luz que segue o cursor (PointerSurface)", category: "cursor",
    description: "Círculo de luz radial (200 px) que acompanha o mouse dentro de uma superfície.",
    behavior: "onPointerMove grava --ds-cursor-x/y no elemento (sem estado React); .ds-cursor-light usa radial-gradient(200px circle at var(--ds-cursor-x) var(--ds-cursor-y)). Ignora toque e respeita o interruptor de movimento.", tech: ["CSS custom properties", "Pointer Events"], libraries: [],
    files: ["effects/pointer-surface.tsx", STYLES("lighting")], origin: [O.effects, `${O.css} (.cursor-light)`], params: [{ name: "className", type: "string", default: "—", description: "Classes da superfície (precisa de altura)." }],
    usage: `<PointerSurface className="ds-demo-stage"><MeuCard /></PointerSurface>`, performance: "Sem re-render.", limitations: "Sem efeito em toque.", related: ["EFFECT-013", "EFFECT-012"], demos: ["DEMO-11", "DEMO-25"],
  },
  {
    id: "EFFECT-008", name: "Ambiente com luzes nos cantos", category: "backgrounds",
    description: "Fundo com um radial violeta embaixo à esquerda e um turquesa em cima à direita.", behavior: "Dois radial-gradient elípticos sobre --ds-background.", tech: ["CSS gradients"], libraries: [],
    files: [STYLES("backgrounds")], origin: [`${O.css} (.ambient-preview)`], params: [], usage: `<div className="ds-ambient-preview min-h-64" />`, performance: "Só CSS.", limitations: "—", related: ["EFFECT-009"], demos: ["DEMO-03", "DEMO-10", "DEMO-13"],
  },
  {
    id: "EFFECT-009", name: "Grade de fundo (preview-grid)", category: "backgrounds",
    description: "Grade fina de linhas (24 px) usando o token --ds-grid.", behavior: "Dois linear-gradient de 1 px repetidos.", tech: ["CSS gradients"], libraries: [],
    files: [STYLES("backgrounds")], origin: [`${O.css} (.preview-grid)`], params: [], usage: `<div className="ds-preview-grid min-h-64" />`, performance: "Só CSS.", limitations: "—", related: ["EFFECT-008"], demos: ["DEMO-04", "DEMO-05", "DEMO-08", "DEMO-11", "DEMO-12"],
  },
  {
    id: "EFFECT-010", name: "Glass surface (vidro)", category: "glass",
    description: "Superfície de vidro com blur de 18 px, reflexo interno e gradiente violeta→ciano.",
    behavior: "Borda translúcida, backdrop-filter blur(18px), sombra e brilho interno de 1 px no topo; filhos recuados em Z (translateZ 18 px) para profundidade quando inclinada.", tech: ["backdrop-filter", "CSS gradients"], libraries: [],
    files: ["components/glass-sample.tsx", STYLES("glass")], origin: [O.previews, `${O.css} (.glass-sample)`], params: [{ name: "holographic", type: "boolean", default: "false", description: "Liga o espectro animado (EFFECT-011)." }],
    usage: `<GlassSample />`, performance: "backdrop-filter é caro em muitos elementos ao mesmo tempo.", limitations: "Precisa de algo atrás para o vidro mostrar.", related: ["EFFECT-011", "EFFECT-012", "EFFECT-013"], demos: ["DEMO-03", "DEMO-10", "DEMO-13"],
  },
  {
    id: "EFFECT-011", name: "Superfície holográfica", category: "holographic",
    description: "Vidro com gradiente espectral (ciano→violeta→magenta) que desliza continuamente.", behavior: "background-size 200% 200% e @keyframes ds-mesh (6 s) alternando; borda clara.", tech: ["CSS gradients", "CSS animation"], libraries: [],
    files: ["components/glass-sample.tsx", STYLES("glass"), STYLES("backgrounds")], origin: [O.previews, `${O.css} (.hologram, .glass-sample.hologram)`], params: [{ name: "holographic", type: "boolean", default: "false", description: "Prop do GlassSample." }],
    usage: `<GlassSample holographic />`, performance: "Só CSS.", limitations: "—", related: ["EFFECT-010"], demos: ["DEMO-31"],
  },
  {
    id: "EFFECT-012", name: "TiltSurface (inclinação 3D)", category: "3d",
    description: "Superfície que se inclina para o ponteiro e sobe levemente ao passar o mouse.",
    behavior: "rotateX/rotateY de até 5° (mapeamento ±0,5×10) com springs stiffness 180/damping 22; hover z 8, y −4 (spring 220/24); perspectiva 800; grava --ds-cursor-x/y.", tech: ["Motion (springs)", "CSS 3D"], libraries: ["motion"],
    files: ["effects/tilt-surface.tsx", STYLES("glass")], origin: [O.effects, `${O.css} (.tilt-surface)`], params: [{ name: "enabled", type: "boolean", default: "true", description: "Liga/desliga a inclinação." }, { name: "className", type: "string", default: "—", description: "Classes da superfície." }],
    usage: `<TiltSurface className="ds-glass-sample">…</TiltSurface>`, performance: "Valores animados fora do React.", limitations: "Ignora toque; desligado com “reduzir movimento”.", related: ["EFFECT-010", "EFFECT-013"], demos: ["DEMO-03", "DEMO-04", "DEMO-08", "DEMO-11", "DEMO-32"],
  },
  {
    id: "EFFECT-013", name: "Holofote do cursor no card", category: "cursor",
    description: "Brilho ciano de 260 px que aparece sob o cursor ao passar sobre cards e vidro.", behavior: "Pseudo-elemento ::after com radial-gradient em var(--ds-cursor-x/y), opacity 0→1 no hover.", tech: ["CSS custom properties"], libraries: [],
    files: [STYLES("glass"), "effects/tilt-surface.tsx"], origin: [`${O.css} (.lab-card::after, .glass-sample::after)`, O.effects], params: [], usage: "// já incluso em .ds-card e .ds-glass-sample (alimentado por TiltSurface)", performance: "Só CSS + variáveis.", limitations: "Escondido em toque.", related: ["EFFECT-007", "EFFECT-012"], demos: ["DEMO-03", "DEMO-10"],
  },
  {
    id: "EFFECT-014", name: "Borda de gradiente no hover (spectrum)", category: "borders",
    description: "Borda de 1 px com gradiente violeta→ciano que acende e corre ao passar o mouse no card.", behavior: "::before com padding 1 px e máscara (mask-composite: exclude), opacity 0,45→1 e animação spectrum-flow (4 s).", tech: ["CSS mask", "CSS gradients"], libraries: [],
    files: [STYLES("glass"), STYLES("motion")], origin: [`${O.css} (.lab-card::before, @keyframes spectrum-flow)`], params: [{ name: "--ds-surface-accent", type: "CSS var", default: "var(--ds-violet)", description: "Cor de partida da borda (ciano/magenta nas coleções)." }],
    usage: `<div className="ds-card ds-collection-aurora">…</div>`, performance: "Só CSS.", limitations: "Precisa de `.ds-card`.", related: ["EFFECT-015"], demos: ["DEMO-03", "DEMO-04", "DEMO-05", "DEMO-06", "DEMO-07", "DEMO-08"],
  },
  {
    id: "EFFECT-015", name: "Borda viva (conic-gradient girando)", category: "borders",
    description: "Luz que gira ao redor do card, como uma borda animada.", behavior: "Pseudo-elemento de 160% com conic-gradient (primário/violeta) girando 360° em 6 s atrás de um conteúdo com 1 px de margem.", tech: ["CSS conic-gradient", "CSS animation"], libraries: [],
    files: ["effects/edge-card.tsx", STYLES("borders")], origin: [O.cat, `${O.css} (.edge-sample, @keyframes edge-spin)`], params: [{ name: "contentClassName", type: "string", default: "—", description: "Classes do conteúdo interno." }],
    usage: `<EdgeCard><h3>Energia em movimento.</h3></EdgeCard>`, performance: "Rotação por transform: barato.", limitations: "Largura fixa de 210 px no CSS original.", related: ["EFFECT-014"], demos: ["DEMO-12"],
  },
  {
    id: "EFFECT-016", name: "Camadas em perspectiva", category: "3d",
    description: "Placa inclinada com camadas translúcidas atrás e flutuação suave.", behavior: "rotateX 30°/rotateY −25°/rotateZ −12°, camadas em translateZ(−28/−50 px) e @keyframes layer-float (7 s).", tech: ["CSS 3D transforms"], libraries: [],
    files: ["effects/perspective-tile.tsx", STYLES("three-d"), STYLES("motion")], origin: [O.previews, O.cat, `${O.css} (.perspective-tile, .perspective-layer)`], params: [{ name: "layers", type: "boolean", default: "false", description: "Mostra as duas camadas atrás." }],
    usage: `<PerspectiveTile layers />`, performance: "Só CSS.", limitations: "O ancestral precisa de `perspective`/`transform-style` para as camadas aparecerem em 3D.", related: ["EFFECT-012"], demos: ["DEMO-08", "DEMO-32"],
  },
  {
    id: "EFFECT-017", name: "Flip de card (rotateY)", category: "transitions",
    description: "Troca de face com rotação 3D de ±70°.", behavior: "AnimatePresence mode=wait; entra de −70°, sai para +70° em 0,3 s; sem movimento só troca.", tech: ["Motion (AnimatePresence)"], libraries: ["motion"],
    files: ["effects/flip-card.tsx"], origin: [O.cat], params: [{ name: "flipped", type: "boolean", default: "—", description: "Face atual." }, { name: "front/back", type: "ReactNode", default: "—", description: "Conteúdo das faces." }],
    usage: `<FlipCard flipped={flipped} front={<Frente/>} back={<Verso/>} />`, performance: "Barato.", limitations: "Rotação por troca de elemento, não por duas faces simultâneas.", related: ["EFFECT-033"], demos: ["DEMO-13"],
  },
  {
    id: "EFFECT-018", name: "Elevação da prévia no hover", category: "hover",
    description: "O conteúdo da prévia sobe 5 px ao passar o mouse no card.", behavior: "`translate` 0 −5px com transição de 0,6 s (cubic-bezier .22,1,.36,1), exceto na aurora.", tech: ["CSS transitions"], libraries: [],
    files: [STYLES("glass")], origin: [`${O.css} (.card-preview > *)`], params: [], usage: "// incluso em .ds-card/.ds-card-preview", performance: "Só CSS.", limitations: "Desligado em toque e com movimento reduzido.", related: ["EFFECT-014"], demos: ["DEMO-03", "DEMO-04", "DEMO-05", "DEMO-06", "DEMO-07", "DEMO-08"],
  },
  {
    id: "EFFECT-019", name: "MagneticButton", category: "buttons",
    description: "Botão que é atraído pelo ponteiro e volta ao sair.", behavior: "Desloca x/y em 18% da distância ao centro; springs 240/18; inclui brilho (EFFECT-024) e seta que se move.", tech: ["Motion (springs)"], libraries: ["motion"],
    files: ["effects/magnetic-button.tsx", "components/ds-button.tsx", STYLES("buttons")], origin: [O.effects, O.button], params: [{ name: "…DsButtonProps", type: "ButtonProps", default: "variant neon", description: "Aceita as props do botão." }],
    usage: `<MagneticButton onClick={salvar}>Salvar experiência</MagneticButton>`, performance: "Valores animados fora do React.", limitations: "Só com mouse; sem efeito em toque ou movimento reduzido.", related: ["EFFECT-021", "EFFECT-024"], demos: ["DEMO-01", "DEMO-04", "DEMO-14"],
  },
  {
    id: "EFFECT-020", name: "RippleButton", category: "microinteractions",
    description: "Onda que nasce no ponto do clique.", behavior: "Cria um círculo de 200 px na coordenada local (centro se for teclado), escala 0→2 e opacidade 0,6→0 em 0,65 s.", tech: ["Motion"], libraries: ["motion"],
    files: ["effects/ripple-button.tsx", "components/ds-button.tsx", STYLES("buttons")], origin: [O.effects], params: [{ name: "onClick", type: "handler", default: "—", description: "É preservado." }],
    usage: `<RippleButton onClick={confirmar}>Confirmar</RippleButton>`, performance: "Um elemento por clique.", limitations: "Sem onda com movimento reduzido.", related: ["EFFECT-022"], demos: ["DEMO-04", "DEMO-15"],
  },
  {
    id: "EFFECT-021", name: "Botão neon", category: "buttons",
    description: "Botão em gradiente magenta→primário→violeta com brilho.", behavior: "Gradiente 115°, borda clara, sombra com glow; no hover o brilho cresce e o botão ilumina; no clique encolhe (scale .97).", tech: ["CSS"], libraries: [], files: ["components/ds-button.tsx", STYLES("buttons")], origin: [O.css + " (.lab-button-neon)", O.button], params: [{ name: "variant", type: '"neon"', default: "—", description: "DsButton variant." }],
    usage: `<DsButton variant="neon">Publicar</DsButton>`, performance: "Só CSS.", limitations: "—", related: ["EFFECT-022", "EFFECT-023", "EFFECT-024"], demos: ["DEMO-14", "DEMO-16"],
  },
  {
    id: "EFFECT-022", name: "Botão de vidro", category: "buttons",
    description: "Botão translúcido com blur e borda que acende.", behavior: "Fundo secundário a 35%, backdrop blur 14 px; no hover a borda ganha tom do primário.", tech: ["backdrop-filter"], libraries: [], files: ["components/ds-button.tsx", STYLES("buttons")], origin: [O.css + " (.lab-button-glass)", O.button], params: [{ name: "variant", type: '"glass"', default: "—", description: "DsButton variant." }],
    usage: `<DsButton variant="glass">Virar card</DsButton>`, performance: "Blur por botão.", limitations: "—", related: ["EFFECT-021"], demos: ["DEMO-13", "DEMO-17"],
  },
  {
    id: "EFFECT-023", name: "Botão violeta", category: "buttons",
    description: "Botão tingido de violeta com brilho suave.", behavior: "Fundo violeta 15% sobre o fundo, borda violeta 45%, hover 30%.", tech: ["CSS"], libraries: [], files: ["components/ds-button.tsx", STYLES("buttons")], origin: [O.css + " (.lab-button-violet)", O.button], params: [{ name: "variant", type: '"violet"', default: "—", description: "DsButton variant." }],
    usage: `<DsButton variant="violet">Sinta a interação</DsButton>`, performance: "Só CSS.", limitations: "—", related: ["EFFECT-020"], demos: ["DEMO-15"],
  },
  {
    id: "EFFECT-024", name: "Brilho que varre o botão", category: "hover",
    description: "Faixa de luz que atravessa o botão no hover.", behavior: "::before linear-gradient 110° transladando de −110% a 110% em 0,65 s.", tech: ["CSS"], libraries: [], files: [STYLES("buttons")], origin: [`${O.css} (.lab-button-*::before)`], params: [], usage: "// incluso nas variantes neon/glass/violet", performance: "Só CSS.", limitations: "—", related: ["EFFECT-021"], demos: ["DEMO-14", "DEMO-15"],
  },
  {
    id: "EFFECT-025", name: "Botão com estados de carregamento", category: "microinteractions",
    description: "Pronto → carregando (spinner) → concluído (check).", behavior: "Desabilita durante o carregamento (1,8 s no original), troca ícone e texto.", tech: ["React state"], libraries: [],
    files: ["effects/loading-button.tsx", "components/ds-button.tsx"], origin: [O.cat], params: [{ name: "delay", type: "number", default: "1800", description: "Duração simulada (ms)." }, { name: "idle/busy/done", type: "string", default: "textos do original", description: "Rótulos." }],
    usage: `<LoadingButton onDone={() => toast.success("Pronto")} />`, performance: "Trivial.", limitations: "Simula o trabalho; ligue a uma ação real.", related: ["EFFECT-021"], demos: ["DEMO-16"],
  },
  {
    id: "EFFECT-026", name: "Botão de alternar com brilho", category: "microinteractions",
    description: "Alterna entre vidro (desligado) e neon (ligado).", behavior: "aria-pressed + troca de variante.", tech: ["React state"], libraries: [], files: ["effects/glow-toggle-button.tsx", "components/ds-button.tsx"], origin: [O.cat], params: [{ name: "off/on", type: "string", default: "textos do original", description: "Rótulos." }],
    usage: `<GlowToggleButton />`, performance: "Trivial.", limitations: "—", related: ["EFFECT-021", "EFFECT-022"], demos: ["DEMO-17"],
  },
  {
    id: "EFFECT-027", name: "Microinteração dos ícones", category: "microinteractions",
    description: "Ícones sobem, giram ou mudam de cor ao passar o mouse.", behavior: "Transição de 0,3 s em svg de botões/links; ícone de controle sobe 2 px e fica ciano; ícone de navegação sobe e gira −6°; seta do botão magnético desliza.", tech: ["CSS transitions"], libraries: [], files: [STYLES("buttons"), STYLES("shell")], origin: [`${O.css} (button svg, .icon-control:hover svg, .nav-item:hover > svg, .magnetic-button:hover)`], params: [], usage: "// incluso: use .ds-icon-control em botões de ícone", performance: "Só CSS.", limitations: "—", related: ["EFFECT-019"], demos: ["DEMO-04", "DEMO-35"],
  },
  {
    id: "EFFECT-028", name: "Controle segmentado", category: "microinteractions",
    description: "Alternador em pílulas com a ativa em gradiente e brilho.", behavior: "Item ativo com linear-gradient violeta→primário e glow; hover tinge de violeta.", tech: ["CSS"], libraries: [], files: [STYLES("buttons")], origin: [`${O.css} (.segmented)`], params: [], usage: `<div className="ds-segmented"><DsButton variant="ghost" className="ds-active">Todos</DsButton>…</div>`, performance: "Só CSS.", limitations: "—", related: ["EFFECT-054"], demos: ["DEMO-01", "DEMO-26"],
  },
  {
    id: "EFFECT-029", name: "Floating spring (quadrado flutuante)", category: "motion",
    description: "Quadrado que flutua e gira em loop.", behavior: "y 0→−24→0 e rotate −15→0→−15, duração configurável (padrão 4 s), easeInOut infinito; controles de pausa e duração na demonstração.", tech: ["Motion"], libraries: ["motion"],
    files: ["effects/floating-square.tsx", STYLES("motion")], origin: [O.cat, O.previews, `${O.css} (.motion-square)`], params: [{ name: "playing", type: "boolean", default: "true", description: "Reproduz/pausa." }, { name: "duration", type: "number (s)", default: "4", description: "Velocidade." }, { name: "distance", type: "number (px)", default: "24", description: "Altura do voo." }],
    usage: `<FloatingSquare playing duration={4} />`, performance: "Transform: barato.", limitations: "—", related: ["EFFECT-030"], demos: ["DEMO-05", "DEMO-18"],
  },
  {
    id: "EFFECT-030", name: "Órbitas com satélite", category: "motion",
    description: "Elipses finas que giram devagar com um ponto luminoso.", behavior: "Duas bordas elípticas giradas −25°, @keyframes orbital-drift (18 s); satélite ciano de 5 px com glow.", tech: ["CSS animation"], libraries: [], files: ["effects/floating-square.tsx", STYLES("motion")], origin: [`${O.css} (.orbit-lines, .orbit-satellite)`], params: [{ name: "satellite", type: "boolean", default: "false", description: "Mostra o ponto." }],
    usage: `<FloatingSquare satellite />`, performance: "Só CSS.", limitations: "—", related: ["EFFECT-029"], demos: ["DEMO-05", "DEMO-18"],
  },
  {
    id: "EFFECT-031", name: "Tipografia cinética", category: "typography",
    description: "Palavras que sobem e aparecem em sequência.", behavior: "Cada palavra y 35→0 e opacity 0→1; atraso de 0,14 s por palavra; 0,65 s; ease [0.22,1,0.36,1].", tech: ["Motion"], libraries: ["motion"],
    files: ["effects/kinetic-text.tsx"], origin: [O.cat], params: [{ name: "text", type: "string", default: '"Make it move."', description: "Texto." }, { name: "replayKey", type: "number", default: "0", description: "Mude para repetir." }],
    usage: `<KineticText text="Make it move." replayKey={n} />`, performance: "Uma animação por palavra.", limitations: "—", related: ["EFFECT-040"], demos: ["DEMO-19"],
  },
  {
    id: "EFFECT-032", name: "Contador animado", category: "motion",
    description: "Número que conta de 0 até o valor.", behavior: "animate(0, to, { duration 1,8 s, easeOut }) atualizando o texto; sem movimento vai direto.", tech: ["Motion (animate)"], libraries: ["motion"],
    files: ["effects/animated-counter.tsx"], origin: [O.cat], params: [{ name: "to", type: "number", default: "1284", description: "Valor final." }, { name: "run", type: "number", default: "0", description: "Aumente para disparar." }, { name: "duration", type: "number (s)", default: "1.8", description: "Duração." }],
    usage: `const n = useAnimatedCounter(1284, run);`, performance: "Atualiza o estado a cada quadro durante 1,8 s.", limitations: "—", related: ["EFFECT-043"], demos: ["DEMO-20"],
  },
  {
    id: "EFFECT-033", name: "Transição entre estados", category: "transitions",
    description: "Conteúdo troca com escala e fade.", behavior: "AnimatePresence mode=wait: entra de 0,8, sai para 1,1 (sem movimento, fica em 1).", tech: ["Motion (AnimatePresence)"], libraries: ["motion"], files: ["effects/state-transition.tsx"], origin: [O.cat], params: [{ name: "state", type: "boolean", default: "—", description: "Chave da troca." }],
    usage: `<StateTransition state={ativo}>…</StateTransition>`, performance: "Barato.", limitations: "—", related: ["EFFECT-017"], demos: ["DEMO-21"],
  },
  {
    id: "EFFECT-034", name: "Reveal ao rolar", category: "scroll",
    description: "Elementos entram ao chegar na tela.", behavior: "whileInView uma vez (10% visível): opacity 0→1, y 28→0, rotateX 5→0 em 0,7 s com atraso opcional; sem movimento já nasce visível.", tech: ["Motion (whileInView)"], libraries: ["motion"],
    files: ["effects/reveal.tsx"], origin: [O.effects], params: [{ name: "delay", type: "number (s)", default: "0", description: "Atraso da entrada (cascata)." }],
    usage: `<Reveal delay={0.1}><Card/></Reveal>`, performance: "Observa visibilidade (IntersectionObserver).", limitations: "—", related: ["EFFECT-035"], demos: ["DEMO-02", "DEMO-03", "DEMO-04", "DEMO-09"],
  },
  {
    id: "EFFECT-035", name: "Entrada em sequência do hero", category: "motion",
    description: "Título, texto e botões entram um depois do outro.", behavior: "Variantes hidden/visible com staggerChildren 0,12 s e delayChildren 0,08 s; título 0,8 s.", tech: ["Motion (variants)"], libraries: ["motion"],
    files: ["effects/staggered-entrance.tsx", "components/overview-hero.tsx"], origin: [O.overview], params: [{ name: "replayKey", type: "number", default: "0", description: "Mude para repetir a entrada." }], usage: `<StaggeredEntrance>\n  <StaggerItem><h2>Título</h2></StaggerItem>\n  <StaggerItem><p>Texto</p></StaggerItem>\n</StaggeredEntrance>`, performance: "Barato.", limitations: "No original estava embutido no hero; aqui virou um wrapper com as mesmas variantes e tempos.", related: ["EFFECT-034", "EFFECT-036"], demos: ["DEMO-01"],
  },
  {
    id: "EFFECT-036", name: "Paralaxe de rolagem", category: "scroll",
    description: "A cena 3D do hero desliza mais devagar que a página.", behavior: "useScroll + useTransform: y de 0 a 45 px ao rolar o hero.", tech: ["Motion (useScroll)"], libraries: ["motion"], files: ["effects/scroll-parallax.tsx", "components/overview-hero.tsx"], origin: [O.overview], params: [{ name: "distance", type: "number (px)", default: "45", description: "Deslocamento máximo." }], usage: `<ScrollParallax distance={45}><SculptureScene /></ScrollParallax>`, performance: "Barato.", limitations: "Segue a rolagem da janela (como no original).", related: ["EFFECT-048", "EFFECT-035"], demos: ["DEMO-01"],
  },
  {
    id: "EFFECT-037", name: "Transição de página", category: "transitions",
    description: "Conteúdo entra com fade e subida de 12 px a cada troca de página.", behavior: "motion.div com key=rota: opacity 0→1, y 12→0 em 0,45 s.", tech: ["Motion"], libraries: ["motion"], files: ["effects/page-transition.tsx", "components/shell/ds-shell.tsx"], origin: [O.shell], params: [{ name: "routeKey", type: "string", default: "—", description: "Mude para disparar a transição." }], usage: `<PageTransition routeKey={pagina}>{conteudo}</PageTransition>`, performance: "Barato.", limitations: "—", related: ["EFFECT-038"], demos: ["DEMO-38"],
  },
  {
    id: "EFFECT-038", name: "Indicador de navegação com layout compartilhado", category: "navigation",
    description: "A luz do item ativo desliza de um item para outro.", behavior: "motion.span com layoutId e spring 380/32; sem movimento a troca é instantânea.", tech: ["Motion (layoutId)"], libraries: ["motion"], files: ["components/shell/nav-rail.tsx", "components/shell/ds-shell.tsx", STYLES("shell")], origin: [O.shell, `${O.css} (.nav-active-light)`], params: [{ name: "items/activeId/onSelect", type: "NavRailItem[] / string / fn", default: "—", description: "Itens e item ativo." }], usage: `<NavRail items={itens} activeId={id} onSelect={setId} />`, performance: "Barato.", limitations: "—", related: ["EFFECT-039", "EFFECT-051"], demos: ["DEMO-35"],
  },
  {
    id: "EFFECT-039", name: "Brilho que cruza o item ativo", category: "microinteractions",
    description: "Reflexo que atravessa o item de navegação ativo a cada 7 s.", behavior: "::after com gradiente translúcido e @keyframes navigation-shimmer.", tech: ["CSS animation"], libraries: [], files: ["components/shell/nav-rail.tsx", STYLES("shell"), STYLES("motion")], origin: [`${O.css} (.nav-active-light::after)`], params: [], usage: "// incluso em .ds-nav-active-light", performance: "Só CSS.", limitations: "—", related: ["EFFECT-038"], demos: ["DEMO-35"],
  },
  {
    id: "EFFECT-040", name: "Texto com gradiente espectral", category: "typography",
    description: "Texto em gradiente violeta→magenta→ciano que corre.", behavior: "background-clip: text; background-size 300%; @keyframes spectrum-flow 10 s alternando.", tech: ["CSS background-clip"], libraries: [], files: ["effects/spectrum-text.tsx", STYLES("typography"), STYLES("motion")], origin: [`${O.css} (.hero-copy h2 span)`], params: [{ name: "className", type: "string", default: "—", description: "Tamanho/peso." }],
    usage: `<h2>Além da interface. <SpectrumText>Dentro da experiência.</SpectrumText></h2>`, performance: "Só CSS.", limitations: "No original o estilo vivia em `.hero-copy h2 span`; aqui foi extraído para `.ds-spectrum-text` com os mesmos valores.", related: ["EFFECT-031"], demos: ["DEMO-01"],
  },
  {
    id: "EFFECT-041", name: "Logo flutuante (brand hover)", category: "motion",
    description: "Ícone da marca balança suavemente.", behavior: "@keyframes brand-hover 8 s: sobe 3 px e gira 3° no meio; ícone inclinado −8° com borda e glow violeta.", tech: ["CSS animation"], libraries: [], files: ["components/shell/nav-rail.tsx", STYLES("shell"), STYLES("motion")], origin: [`${O.css} (.brand-icon)`], params: [], usage: "// incluso em .ds-brand-icon", performance: "Só CSS.", limitations: "—", related: ["EFFECT-042"], demos: ["DEMO-35"],
  },
  {
    id: "EFFECT-042", name: "Ponto de status respirando", category: "microinteractions",
    description: "Pontinho esmeralda que pulsa devagar.", behavior: "@keyframes status-breathe 4 s (opacidade 1→0,55) com glow.", tech: ["CSS animation"], libraries: [], files: [STYLES("motion"), STYLES("shell")], origin: [`${O.css} (.status-dot)`], params: [], usage: `<span className="ds-status-dot" />`, performance: "Só CSS.", limitations: "—", related: ["EFFECT-041"], demos: ["DEMO-01", "DEMO-26", "DEMO-30", "DEMO-35"],
  },
  {
    id: "EFFECT-043", name: "Mini gráfico com linha que se desenha", category: "dataviz",
    description: "Gráfico SVG cuja linha se desenha ao aparecer.", behavior: "stroke-dasharray/offset 400→0 em 2 s (chart-draw); área suave embaixo; grade fina.", tech: ["SVG", "CSS animation"], libraries: [], files: ["components/mini-chart.tsx", STYLES("motion")], origin: [O.previews, `${O.css} (.chart-line, @keyframes chart-draw)`], params: [], usage: `<MiniChart />`, performance: "Só CSS.", limitations: "Dados fixos.", related: ["EFFECT-049"], demos: ["DEMO-07"],
  },
  {
    id: "EFFECT-044", name: "Elevação em cards de métrica", category: "hover",
    description: "Cards sobem 2–3 px e a borda acende em ciano ao passar o mouse.", behavior: "transform translateY(−2/−3 px) + border-color ciano 45%, transição de 0,3 s.", tech: ["CSS transitions"], libraries: [], files: [STYLES("saas"), STYLES("shell")], origin: [`${O.css} (.metric:hover, .kanban-task:hover, .stat-item:hover)`], params: [], usage: `<div className="ds-metric">…</div>`, performance: "Só CSS.", limitations: "Desligado com movimento reduzido.", related: ["EFFECT-053", "EFFECT-050"], demos: ["DEMO-02", "DEMO-09", "DEMO-26", "DEMO-27"],
  },
  {
    id: "EFFECT-045", name: "Kanban com arrastar e animação de layout", category: "microinteractions",
    description: "Cartões se reorganizam suavemente entre colunas.", behavior: "AnimatePresence popLayout + layout; arrastar (HTML5 drag) e botão acessível para avançar.", tech: ["Motion (layout)", "HTML5 Drag and Drop"], libraries: ["motion"], files: ["components/saas/kanban-demo.tsx", STYLES("saas")], origin: [O.saas], params: [], usage: `<KanbanDemo />`, performance: "Barato.", limitations: "Dados só da sessão.", related: ["EFFECT-044"], demos: ["DEMO-27"],
  },
  {
    id: "EFFECT-046", name: "Balões de chat animados", category: "transitions",
    description: "Mensagens entram subindo.", behavior: "opacity 0→1 e y 8→0 por mensagem; log com role=log.", tech: ["Motion"], libraries: ["motion"], files: ["components/saas/chat-demo.tsx", STYLES("saas")], origin: [O.saas], params: [], usage: `<ChatDemo />`, performance: "Barato.", limitations: "Sem bot nem serviço externo.", related: ["EFFECT-047"], demos: ["DEMO-28"],
  },
  {
    id: "EFFECT-047", name: "Formulário com confirmação animada", category: "transitions",
    description: "O formulário dá lugar a uma confirmação com escala.", behavior: "AnimatePresence mode=wait entre formulário e sucesso (scale 0,95→1).", tech: ["Motion"], libraries: ["motion"], files: ["components/saas/form-demo.tsx"], origin: [O.saas], params: [], usage: `<FormDemo />`, performance: "Barato.", limitations: "Não envia e-mail.", related: ["EFFECT-046"], demos: ["DEMO-29"],
  },
  {
    id: "EFFECT-048", name: "SculptureScene (Three.js)", category: "3d",
    description: "Escultura WebGL: cubo holográfico (hero) ou torus knot metálico (playground) com anéis, satélites e partículas.",
    behavior: "MeshPhysicalMaterial com clearcoat, iluminação por imagem gerada localmente (PMREM, sem HDR externo), cores lidas dos tokens --ds-scene-*, anéis girando, 3 satélites, 35–70 partículas, rotação que segue o ponteiro com amortecimento, render pausado fora da tela/aba oculta, descarte completo de geometrias, materiais, texturas e listeners ao desmontar; fallback visual se WebGL falhar.", tech: ["Three.js", "WebGL", "PMREMGenerator"], libraries: ["three"],
    files: ["effects/sculpture-scene.tsx", STYLES("three-d")], origin: [O.sculpture, `${O.css} (.scene-host, .scene-fallback)`], params: [{ name: "enabled", type: "boolean", default: "true", description: "Anima a cena." }, { name: "centered", type: "boolean", default: "false", description: "Torus knot centralizado em vez do cubo à direita." }],
    usage: `<div className="relative min-h-[360px]"><SculptureScene centered /></div>`, performance: "Pixel ratio ≤ 1,5 (1 em toque), powerPreference low-power, pausa fora da tela.", limitations: "Precisa de WebGL; ancestral com altura definida; carregado dinamicamente no navegador.", related: ["EFFECT-012", "EFFECT-036"], demos: ["DEMO-01", "DEMO-30"],
  },
  {
    id: "EFFECT-049", name: "RevenueChart (Recharts temático)", category: "dataviz",
    description: "Gráfico de linha responsivo com tooltip e tema da biblioteca.", behavior: "LineChart monotone com grade, eixos em mono, tooltip estilizado e animação ligada ao interruptor de movimento; período 7/30 dias.", tech: ["Recharts"], libraries: ["recharts"], files: ["components/saas/revenue-chart.tsx"], origin: [O.saas],
    params: [{ name: "period", type: '"7 dias"|"30 dias"', default: "—", description: "Recorte dos dados." }], usage: `<RevenueChart period="30 dias" />`, performance: "Recharts responsivo.", limitations: "Dados de exemplo.", related: ["EFFECT-043", "EFFECT-050"], demos: ["DEMO-26"],
  },
  {
    id: "EFFECT-050", name: "Dashboard de demonstração", category: "cards",
    description: "Métricas, gráfico, tabela com status e janela de novo projeto.", behavior: "Alterna período, adiciona/conclui/reabre projetos na sessão; pills de status (emerald/amber).", tech: ["React state", "Radix Dialog"], libraries: ["recharts", "@radix-ui/react-dialog"], files: ["components/saas/dashboard-demo.tsx", STYLES("saas")], origin: [O.saas],
    params: [{ name: "compact", type: "boolean", default: "false", description: "Esconde o gráfico." }], usage: `<DashboardDemo compact />`, performance: "Barato.", limitations: "Dados só da sessão.", related: ["EFFECT-049", "EFFECT-044"], demos: ["DEMO-09", "DEMO-26"],
  },
  {
    id: "EFFECT-051", name: "Sidebar e topbar de vidro retráteis", category: "navigation",
    description: "Barra lateral translúcida que recolhe com curva suave e topbar com blur.", behavior: "Sidebar com blur de 20 px, largura 236→76 px com cubic-bezier(.22,1,.36,1) (0,45 s), textos somem com max-width/opacity; topbar sticky com blur 16 px; no celular a barra desliza.", tech: ["CSS", "backdrop-filter"], libraries: [],
    files: ["components/shell/ds-shell.tsx", STYLES("shell")], origin: [O.shell, `${O.css} (.lab-sidebar, .lab-topbar, .collapsed)`], params: [{ name: "activeId", type: "string", default: '"overview"', description: "Item ativo." }, { name: "onNavigate", type: "(id) => void", default: "—", description: "Navegação sem roteador." }],
    usage: `<DsShell activeId="cards" onNavigate={setId}>…</DsShell>`, performance: "Blur em duas áreas.", limitations: "A sidebar é `position: fixed`; em uma área contida use `contain: layout paint`.", related: ["EFFECT-038", "EFFECT-052"], demos: ["DEMO-35", "DEMO-37", "DEMO-38"],
  },
  {
    id: "EFFECT-052", name: "Paleta de comandos (Ctrl/⌘ K opcional)", category: "navigation",
    description: "Busca rápida de coleções em janela flutuante.", behavior: "Abre pelo botão de busca (ou pelo atalho Ctrl/⌘+K, opcional), filtra por título/subtítulo e mostra estado vazio.", tech: ["Radix Dialog"], libraries: ["@radix-ui/react-dialog"], files: ["components/shell/ds-shell.tsx"], origin: [O.shell], params: [{ name: "shortcut", type: "boolean", default: "false", description: "Liga o atalho Ctrl/⌘ K (no Orion ele já abre o painel do Orion, por isso vem desligado)." }], usage: `<DsShell shortcut>…</DsShell>  // shortcut liga o Ctrl/⌘ K`, performance: "Barato.", limitations: "O atalho Ctrl/⌘ K vem desligado por padrão: no Orion ele já abre o painel do Orion e, com vários shells na página, dispararia todos. A paleta abre pelo botão de busca.", related: ["EFFECT-051"], demos: ["DEMO-36"],
  },
  {
    id: "EFFECT-053", name: "Faixa de números (stat strip)", category: "cards",
    description: "Quatro cards de destaque com ícone que sobem no hover.", behavior: "Gradientes alternados violeta/ciano, borda que acende (violeta) e translateY(−3 px).", tech: ["CSS", "Motion (Reveal)"], libraries: ["motion"], files: ["components/stat-strip.tsx", "components/overview-hero.tsx", STYLES("shell")], origin: [O.overview, `${O.css} (.stat-strip, .stat-item)`], params: [{ name: "items", type: "StatItem[]", default: "4 números do laboratório", description: "Valor, rótulo e ícone." }], usage: `<StatStrip items={[{ value: "24", label: "Componentes", icon: Component }]} />`, performance: "Barato.", limitations: "—", related: ["EFFECT-044", "EFFECT-034"], demos: ["DEMO-02"],
  },
  {
    id: "EFFECT-054", name: "Galeria com filtros e favoritos", category: "cards",
    description: "Cards 3D filtráveis, com favoritos e botão de código.", behavior: "Filtra por grupo, cascata de Reveal, TiltSurface em cada card, favoritos na sessão e CodeDialog.", tech: ["Motion", "React state"], libraries: ["motion"], files: ["components/library-grid.tsx", "components/collection-preview.tsx", STYLES("glass")], origin: [O.previews],
    params: [{ name: "onOpenCategory", type: "(category) => void", default: "—", description: "Navegação sem roteador." }], usage: `<LibraryGrid onOpenCategory={abrir} />`, performance: "Barato.", limitations: "Favoritos só na sessão.", related: ["EFFECT-012", "EFFECT-034"], demos: ["DEMO-01", "DEMO-03", "DEMO-04", "DEMO-05", "DEMO-06", "DEMO-07", "DEMO-08"],
  },
  {
    id: "EFFECT-055", name: "Tokens de cor (OKLCH)", category: "tokens",
    description: "Paleta roxo/violeta/magenta/ciano com esmeralda e âmbar, em OKLCH.", behavior: "Variáveis --ds-* (fundo meia-noite digital, vidro violeta, primário elétrico…), explorador com cópia de cada token.", tech: ["CSS custom properties"], libraries: [], files: [STYLES("tokens"), "components/token-explorer.tsx"], origin: [`${O.css} (:root)`, O.doc],
    params: [], usage: `.meu { background: var(--ds-card); color: var(--ds-foreground); border-color: var(--ds-border); }`, performance: "—", limitations: "Prefixo --ds- para não colidir com os tokens do Orion.", related: ["EFFECT-056", "EFFECT-057"], demos: ["DEMO-33"],
  },
  {
    id: "EFFECT-056", name: "Sistema tipográfico", category: "typography",
    description: "Manrope nos títulos, DM Sans no texto e IBM Plex Mono nos metadados.", behavior: "--ds-font-display/sans/mono; .ds-eyebrow (mono, caixa alta); títulos sem tracking.", tech: ["CSS"], libraries: [], files: [STYLES("tokens"), STYLES("typography"), STYLES("root")], origin: [O.css, O.doc], params: [], usage: `<h1 className="ds-font-display">Precisão. Presença.</h1>`, performance: "—", limitations: "As fontes precisam ser carregadas (a rota /efeitos carrega do Google Fonts).", related: ["EFFECT-055"], demos: ["DEMO-33", "DEMO-34"],
  },
  {
    id: "EFFECT-057", name: "Tokens de ritmo e movimento", category: "tokens",
    description: "Espaçamento 4/8/16/24/32, raios 4/6/8, easing [0.22,1,0.36,1], spring 180/22.", behavior: "Valores usados de forma consistente nas animações extraídas.", tech: ["Documentação de tokens"], libraries: [], files: ["components/token-explorer.tsx", STYLES("tokens")], origin: [O.doc, O.data], params: [], usage: `transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}`, performance: "—", limitations: "—", related: ["EFFECT-055"], demos: ["DEMO-33"],
  },
  {
    id: "EFFECT-058", name: "Sistema de movimento reduzido", category: "accessibility",
    description: "Interruptor de movimento + preferência do sistema, sem erro de hidratação.", behavior: "useDsReducedMotion lê prefers-reduced-motion após a hidratação; DsProvider une com o interruptor; data-ds-motion pausa animações CSS; @media reduce remove animações e transições.", tech: ["matchMedia", "React context", "CSS"], libraries: [],
    files: ["hooks/use-reduced-motion.ts", "hooks/ds-provider.tsx", "ds-root.tsx", STYLES("base")], origin: [O.hook, O.ctx, `${O.css} ([data-motion="off"], prefers-reduced-motion)`], params: [{ name: "motionEnabled", type: "boolean", default: "true", description: "Valor do contexto." }],
    usage: `<DsRoot>…</DsRoot>  // e, dentro: const { motionEnabled, setMotionEnabled } = useDs();`, performance: "—", limitations: "Diferente do original, useDs() sem provider devolve um padrão seguro em vez de lançar erro.", related: ["EFFECT-012", "EFFECT-019"], demos: ["DEMO-25", "DEMO-37"],
  },
  {
    id: "EFFECT-059", name: "Visualizador de código com copiar", category: "microinteractions",
    description: "Janela com o exemplo da coleção e botão de copiar com retorno.", behavior: "Clipboard API com toast de sucesso/erro e ícone que muda.", tech: ["Radix Dialog", "Clipboard API"], libraries: ["@radix-ui/react-dialog", "sonner"], files: ["components/code-dialog.tsx", "data/lab-data.ts", STYLES("documentation")], origin: [O.code, O.data], params: [{ name: "category", type: "Category", default: "—", description: "Coleção do exemplo." }],
    usage: `<CodeDialog category="cards" open={open} onOpenChange={setOpen} />`, performance: "—", limitations: "—", related: ["EFFECT-055"], demos: ["DEMO-40"],
  },
  {
    id: "EFFECT-060", name: "Portal de energia (card de clique)", category: "cards",
    description: "Card futurista que abre como um portal: anéis giram, uma linha de varredura percorre o card e o núcleo sincroniza.", behavior: "Clique alterna aberto/fechado (aria-pressed). Anel tracejado gira 9 s e o secundário 5 s ao contrário; aberto: halo cresce 1,14×, núcleo vira ciano com ícone Check, linha de varredura (2,8 s) e texto troca com blur (AnimatePresence, 0,24 s). Toque encolhe a 0,98.", tech: ["Motion (AnimatePresence)", "CSS animation", "CSS gradients"], libraries: ["motion", "lucide-react"],
    files: ["effects/energy-portal.tsx", STYLES("futuristic")], origin: [O.futuristic, `${O.css} (.energy-portal, .portal-*, @keyframes portal-spin/portal-scan)`], params: [],
    usage: `<EnergyPortalInteraction />`, performance: "Só transform/opacity; animações CSS leves.", limitations: "Tamanho fixo (270×210 px); textos em português dentro do componente.", related: ["EFFECT-061", "EFFECT-017", "EFFECT-015"], demos: ["DEMO-41"],
  },
  {
    id: "EFFECT-061", name: "Reconstrução digital (card que se fragmenta)", category: "cards",
    description: "Card que se desfaz em 22 fragmentos luminosos ao clique e se reconstrói em outra composição.", behavior: "Fases idle→out→in→idle (340 ms + 440 ms): fragmentos ciano/violeta/magenta se espalham e voltam; o conteúdo troca com blur e escala; borda fica magenta durante a troca; botão desabilitado (aria-busy) até terminar. Sem movimento, apenas troca o estado.", tech: ["Motion (AnimatePresence)", "CSS"], libraries: ["motion", "lucide-react"],
    files: ["effects/digital-rebuild.tsx", STYLES("futuristic")], origin: [O.futuristic, `${O.css} (.digital-rebuild, .rebuild-*)`], params: [],
    usage: `<DigitalRebuildInteraction />`, performance: "22 elementos só durante a transição (~0,8 s).", limitations: "Tamanho fixo (270×210 px).", related: ["EFFECT-060", "EFFECT-033", "EFFECT-017"], demos: ["DEMO-42"],
  },
];

export interface DemoMeta { id: string; name: string; origin: string; collection: string; effects: string[] }
/** Todas as demonstrações do Premium UI Lab (a unidade do inventário), cada uma ligada aos efeitos que combina. */
export const DEMOS: DemoMeta[] = [
  { id: "DEMO-01", name: "Hero da visão geral (atmosfera, cubo 3D, entradas, parallax)", origin: `${O.overview}`, collection: "Visão geral", effects: ["EFFECT-001", "EFFECT-002", "EFFECT-006", "EFFECT-019", "EFFECT-028", "EFFECT-035", "EFFECT-036", "EFFECT-040", "EFFECT-042", "EFFECT-048", "EFFECT-054"] },
  { id: "DEMO-02", name: "Faixa de números (stat strip)", origin: O.overview, collection: "Visão geral", effects: ["EFFECT-034", "EFFECT-044", "EFFECT-053"] },
  { id: "DEMO-03", name: "Galeria · Glassmorphism", origin: O.previews, collection: "Galeria", effects: ["EFFECT-008", "EFFECT-010", "EFFECT-012", "EFFECT-013", "EFFECT-014", "EFFECT-018", "EFFECT-034", "EFFECT-054"] },
  { id: "DEMO-04", name: "Galeria · Botões & interações", origin: O.previews, collection: "Galeria", effects: ["EFFECT-009", "EFFECT-012", "EFFECT-014", "EFFECT-018", "EFFECT-019", "EFFECT-020", "EFFECT-027", "EFFECT-034", "EFFECT-054"] },
  { id: "DEMO-05", name: "Galeria · Motion design", origin: O.previews, collection: "Galeria", effects: ["EFFECT-009", "EFFECT-014", "EFFECT-018", "EFFECT-029", "EFFECT-030", "EFFECT-054"] },
  { id: "DEMO-06", name: "Galeria · Backgrounds & luz (aurora)", origin: O.previews, collection: "Galeria", effects: ["EFFECT-003", "EFFECT-014", "EFFECT-018", "EFFECT-054"] },
  { id: "DEMO-07", name: "Galeria · Componentes SaaS (mini gráfico)", origin: O.previews, collection: "Galeria", effects: ["EFFECT-014", "EFFECT-018", "EFFECT-043", "EFFECT-054"] },
  { id: "DEMO-08", name: "Galeria · Experimental (perspectiva)", origin: O.previews, collection: "Galeria", effects: ["EFFECT-009", "EFFECT-012", "EFFECT-014", "EFFECT-016", "EFFECT-018", "EFFECT-054"] },
  { id: "DEMO-09", name: "Playground da visão geral (dashboard compacto)", origin: O.overview, collection: "Visão geral", effects: ["EFFECT-034", "EFFECT-044", "EFFECT-050"] },
  { id: "DEMO-10", name: "Cards · Glass surface", origin: O.cat, collection: "Cards & superfícies", effects: ["EFFECT-008", "EFFECT-010", "EFFECT-013"] },
  { id: "DEMO-11", name: "Cards · Iluminação dinâmica", origin: O.cat, collection: "Cards & superfícies", effects: ["EFFECT-007", "EFFECT-009", "EFFECT-012"] },
  { id: "DEMO-12", name: "Cards · Borda viva", origin: O.cat, collection: "Cards & superfícies", effects: ["EFFECT-009", "EFFECT-015"] },
  { id: "DEMO-13", name: "Cards · Camadas & estados (flip)", origin: O.cat, collection: "Cards & superfícies", effects: ["EFFECT-008", "EFFECT-010", "EFFECT-017", "EFFECT-022"] },
  { id: "DEMO-14", name: "Botões · Magnetic button", origin: O.cat, collection: "Botões & interações", effects: ["EFFECT-019", "EFFECT-021", "EFFECT-024"] },
  { id: "DEMO-15", name: "Botões · Ripple effect", origin: O.cat, collection: "Botões & interações", effects: ["EFFECT-020", "EFFECT-023", "EFFECT-024"] },
  { id: "DEMO-16", name: "Botões · Estados de carregamento", origin: O.cat, collection: "Botões & interações", effects: ["EFFECT-021", "EFFECT-025"] },
  { id: "DEMO-17", name: "Botões · Glow & toggle", origin: O.cat, collection: "Botões & interações", effects: ["EFFECT-022", "EFFECT-026"] },
  { id: "DEMO-18", name: "Motion · Floating spring", origin: O.cat, collection: "Motion design", effects: ["EFFECT-029", "EFFECT-030"] },
  { id: "DEMO-19", name: "Motion · Kinetic typography", origin: O.cat, collection: "Motion design", effects: ["EFFECT-031"] },
  { id: "DEMO-20", name: "Motion · Animated counter", origin: O.cat, collection: "Motion design", effects: ["EFFECT-032"] },
  { id: "DEMO-21", name: "Motion · Transições entre estados", origin: O.cat, collection: "Motion design", effects: ["EFFECT-033"] },
  { id: "DEMO-22", name: "Backgrounds · Aurora", origin: O.cat, collection: "Backgrounds & luz", effects: ["EFFECT-003"] },
  { id: "DEMO-23", name: "Backgrounds · Mesh gradient", origin: O.cat, collection: "Backgrounds & luz", effects: ["EFFECT-004"] },
  { id: "DEMO-24", name: "Backgrounds · Partículas", origin: O.cat, collection: "Backgrounds & luz", effects: ["EFFECT-005"] },
  { id: "DEMO-25", name: "Backgrounds · Cursor-following light (com intensidade e movimento)", origin: O.cat, collection: "Backgrounds & luz", effects: ["EFFECT-007", "EFFECT-058"] },
  { id: "DEMO-26", name: "SaaS · Dashboard (métricas, gráfico, tabela)", origin: O.saas, collection: "Componentes SaaS", effects: ["EFFECT-028", "EFFECT-042", "EFFECT-044", "EFFECT-049", "EFFECT-050"] },
  { id: "DEMO-27", name: "SaaS · Kanban", origin: O.saas, collection: "Componentes SaaS", effects: ["EFFECT-044", "EFFECT-045"] },
  { id: "DEMO-28", name: "SaaS · Chat", origin: O.saas, collection: "Componentes SaaS", effects: ["EFFECT-046"] },
  { id: "DEMO-29", name: "SaaS · Formulário", origin: O.saas, collection: "Componentes SaaS", effects: ["EFFECT-047"] },
  { id: "DEMO-30", name: "Experimental · Sculpture playground (Three.js)", origin: O.cat, collection: "Experimental", effects: ["EFFECT-042", "EFFECT-048"] },
  { id: "DEMO-31", name: "Experimental · Holographic surface", origin: O.cat, collection: "Experimental", effects: ["EFFECT-011"] },
  { id: "DEMO-32", name: "Experimental · Perspective layers", origin: O.cat, collection: "Experimental", effects: ["EFFECT-012", "EFFECT-016"] },
  { id: "DEMO-33", name: "Tokens · Explorador (paleta, tipografia, ritmo, uso semântico)", origin: O.doc, collection: "Design tokens", effects: ["EFFECT-055", "EFFECT-056", "EFFECT-057"] },
  { id: "DEMO-34", name: "Documentação · Stack, estrutura e como reutilizar", origin: O.doc, collection: "Documentação", effects: ["EFFECT-056"] },
  { id: "DEMO-35", name: "Shell · Sidebar, navegação e marca", origin: O.shell, collection: "Shell", effects: ["EFFECT-001", "EFFECT-027", "EFFECT-038", "EFFECT-039", "EFFECT-041", "EFFECT-042", "EFFECT-051"] },
  { id: "DEMO-36", name: "Shell · Paleta de comandos", origin: O.shell, collection: "Shell", effects: ["EFFECT-052"] },
  { id: "DEMO-37", name: "Shell · Preferências, notificações e favoritos", origin: O.shell, collection: "Shell", effects: ["EFFECT-051", "EFFECT-058"] },
  { id: "DEMO-38", name: "Shell · Transição de página e rodapé", origin: O.shell, collection: "Shell", effects: ["EFFECT-037", "EFFECT-051"] },
  { id: "DEMO-39", name: "Atmosfera viva do fundo da página", origin: O.atmosphere, collection: "Shell", effects: ["EFFECT-001", "EFFECT-002", "EFFECT-006"] },
  { id: "DEMO-40", name: "Janela de código com copiar", origin: O.code, collection: "Shell", effects: ["EFFECT-059"] },
  { id: "DEMO-41", name: "Cards · Portal de energia", origin: O.cat, collection: "Cards & superfícies", effects: ["EFFECT-060"] },
  { id: "DEMO-42", name: "Cards · Reconstrução digital", origin: O.cat, collection: "Cards & superfícies", effects: ["EFFECT-061"] },
];
