/** Ditado curto: grava o microfone, e ao parar transcreve (OpenAI) e devolve o texto. Para perguntas e frases rápidas, não para reuniões. */
import { useCallback, useEffect, useRef, useState } from "react";

import { transcribeAudio } from "./audio.functions";

const pickMime = () => (typeof MediaRecorder === "undefined" ? "" : ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"].find((m) => MediaRecorder.isTypeSupported(m)) ?? "");
const toBase64 = (blob: Blob) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1] ?? ""); r.onerror = () => rej(new Error("Não consegui ler o áudio.")); r.readAsDataURL(blob); });

export type DictationState = "parado" | "gravando" | "transcrevendo";

export function useDictation() {
  const [state, setState] = useState<DictationState>("parado"), [seconds, setSeconds] = useState(0), [supported, setSupported] = useState(false), [error, setError] = useState("");
  const stream = useRef<MediaStream | null>(null), rec = useRef<MediaRecorder | null>(null), parts = useRef<Blob[]>([]), timer = useRef<ReturnType<typeof setInterval> | null>(null), done = useRef<((t: string) => void) | null>(null);
  useEffect(() => setSupported(typeof navigator !== "undefined" && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== "undefined"), []);

  const release = useCallback(() => { if (timer.current) clearInterval(timer.current); timer.current = null; stream.current?.getTracks().forEach((t) => t.stop()); stream.current = null; }, []);
  useEffect(() => () => { release(); try { rec.current?.stop(); } catch { /* já parado */ } }, [release]);

  /** Começa a gravar. `onText` recebe o texto quando a gravação é parada. */
  const start = useCallback(async (onText: (text: string) => void) => {
    setError("");
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true }); stream.current = s;
      const mime = pickMime(), r = new MediaRecorder(s, mime ? { mimeType: mime } : undefined);
      parts.current = []; done.current = onText;
      r.ondataavailable = (e) => { if (e.data.size) parts.current.push(e.data); };
      r.onstop = () => {
        const type = r.mimeType || mime || "audio/webm", blob = new Blob(parts.current, { type });
        release();
        if (blob.size < 1200) { setState("parado"); setError("Não ouvi nada. Tente de novo."); return; }
        setState("transcrevendo");
        void toBase64(blob).then((data) => transcribeAudio({ data: { data, mime: type } })).then((t) => {
          if (t.ok) done.current?.(t.text.trim()); else setError(t.error);
        }).catch((e: Error) => setError(e.message)).finally(() => setState("parado"));
      };
      rec.current = r; r.start(250); setSeconds(0); setState("gravando");
      timer.current = setInterval(() => setSeconds((n) => { if (n >= 90) { try { r.stop(); } catch { /* já parou */ } } return n + 1; }), 1000);
    } catch (e) { release(); setState("parado"); setError((e as Error).name === "NotAllowedError" ? "Libere o microfone para o Orion ouvir você." : "Não consegui abrir o microfone."); }
  }, [release]);

  const stop = useCallback(() => { try { if (rec.current?.state === "recording") rec.current.stop(); } catch { /* já parou */ } }, []);
  const cancel = useCallback(() => { done.current = null; try { if (rec.current?.state === "recording") rec.current.stop(); } catch { /* já parou */ } release(); setState("parado"); }, [release]);
  return { state, seconds, supported, error, start, stop, cancel };
}
