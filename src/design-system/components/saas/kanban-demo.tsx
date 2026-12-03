/* FX: KanbanDemo — quadro com arrastar e soltar, animação de layout (AnimatePresence popLayout) e botão acessível.
 * Origem: Premium UI Lab (screenshot-match). Classes com prefixo ds-, tokens --ds-*. */
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check, Plus } from "lucide-react";

import { DsButton } from "../ds-button";

const initialTasks = [
  { id: 1, title: "Definir tokens de cor", label: "DESIGN SYSTEM", column: 0 },
  { id: 2, title: "Animações do onboarding", label: "MOTION", column: 0 },
  { id: 3, title: "Refinar os glass cards", label: "INTERFACE", column: 1 },
  { id: 4, title: "Biblioteca de ícones", label: "DESIGN SYSTEM", column: 2 },
];
export function KanbanDemo() {
  const [tasks, setTasks] = useState(initialTasks),
    [taskName, setTaskName] = useState("");
  const move = (id: number, column: number) =>
    setTasks((items) => items.map((item) => (item.id === id ? { ...item, column } : item)));
  return (
    <div>
      <form
        className="flex gap-3 max-w-md mt-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (!taskName.trim()) return;
          setTasks((items) => [
            ...items,
            { id: Date.now(), title: taskName.trim(), label: "INTERFACE", column: 0 },
          ]);
          setTaskName("");
        }}
      >
        <input
          className="ds-input"
          aria-label="Nova tarefa"
          placeholder="Nova tarefa..."
          required
          value={taskName}
          onChange={(event) => setTaskName(event.target.value)}
        />
        <DsButton variant="neon" type="submit" size="icon" aria-label="Adicionar tarefa">
          <Plus />
        </DsButton>
      </form>
      <div className="ds-kanban-board">
        {["A fazer", "Em andamento", "Concluído"].map((column, index) => (
          <section
            key={column}
            className="ds-kanban-column"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              const id = Number(event.dataTransfer.getData("text/plain"));
              if (Number.isFinite(id)) move(id, index);
            }}
          >
            <h3 className="flex justify-between px-3 text-xs">
              {column}
              <span className="ds-font-mono ds-text-muted">
                {tasks.filter((item) => item.column === index).length}
              </span>
            </h3>
            <AnimatePresence mode="popLayout">
              {tasks
                .filter((task) => task.column === index)
                .map((task) => (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    key={task.id}
                    className="ds-kanban-task"
                    draggable
                    onDragStart={(event) => {
                      const transfer =
                        "dataTransfer" in event ? (event.dataTransfer as DataTransfer) : null;
                      transfer?.setData("text/plain", String(task.id));
                    }}
                  >
                    <span className="ds-eyebrow !text-[7px] ds-text-violet">{task.label}</span>
                    <p className="mt-2">{task.title}</p>
                    <div className="flex justify-between items-center">
                      <span className="ds-avatar !size-5 !text-[6px]">JA</span>
                      <DsButton
                        variant="ghost"
                        size="icon"
                        className="size-6 ds-icon-control"
                        aria-label={`${index === 2 ? "Reabrir" : "Avançar"} ${task.title}`}
                        onClick={() => move(task.id, (index + 1) % 3)}
                      >
                        {index === 2 ? <Check /> : <ArrowRight />}
                      </DsButton>
                    </div>
                  </motion.div>
                ))}
            </AnimatePresence>
          </section>
        ))}
      </div>
    </div>
  );
}
