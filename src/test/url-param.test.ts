import { describe, expect, it } from "vitest";

import { qparam } from "@/lib/url-param";

describe("parâmetro da URL", () => {
  it("lê com e sem aspas", () => { expect(qparam("finalizar", "?finalizar=1")).toBe("1"); expect(qparam("finalizar", "?finalizar=%221%22&x=2")).toBe("1"); });
  it("ausente vira null", () => { expect(qparam("a", "?b=1")).toBeNull(); });
});
