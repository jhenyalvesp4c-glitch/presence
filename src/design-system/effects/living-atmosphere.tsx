/* FX: LivingAtmosphere — ondas luminosas e partículas num canvas (24 fps, pausa fora da tela, luz do ponteiro).
 * Origem: Premium UI Lab (screenshot-match). Lógica, valores de movimento e timing preservados; classes com prefixo ds-. */
import { useEffect, useRef } from "react";
import { useDs } from "../hooks/ds-provider";

// One canvas per atmosphere: bounded geometry, no per-frame React state.
export function LivingAtmosphere({ hero = false }: { hero?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { motionEnabled } = useDs();
  useEffect(() => {
    const element = canvas.current;
    const surface = element?.parentElement;
    const context = element?.getContext("2d");
    if (!element || !surface || !context) return;
    let width = 0,
      height = 0,
      frame = 0,
      last = 0,
      visible = true;
    let pointerX = 0,
      pointerY = 0,
      smoothX = 0,
      smoothY = 0;
    const colors = getComputedStyle(document.documentElement);
    const palette = ["--violet", "--magenta", "--cyan"].map((name) =>
      colors.getPropertyValue(name).trim(),
    );
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const lineCount = coarse ? 9 : hero ? 20 : 14;
    const draw = (time: number) => {
      context.clearRect(0, 0, width, height);
      const t = motionEnabled ? time * 0.00018 : 0;
      smoothX += (pointerX - smoothX) * 0.07;
      smoothY += (pointerY - smoothY) * 0.07;
      for (let layer = 0; layer < 3; layer++) {
        context.strokeStyle = palette[layer] ?? colors.getPropertyValue("--violet");
        context.lineWidth = hero ? 0.85 : 0.65;
        for (let line = 0; line < lineCount; line++) {
          context.globalAlpha = (hero ? 0.25 : 0.11) * (1 - line / (lineCount * 1.4));
          context.beginPath();
          for (let point = 0; point <= 64; point++) {
            const x = (point / 64) * width;
            const phase = (x / Math.max(width, 1)) * 7 + t * (layer + 1) * 0.5;
            const envelope = Math.pow(Math.sin((point / 64) * Math.PI), 2);
            const y =
              height * (hero ? 0.78 : 0.66) -
              x * 0.12 +
              Math.sin(phase + layer * 1.6 + line * 0.045) * height * 0.17 * envelope +
              Math.cos(phase * 0.63 - t) * height * 0.08 +
              line * 3.5 +
              smoothY * (layer + 1) * 4 +
              smoothX * envelope * 8;
            if (point === 0) context.moveTo(x, y);
            else context.lineTo(x, y);
          }
          context.stroke();
        }
      }
      const count = coarse ? 15 : hero ? 38 : 44;
      for (let i = 0; i < count; i++) {
        const x = (((i * 0.618034) % 1) * width + Math.sin(t * 0.7 + i) * 13 + width) % width;
        const y = (((i * 0.414214) % 1) * height - t * (5 + (i % 4)) + height * 10) % height;
        context.fillStyle = palette[i % 3] ?? "";
        context.globalAlpha = 0.2 + (Math.sin(t * 2 + i) + 1) * 0.23;
        context.beginPath();
        context.arc(x, y, i % 7 === 0 ? 1.6 : 0.65, 0, Math.PI * 2);
        context.fill();
        if (i % 11 === 0) {
          context.globalAlpha *= 0.45;
          context.fillRect(x - 4, y - 0.35, 8, 0.7);
          context.fillRect(x - 0.35, y - 4, 0.7, 8);
        }
      }
      context.globalAlpha = 1;
    };
    const resize = () => {
      width = surface.clientWidth;
      height = surface.clientHeight;
      const ratio = Math.min(window.devicePixelRatio, coarse ? 1 : 1.5);
      element.width = Math.round(width * ratio);
      element.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(0);
    };
    const target = hero ? surface.parentElement : surface.closest(".ds-root");
    const pointer = (event: Event) => {
      if (!(event instanceof PointerEvent) || !motionEnabled || coarse) return;
      const rect = surface.getBoundingClientRect();
      pointerX = (event.clientX - rect.left) / Math.max(width, 1) - 0.5;
      pointerY = (event.clientY - rect.top) / Math.max(height, 1) - 0.5;
      surface.style.setProperty("--ds-light-x", `${event.clientX - rect.left}px`);
      surface.style.setProperty("--ds-light-y", `${event.clientY - rect.top}px`);
      surface.dataset["dsPointer"] = "active";
    };
    const leave = () => {
      pointerX = 0;
      pointerY = 0;
      delete surface.dataset["dsPointer"];
    };
    const observer = new ResizeObserver(resize);
    observer.observe(surface);
    const visibility = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? false;
    });
    visibility.observe(surface);
    target?.addEventListener("pointermove", pointer, { passive: true });
    target?.addEventListener("pointerleave", leave);
    resize();
    const animate = (time: number) => {
      frame = requestAnimationFrame(animate);
      if (!visible || document.hidden || time - last < 42) return;
      last = time;
      draw(time);
    };
    if (motionEnabled) frame = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      visibility.disconnect();
      target?.removeEventListener("pointermove", pointer);
      target?.removeEventListener("pointerleave", leave);
      leave();
    };
  }, [motionEnabled, hero]);
  return (
    <div className={hero ? "ds-hero-atmosphere" : "ds-living-atmosphere"} aria-hidden="true">
      <canvas ref={canvas} />
      <div className="ds-atmosphere-light" />
    </div>
  );
}
