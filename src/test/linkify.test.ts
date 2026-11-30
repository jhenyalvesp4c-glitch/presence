import { describe, expect, it } from "vitest";

import { splitLinks } from "@/lib/linkify";

describe("links clicáveis", () => {
  it("separa o texto e o endereço", () => {
    expect(splitLinks("Entre em https://meet.example.test/abc-def agora")).toEqual([{ text: "Entre em " }, { text: "https://meet.example.test/abc-def", url: "https://meet.example.test/abc-def" }, { text: " agora" }]);
  });
  it("não leva a pontuação do fim para o endereço", () => {
    expect(splitLinks("Link: https://exemplo.test/x).")[1]).toEqual({ text: "https://exemplo.test/x", url: "https://exemplo.test/x" });
  });
  it("texto sem endereço fica como está", () => { expect(splitLinks("sala 3")).toEqual([{ text: "sala 3" }]); });
});
