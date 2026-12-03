import { createFileRoute } from "@tanstack/react-router";

import { ShowcasePage } from "@/design-system/showcase/showcase-page";

export const Route = createFileRoute("/efeitos")({
  head: () => ({
    meta: [{ title: "Visual Effects Showcase · Orion" }, { name: "description", content: "Laboratório visual com todos os efeitos extraídos do Premium UI Lab: demonstrações ao vivo, controles, comparação e código." }],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;450;500;550;600;650;700&family=Manrope:wght@400;500;600;650;700;750;800&family=IBM+Plex+Mono:wght@400;500&display=swap" },
    ],
  }),
  component: ShowcasePage,
});
