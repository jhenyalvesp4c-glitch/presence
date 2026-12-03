/* Página de documentação do laboratório (stack, estrutura, como reutilizar, acessibilidade e escopo).
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { ArrowUpRight, Box, ShieldCheck } from "lucide-react";

import { codeExamples, type Category } from "../data/lab-data";
import { DsButton } from "./ds-button";

export function Documentation({ onNavigate }: { onNavigate?: (category: Category) => void }) {
  return (
    <article className="ds-doc-content">
      <div className="border-y border-[color:var(--ds-border)] py-6">
        <span className="ds-eyebrow ds-text-primary">BUILD SOMETHING EXTRAORDINARY</span>
        <h2 className="!mt-3 !text-3xl">Seu próximo produto começa aqui.</h2>
        <p>
          Uma biblioteca independente de componentes visuais. Cada efeito foi separado para que você
          possa estudar, adaptar e levar a experiência para outro projeto.
        </p>
      </div>
      <h2>Stack</h2>
      <div className="flex flex-wrap gap-2">
        {[
          "React 19",
          "TypeScript",
          "TanStack Start",
          "Tailwind CSS 4",
          "Motion",
          "Three.js",
          "Recharts",
          "Radix UI",
        ].map((tech) => (
          <span key={tech} className="ds-card-tag !text-[10px] !px-3 !py-2">
            {tech}
          </span>
        ))}
      </div>
      <h2>Comece por aqui</h2>
      <pre className="ds-code-block">{`bun install\nbun run dev\n\n# Testes\nbun run test`}</pre>
      <h2>Estrutura do laboratório</h2>
      <pre className="ds-code-block">{`src/\n├── components/lab/\n│   ├── effects.tsx          # Tilt, magnetic, ripple, reveal, backgrounds\n│   ├── sculpture-scene.tsx  # WebGL, iluminação e escultura\n│   ├── saas-demos.tsx       # Dashboard, kanban, chat e formulário\n│   ├── previews.tsx         # Prévias e galeria\n│   └── lab-shell.tsx        # Navegação e command palette\n├── lib/lab-data.ts          # Catálogo e exemplos\n├── routes/                 # Páginas do laboratório\n└── styles.css              # Tokens e efeitos visuais`}</pre>
      <h2>Reutilizar um componente</h2>
      <ol className="list-decimal pl-5 space-y-2">
        <li>
          Copie o componente de <code className="ds-text-turquoise">components/lab</code> e seus
          imports.
        </li>
        <li>
          Leve os tokens de <code className="ds-text-turquoise">styles.css</code> e as classes
          correspondentes ao efeito.
        </li>
        <li>Instale apenas as dependências utilizadas pelo componente.</li>
        <li>
          Envolva os efeitos, demonstrações e a galeria com{" "}
          <code className="ds-text-turquoise">DsProvider</code> para compartilhar as preferências de
          movimento do laboratório.
        </li>
      </ol>
      <h2>Exemplo · Magnetic button</h2>
      <pre className="ds-code-block">{codeExamples.buttons}</pre>
      <div className="flex flex-wrap gap-3 mt-5">
        <DsButton variant="neon" asChild>
          <a href="#buttons" onClick={(event) => { event.preventDefault(); onNavigate?.("buttons"); }}>
            Experimentar botões
            <ArrowUpRight />
          </a>
        </DsButton>
        <DsButton variant="glass" asChild>
          <a href="#tokens" onClick={(event) => { event.preventDefault(); onNavigate?.("tokens"); }}>
            Ver design tokens
            <ArrowUpRight />
          </a>
        </DsButton>
      </div>
      <h2 className="flex items-center gap-2">
        <ShieldCheck size={20} className="ds-text-emerald" />
        Acessibilidade & performance
      </h2>
      <p>
        A preferência <code className="ds-text-turquoise">prefers-reduced-motion</code> pausa os
        movimentos ambientes. Os controles têm nomes acessíveis, foco visível e navegação por
        teclado. Diálogos usam foco gerenciado pelo Radix UI. Three.js é carregado após a
        hidratação, usa resolução limitada e libera geometrias, materiais e listeners ao desmontar.
        A renderização pausa fora da área visível ou em abas ocultas.
      </p>
      <h2 className="flex items-center gap-2">
        <Box size={20} className="ds-text-violet" />
        Escopo das demonstrações
      </h2>
      <p>
        Projetos, tarefas, mensagens e favoritos existem somente durante a sessão atual. Não há
        login, envio de e-mails, inteligência artificial ou publicação real nas demonstrações.
        Recarregar a página restaura os dados de exemplo.
      </p>
      <h2>Referência técnica</h2>
      <p>
        O README do projeto documenta os parâmetros, dependências, tokens e exemplos de cada
        componente. Os botões “Ver código” abrem exemplos prontos para estudo.
      </p>
    </article>
  );
}
