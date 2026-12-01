import { describe, expect, it } from "vitest";

import { normWhatsappUrl } from "@/lib/whatsapp-link";

describe("link do grupo do WhatsApp", () => {
  it("aceita convite com ou sem https e só o código", () => {
    expect(normWhatsappUrl("https://chat.whatsapp.com/AbCdEfGhIjKlMnOpQrStUv")).toBe("https://chat.whatsapp.com/AbCdEfGhIjKlMnOpQrStUv");
    expect(normWhatsappUrl(" chat.whatsapp.com/AbCdEfGhIjKlMnOpQrStUv ")).toBe("https://chat.whatsapp.com/AbCdEfGhIjKlMnOpQrStUv");
    expect(normWhatsappUrl("AbCdEfGhIjKlMnOpQrStUv")).toBe("https://chat.whatsapp.com/AbCdEfGhIjKlMnOpQrStUv");
    expect(normWhatsappUrl("wa.me/5511999999999")).toBe("https://wa.me/5511999999999");
  });
  it("recusa qualquer outro endereço", () => { expect(normWhatsappUrl("javascript:alert(1)")).toBe(""); expect(normWhatsappUrl("https://exemplo.com/x")).toBe(""); expect(normWhatsappUrl("")).toBe(""); });
});

import { inviteCode, matchGroups, whatsappAppUrl } from "@/lib/whatsapp-link";
describe("abrir no aplicativo e casar grupos", () => {
  it("convite abre no aplicativo do WhatsApp, não no navegador", () => {
    expect(inviteCode("https://chat.whatsapp.com/AbCdEfGhIjKlMnOpQrStUv")).toBe("AbCdEfGhIjKlMnOpQrStUv");
    expect(whatsappAppUrl("https://chat.whatsapp.com/AbCdEfGhIjKlMnOpQrStUv")).toBe("whatsapp://chat?code=AbCdEfGhIjKlMnOpQrStUv");
    expect(whatsappAppUrl("wa.me/5511999999999")).toBe("whatsapp://send?phone=5511999999999");
    expect(whatsappAppUrl("https://exemplo.com")).toBe("");
  });
  const groups = [{ jid: "1@g.us", nome: "P4C | Barra da Tijuca - Suporte", code: "AAAAAAAAAAAAAAAAAAAAAA", admin: true }, { jid: "2@g.us", nome: "Itaim Paulista CRM", code: null, admin: false }, { jid: "3@g.us", nome: "Goiânia Centro", code: "BBBBBBBBBBBBBBBBBBBBBB", admin: true }, { jid: "4@g.us", nome: "Goiânia Sul", code: "CCCCCCCCCCCCCCCCCCCCCC", admin: true }];
  it("casa pelo nome, ignora acento e palavras comuns", () => {
    const r = matchGroups([{ id: "a", name: "Barra da Tijuca" }, { id: "b", name: "Itaim Paulista" }, { id: "c", name: "Goiânia" }, { id: "d", name: "Osasco" }], groups);
    expect(r.map((x) => x.reason)).toEqual(["ok", "sem-link", "varios", "sem-grupo"]);
    expect(r[0]?.group?.jid).toBe("1@g.us");
  });
});

describe("endereço whatsapp:// colado direto", () => {
  it("é aceito e usado exatamente como foi colado", () => {
    const raw = "whatsapp://chat?code=DAziRYpeOV6JAaikyozwQk";
    expect(normWhatsappUrl(raw)).toBe(raw); expect(whatsappAppUrl(raw)).toBe(raw); expect(inviteCode(raw)).toBe("DAziRYpeOV6JAaikyozwQk");
  });
  it("recusa outros endereços whatsapp://", () => { expect(normWhatsappUrl("whatsapp://x?y=<script>")).toBe(""); });
});
