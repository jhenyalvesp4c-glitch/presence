# EFFECT-046 · Balões de chat animados

- **Categoria:** Transitions
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-046)
- **Demonstrações originais:** DEMO-28
- **Efeitos relacionados:** [EFFECT-047](./EFFECT-047.md)

## 1. Descrição visual

Mensagens entram subindo.

## 2. Comportamento e funcionamento

opacity 0→1 e y 8→0 por mensagem; log com role=log.

## 3. Tecnologia e bibliotecas

- Técnicas: Motion
- Bibliotecas (além de React): motion

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/components/saas/chat-demo.tsx`
- `src/design-system/styles/saas.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/saas-demos.tsx`

## 5. Parâmetros configuráveis

Sem parâmetros: vem pronto no CSS/componente.

## 6. Configurações de animação (valores lidos do código)

- `components/saas/chat-demo.tsx: initial={{ opacity: 0, y: 8 }}`
- `components/saas/chat-demo.tsx: animate={{ opacity: 1, y: 0 }}`
- `buttons.css: transition:`

## 7. Código-fonte completo

### `src/design-system/components/saas/chat-demo.tsx`

```tsx
/* FX: ChatDemo — conversa local com balões que entram animados.
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Send } from "lucide-react";
import { toast } from "sonner";

import { DsButton } from "../ds-button";

export function ChatDemo() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    { id: 1, text: "O novo design system está pronto para revisão. ✨", self: false },
    { id: 2, text: "Adorei a profundidade dos cards. Vamos explorar as animações?", self: true },
  ]);
  const send = (event: FormEvent) => {
    event.preventDefault();
    if (!message.trim()) return;
    setMessages((items) => [...items, { id: Date.now(), text: message.trim(), self: true }]);
    setMessage("");
    toast.success("Mensagem enviada na demonstração");
  };
  return (
    <div className="max-w-2xl mt-6">
      <div className="flex gap-3 items-center border-b border-[color:var(--ds-border)] pb-4">
        <span className="ds-avatar">LC</span>
        <div>
          <h3 className="text-xs">Lucas Costa</h3>
          <small className="text-[9px] ds-text-emerald">Online</small>
        </div>
        <span className="ds-card-tag ml-auto">DEMO</span>
      </div>
      <div className="ds-chat-log" role="log" aria-label="Mensagens">
        <AnimatePresence>
          {messages.map((item) => (
            <motion.div
              key={item.id}
              className={`ds-chat-bubble ${item.self ? "ds-self" : ""}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {item.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <form onSubmit={send} className="flex gap-3">
        <input
          aria-label="Mensagem"
          className="ds-input"
          placeholder="Escreva uma mensagem..."
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          maxLength={500}
        />
        <DsButton
          type="submit"
          variant="neon"
          size="icon"
          aria-label="Enviar mensagem"
          disabled={!message.trim()}
        >
          <Send />
        </DsButton>
      </form>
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

### CSS do efeito · `src/design-system/styles/glass.css` (regras usadas por este efeito)

```css
.ds-card-tag {
  font-family: var(--ds-font-mono);
  color: var(--ds-muted-foreground);
  font-size: 8px;
  border: 1px solid var(--ds-border);
  padding: 3px 5px;
  border-radius: 3px;
}

@media (max-width: 520px) {
  .ds-card-tag {
      font-size: 6px;
    }
}
```

### CSS do efeito · `src/design-system/styles/root.css` (regras usadas por este efeito)

```css
.ds-text-emerald { color: var(--ds-emerald); }
```

### CSS do efeito · `src/design-system/styles/saas.css` (regras usadas por este efeito)

```css
.ds-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-size: 10px;
  background: linear-gradient(145deg, var(--ds-deep-teal), var(--ds-secondary));
  color: var(--ds-primary);
  border: 1px solid var(--ds-border);
  flex-shrink: 0;
}

.ds-chat-log {
  display: flex;
  flex-direction: column;
  gap: 14px;
  height: 235px;
  overflow-y: auto;
  padding: 15px 0;
}

.ds-chat-bubble {
  align-self: flex-start;
  max-width: 80%;
  border: 1px solid var(--ds-border);
  background: var(--ds-secondary);
  border-radius: 6px;
  padding: 12px 15px;
  font-size: 12px;
  line-height: 1.7;
}

.ds-chat-bubble.ds-self {
  align-self: flex-end;
  background: color-mix(in oklch, var(--ds-primary) 10%, var(--ds-card));
  border-color: color-mix(in oklch, var(--ds-primary) 22%, transparent);
}

@media (max-width: 520px) {
  .ds-topbar-actions .ds-avatar {
      display: none;
    }
}
```

## 8. Como usar em outro componente

```tsx
<ChatDemo />
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Barato.

## 10. Limitações conhecidas

Sem bot nem serviço externo.

## 11. Teste

Resultado registrado: renderização ✓; envia mensagem ✓ (2026-12-03)
