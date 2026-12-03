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
