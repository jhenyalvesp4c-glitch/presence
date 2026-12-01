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
