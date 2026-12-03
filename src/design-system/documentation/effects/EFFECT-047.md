# EFFECT-047 · Formulário com confirmação animada

- **Categoria:** Transitions
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-047)
- **Demonstrações originais:** DEMO-29
- **Efeitos relacionados:** [EFFECT-046](./EFFECT-046.md)

## 1. Descrição visual

O formulário dá lugar a uma confirmação com escala.

## 2. Comportamento e funcionamento

AnimatePresence mode=wait entre formulário e sucesso (scale 0,95→1).

## 3. Tecnologia e bibliotecas

- Técnicas: Motion
- Bibliotecas (além de React): motion

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/components/saas/form-demo.tsx`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/saas-demos.tsx`

## 5. Parâmetros configuráveis

Sem parâmetros: vem pronto no CSS/componente.

## 6. Configurações de animação (valores lidos do código)

- `components/saas/form-demo.tsx: initial={{ opacity: 0, scale: 0.95 }}`
- `components/saas/form-demo.tsx: animate={{ opacity: 1, scale: 1 }}`
- `components/saas/form-demo.tsx: initial={{ opacity: 0 }}`
- `components/saas/form-demo.tsx: animate={{ opacity: 1 }}`
- `buttons.css: transition:`

## 7. Código-fonte completo

### `src/design-system/components/saas/form-demo.tsx`

```tsx
/* FX: FormDemo — formulário com troca animada para a confirmação.
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check } from "lucide-react";

import { DsButton } from "../ds-button";

export function FormDemo() {
  const [name, setName] = useState(""),
    [email, setEmail] = useState(""),
    [submitted, setSubmitted] = useState(false);
  return (
    <div className="max-w-md mt-8">
      <AnimatePresence mode="wait">
        {submitted ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="py-12 text-center"
          >
            <span className="ds-stat-icon !text-[var(--ds-emerald)] mx-auto mb-5">
              <Check />
            </span>
            <h3 className="text-lg">Tudo certo, {name}.</h3>
            <p className="text-xs ds-text-muted mt-3">
              Seu convite de demonstração foi confirmado.
            </p>
            <DsButton variant="glass" className="mt-6" onClick={() => setSubmitted(false)}>
              Novo convite
            </DsButton>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onSubmit={(event) => {
              event.preventDefault();
              setSubmitted(true);
            }}
            className="space-y-5"
          >
            <div>
              <label className="block text-xs mb-2" htmlFor="invite-name">
                Nome
              </label>
              <input
                id="invite-name"
                className="ds-input"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Seu nome"
                maxLength={50}
              />
            </div>
            <div>
              <label className="block text-xs mb-2" htmlFor="invite-email">
                E-mail
              </label>
              <input
                id="invite-email"
                className="ds-input"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="voce@empresa.com"
              />
            </div>
            <label className="flex items-center gap-3 text-xs ds-text-muted">
              <input required type="checkbox" className="ds-accent size-4" />
              Concordo com o convite de demonstração.
            </label>
            <DsButton type="submit" variant="neon">
              <ArrowUpRight />
              Confirmar convite
            </DsButton>
            <p className="text-[10px] ds-text-muted">
              Demonstração local. Nenhum e-mail será enviado.
            </p>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
```

### CSS do efeito · `src/design-system/styles/buttons.css` (regras usadas por este efeito)

```css
.ds-input {
  width: 100%;
  height: 39px;
  border: 1px solid var(--ds-border);
  background: var(--ds-background);
  padding: 0 12px;
  border-radius: 6px;
  font-size: 12px;
}

.ds-input::placeholder {
  color: var(--ds-muted-foreground);
}

.ds-input {
  transition:
    border-color 0.3s,
    box-shadow 0.3s;
}

.ds-input:focus {
  border-color: var(--ds-violet);
  box-shadow: 0 0 18px color-mix(in oklch, var(--ds-violet) 12%, transparent);
}
```

### CSS do efeito · `src/design-system/styles/root.css` (regras usadas por este efeito)

```css
.ds-text-muted { color: var(--ds-muted-foreground); }

.ds-accent { accent-color: var(--ds-primary); }
```

### CSS do efeito · `src/design-system/styles/shell.css` (regras usadas por este efeito)

```css
.ds-stat-icon {
  color: var(--ds-primary);
  width: 34px;
  height: 34px;
  border: 1px solid var(--ds-border);
  border-radius: 7px;
  display: grid;
  place-items: center;
  background: var(--ds-card);
}

.ds-stat-item:nth-child(2) .ds-stat-icon {
  color: var(--ds-violet);
}

.ds-stat-item:nth-child(3) .ds-stat-icon {
  color: var(--ds-emerald);
}

.ds-stat-item:nth-child(4) .ds-stat-icon {
  color: var(--ds-amber);
}

@media (max-width: 800px) {
  .ds-stat-icon {
      display: none;
    }
}

.ds-stat-icon {
  background: color-mix(in oklch, var(--ds-violet) 12%, var(--ds-card));
  border-color: color-mix(in oklch, var(--ds-violet) 25%, var(--ds-border));
}

.ds-stat-item:nth-child(2) .ds-stat-icon,
.ds-stat-item:nth-child(4) .ds-stat-icon {
  color: var(--ds-cyan);
}

.ds-stat-item:nth-child(3) .ds-stat-icon {
  color: var(--ds-magenta);
}

@media (max-width: 520px) {
  .ds-stat-item .ds-stat-icon {
      display: grid;
      width: 28px;
      height: 28px;
      flex-shrink: 0;
    }
}
```

## 8. Como usar em outro componente

```tsx
<FormDemo />
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Barato.

## 10. Limitações conhecidas

Não envia e-mail.

## 11. Teste

Resultado registrado: renderização ✓; confirma o convite ✓ (2026-12-03)
