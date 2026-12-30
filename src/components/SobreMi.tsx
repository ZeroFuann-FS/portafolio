/* Sobre mí: la foto en tiras que se acomodan, y “Mi camino”, con un anillo por año que sube y lo va llenando. */
import { Suspense, lazy, useRef, useState } from "react";
import { motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { TEXTOS } from "../data/contenido";
import { useEstado, useT } from "../lib/estado";
import Anio from "./Anio";
import type { Corte } from "./Esfera";
import { Revelar } from "./efectos";

const Esfera = lazy(() => import("./Esfera"));
import { Numeros } from "./Secciones";

/** Texto en gris con lo importante en blanco: lo que va entre *asteriscos*. */
function Mezcla({ texto }: { texto: string }) {
  return <>{texto.split("*").map((p, i) => (i % 2 ? <strong key={i} className="font-semibold text-tx [word-spacing:0.08em]">{p}</strong> : p))}</>;
}

/** Frase que se enciende palabra por palabra conforme bajas. */
function FraseViva({ texto }: { texto: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "start 40%"] });
  const palabras = texto.split(" ");
  return (
    <p ref={ref} className="text-balance font-display text-[clamp(1.75rem,3.3vw,2.9rem)] font-bold leading-[1.12] tracking-[-0.03em]">
      {palabras.map((w, i) => <Palabra key={i} w={w} p={scrollYProgress} desde={i / palabras.length} hasta={(i + 1) / palabras.length} />)}
    </p>
  );
}
function Palabra({ w, p, desde, hasta }: { w: string; p: MotionValue<number>; desde: number; hasta: number }) {
  const opacity = useTransform(p, [desde, hasta], [0.22, 1]);
  return <motion.span style={{ opacity }}>{w} </motion.span>;
}

/** La foto en tiras que se acomodan al bajar; la tira bajo el mouse se pinta de color. */
const TIRAS = 9;
function Tira({ i, p, quieta }: { i: number; p: MotionValue<number>; quieta: boolean }) {
  const y = useTransform(p, [0, 1], [`${(i % 2 ? 1 : -1) * (18 + ((i * 37) % 30))}%`, "0%"]);
  return (
    <motion.div style={quieta ? undefined : { y }} className="group relative h-full overflow-hidden">
      <img src="/img/foto-noche.webp" alt="" loading="lazy" className="absolute top-0 h-full max-w-none object-cover object-[50%_40%] contrast-[1.15] grayscale transition-[filter] duration-700 group-hover:grayscale-0 group-hover:duration-200"
        style={{ width: `${TIRAS * 100}%`, left: `${-i * 100}%` }} />
    </motion.div>
  );
}
function Retrato() {
  const quieta = useReducedMotion() ?? false;
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 95%", "start 32%"] });
  return (
    <div ref={ref} role="img" aria-label="Jose Juan Juarez Martinez" className="grid h-[68svh] gap-1 max-lg:overflow-hidden lg:h-[76svh] lg:gap-[5px]" style={{ gridTemplateColumns: `repeat(${TIRAS},1fr)` }}>
      {Array.from({ length: TIRAS }, (_, i) => <Tira key={i} i={i} p={scrollYProgress} quieta={quieta} />)}
    </div>
  );
}

/** Etapas que comparten año: el año se llena a lo largo de todas ellas. */
const tramo = (i: number) => {
  const f = TEXTOS.linea.map((h) => h.fecha), ini = f.indexOf(f[i]);
  return { ini, total: f.lastIndexOf(f[i]) - ini + 1, cual: new Set(f.slice(0, ini)).size };
};

/** “Mi camino”: el año se queda fijo y se llena mientras lees sus etapas. */
function Camino() {
  const t = useT();
  const { tema } = useEstado();
  const quieta = useReducedMotion() ?? false;
  const ref = useRef<HTMLDivElement>(null);
  const ancha = useRef<HTMLDivElement>(null); // en celular está oculta: nunca se ve, así que ni se descarga
  const cerca = useInView(ancha, { once: true, margin: "600px" });
  const anillo = useRef<Corte | null>(null);
  const etapas = TEXTOS.linea, n = etapas.length;
  const [activo, setActivo] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start center", "end center"] });
  const cual = (v: number) => Math.min(n - 1, Math.max(0, Math.floor(v * n)));
  const nivel = useTransform(scrollYProgress, (v) => { const { ini, total } = tramo(cual(v)); return (v * n - ini) / total / 0.85; });
  const avance = useTransform(scrollYProgress, (v) => { const { ini, total, cual: k } = tramo(cual(v)); return k + (v * n - ini) / total; });
  const punto = useTransform(scrollYProgress, (v) => `${v * 100}%`);
  useMotionValueEvent(scrollYProgress, "change", (v) => setActivo(cual(v)));
  return (
    <div className="mt-20 md:mt-28">
      <Revelar><h3 className="font-display text-4xl font-extrabold tracking-[-0.035em] md:text-6xl">{t(TEXTOS.sobreMi.lineaTitulo)}</h3></Revelar>
      <div className="relative mt-10 grid lg:-mt-10 lg:grid-cols-2">
        <div ref={ancha} className="hidden lg:block">
          <div className="sticky top-0 grid h-svh items-center [mask-image:linear-gradient(transparent_4%,#000_22%,#000_78%,transparent_96%)]">
            {cerca && <Suspense fallback={null}><Esfera modo="camino" tema={tema} avance={avance} quieta={quieta} corteAnio={anillo} /></Suspense>}
            <Anio anio={etapas[activo].fecha} nivel={nivel} anillo={anillo} quieta={quieta} />
          </div>
        </div>
        {/* El margen deja la primera y la última etapa justo a la altura del año */}
        <div className="lg:py-[14svh]"><div ref={ref} className="relative">
          <div aria-hidden className="absolute inset-y-0 left-0 w-px bg-borde" />
          <motion.span aria-hidden style={{ top: punto }} className="absolute left-0 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ac" />
          <ol>
            {etapas.map((h, i) => (
              <li key={i} className={`flex flex-col justify-center py-10 pl-8 transition-opacity duration-500 lg:min-h-[72svh] lg:pl-14 ${i === activo ? "opacity-100" : "opacity-35"}`}>
                <p className="num font-display text-5xl font-extrabold tracking-[-0.05em] lg:hidden">{h.fecha}</p>
                <p className="mt-3 text-[15px] text-tenue lg:mt-0">{t(h.tag)}</p>
                <p className="mt-2 font-display text-2xl font-bold tracking-[-0.025em] md:text-4xl">{t(h.titulo)}</p>
                <p className="mt-4 max-w-[54ch] text-[17px] leading-relaxed text-suave">{t(h.t)}</p>
                <ul className="mt-6 max-w-[54ch] border-t border-linea">
                  {h.puntos.map((p, j) => <li key={j} className="border-b border-linea py-3 text-[15px] leading-snug text-tenue"><Mezcla texto={t(p)} /></li>)}
                </ul>
              </li>
            ))}
          </ol>
        </div></div>
      </div>
    </div>
  );
}

export default function SobreMi() {
  const t = useT();
  return (
    <section id="sobre-mi" className="mx-auto max-w-7xl overflow-x-clip px-5 pb-24 md:px-10">
      <div className="grid items-center gap-12 py-10 lg:min-h-svh lg:grid-cols-[0.95fr_1.05fr]">
        <div className="max-lg:order-2">
          <Revelar><h2 className="mb-5 text-[17px] text-tenue">{t(TEXTOS.sobreMi.titulo)}</h2></Revelar>
          <FraseViva texto={t(TEXTOS.sobreMi.frase)} />
          <div className="mt-8 max-w-[56ch] space-y-5 text-[17px] leading-relaxed text-tenue">
            {TEXTOS.sobreMi.parrafos.map((p, i) => <Revelar key={i} delay={i * 0.08}><p><Mezcla texto={t(p)} /></p></Revelar>)}
          </div>
        </div>
        <Retrato />
      </div>
      <div className="-mx-5 mt-10 md:-mx-10"><Numeros /></div>
      <Camino />
    </section>
  );
}
