# EFFECT-048 · SculptureScene (Three.js)

- **Categoria:** 3D Effects
- **Demonstração visual:** Showcase em `/efeitos` (#EFFECT-048)
- **Demonstrações originais:** DEMO-01, DEMO-30
- **Efeitos relacionados:** [EFFECT-012](./EFFECT-012.md), [EFFECT-036](./EFFECT-036.md)

## 1. Descrição visual

Escultura WebGL: cubo holográfico (hero) ou torus knot metálico (playground) com anéis, satélites e partículas.

## 2. Comportamento e funcionamento

MeshPhysicalMaterial com clearcoat, iluminação por imagem gerada localmente (PMREM, sem HDR externo), cores lidas dos tokens --ds-scene-*, anéis girando, 3 satélites, 35–70 partículas, rotação que segue o ponteiro com amortecimento, render pausado fora da tela/aba oculta, descarte completo de geometrias, materiais, texturas e listeners ao desmontar; fallback visual se WebGL falhar.

## 3. Tecnologia e bibliotecas

- Técnicas: Three.js, WebGL, PMREMGenerator
- Bibliotecas (além de React): three

## 4. Arquivos

**Extraídos (reutilizáveis):**
- `src/design-system/effects/sculpture-scene.tsx`
- `src/design-system/styles/three-d.css`

**Origem no Premium UI Lab (repositório `screenshot-match`):**
- `src/components/lab/sculpture-scene.tsx`
- `src/styles.css (.scene-host, .scene-fallback)`

## 5. Parâmetros configuráveis

| Nome | Tipo | Padrão | O que faz |
|---|---|---|---|
| `enabled` | `boolean` | `true` | Anima a cena. |
| `centered` | `boolean` | `false` | Torus knot centralizado em vez do cubo à direita. |

## 6. Configurações de animação (valores lidos do código)

- `effects/sculpture-scene.tsx: powerPreference: "low-power",`
- `effects/sculpture-scene.tsx: renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobileDevice ? 1 : 1.5));`
- `effects/sculpture-scene.tsx: renderer.toneMappingExposure = 1.2;`
- `effects/sculpture-scene.tsx: texture.wrapS = texture.wrapT = THREE.RepeatWrapping;`
- `effects/sculpture-scene.tsx: texture.repeat.set(4, 4);`
- `effects/sculpture-scene.tsx: opacity: centered ? 1 : 0.55,`
- `effects/sculpture-scene.tsx: opacity: centered ? 0.15 : 0.6,`
- `effects/sculpture-scene.tsx: (color) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 }),`
- `effects/sculpture-scene.tsx: opacity: 0.75,`
- `effects/sculpture-scene.tsx: const dt = Math.min((time - last) / 1000, 0.05);`

## 7. Código-fonte completo

### `src/design-system/effects/sculpture-scene.tsx`

```tsx
/* FX: SculptureScene — cena Three.js (cubo holográfico ou torus knot) com iluminação gerada localmente e descarte de recursos.
 * Origem: Premium UI Lab (screenshot-match). Lógica, valores de movimento e timing preservados; classes com prefixo ds-. */
import { useDsReducedMotion } from "../hooks/use-reduced-motion";
import { useEffect, useRef, useState } from "react";

// Browser-only scene; resources and observers are owned by this mount.
export function SculptureScene({
  enabled = true,
  centered = false,
}: {
  enabled?: boolean;
  centered?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const reduced = useDsReducedMotion();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let disposed = false;
    let cleanup = () => {};
    void import("three")
      .then((THREE) => {
        if (disposed) return;
        try {
          const scene = new THREE.Scene();
          const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
          camera.position.set(0, 0, 9.5);
          const renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            powerPreference: "low-power",
          });
          const mobileDevice = window.matchMedia("(pointer: coarse)").matches;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobileDevice ? 1 : 1.5));
          renderer.setClearAlpha(0);
          renderer.outputColorSpace = THREE.SRGBColorSpace;
          renderer.toneMapping = THREE.ACESFilmicToneMapping;
          renderer.toneMappingExposure = 1.2;
          element.appendChild(renderer.domElement);
          cleanup = () => {
            renderer.dispose();
            renderer.domElement.remove();
          };
          const tokenColor = (token: string) => {
            const canvas = document.createElement("canvas");
            canvas.width = 1;
            canvas.height = 1;
            const context = canvas.getContext("2d");
            if (!context) return new THREE.Color();
            context.fillStyle = getComputedStyle(document.documentElement)
              .getPropertyValue(token)
              .trim();
            context.fillRect(0, 0, 1, 1);
            const pixel = context.getImageData(0, 0, 1, 1).data;
            return new THREE.Color().setRGB(
              (pixel[0] ?? 0) / 255,
              (pixel[1] ?? 0) / 255,
              (pixel[2] ?? 0) / 255,
              THREE.SRGBColorSpace,
            );
          };
          const violetColor = tokenColor("--ds-scene-violet");
          const cyanColor = tokenColor("--ds-scene-cyan");
          const highlight = tokenColor("--ds-scene-highlight");
          // Local image-based lighting: no third-party HDR request.
          const studio = new THREE.Scene();
          const lightGeometry = new THREE.PlaneGeometry(8, 8);
          const lightMaterials = [highlight, cyanColor, violetColor].map(
            (color) =>
              new THREE.MeshBasicMaterial({
                color: color.clone().multiplyScalar(3),
                side: THREE.DoubleSide,
              }),
          );
          lightMaterials.forEach((material, index) => {
            const plane = new THREE.Mesh(lightGeometry, material);
            plane.position.set(index === 1 ? -5 : 4, index === 0 ? 5 : -1, index === 2 ? -4 : 3);
            plane.lookAt(0, 0, 0);
            studio.add(plane);
          });
          const generator = new THREE.PMREMGenerator(renderer);
          const environment = generator.fromScene(studio, 0.06, 0.1, 30);
          scene.environment = environment.texture;
          generator.dispose();
          lightGeometry.dispose();
          lightMaterials.forEach((material) => material.dispose());
          const surface = document.createElement("canvas");
          surface.width = 64;
          surface.height = 64;
          const ctx = surface.getContext("2d");
          if (ctx) {
            ctx.fillStyle = "rgb(180,180,180)";
            ctx.fillRect(0, 0, 64, 64);
            for (let i = 0; i < 64; i++) {
              const shade = 145 + Math.round(Math.sin(i * 7.3) * 12);
              ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
              ctx.fillRect(0, i, 64, 1);
            }
          }
          const texture = new THREE.CanvasTexture(surface);
          texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
          texture.repeat.set(4, 4);
          const group = new THREE.Group();
          const shape = new THREE.Shape();
          shape.moveTo(-0.78, -0.78);
          shape.lineTo(0.78, -0.78);
          shape.lineTo(0.78, 0.78);
          shape.lineTo(-0.78, 0.78);
          shape.closePath();
          const geometry = centered
            ? new THREE.TorusKnotGeometry(1.05, 0.29, 120, 18, 2, 3)
            : new THREE.ExtrudeGeometry(shape, {
                depth: 1.56,
                bevelEnabled: true,
                bevelSegments: 5,
                steps: 1,
                bevelSize: 0.18,
                bevelThickness: 0.18,
                curveSegments: 6,
              });
          if (!centered) geometry.center();
          const material = new THREE.MeshPhysicalMaterial({
            color: violetColor,
            metalness: 0.4,
            roughness: 0.17,
            roughnessMap: texture,
            clearcoat: 1,
            clearcoatRoughness: 0.1,
            envMapIntensity: 1.4,
            transparent: !centered,
            opacity: centered ? 1 : 0.55,
            side: THREE.DoubleSide,
            depthWrite: centered,
          });
          const sculpture = new THREE.Mesh(geometry, material);
          sculpture.rotation.set(0.38, 0.55, centered ? -0.65 : 0.13);
          group.add(sculpture);
          const edgeGeometry = new THREE.EdgesGeometry(geometry, 25);
          const edgeMaterial = new THREE.LineBasicMaterial({
            color: highlight,
            transparent: true,
            opacity: centered ? 0.15 : 0.6,
          });
          const edges = new THREE.LineSegments(edgeGeometry, edgeMaterial);
          sculpture.add(edges);
          const innerGeometry = new THREE.BoxGeometry(0.48, 0.48, 0.48);
          const innerEdgeGeometry = new THREE.EdgesGeometry(innerGeometry);
          const innerMaterial = new THREE.LineBasicMaterial({ color: highlight });
          const core = new THREE.LineSegments(innerEdgeGeometry, innerMaterial);
          core.visible = !centered;
          group.add(core);
          const ringGeometry = new THREE.TorusGeometry(1.8, 0.011, 6, 100);
          const ringMaterials = [cyanColor, violetColor].map(
            (color) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 }),
          );
          const rings = ringMaterials.map((ringMaterial, index) => {
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.rotation.set(1.15 + index * 0.8, index * 0.65, -0.3 + index * 0.8);
            group.add(ring);
            return ring;
          });
          const satelliteGeometry = new THREE.IcosahedronGeometry(0.12, 0);
          const satelliteMaterial = new THREE.MeshPhysicalMaterial({
            color: cyanColor,
            roughness: 0.2,
            metalness: 0.65,
            emissive: cyanColor,
            emissiveIntensity: 0.2,
          });
          const satellites = Array.from({ length: 3 }, (_, i) => {
            const object = new THREE.Mesh(satelliteGeometry, satelliteMaterial);
            const angle = (i * Math.PI * 2) / 3;
            object.position.set(
              Math.cos(angle) * 2.05,
              Math.sin(angle) * 1.1,
              Math.sin(angle) * 0.8,
            );
            group.add(object);
            return object;
          });
          const positions = new Float32Array((mobileDevice ? 35 : 70) * 3);
          for (let i = 0; i < positions.length / 3; i++) {
            positions[i * 3] = Math.sin(i * 13.7) * 2.5;
            positions[i * 3 + 1] = Math.cos(i * 7.3) * 1.7;
            positions[i * 3 + 2] = Math.sin(i * 4.1) * 1.6;
          }
          const particleGeometry = new THREE.BufferGeometry();
          particleGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
          const particleMaterial = new THREE.PointsMaterial({
            color: cyanColor,
            size: 0.028,
            transparent: true,
            opacity: 0.75,
            depthWrite: false,
          });
          const particles = new THREE.Points(particleGeometry, particleMaterial);
          group.add(particles);
          scene.add(group);
          scene.add(new THREE.AmbientLight(highlight, 1));
          const key = new THREE.DirectionalLight(highlight, 3);
          key.position.set(3, 4, 5);
          scene.add(key);
          const cyan = new THREE.PointLight(cyanColor, 50, 15);
          cyan.position.set(3, -1, 2);
          scene.add(cyan);
          const violet = new THREE.PointLight(violetColor, 65, 15);
          violet.position.set(-3, 1, 2);
          scene.add(violet);
          let targetX = 0,
            targetY = 0,
            frame = 0,
            inView = true,
            last = 0,
            elapsed = 0;
          const active = enabled && !reduced;
          const draw = () => {
            renderer.render(scene, camera);
            element.dataset["sceneReady"] = "true";
            element.dataset["drawCalls"] = String(renderer.info.render.calls);
            element.dataset["triangles"] = String(renderer.info.render.triangles);
          };
          const resize = () => {
            const width = element.clientWidth,
              height = element.clientHeight;
            if (!width || !height) return;
            renderer.setSize(width, height);
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            const mobile = width < 520 && !centered;
            group.scale.setScalar(centered ? 1 : mobile ? 0.6 : 1.13);
            group.position.set(
              centered ? 0 : mobile ? 0.25 : camera.aspect * 1.25,
              mobile ? -1.55 : 0,
              0,
            );
            draw();
          };
          const observer = new ResizeObserver(resize);
          observer.observe(element);
          const visibility = new IntersectionObserver((entries) => {
            inView = entries[0]?.isIntersecting ?? false;
          });
          visibility.observe(element);
          const pointerTarget = element.parentElement ?? element;
          const pointer = (event: PointerEvent) => {
            if (!active || event.pointerType === "touch") return;
            const rect = element.getBoundingClientRect();
            targetY = ((event.clientX - rect.left) / rect.width - 0.5) * 0.6;
            targetX = ((event.clientY - rect.top) / rect.height - 0.5) * 0.35;
          };
          const leave = () => {
            targetX = 0;
            targetY = 0;
          };
          pointerTarget.addEventListener("pointermove", pointer, { passive: true });
          pointerTarget.addEventListener("pointerleave", leave);
          const animate = (time: number) => {
            if (disposed) return;
            frame = requestAnimationFrame(animate);
            const dt = Math.min((time - last) / 1000, 0.05);
            last = time;
            if (!inView || document.hidden) return;
            elapsed += dt;
            const damp = 1 - Math.exp(-4 * dt);
            group.rotation.y += (targetY - group.rotation.y) * damp;
            group.rotation.x += (targetX - group.rotation.x) * damp;
            group.position.z = Math.sin(elapsed * 0.6) * 0.15;
            sculpture.rotation.y = 0.55 + Math.sin(elapsed * 0.3) * 0.22;
            sculpture.rotation.z = (centered ? -0.65 : 0.13) + Math.sin(elapsed * 0.47) * 0.12;
            core.rotation.set(elapsed * 0.1, elapsed * 0.3, 0.1);
            rings.forEach((ring, index) => {
              ring.rotation.z += dt * (index === 0 ? 0.065 : -0.045);
            });
            satellites.forEach((object, index) => {
              const angle = elapsed * (0.22 + index * 0.035) + (index * Math.PI * 2) / 3;
              object.position.set(
                Math.cos(angle) * 2.05,
                Math.sin(angle * 1.3) * 1.1,
                Math.sin(angle) * 0.9,
              );
              object.rotation.y += dt * 0.3;
            });
            particles.rotation.y += dt * 0.018;
            draw();
          };
          resize();
          if (active) frame = requestAnimationFrame(animate);
          cleanup = () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            visibility.disconnect();
            pointerTarget.removeEventListener("pointermove", pointer);
            pointerTarget.removeEventListener("pointerleave", leave);
            [
              geometry,
              edgeGeometry,
              innerGeometry,
              innerEdgeGeometry,
              ringGeometry,
              satelliteGeometry,
              particleGeometry,
            ].forEach((item) => item.dispose());
            [
              material,
              edgeMaterial,
              innerMaterial,
              ...ringMaterials,
              satelliteMaterial,
              particleMaterial,
            ].forEach((item) => item.dispose());
            environment.dispose();
            texture.dispose();
            renderer.dispose();
            renderer.domElement.remove();
            delete element.dataset["sceneReady"];
          };
        } catch {
          cleanup();
          if (!disposed) setFailed(true);
        }
      })
      .catch(() => {
        if (!disposed) setFailed(true);
      });
    return () => {
      disposed = true;
      cleanup();
    };
  }, [enabled, reduced, centered]);
  return (
    <div
      ref={host}
      className="ds-scene-host"
      role="img"
      aria-label={
        centered
          ? "Escultura metálica flutuante com anéis e partículas em violeta e ciano, sensível ao ponteiro"
          : "Cubo holográfico tridimensional com núcleo luminoso, anéis orbitais e partículas em violeta e ciano"
      }
    >
      {failed && <div className="ds-scene-fallback" />}
    </div>
  );
}
```

### CSS do efeito · `src/design-system/styles/three-d.css` (regras usadas por este efeito)

```css
.ds-scene-host {
  position: absolute;
  inset: 0;
  touch-action: pan-y;
}

.ds-scene-host canvas {
  display: block;
  width: 100%;
  height: 100%;
}

.ds-scene-fallback {
  position: absolute;
  width: 170px;
  aspect-ratio: 1;
  border: 25px solid var(--ds-primary);
  border-radius: 40%;
  right: 14%;
  top: 45px;
  transform: rotate(35deg);
  box-shadow:
    inset 0 0 25px var(--ds-violet),
    0 0 30px color-mix(in oklch, var(--ds-primary) 20%, transparent);
}
```

## 8. Como usar em outro componente

```tsx
<div className="relative min-h-[360px]"><SculptureScene centered /></div>
```

Antes de usar: importe `@/design-system/styles/index.css` uma vez e envolva a tela com `<DsRoot>` (tokens, tipografia e interruptor de movimento).

## 9. Cuidados de performance

Pixel ratio ≤ 1,5 (1 em toque), powerPreference low-power, pausa fora da tela.

## 10. Limitações conhecidas

Precisa de WebGL; ancestral com altura definida; carregado dinamicamente no navegador.

## 11. Teste

Resultado registrado: renderização ✓ (2026-12-03)
