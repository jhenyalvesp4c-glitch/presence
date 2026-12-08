import { playWakeChime, startBootSound } from "./boot-sound";
import { afterWake, heardWake, setWakeEnabled, wakeEnabled } from "./wake";
import { startRecordedWake } from "./wake-listen";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "@tanstack/react-router";

import { authHeaders } from "@/lib/auth-token";
import { GREET_MARK } from "@/lib/briefing";
import { clientFetcher } from "@/lib/whatsapp/client";
import { runWhatsAppTool } from "@/lib/whatsapp/tools";
import { useBriefingSafe } from "@/lib/use-briefing";
import { ownerId, supabase } from "@/lib/supabase";
import { transcribeAudio } from "@/lib/audio.functions";
import type { Panel, Turn, VoiceEvent } from "./agent";
import { takeSentences } from "./sentences";
import { SLOW_AFTER_MS, SLOW_FILLER } from "./filler";
import { endsConversation, isDismiss } from "./dismiss";
import { silenceFor, silenceForSpeech } from "./endpoint";
import { markStt, recordPerf, takeStt } from "./perf";
import { isQuiet } from "./quiet";

/** Marcas de tempo do pedido em andamento (para o medidor de velocidade). */
const cur: { t0: number; text?: number; audio?: number; tools?: boolean } = { t0: 0 };

export type Phase = "idle" | "listening" | "thinking" | "speaking";
export type Voice = {
  active: boolean; phase: Phase; status: string | null; userText: string; botText: string; interim: string; panel: Panel | null; canListen: boolean; note: string | null;
  wake: boolean; wakeSupported: boolean; wakeInfo: { modo: string; estado: string; ouvido: string; nivel?: number; limiar?: number }; setWake: (on: boolean) => void;
  testVoice: () => void; announce: (text: string) => Promise<void>; toggle: () => void; stop: () => void; sendText: (t: string) => void; closePanel: () => void;
};
const Ctx = createContext<Voice | null>(null);
export const useVoice = (): Voice => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useVoice fora do VoiceProvider");
  return v;
};

/* ───────────── reconhecimento de fala do navegador ───────────── */
type Rec = { lang: string; interimResults: boolean; continuous: boolean; start: () => void; stop: () => void; abort: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null; onerror: ((e: { error: string }) => void) | null; onend: (() => void) | null };
const recCtor = (): (new () => Rec) | undefined => {
  if (typeof window === "undefined") return undefined;
  const w = window as unknown as { SpeechRecognition?: new () => Rec; webkitSpeechRecognition?: new () => Rec };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

/* ───────────── modo gravação: grava o microfone, detecta o fim da fala e transcreve na OpenAI ───────────── */
const recMime = () => (typeof MediaRecorder === "undefined" ? "" : ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find((m) => MediaRecorder.isTypeSupported(m)) ?? "");
const blobToBase64 = (b: Blob) => new Promise<string>((res, rej) => { const f = new FileReader(); f.onload = () => res(String(f.result).split(",")[1] ?? ""); f.onerror = () => rej(new Error("leitura")); f.readAsDataURL(b); });
/** A transcrição às vezes "inventa" frases em silêncio ou ruído; essas não valem como fala. */
const GHOST = /^(obrigad[oa]\.?|legendas? .*|tchau\.?|\.+|\s*)$|amara\.org|inscreva-se/i;

/* ───────────── fila de fala: cada frase vira áudio (ElevenLabs) e toca na ordem ───────────── */
class Speaker {
  private items: { text: string; blob: Promise<Blob | null> }[] = [];
  private playing = false;
  private cancelled = false;
  private ctrl = new AbortController();
  private audio: HTMLAudioElement | null = null;
  private ctx: AudioContext | null = null;
  private node: AudioBufferSourceNode | null = null;
  private waiters: (() => void)[] = [];
  private fallback = false;
  constructor(private onStart: () => void, private onNote: (n: string | null) => void, private onSay: (t: string) => void = () => {}) {}

  /** Chamar dentro de um clique: libera o áudio do navegador (Chrome, Safari e celular) para os toques seguintes. */
  unlock() {
    try {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AC && !this.ctx) this.ctx = new AC();
      if (this.ctx) {
        void this.ctx.resume();
        const s = this.ctx.createBufferSource(); s.buffer = this.ctx.createBuffer(1, 1, 22050); s.connect(this.ctx.destination); s.start(0);
      }
    } catch { /* sem Web Audio: usa o elemento de áudio */ }
    if (!this.audio) this.audio = new Audio();
    this.audio.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
    void this.audio.play().catch(() => undefined);
    try { if (typeof speechSynthesis !== "undefined") speechSynthesis.getVoices(); } catch { /* sem síntese */ }
  }

  private fetchAudio(text: string): Promise<Blob | null> {
    if (this.fallback) return Promise.resolve(null);
    return authHeaders().then((ah) => fetch("/api/tts", { method: "POST", headers: { "content-type": "application/json", ...ah }, body: JSON.stringify({ text }), signal: this.ctrl.signal })
      .then(async (r) => {
        if (!r.ok) {
          this.fallback = r.status === 501 || r.status === 401 || r.status === 403;
          this.onNote(r.status === 501 ? "A voz do ElevenLabs não está configurada: usando a voz do navegador." : `A voz do ElevenLabs falhou (erro ${r.status}): usando a voz do navegador.`);
          return null;
        }
        const b = await r.blob();
        if (b.size < 200) { this.onNote("A voz do ElevenLabs veio vazia: usando a voz do navegador."); return null; }
        return b;
      })
      .catch((e) => { if (!this.cancelled) this.onNote(`Não consegui falar com o servidor de voz (${e instanceof Error ? e.message : "erro"}).`); return null; }));
  }

  enqueue(text: string) {
    if (this.cancelled) return;
    this.items.push({ text, blob: this.fetchAudio(text) }); // já começa a gerar o áudio enquanto a anterior toca
    void this.run();
  }

  private async run() {
    if (this.playing) return;
    this.playing = true;
    let started = false;
    while (this.items.length && !this.cancelled) {
      const it = this.items.shift()!;
      const blob = await it.blob;
      if (this.cancelled) break;
      if (!started) { started = true; this.onStart(); }
      this.onSay(it.text); // o texto aparece na tela na hora em que a frase começa a ser falada
      let played = false;
      if (blob) played = await this.playBlob(blob);
      if (!played && !this.cancelled) await this.playBrowser(it.text);
    }
    this.playing = false;
    if (!this.items.length) { const w = this.waiters; this.waiters = []; w.forEach((f) => f()); }
  }

  /** Toca o mp3: primeiro por Web Audio (mais confiável), depois pelo elemento de áudio. Devolve false se não conseguiu. */
  private async playBlob(blob: Blob): Promise<boolean> {
    if (this.ctx) {
      try {
        if (this.ctx.state === "suspended") await this.ctx.resume();
        const buf = await this.ctx.decodeAudioData(await blob.arrayBuffer());
        await new Promise<void>((res) => { const s = this.ctx!.createBufferSource(); s.buffer = buf; s.connect(this.ctx!.destination); this.node = s; s.onended = () => res(); s.start(); });
        this.node = null;
        return true;
      } catch { /* tenta pelo elemento de áudio */ }
    }
    return new Promise<boolean>((resolve) => {
      const a = this.audio ?? (this.audio = new Audio());
      const url = URL.createObjectURL(blob);
      const end = (ok: boolean) => { URL.revokeObjectURL(url); a.onended = null; a.onerror = null; resolve(ok); };
      a.onended = () => end(true); a.onerror = () => end(false);
      a.src = url;
      a.play().catch(() => { this.onNote("O navegador bloqueou o som. Toque na esfera de novo ou confira se o site não está silenciado."); end(false); });
    });
  }

  private playBrowser(text: string): Promise<void> {
    return new Promise((resolve) => {
      if (typeof speechSynthesis === "undefined") { this.onNote("Este navegador não consegue falar."); return resolve(); }
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "pt-BR"; u.rate = 1.05;
      const v = speechSynthesis.getVoices().find((x) => /^pt(-|_)BR/i.test(x.lang)) ?? speechSynthesis.getVoices().find((x) => /^pt/i.test(x.lang));
      if (v) u.voice = v;
      u.onend = () => resolve(); u.onerror = () => resolve();
      speechSynthesis.speak(u);
      setTimeout(resolve, Math.max(4000, text.length * 120)); // não trava se o navegador não terminar o evento
    });
  }

  /** Resolve quando tudo o que estava na fila terminou de tocar. */
  drained(): Promise<void> { return !this.playing && !this.items.length ? Promise.resolve() : new Promise((r) => this.waiters.push(r)); }

  cancel() {
    this.cancelled = true;
    this.ctrl.abort();
    this.items = [];
    try { this.node?.stop(); } catch { /* já parou */ }
    this.node = null;
    if (this.audio) { this.audio.onended = null; this.audio.pause(); }
    if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel();
    const w = this.waiters; this.waiters = []; w.forEach((f) => f());
    this.playing = false;
  }

  reset() { this.cancelled = false; this.ctrl = new AbortController(); this.fallback = this.fallback && false; }
}

const MAX_IDLE = 3;
/** O silêncio que o Orion espera antes de achar que a pessoa terminou de falar vem de `silenceFor` (voice/endpoint.ts): pedidos longos e frases no meio esperam mais. */

export function VoiceProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState<Phase>("idle");
  const [userText, setUserText] = useState("");
  const [botText, setBotText] = useState("");
  const [interim, setInterim] = useState("");
  const [panel, setPanel] = useState<Panel | null>(null);
  const [canListen, setCanListen] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [wake, setWakeState] = useState(false);
  const [wakeTick, setWakeTick] = useState(0);
  const wakeRec = useRef<Rec | null>(null);
  const wakeStop = useRef<(() => void) | null>(null);
  const [wakeInfo, setWakeInfo] = useState({ modo: "", estado: "desligado", ouvido: "" });

  const activeRef = useRef(false);
  const phaseRef = useRef<Phase>("idle");
  const history = useRef<Turn[]>([]);
  const rec = useRef<Rec | null>(null);
  const idle = useRef(0);
  const abort = useRef<AbortController | null>(null);
  const endAfter = useRef(false);
  const speaker = useRef<Speaker | null>(null);
  const mic = useRef<MediaStream | null>(null);
  const vadStop = useRef<(() => void) | null>(null);
  const carry = useRef(""); // o que já foi dito quando o navegador encerrou o reconhecimento cedo demais
  const sttMode = useRef<"nativo" | "gravado">("nativo");
  const askRef = useRef<(t: string) => Promise<void>>(async () => undefined);
  const listenRef = useRef<() => void>(() => undefined);
  const turn = useRef(0);

  const bootStop = useRef<(() => void) | null>(null);
  const stopBoot = () => { const f = bootStop.current; bootStop.current = null; f?.(); };
  const setP = (p: Phase) => { phaseRef.current = p; setPhase(p); if (p !== "thinking") { setStatus(null); stopBoot(); } };
  useEffect(() => {
    setCanListen(!!recCtor() || !!navigator.mediaDevices?.getUserMedia);
    try { if (localStorage.getItem("presence.stt") === "gravado") sttMode.current = "gravado"; } catch { /* sem armazenamento */ }
  }, []);
  const spk = () => (speaker.current ??= new Speaker(() => { if (cur.t0 && cur.audio === undefined) cur.audio = Math.round(performance.now() - cur.t0); if (activeRef.current) setP("speaking"); }, (n) => setNote(n), (t) => setBotText((p) => (p && !/\s$/.test(p) ? `${p} ` : p) + t)));

  const stopListening = useCallback(() => { const r = rec.current; rec.current = null; if (r) { r.onend = null; r.onresult = null; try { r.abort(); } catch { /* já parado */ } } setInterim(""); }, []);

  const endSession = useCallback(() => {
    activeRef.current = false; setActive(false);
    stopListening(); vadStop.current?.(); abort.current?.abort(); speaker.current?.cancel();
    mic.current?.getTracks().forEach((t) => t.stop()); mic.current = null;
    setP("idle"); setInterim(""); setStatus(null); stopBoot();
    setTimeout(() => { if (!activeRef.current) { setUserText(""); setBotText(""); } }, 6000);
  }, [stopListening]);

  const listenNative = useCallback(() => {
    if (!activeRef.current) return;
    const C = recCtor();
    if (!C) { setP("idle"); return; }
    stopListening();
    const r = new C();
    r.lang = "pt-BR"; r.interimResults = true; r.continuous = true; // continua ouvindo nas pausas; quem decide o fim é o silêncio (silenceFor)
    let finalText = carry.current, endTimer: ReturnType<typeof setTimeout> | null = null, lastAt = performance.now(), byTimer = false;
    carry.current = "";
    r.onresult = (e) => {
      let partial = ""; lastAt = performance.now();
      for (let i = 0; i < e.results.length; i++) { const x = e.results[i]!; if (x.isFinal) finalText += x[0]!.transcript; else partial += x[0]!.transcript; }
      setInterim(finalText + partial);
      if (endTimer) clearTimeout(endTimer);
      if ((finalText + partial).trim()) endTimer = setTimeout(() => { byTimer = true; try { r.stop(); } catch { /* já parou */ } }, silenceFor(finalText + partial)); // pedido longo ou frase no meio: espera mais
    };
    let switched = false;
    r.onerror = (e) => {
      const m: Record<string, string> = {
        "not-allowed": "O navegador bloqueou o microfone. Clique no cadeado ao lado do endereço e permita o microfone para este site.",
        "service-not-allowed": "O navegador bloqueou o reconhecimento de voz. Permita o microfone para este site.",
        "audio-capture": "Não encontrei nenhum microfone.",
      };
      if (e.error === "network" || e.error === "service-not-allowed" && !m[e.error]) {
        // O reconhecimento do navegador depende de um serviço dele; sem ele, passamos para o modo de gravação.
        switched = true; sttMode.current = "gravado";
        try { localStorage.setItem("presence.stt", "gravado"); } catch { /* sem armazenamento */ }
        setNote("O reconhecimento de voz do navegador não funciona neste computador. Mudei para o modo de gravação (usa a OpenAI e demora um pouco mais).");
      } else if (m[e.error]) { setNote(m[e.error]!); idle.current = MAX_IDLE; }
    };
    r.onend = () => {
      if (endTimer) clearTimeout(endTimer);
      if (rec.current !== r) return;
      rec.current = null; setInterim("");
      if (switched) { if (activeRef.current) listenRef.current(); return; }
      const text = finalText.trim();
      // o navegador encerrou sozinho (limite dele) no meio da fala: não responde ainda, religa e continua de onde parou
      if (text && !byTimer && activeRef.current && performance.now() - lastAt < silenceFor(text) - 300) { carry.current = `${text} `; setTimeout(() => { if (activeRef.current) listenRef.current(); }, 120); return; }
      if (text) { idle.current = 0; carry.current = ""; void askRef.current(text); return; }
      if (!activeRef.current) return;
      if (++idle.current >= MAX_IDLE) { endSession(); return; }
      setTimeout(() => { if (activeRef.current && phaseRef.current === "listening") listenRef.current(); }, 200);
    };
    rec.current = r;
    try { r.start(); setP("listening"); } catch { setTimeout(() => listenRef.current(), 300); }
  }, [endSession, stopListening]);

  /** Modo gravação: grava, percebe quando a pessoa para de falar (silêncio de ~1 s) e manda para transcrever. */
  const listenRecorded = useCallback(async () => {
    if (!activeRef.current) return;
    stopListening(); vadStop.current?.();
    let stream = mic.current;
    if (!stream || !stream.active) {
      try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); mic.current = stream; }
      catch (e) {
        const n = (e as DOMException).name;
        setNote(n === "NotAllowedError" ? "O navegador bloqueou o microfone. Clique no cadeado ao lado do endereço e permita o microfone para este site." : n === "NotFoundError" ? "Não encontrei nenhum microfone." : "Não consegui acessar o microfone.");
        setP("idle"); return;
      }
    }
    if (!activeRef.current) return;
    setP("listening"); setInterim("");
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    const ac = new AC!(); void ac.resume();
    const an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(stream).connect(an);
    const data = new Uint8Array(an.fftSize);
    const mime = recMime();
    const mr = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
    const chunks: Blob[] = [];
    mr.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    mr.start(200);
    const t0 = performance.now();
    let noise = 0.01, loud = 0, quiet = 0, started = false, finished = false;
    const finish = async (kind: "enviar" | "silencio" | "cancelar") => {
      if (finished) return; finished = true; clearInterval(timer); vadStop.current = null;
      const stopped = new Promise<void>((res) => { mr.onstop = () => res(); });
      try { mr.stop(); } catch { /* já parou */ }
      await stopped; try { void ac.close(); } catch { /* já fechou */ }
      if (kind === "cancelar" || !activeRef.current) return;
      if (kind === "silencio") { if (++idle.current >= MAX_IDLE) endSession(); else listenRef.current(); return; }
      setP("thinking"); setInterim("");
      const tStt = performance.now();
      try {
        const blob = new Blob(chunks, { type: mr.mimeType || mime || "audio/webm" });
        const r = await transcribeAudio({ data: { data: await blobToBase64(blob), mime: blob.type } });
        if (!activeRef.current) return;
        const text = r.ok ? r.text.trim() : "";
        if (!r.ok) setNote(r.error);
        if (text.length >= 2 && !GHOST.test(text)) { idle.current = 0; markStt(performance.now() - tStt); void askRef.current(text); return; }
      } catch (e) { setNote(`Não consegui transcrever a gravação (${e instanceof Error ? e.message : "erro"}).`); }
      if (++idle.current >= MAX_IDLE) endSession(); else listenRef.current();
    };
    const timer = setInterval(() => {
      an.getByteTimeDomainData(data);
      let sum = 0; for (const v of data) { const x = (v - 128) / 128; sum += x * x; }
      const rms = Math.sqrt(sum / data.length), now = performance.now();
      if (now - t0 < 400) { noise = Math.max(noise, rms); return; } // mede o ruído do ambiente
      if (rms > Math.max(0.025, noise * 2.5)) { loud += 50; quiet = 0; if (!started && loud >= 150) { started = true; setInterim("…"); } } else if (started) quiet += 50;
      if (started && quiet >= silenceForSpeech(loud)) void finish(loud >= 300 ? "enviar" : "silencio");
      else if (!started && now - t0 > 10_000) void finish("silencio");
      else if (now - t0 > (started ? 120_000 : 25_000)) void finish(started ? "enviar" : "silencio"); // pedido longo: até 2 minutos falando
    }, 50);
    vadStop.current = () => { void finish("cancelar"); };
  }, [endSession, stopListening]);

  /** Escolhe o jeito de ouvir: o do navegador (rápido) ou a gravação (funciona em qualquer navegador). */
  const listen = useCallback(() => {
    if (!activeRef.current) return;
    if (sttMode.current === "gravado" || !recCtor()) void listenRecorded(); else listenNative();
  }, [listenNative, listenRecorded]);
  listenRef.current = listen;

  /** Uma rodada: manda a fala, recebe a resposta em streaming e fala cada frase assim que fica pronta. */
  const ask = useCallback(async (text: string) => {
    const my = ++turn.current;
    const stt = takeStt(); cur.t0 = performance.now(); delete cur.text; delete cur.audio; cur.tools = false;
    stopListening();
    const sp = spk(); sp.reset();
    const greeting = text === GREET_MARK;
    if (!greeting && isDismiss(text)) setPanel(null); // "obrigada", "pode fechar"…: some o que está na tela, sem precisar clicar
    setUserText(greeting ? "" : text); setBotText(""); setP("thinking");
    history.current = [...history.current, { role: "user" as const, content: text }].slice(-16);
    const ctrl = new AbortController(); abort.current = ctrl;
    let said = "", buffer = "", first = true;
    endAfter.current = false;
    if (!greeting && endsConversation(text)) endAfter.current = true; // "obrigada": responde curto e PARA de ouvir
    const say = (chunks: string[]) => chunks.forEach((c) => sp.enqueue(c));
    // se a resposta está demorando e ainda não veio nada, avisa em voz alta (nunca fica em silêncio)
    let gotAny = false;
    let panelNow = false; // este pedido já trouxe um painel?
    const slow = greeting ? undefined : setTimeout(() => { if (turn.current === my && !gotAny) say([SLOW_FILLER]); }, SLOW_AFTER_MS);
    const calm = () => { gotAny = true; if (slow) clearTimeout(slow); };
    try {
      let body: Record<string, unknown> = { messages: history.current };
      for (let round = 0; round < 9; round++) {
        if (round === 8) body = { ...body, finalizar: true }; // muitas idas e vindas com a ponte: pede para responder com o que já tem
        const res = await fetch("/api/voz", { method: "POST", headers: { "content-type": "application/json", ...(await authHeaders()) }, body: JSON.stringify(body), signal: ctrl.signal });
        if (!res.ok || !res.body) throw new Error(res.status === 429 ? "Calma, estou recebendo pedidos demais. Tente em instantes." : "Não consegui falar com o servidor.");
        const reader = res.body.getReader(), dec = new TextDecoder();
        let carry = "";
        const box: { tools: Extract<VoiceEvent, { t: "ferramenta" }> | null } = { tools: null };
        const handle = (e: VoiceEvent) => {
          if (turn.current !== my) return;
          if (e.t === "painel") panelNow = true;
          if (e.t !== "fim") calm();
          if (e.t === "status") setStatus(e.m);
          else if (e.t === "texto") {
            if (cur.text === undefined) cur.text = Math.round(performance.now() - cur.t0);
            setStatus(null);
            said += e.d; buffer += e.d;
            const t = takeSentences(buffer, { first });
            buffer = t.rest; first = t.first; say(t.chunks);
          } else if (e.t === "acao") {
            if (e.a.tipo === "navegar") { if (!panelNow) setPanel(null); router.history.push(e.a.para); } // abrir outra página tira o que estava na tela, a menos que este pedido tenha trazido um painel novo else if (e.a.tipo === "atualizar") window.dispatchEvent(new Event("orion:financeiro-atualizado")); else endAfter.current = true;
          } else if (e.t === "painel") setPanel(e.p);
          else if (e.t === "ferramenta") { box.tools = e; cur.tools = true; }
          else if (e.t === "erro") { said = said || e.m; say([e.m]); }
        };
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          carry += dec.decode(value, { stream: true });
          let nl: number;
          while ((nl = carry.indexOf("\n")) >= 0) { const line = carry.slice(0, nl).trim(); carry = carry.slice(nl + 1); if (line) { try { handle(JSON.parse(line) as VoiceEvent); } catch { /* linha incompleta */ } } }
        }
        if (turn.current !== my) return;
        const pend = box.tools;
        if (!pend) break;
        // O servidor pediu ferramentas que só este navegador alcança (ponte do WhatsApp neste computador): executa e continua.
        const today = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
        const resultados: { id: string; content: string }[] = [];
        for (const c of pend.chamadas) {
          const out = await runWhatsAppTool(c.nome, c.args, clientFetcher, today).catch((e): { result: Record<string, unknown>; panel?: undefined } => ({ result: { ok: false, erro: e instanceof Error ? e.message : "erro" } }));
          if (out.panel) setPanel(out.panel);
          resultados.push({ id: c.id, content: JSON.stringify(out.result).slice(0, 12000) });
        }
        body = { messages: history.current, continuar: { estado: pend.estado, resultados } };
      }
      calm();
      if (turn.current !== my) return;
      say(takeSentences(buffer, { first, flush: true }).chunks);
      if (said.trim()) {
        history.current = [...history.current, { role: "assistant" as const, content: said.trim() }].slice(-16);
        void supabase.from("assistant_messages").insert([...(greeting ? [] : [{ user_id: ownerId(), role: "user", content: text }]), { user_id: ownerId(), role: "assistant", content: said.trim() }]).then(() => undefined);
      }
    } catch (e) {
      calm();
      if (ctrl.signal.aborted || turn.current !== my) return;
      const m = e instanceof Error ? e.message : "Tive um problema agora.";
      sp.enqueue(m);
    }
    if (turn.current !== my) return;
    await sp.drained();
    if (!greeting) recordPerf({ em: Date.now(), transcricao: stt, primeiroTexto: cur.text ?? 0, comecouFalar: cur.audio ?? 0, total: Math.round(performance.now() - cur.t0), ferramentas: !!cur.tools });
    if (turn.current !== my || !activeRef.current) return;
    if (endAfter.current) { endSession(); return; }
    listen();
  }, [endSession, listen, router, stopListening]);
  askRef.current = ask;

  const briefingCtx = useBriefingSafe();
  const greetRef = useRef<string>("esperar");
  greetRef.current = briefingCtx?.briefing?.greeting ?? "esperar";
  const start = useCallback(() => {
    activeRef.current = true; setActive(true); idle.current = 0; setUserText(""); setBotText(""); setNote(null);
    spk().unlock();
    // Se a pessoa pediu no briefing que o Orion comece a conversa, ela fala primeiro.
    if (greetRef.current !== "esperar") { setStatus("Iniciando o Orion…"); bootStop.current = startBootSound(); void ask(GREET_MARK); } else listen();
  }, [listen, ask]);

  const stop = useCallback(() => { turn.current++; endSession(); }, [endSession]);

  /* ───────────── "Orion": chamar falando, como a Alexa ───────────── */
  const stopWake = useCallback(() => {
    const r = wakeRec.current; wakeRec.current = null;
    if (r) { r.onresult = null; r.onerror = null; r.onend = null; try { r.abort(); } catch { /* já parou */ } }
    const f = wakeStop.current; wakeStop.current = null; f?.();
  }, []);
  /** Abre a conversa direto ouvindo (sem saudação); se a pessoa já disse o pedido junto ("Orion, que horas são?"), responde a ele. */
  const activate = useCallback((rest: string) => {
    if (activeRef.current) return;
    activeRef.current = true; setActive(true); idle.current = 0; setUserText(""); setBotText(""); setNote(null);
    spk().unlock(); playWakeChime();
    if (rest.length >= 3) void ask(rest); else setTimeout(() => { if (activeRef.current) listen(); }, 500);
  }, [ask, listen]);
  /** Escuta por gravação (não depende do reconhecimento do navegador): usada quando o navegador não tem ou não consegue reconhecer voz. */
  const startRecWake = useCallback(() => {
    if (wakeStop.current || activeRef.current) return;
    setWakeInfo((w) => ({ ...w, modo: "gravação", estado: "iniciando o microfone…" }));
    wakeStop.current = startRecordedWake({
      onStatus: (estado) => setWakeInfo((w) => ({ ...w, modo: "gravação", estado })),
      onLevel: (nivel, limiar) => setWakeInfo((w) => ({ ...w, nivel, limiar })),
      onText: (text) => { setWakeInfo((w) => ({ ...w, ouvido: text })); if (heardWake(text)) { stopWake(); activate(afterWake(text)); } },
      onFail: (msg) => { stopWake(); setWakeEnabled(false); setWakeState(false); setWakeInfo((w) => ({ ...w, estado: msg })); setNote(msg); },
    });
  }, [activate, stopWake]);
  const startWake = useCallback(() => {
    if (wakeRec.current || wakeStop.current || activeRef.current) return;
    let preferRec = false; try { preferRec = localStorage.getItem("presence.voz.chamar.modo") === "gravacao"; } catch { /* sem armazenamento */ }
    const C = recCtor();
    if (!C || preferRec) { startRecWake(); return; }
    const toRecorded = (why: string) => {
      stopWake();
      try { localStorage.setItem("presence.voz.chamar.modo", "gravacao"); } catch { /* sem armazenamento */ }
      setWakeInfo((w) => ({ ...w, estado: `${why} Usando o modo por gravação.` }));
      setTimeout(() => setWakeTick((n) => n + 1), 100);
    };
    const r = new C();
    r.lang = "pt-BR"; r.interimResults = true; r.continuous = true;
    let heardAny = false;
    r.onresult = (e) => {
      const last = e.results[e.results.length - 1]; if (!last) return;
      const text = last[0]?.transcript ?? "";
      heardAny = true; setWakeInfo((w) => ({ ...w, ouvido: text }));
      if (!heardWake(text)) return;
      const rest = last.isFinal ? afterWake(text) : "";
      stopWake(); activate(rest);
    };
    r.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "audio-capture") {
        setWakeEnabled(false); setWakeState(false); stopWake();
        const m = "Para chamar falando \"Orion\", libere o microfone para este site e ligue de novo em Configurações.";
        setWakeInfo((w) => ({ ...w, estado: m })); setNote(m);
      } else if (e.error === "network" || e.error === "service-not-allowed" || e.error === "language-not-supported") {
        toRecorded("O reconhecimento de voz do navegador não funciona aqui.");
      }
    };
    r.onend = () => { if (wakeRec.current !== r) return; wakeRec.current = null; if (wakeEnabled() && !activeRef.current) setTimeout(() => setWakeTick((n) => n + 1), 400); };
    wakeRec.current = r;
    setWakeInfo((w) => ({ ...w, modo: "navegador", estado: "ouvindo" }));
    try { r.start(); } catch { wakeRec.current = null; toRecorded("Não consegui iniciar o reconhecimento do navegador."); return; }
    // se em 25 s o navegador não ouviu nada (algumas janelas de aplicativo aceitam o comando mas ficam mudas), troca para o modo por gravação
    setTimeout(() => { if (wakeRec.current === r && !heardAny) toRecorded("O navegador não está reconhecendo voz."); }, 25000);
  }, [activate, startRecWake, stopWake]);
  const setWake = useCallback((on: boolean) => { setWakeEnabled(on); setWakeState(on); if (!on) setWakeInfo({ modo: "", estado: "desligado", ouvido: "" }); }, []);
  // ditado em outro lugar (ex.: "Ditar" na Central de entrada): solta o microfone da escuta de "Orion" e da conversa enquanto dura
  const [dictating, setDictating] = useState(false);
  const stopRef = useRef<() => void>(() => undefined);
  useEffect(() => {
    const h = (e: Event) => { const on = (e as CustomEvent<boolean>).detail === true; setDictating(on); if (on && activeRef.current) stopRef.current(); };
    window.addEventListener("orion:ditado", h);
    return () => window.removeEventListener("orion:ditado", h);
  }, []);
  useEffect(() => { stopRef.current = stop; }, [stop]);
  useEffect(() => { setWakeState(wakeEnabled()); }, []);
  useEffect(() => {
    if (wake && !active && !dictating) startWake(); else stopWake();
    return () => stopWake();
  }, [wake, active, dictating, wakeTick, startWake, stopWake]);

  /** Fala uma frase de teste para o usuário conferir se o som está chegando. */
  const testVoice = useCallback(() => {
    if (!activeRef.current) { activeRef.current = true; setActive(true); }
    stopListening(); const sp = spk(); sp.unlock(); sp.cancel(); sp.reset(); setNote(null);
    setBotText("Olá! Se você está me ouvindo, a voz está funcionando."); setP("thinking");
    sp.enqueue("Olá! Se você está me ouvindo, a voz está funcionando.");
    void sp.drained().then(() => { if (activeRef.current && phaseRef.current !== "listening") listen(); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listen, stopListening]);

  /** Toque na esfera: liga; se já está falando ou pensando, interrompe e volta a ouvir (barge-in); se está ouvindo, encerra. */
  const toggle = useCallback(() => {
    if (!activeRef.current) return start();
    if (phaseRef.current === "speaking" || phaseRef.current === "thinking") {
      turn.current++; abort.current?.abort(); speaker.current?.cancel(); speaker.current?.reset();
      listen();
      return;
    }
    stop();
  }, [listen, start, stop]);

  const sendText = useCallback((t: string) => {
    const x = t.trim(); if (!x) return;
    if (!activeRef.current) { activeRef.current = true; setActive(true); spk().unlock(); }
    void ask(x);
  }, [ask]);

  /** Fala um aviso (ex.: lembrete) sem abrir conversa. Se ela já está falando ou ouvindo, não atravessa. */
  const announce = useCallback((text: string): Promise<void> => {
    if (!text.trim() || activeRef.current || isQuiet()) return Promise.resolve(); // modo foco: não fala (o aviso continua na tela)
    stopWake();
    const sp = spk(); sp.reset(); sp.enqueue(text.slice(0, 400));
    return sp.drained().then(() => setWakeTick((n) => n + 1));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stopWake]);
  // Na primeira interação com a página, libera o áudio para os avisos falados.
  useEffect(() => {
    const un = () => { try { spk().unlock(); } catch { /* sem áudio */ } window.removeEventListener("pointerdown", un); window.removeEventListener("keydown", un); };
    window.addEventListener("pointerdown", un); window.addEventListener("keydown", un);
    return () => { window.removeEventListener("pointerdown", un); window.removeEventListener("keydown", un); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => { activeRef.current = false; speaker.current?.cancel(); stopListening(); }, [stopListening]);

  const value = useMemo<Voice>(() => ({ active, phase, status, userText, botText, interim, panel, canListen, note, wake, wakeSupported: true, wakeInfo, setWake, testVoice, announce, toggle, stop, sendText, closePanel: () => setPanel(null) }),
    [active, phase, status, userText, botText, interim, panel, canListen, note, wake, wakeInfo, setWake, testVoice, announce, toggle, stop, sendText]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
