import { createFileRoute } from "@tanstack/react-router";

import { FrentesMock } from "@/components/mock/FrentesMock";
import { PlanShell } from "@/components/PlanShell";

export const Route = createFileRoute("/mockup-frentes")({
  head: () => ({ meta: [{ title: "Orion · Mockup de frentes" }, { name: "robots", content: "noindex" }] }),
  component: () => (<PlanShell active={0}><FrentesMock /></PlanShell>),
});
