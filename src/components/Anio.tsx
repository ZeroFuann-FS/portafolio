/* Año gigante de “Mi camino”: empieza en contorno y el anillo que sube lo va llenando. Donde pasa el mouse se deshace
   en puntos, y al cambiar de año los puntos forman el siguiente. */
import { useEffect, useRef, type RefObject } from "react";
import type { MotionValue } from "motion/react";
import type { Corte } from "./Esfera";

const P = 4200, RADIO = 95;

export default function Anio({ anio, nivel, anillo, quieta }: { anio: string; nivel: MotionValue<number>; anillo: RefObject<Corte | null>; quieta: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const poner = useRef<(a: string) => void>(() => {});

  useEffect(() => {
    const c = ref.current!, ctx = c.getContext("2d")!;
    const x = new Float32Array(P), y = new Float32Array(P), vx = new Float32Array(P), vy = new Float32Array(P), mx = new Float32Array(P), my = new Float32Array(P);
    const m = { x: -999, y: -999, encima: false };
    let w = 0, h = 0, dpr = 1, id = 0, visible = false, texto = "", tam = 100, arriba = 0, abajo = 0, ancho = 0;
    let suelto = 0; // 1 = todo el año hecho puntos (cambio de año), 0 = sólido
    let hueco = 0;  // tamaño del hueco que abre el mouse
    let previo = "";

    const letra = (q: CanvasRenderingContext2D) => {
      q.font = `800 ${tam}px "Archivo Variable", system-ui, sans-serif`;
      if ("fontStretch" in q) q.fontStretch = "semi-expanded";
      q.textAlign = "center"; q.textBaseline = "alphabetic";
    };
    const formar = () => {
      if (!w || !texto) return;
      tam = 100; letra(ctx);
      tam = Math.min((w * 0.72 * 100) / ctx.measureText("2026").width, h * 0.9); letra(ctx);
      const t = ctx.measureText(texto); ancho = t.width;
      const alto = t.actualBoundingBoxAscent + t.actualBoundingBoxDescent;
      arriba = (h - alto) / 2; abajo = arriba + alto;
      const o = document.createElement("canvas"); o.width = Math.ceil(w); o.height = Math.ceil(h);
      const q = o.getContext("2d", { willReadFrequently: true })!; letra(q);
      q.fillText(texto, w / 2, abajo - t.actualBoundingBoxDescent);
      const d = q.getImageData(0, 0, o.width, o.height).data, pts: number[] = [];
      for (let j = 0; j < o.height; j += 4) for (let i = 0; i < o.width; i += 4) if (d[(j * o.width + i) * 4 + 3] > 128) pts.push(i, j);
      const n = pts.length / 2; if (!n) return;
      // Un salto primo respecto al total reparte los puntos por todo el número
      for (let i = 0; i < P; i++) { const k = (i * 7919) % n; mx[i] = pts[k * 2]; my[i] = pts[k * 2 + 1]; }
    };
    const medir = () => {
      const b = c.getBoundingClientRect(); w = b.width; h = b.height; dpr = Math.min(devicePixelRatio, 2);
      c.width = w * dpr; c.height = h * dpr; previo = ""; formar();
      for (let i = 0; i < P; i++) { x[i] = mx[i]; y[i] = my[i]; }
    };

    const pintar = () => {
      id = visible ? requestAnimationFrame(pintar) : 0;
      if (!w || !texto) return;
      const n = quieta ? 1 : Math.min(1, Math.max(0, nivel.get()));
      suelto = suelto < 0.004 ? 0 : suelto * 0.955;
      hueco += ((m.encima ? 1 : 0) - hueco) * 0.12; if (hueco < 0.004) hueco = 0;
      const css = getComputedStyle(document.documentElement), tx = css.getPropertyValue("--tx"), tenue = css.getPropertyValue("--tenue"), ac = css.getPropertyValue("--ac");
      const al = quieta ? null : anillo.current; // sin WebGL no hay anillo: queda la línea
      // Si nada cambió no se vuelve a dibujar
      const firma = `${texto}|${n.toFixed(4)}|${al?.y.toFixed(1)}|${al?.pend.toFixed(3)}|${tx}`;
      if (!suelto && !hueco && firma === previo) return;
      previo = suelto || hueco ? "" : firma;

      const corte = (px: number) => (al ? h / 2 - al.y - al.pend * (px - w / 2) : abajo - (abajo - arriba) * n);
      const base = abajo - ctx.measureText(texto).actualBoundingBoxDescent;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      letra(ctx); ctx.lineWidth = 1.4; ctx.lineJoin = "round";
      ctx.globalAlpha = 1 - Math.min(1, suelto * 1.6);
      ctx.strokeStyle = tenue; ctx.strokeText(texto, w / 2, base);
      ctx.save(); ctx.beginPath(); ctx.moveTo(0, corte(0)); ctx.lineTo(w, corte(w)); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.clip(); ctx.fillStyle = tx; ctx.fillText(texto, w / 2, base); ctx.restore();
      if (hueco) { // el mouse borra el número sólido y deja ver los puntos
        const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, RADIO * 1.5);
        g.addColorStop(0, "#000"); g.addColorStop(0.7, "#000"); g.addColorStop(1, "transparent");
        ctx.globalCompositeOperation = "destination-out"; ctx.globalAlpha = hueco; ctx.fillStyle = g;
        ctx.fillRect(m.x - RADIO * 1.5, m.y - RADIO * 1.5, RADIO * 3, RADIO * 3); ctx.globalCompositeOperation = "source-over";
      }
      if (suelto || hueco) {
        const lleno = new Path2D(), vacio = new Path2D(), morado = new Path2D();
        for (let i = 0; i < P; i++) {
          const dx = x[i] - m.x, dy = y[i] - m.y, d = Math.hypot(dx, dy) || 1;
          if (m.encima && d < RADIO) { const f = (1 - d / RADIO) * 2.6; vx[i] += (dx / d) * f; vy[i] += (dy / d) * f; }
          vx[i] = (vx[i] + (mx[i] - x[i]) * 0.02) * 0.85; vy[i] = (vy[i] + (my[i] - y[i]) * 0.02) * 0.85;
          x[i] += vx[i]; y[i] += vy[i];
          if (suelto < 0.1 && Math.hypot(mx[i] - m.x, my[i] - m.y) > RADIO * 1.5) continue;
          const r = i % 45 ? 1.7 : 2.6, en = i % 45 ? (my[i] >= corte(mx[i]) ? lleno : vacio) : morado;
          en.moveTo(x[i] + r, y[i]); en.arc(x[i], y[i], r, 0, 6.3);
        }
        ctx.globalAlpha = Math.min(1, Math.max(suelto * 3, hueco));
        ctx.fillStyle = tx; ctx.fill(lleno); ctx.fillStyle = tenue; ctx.fill(vacio); ctx.fillStyle = ac; ctx.fill(morado);
      }
      if (al) { ctx.globalAlpha = 1; return; }
      ctx.globalAlpha = Math.min(1, n * 12, (1 - n) * 12) * (1 - Math.min(1, suelto * 2));
      ctx.fillStyle = ac; ctx.fillRect((w - ancho) / 2 - 14, corte(0) - 1, ancho + 28, 2); ctx.globalAlpha = 1;
    };

    poner.current = (a) => {
      const primera = !texto; texto = a; previo = ""; formar();
      if (primera || quieta) for (let i = 0; i < P; i++) { x[i] = mx[i]; y[i] = my[i]; } else suelto = 1;
    };
    const mover = (e: PointerEvent) => {
      if (quieta || e.pointerType !== "mouse") return;
      const b = c.getBoundingClientRect(); m.x = e.clientX - b.left; m.y = e.clientY - b.top;
      m.encima = m.y > arriba - 20 && m.y < abajo + 20 && m.x > 0 && m.x < w;
    };
    const salir = () => { m.encima = false; };
    const mira = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !id) id = requestAnimationFrame(pintar); });
    const tamano = new ResizeObserver(medir);
    document.fonts.load('800 100px "Archivo Variable"').then(medir);
    mira.observe(c); tamano.observe(c); c.addEventListener("pointermove", mover); c.addEventListener("pointerleave", salir);
    return () => { cancelAnimationFrame(id); mira.disconnect(); tamano.disconnect(); c.removeEventListener("pointermove", mover); c.removeEventListener("pointerleave", salir); };
  }, [nivel, anillo, quieta]);

  useEffect(() => { poner.current(anio); }, [anio, nivel, anillo, quieta]);
  return <canvas ref={ref} role="img" aria-label={anio} className="relative z-10 h-[54svh] w-full" />;
}
