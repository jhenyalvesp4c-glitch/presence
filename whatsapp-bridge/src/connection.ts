// Liga ao WhatsApp como um "aparelho conectado" (igual ao WhatsApp Web), só para LER. Nunca envia mensagem, nunca marca como lida,
// nunca aparece "online" (as notificações continuam chegando no seu celular).
// ATENÇÃO: usa uma biblioteca NÃO oficial. O WhatsApp pode não gostar de acessos automáticos; existe risco de o número ser limitado.
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, Browsers, downloadMediaMessage } from "@whiskeysockets/baileys";
import QRCode from "qrcode";
import { mediaInfo, normalizeMessage, type Me } from "./normalize.ts";
import type { Store } from "./store.ts";
import type { BridgeState } from "./server.ts";

const quiet: any = { level: "silent", trace() {}, debug() {}, info() {}, warn() {}, error() {}, fatal() {}, child() { return quiet; } };

const log = (...a: unknown[]) => console.log("[whatsapp]", ...a);

export function startConnection(store: Store, state: BridgeState, authDir: string, mediaDir = "") {
  let sock: any = null;
  let stopped = false;
  let me: Me = { jids: [], name: "" };

  async function connect() {
    if (stopped) return;
    state.phase = "conectando";
    log("Conectando ao WhatsApp…");
    const { state: auth, saveCreds } = await useMultiFileAuthState(authDir);
    let version: number[] | undefined;
    try { ({ version } = await fetchLatestBaileysVersion()); log("Versão do WhatsApp Web:", version?.join(".")); } catch (e) { log("Não consegui buscar a versão mais nova (segue com a padrão):", e instanceof Error ? e.message : e); }
    sock = makeWASocket({ auth, ...(version ? { version } : {}), logger: quiet, browser: Browsers.macOS("Orion"), markOnlineOnConnect: false, syncFullHistory: false, printQRInTerminal: false, generateHighQualityLinkPreview: false });

    sock.ev.on("creds.update", saveCreds);

    sock.ev.on("connection.update", async (u: any) => {
      if (u.connection) log("Estado da conexão:", u.connection);
      if (u.qr) { state.qr = await QRCode.toDataURL(u.qr, { margin: 1, width: 280 }); state.phase = "aguardando_qr"; state.erro = ""; log("QR Code pronto: abra Configurações → WhatsApp no Orion e leia com o celular."); }
      if (u.connection === "open") {
        state.qr = null; state.erro = ""; log("Conectado ao WhatsApp."); state.phase = state.paused ? "pausado" : "conectado"; state.since = Math.floor(Date.now() / 1000);
        const user = sock.user ?? {};
        me = { jids: [user.id, user.lid].filter(Boolean), name: String(user.name ?? "") };
        state.phone = String(user.id ?? "").split("@")[0]!.split(":")[0]!; state.name = me.name;
        try { const groups = await sock.groupFetchAllParticipating(); for (const g of Object.values<any>(groups)) { store.setChatName(g.id, g.subject ?? "", true); for (const p of g.participants ?? []) { if (p.id && p.lid) store.link(p.id, p.lid); if (p.id && p.phoneNumber) store.link(p.id, p.phoneNumber); } } } catch { /* sem nomes de grupos por enquanto */ }
      }
      if (u.connection === "close") {
        const code = u.lastDisconnect?.error?.output?.statusCode;
        const why = u.lastDisconnect?.error?.message ?? "sem detalhe";
        state.erro = `A conexão caiu (código ${code ?? "?"}): ${why}`;
        log(state.erro);
        if (code === DisconnectReason.loggedOut) { try { rmSync(authDir, { recursive: true, force: true }); } catch { /* ok */ } state.phone = ""; state.name = ""; }
        state.phase = "desligado";
        if (!stopped) setTimeout(() => void retry(), 3000);
      }
    });

    const learn = (raw: any) => {
      const k = raw?.key ?? {}; const alt = k.participantAlt ?? k.participantPn ?? k.remoteJidAlt;
      if (k.participant && alt) store.link(k.participant, alt);
      if (raw?.pushName && !k.fromMe) { for (const j of [k.participant, alt]) if (j) store.setContactName(j, raw.pushName); }
    };
    const learnContact = (c: any) => {
      const name = c?.name || c?.notify || c?.verifiedName;
      for (const j of [c?.id, c?.lid, c?.phoneNumber]) { if (j && name) store.setContactName(j, name); }
      if (c?.id && c?.lid) store.link(c.id, c.lid);
      if (c?.id && c?.phoneNumber) store.link(c.id, c.phoneNumber);
    };
    // Baixa imagens e PDFs (até 6 MB) para este computador, para servir de evidência. Nunca derruba a ponte.
    const grab = async (raw: any, m: { chat: string; id: string }) => {
      const info = mediaInfo(raw?.message); if (!info || !mediaDir || info.size > 6_000_000) return;
      try {
        const buf = (await downloadMediaMessage(raw, "buffer", {}, { logger: quiet, reuploadRequest: sock.updateMediaMessage })) as Buffer;
        if (!buf?.length || buf.length > 6_000_000) return;
        const safe = (x: string) => x.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(0, 80);
        const dir = join(mediaDir, safe(m.chat)); mkdirSync(dir, { recursive: true });
        const ext = info.mime === "application/pdf" ? "pdf" : info.mime.split("/")[1]?.replace(/[^a-z0-9]/g, "") || "bin", file = join(dir, `${safe(m.id)}.${ext}`);
        writeFileSync(file, buf); store.setMedia(m.chat, m.id, file, info.mime);
      } catch (e) { log("Não consegui baixar a mídia (segue sem ela):", e instanceof Error ? e.message : e); }
    };
    const save = (raw: any) => { learn(raw); if (state.paused) return; const m = normalizeMessage(raw, me, ""); if (m && store.addMessage({ ...m, chat_name: store.chats(m.chat, 1)[0]?.name ?? "" })) void grab(raw, m); };
    sock.ev.on("messages.upsert", ({ messages }: any) => { for (const m of messages ?? []) save(m); });
    sock.ev.on("messaging-history.set", ({ chats, contacts, messages }: any) => {
      for (const c of chats ?? []) if (c.name) store.setChatName(c.id, c.name);
      for (const c of contacts ?? []) learnContact(c);
      for (const m of messages ?? []) save(m);
    });
    sock.ev.on("groups.upsert", (gs: any[]) => { for (const g of gs ?? []) store.setChatName(g.id, g.subject ?? "", true); });
    sock.ev.on("groups.update", (gs: any[]) => { for (const g of gs ?? []) if (g.subject) store.setChatName(g.id, g.subject, true); });
    sock.ev.on("chats.upsert", (cs: any[]) => { for (const c of cs ?? []) if (c.name) store.setChatName(c.id, c.name); });
    sock.ev.on("contacts.upsert", (cs: any[]) => { for (const c of cs ?? []) learnContact(c); });
    sock.ev.on("contacts.update", (cs: any[]) => { for (const c of cs ?? []) learnContact(c); });
  }

  /** Links de convite dos grupos (só leitura: pede o código que já existe, não cria nem troca o link). Só administradores conseguem; o trabalho roda aos poucos para não sobrecarregar o WhatsApp. */
  type GroupLink = { jid: string; nome: string; code: string | null; admin: boolean };
  const links = { running: false, total: 0, done: 0, list: [] as GroupLink[], at: 0 };
  async function runGroupLinks() {
    links.running = true; links.total = 0; links.done = 0; links.list = [];
    try {
      const groups = Object.values<any>(await sock.groupFetchAllParticipating());
      links.total = groups.length;
      const mine = new Set(me.jids.map((j) => j.split(":")[0]!.split("@")[0]));
      for (const g of groups) {
        const part = (g.participants ?? []).find((p: any) => mine.has(String(p.id ?? "").split(":")[0]!.split("@")[0]) || mine.has(String(p.phoneNumber ?? "").split(":")[0]!.split("@")[0]));
        const admin = part?.admin === "admin" || part?.admin === "superadmin";
        let code: string | null = null;
        if (admin) { try { code = (await sock.groupInviteCode(g.id)) || null; } catch { code = null; } await new Promise((r) => setTimeout(r, 400)); }
        links.list.push({ jid: g.id, nome: g.subject ?? "", code, admin }); links.done++;
      }
    } catch (e) { log("links de grupos:", e instanceof Error ? e.message : e); }
    links.running = false; links.at = Date.now();
  }

  async function retry() { try { await connect(); } catch (e) { state.erro = `Falha ao conectar: ${e instanceof Error ? e.message : e}`; log(state.erro); if (!stopped) setTimeout(() => void retry(), 8000); } }

  return {
    start: () => retry(),
    pause(on: boolean) { state.paused = on; state.phase = on ? "pausado" : (sock?.user ? "conectado" : state.phase); },
    async logout() {
      try { await sock?.logout(); } catch { /* já desconectado */ }
      try { rmSync(authDir, { recursive: true, force: true }); } catch { /* ok */ }
      state.phone = ""; state.name = ""; state.qr = null; state.phase = "desligado";
      setTimeout(() => void retry(), 1000);
    },
    groupLinks(refresh: boolean) {
      if (!sock?.user) return { ok: false as const, erro: "O WhatsApp não está conectado na ponte." };
      if (!links.running && (refresh || !links.at)) void runGroupLinks();
      return { ok: true as const, pronto: !links.running && links.at > 0, total: links.total, feitos: links.done, grupos: links.list };
    },
    stop() { stopped = true; try { sock?.end?.(undefined); } catch { /* ok */ } },
  };
}
