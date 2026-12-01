import { describe, expect, it } from "vitest";

import { splitPlace } from "@/lib/meeting-place";

describe("local do compromisso", () => {
  it("deixa como está quando cabe", () => { expect(splitPlace(" https://meet.google.com/abc-defg-hij ", "")).toEqual({ place: "https://meet.google.com/abc-defg-hij", notes: "" }); });
  it("convite longo: o link vira o local e o texto vai para os detalhes", () => {
    const invite = `Reunião de Treinamento ${"x ".repeat(150)} https://meet.google.com/abc-defg-hij fim`;
    const r = splitPlace(invite, "nota");
    expect(r.place).toBe("https://meet.google.com/abc-defg-hij"); expect(r.notes).toBe(`nota\n\n${invite}`);
  });
  it("texto longo sem link: corta no limite sem perder o texto", () => {
    const r = splitPlace("a".repeat(500), ""); expect(r.place.length).toBeLessThanOrEqual(200); expect(r.notes).toBe("a".repeat(500));
  });
});
