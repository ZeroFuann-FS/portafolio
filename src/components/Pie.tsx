/* Pie: en el logo, el punto morado rebota de letra en letra sobre el nombre y cae en su lugar, al final. */
import { useEffect, useRef } from "react";
import { useReducedMotion } from "motion/react";
import { PERFIL, TEXTOS } from "../data/contenido";
import { useEstado, useT } from "../lib/estado";
import { IcoArriba } from "./iconos";
import { Marca } from "./Nav";

const LETRAS = "ZeroFuann".split("");
const SALTO = 0.4, PAUSA = 2.4; // segundos por letra y de descanso al llegar

function NombreRebote() {
  const quieta = useReducedMotion() ?? false;
  const caja = useRef<HTMLSpanElement>(null);
  const bola = useRef<HTMLSpanElement>(null);
  const letras = useRef<(HTMLSpanElement | null)[]>([]);
  useEffect(() => {
    if (quieta) return;
    const zona = caja.current!, b = bola.current!;
    let id = 0, visible = false, ini = 0, metas: { x: number; y: number }[] = [];
    // Dónde toca cada letra, medido desde el lugar final del punto
    const medir = () => {
      const em = parseFloat(getComputedStyle(zona).fontSize), base = b.offsetLeft + b.offsetWidth / 2, piso = b.offsetTop + b.offsetHeight;
      metas = letras.current.map((l, i) => {
        const alta = i === 0 || i === 4; // Z y F
        return { x: l!.offsetLeft + l!.offsetWidth / 2 - base, y: l!.offsetTop + l!.offsetHeight - (alta ? 0.72 : 0.56) * em - piso };
      });
      metas.push({ x: 0, y: 0 });
    };
    const pintar = (ms: number) => {
      id = visible ? requestAnimationFrame(pintar) : 0;
      if (!ini) ini = ms;
      const n = metas.length, t = ((ms - ini) / 1000) % (n * SALTO + PAUSA), k = Math.min(n - 1, Math.floor(t / SALTO)), u = Math.min(1, t / SALTO - k);
      const de = k ? metas[k - 1] : metas[n - 1], a = metas[k], alto = parseFloat(getComputedStyle(zona).fontSize) * (k ? 0.6 : 1.1);
      const quieto = t > n * SALTO, toque = quieto ? Math.exp(-(t - n * SALTO) * 7) : Math.max(0, 1 - Math.min(u, 1 - u) * 9);
      b.style.transform = `translate(${de.x + (a.x - de.x) * u}px,${de.y + (a.y - de.y) * u - 4 * alto * u * (1 - u)}px) scale(${1 + toque * 0.22},${1 - toque * 0.26})`;
      // La letra que acaba de pisar se hunde y regresa
      letras.current.forEach((l, i) => { const d = t - (i + 1) * SALTO; l!.style.transform = d > 0 && d < 0.6 ? `scaleY(${1 - Math.exp(-d * 8) * Math.cos(d * 22) * 0.2})` : ""; });
    };
    medir(); document.fonts.ready.then(medir);
    const mira = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !id) { ini = 0; id = requestAnimationFrame(pintar); } });
    const tam = new ResizeObserver(medir);
    mira.observe(zona); tam.observe(zona);
    return () => { visible = false; cancelAnimationFrame(id); mira.disconnect(); tam.disconnect(); };
  }, [quieta]);
  return (
    <span ref={caja} className="relative flex items-end whitespace-nowrap font-logo text-xl font-bold leading-none tracking-[-0.02em]">
      {LETRAS.map((l, i) => <span key={i} ref={(el) => { letras.current[i] = el; }} className="inline-block origin-bottom">{l}</span>)}
      <span ref={bola} className="mb-[0.14em] ml-[0.1em] inline-block h-[0.24em] w-[0.24em] origin-bottom rounded-full bg-ac" />
    </span>
  );
}

export default function Pie() {
  const t = useT();
  const { idioma } = useEstado();
  return (
    <footer className="border-t border-linea">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-9 text-base text-tenue md:px-10">
        <a href="/" aria-label={idioma === "es" ? "ZeroFuann, inicio" : "ZeroFuann, home"} className="inline-flex min-h-11 items-center gap-3 text-tx max-md:w-full"
          onClick={(e) => { if (location.pathname === "/") { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); } }}><Marca /><NombreRebote /></a>
        <p>{t(TEXTOS.pie.lugar)}</p>
        <p className="num">© {new Date().getFullYear()} {PERFIL.nombreCompleto}</p>
        <a href="/privacidad" className="inline-flex min-h-11 items-center transition hover:text-tx">{idioma === "es" ? "Aviso de privacidad" : "Privacy notice"}</a>
        <button onClick={() => scrollTo({ top: 0, behavior: "smooth" })} className="group inline-flex min-h-11 items-center gap-1.5 transition hover:text-tx">
          {t(TEXTOS.pie.arriba)} <IcoArriba size={15} className="transition group-hover:-translate-y-0.5" />
        </button>
      </div>
    </footer>
  );
}
