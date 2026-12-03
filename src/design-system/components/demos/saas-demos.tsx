/* Demos SaaS: abas Dashboard, Kanban, Chat e Formulário com transição.
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

import { DsButton } from "../ds-button";
import { ChatDemo } from "../saas/chat-demo";
import { DashboardDemo } from "../saas/dashboard-demo";
import { FormDemo } from "../saas/form-demo";
import { KanbanDemo } from "../saas/kanban-demo";

export function SaaSDemos() {
  const [view, setView] = useState("Dashboard");
  return (
    <>
      <div className="ds-segmented w-fit">
        {["Dashboard", "Kanban", "Chat", "Formulário"].map((tab) => (
          <DsButton
            variant="ghost"
            key={tab}
            className={view === tab ? "ds-active" : ""}
            onClick={() => setView(tab)}
            aria-pressed={view === tab}
          >
            {tab}
          </DsButton>
        ))}
      </div>
      <div className="flex justify-end mt-3">
        <span className="ds-card-tag">WORKSPACE DE DEMONSTRAÇÃO · DADOS DA SESSÃO</span>
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={view}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          {view === "Dashboard" ? (
            <DashboardDemo />
          ) : view === "Kanban" ? (
            <KanbanDemo />
          ) : view === "Chat" ? (
            <ChatDemo />
          ) : (
            <FormDemo />
          )}
        </motion.div>
      </AnimatePresence>
    </>
  );
}
