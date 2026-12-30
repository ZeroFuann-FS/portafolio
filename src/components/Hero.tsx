/* Portada: el nombre a todo lo ancho atravesando la esfera 3D. Al bajar, los anillos se abren y dan paso a la página. */
import { Suspense, lazy, useEffect, useRef, useState, type CSSProperties } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { PERFIL, TEXTOS } from "../data/contenido";
import { useEstado, useT } from "../lib/estado";
import { ease } from "./efectos";
import { IcoDescargar, IcoFlecha } from "./iconos";

// three.js se descarga aparte: el nombre y los botones aparecen sin esperarlo
const Esfera = lazy(() => import("./Esfera"));
const CENTRO = 0.45;
const LETRAS = "ZeroFuann".split("");

/** El nombre con la letra del logo: cada letra cambia de grosor según qué tan cerca esté el mouse. */
function Nombre() {
  const reduce = useReducedMotion();
  const spans = useRef<(HTMLSpanElement | null)[]>([]);
  const [pesos, setPesos] = useState<number[]>(LETRAS.map(() => 800));
  useEffect(() => {
    if (reduce || !matchMedia("(hover: hover)").matches) return;
    let id = 0;
    const mover = (e: PointerEvent) => {
      cancelAnimationFrame(id);
      id = requestAnimationFrame(() => setPesos(spans.current.map((s) => {
        if (!s) return 800;
        const r = s.getBoundingClientRect();
        const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
        return Math.round(800 - Math.max(0, 1 - d / 320) * 450);
      })));
    };
    addEventListener("pointermove", mover, { passive: true });
    return () => { cancelAnimationFrame(id); removeEventListener("pointermove", mover); };
  }, [reduce]);
  return (
    <p role="img" aria-label="ZeroFuann" className="flex select-none items-end justify-center whitespace-nowrap font-logo text-[14.2vw] leading-[0.8] tracking-[-0.055em]">
      {LETRAS.map((l, i) => (
        <span key={i} ref={(el) => { spans.current[i] = el; }} aria-hidden className="inline-block transition-[font-variation-settings] duration-300 ease-out"
          style={{ fontVariationSettings: `"wght" ${pesos[i]}` } as CSSProperties}>{l}</span>
      ))}
      <span aria-hidden className="mb-[0.05em] ml-[0.05em] inline-block h-[0.15em] w-[0.15em] shrink-0 rounded-full bg-ac" />
    </p>
  );
}

export default function Hero() {
  const t = useT();
  const { tema } = useEstado();
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const abrir = useTransform(scrollYProgress, [0, 0.8], [0, 1]);
  const apagar = useTransform(scrollYProgress, [0.5, 0.95], [1, 0]);
  const nombreY = useTransform(scrollYProgress, [0, 0.6], ["0%", "-60%"]);
  const pie = useTransform(scrollYProgress, [0, 0.16], [1, 0]);
  const entra = (delay: number) => ({ initial: reduce ? false as const : { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.6, ease } });
  return (
    <section ref={ref} className={`relative ${reduce ? "" : "h-[145svh]"}`}>
      <div className="sticky top-0 h-svh min-h-[560px] overflow-hidden">
        <motion.div className="absolute inset-0 will-change-[opacity]" style={reduce ? undefined : { opacity: apagar }}>
          <Suspense fallback={null}><Esfera tema={tema} avance={abrir} quieta={reduce} centroY={CENTRO} /></Suspense>
          {/* Desvanecido de abajo: encima y no como máscara, que en Safari se recalcula en cada cuadro */}
          <div aria-hidden className="absolute inset-x-0 bottom-0 z-[25] h-[22%] bg-gradient-to-t from-bg to-transparent" />
          <div className="absolute inset-x-0 z-10 -translate-y-1/2" style={{ top: `${CENTRO * 100}%` }}>
            <motion.div className="will-change-transform" style={reduce ? undefined : { y: nombreY }}><Nombre /></motion.div>
          </div>
        </motion.div>
        <motion.div className="absolute inset-x-0 bottom-0 z-30" style={reduce ? undefined : { opacity: pie }}>
          <div className="mx-auto flex max-w-7xl flex-col gap-7 px-5 pb-8 md:flex-row md:items-end md:justify-between md:px-10 md:pb-12">
            <motion.div {...entra(0.1)}>
              <p className="text-[15px] text-tenue">{PERFIL.nombreCompleto}</p>
              <h1 className="mt-2 max-w-[24ch] text-[clamp(1.35rem,2.1vw,1.9rem)] font-semibold leading-[1.22] tracking-[-0.015em]">
                {t(TEXTOS.hero.linea1)} {t(TEXTOS.hero.linea2)} <span className="block text-tenue">{t(TEXTOS.hero.linea3)}</span>
              </h1>
            </motion.div>
            <motion.div {...entra(0.25)} className="md:text-right">
              <p className="mb-4 text-[15px] text-suave">{t(TEXTOS.hero.estado)}</p>
              <div className="flex flex-wrap gap-2.5 md:justify-end">
                <a href="#proyectos" className="group inline-flex h-12 items-center gap-2.5 rounded-full bg-tx px-5 text-[15px] sm:px-6 font-semibold text-bg transition hover:opacity-90 active:scale-[0.97]">
                  {t(TEXTOS.hero.verProyectos)} <IcoFlecha size={17} className="transition group-hover:translate-x-1" />
                </a>
                <a href={PERFIL.cv} download className="group inline-flex h-12 items-center gap-2.5 rounded-full border border-borde bg-bg/60 px-5 text-[15px] sm:px-6 font-semibold lg:backdrop-blur transition hover:border-tenue active:scale-[0.97]">
                  {t(TEXTOS.hero.cv)} <IcoDescargar size={17} className="transition group-hover:translate-y-0.5" />
                </a>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
