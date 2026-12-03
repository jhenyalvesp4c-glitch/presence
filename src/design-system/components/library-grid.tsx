/* FX: LibraryGrid — galeria com filtros, cards 3D, favoritos e código. Sem roteador: use onOpenCategory.
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { useState } from "react";
import { ArrowUpRight, Code2, Star } from "lucide-react";

import { previews, type Category } from "../data/lab-data";
import { Reveal } from "../effects/reveal";
import { TiltSurface } from "../effects/tilt-surface";
import { useDs } from "../hooks/ds-provider";
import { CodeDialog } from "./code-dialog";
import { CollectionPreview } from "./collection-preview";
import { DsButton } from "./ds-button";

export function LibraryGrid({ onOpenCategory }: { onOpenCategory?: (category: Category) => void }) {
  const [filter, setFilter] = useState("Todos"),
    [codeCategory, setCodeCategory] = useState<Category>("cards"),
    [codeOpen, setCodeOpen] = useState(false);
  const { favorites, toggleFavorite } = useDs();
  return (
    <section>
      <div className="ds-section-heading">
        <div>
          <h2>
            Explore o laboratório
            <span className="ds-text-muted text-[10px] ds-font-mono ml-3">06 COLEÇÕES</span>
          </h2>
          <p>Um novo olhar para cada detalhe da interface.</p>
        </div>
        <div className="ds-segmented" aria-label="Filtrar coleções">
          {["Todos", "Interface", "Motion", "Efeitos"].map((item) => (
            <DsButton
              key={item}
              variant="ghost"
              className={filter === item ? "ds-active" : ""}
              onClick={() => setFilter(item)}
              aria-pressed={filter === item}
            >
              {item}
            </DsButton>
          ))}
        </div>
      </div>
      <div className="ds-library-grid" key={filter}>
        {previews
          .filter((item) => filter === "Todos" || item.group === filter)
          .map((item, index) => (
            <Reveal key={item.id} delay={index * 0.035}>
              <TiltSurface className={`ds-card collection-${item.id}`}>
                <div
                  className={`ds-card-preview ${item.id === "glass" ? "ds-ambient-preview" : "ds-preview-grid"}`}
                >
                  <CollectionPreview id={item.id} />
                </div>
                <div className="ds-card-info">
                  <div className="flex justify-between items-center gap-2">
                    <a href={`#${item.category}`} onClick={(event) => { event.preventDefault(); onOpenCategory?.(item.category); }} className="flex items-center gap-2 hover:text-[var(--ds-primary)]">
                      <h3>
                        {item.title}
                        {item.fresh && <span className="ds-new-pill">NEW</span>}
                      </h3>
                    </a>
                    <a
                      href={`#${item.category}`}
                      onClick={(event) => {
                        event.preventDefault();
                        onOpenCategory?.(item.category);
                      }}
                      aria-label={`Explorar ${item.title}`}
                      className="ds-text-muted hover:text-[var(--ds-primary)]"
                    >
                      <ArrowUpRight size={14} />
                    </a>
                  </div>
                  <p>{item.description}</p>
                  <div className="ds-card-meta">
                    <span className="ds-card-tag">{item.tag}</span>
                    <div className="ds-card-actions">
                      <DsButton
                        variant="ghost"
                        size="icon"
                        className={`ds-icon-control ${favorites.includes(item.id) ? "!text-[var(--ds-amber)]" : ""}`}
                        title={
                          favorites.includes(item.id) ? "Remover favorito" : "Adicionar favorito"
                        }
                        aria-label={`${favorites.includes(item.id) ? "Remover" : "Favoritar"} ${item.title}`}
                        aria-pressed={favorites.includes(item.id)}
                        onClick={() => toggleFavorite(item.id)}
                      >
                        <Star fill={favorites.includes(item.id) ? "currentColor" : "none"} />
                      </DsButton>
                      <DsButton
                        variant="ghost"
                        size="icon"
                        className="ds-icon-control"
                        title={`Código de ${item.title}`}
                        onClick={() => {
                          setCodeCategory(item.category);
                          setCodeOpen(true);
                        }}
                      >
                        <Code2 />
                      </DsButton>
                    </div>
                  </div>
                </div>
              </TiltSurface>
            </Reveal>
          ))}
      </div>
      <CodeDialog category={codeCategory} open={codeOpen} onOpenChange={setCodeOpen} />
    </section>
  );
}
