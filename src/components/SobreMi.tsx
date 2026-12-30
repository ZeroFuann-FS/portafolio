/* Sobre mí: la foto a sangre que se funde con el fondo, y “Mi camino”, con un anillo por etapa alrededor del año. */
import { Suspense, lazy, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { TEXTOS } from "../data/contenido";
import { useEstado, useT } from "../lib/estado";
import { Revelar, ease } from "./efectos";
import { Numeros } from "./Secciones";

const Esfera = lazy(() => import("./Esfera"));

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
    <p ref={ref} className="font-display text-[clamp(1.75rem,3.3vw,2.9rem)] font-bold leading-[1.12] tracking-[-0.03em]">
      {palabras.map((w, i) => <Palabra key={i} w={w} p={scrollYProgress} desde={i / palabras.length} hasta={(i + 1) / palabras.length} />)}
    </p>
  );
}
function Palabra({ w, p, desde, hasta }: { w: string; p: MotionValue<number>; desde: number; hasta: number }) {
  const opacity = useTransform(p, [desde, hasta], [0.22, 1]);
  return <motion.span style={{ opacity }}>{w} </motion.span>;
}

/** La foto pegada a la orilla de la pantalla, fundida con el fondo; se acerca muy despacio al bajar. */
function Retrato() {
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.14]);
  return (
    <div ref={ref} className="foto-fundida relative aspect-[4/5] overflow-hidden lg:absolute lg:inset-y-0 lg:left-0 lg:aspect-auto lg:w-[56vw] [[data-tema=claro]_&]:lg:w-[46vw]">
      <motion.img src="/img/foto-noche.webp" alt="Jose Juan Juarez Martinez" loading="lazy" width={900} height={1125}
        style={reduce ? undefined : { scale }} className="h-full w-full origin-[38%_45%] object-cover object-[50%_42%]" />
    </div>
  );
}

/** “Mi camino”: el año gigante se queda fijo dentro de su anillo y cambia según la etapa que estás leyendo. */
function Camino() {
  const t = useT();
  const { tema } = useEstado();
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLDivElement>(null);
  const ancha = useRef<HTMLDivElement>(null); // en celular está oculta: nunca se ve, así que ni se descarga
  const cerca = useInView(ancha, { once: true, margin: "600px" });
  const etapas = TEXTOS.linea, n = etapas.length;
  const [activo, setActivo] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start center", "end center"] });
  // 0 en el centro de la primera etapa, 1 en el centro de la última
  const avance = useTransform(scrollYProgress, [0.5 / n, 1 - 0.5 / n], [0, 1]);
  const punto = useTransform(scrollYProgress, (v) => `${v * 100}%`);
  useMotionValueEvent(scrollYProgress, "change", (v) => setActivo(Math.min(n - 1, Math.max(0, Math.floor(v * n)))));
  const anio = etapas[activo].fecha;
  return (
    <div className="mt-20 md:mt-28">
      <Revelar><h3 className="font-display text-4xl font-extrabold tracking-[-0.035em] md:text-6xl">{t(TEXTOS.sobreMi.lineaTitulo)}</h3></Revelar>
      <div className="relative mt-10 grid lg:-mt-10 lg:grid-cols-2">
        <div ref={ancha} className="hidden lg:block">
          <div className="sticky top-0 grid h-svh place-items-center [mask-image:linear-gradient(transparent_4%,#000_24%,#000_76%,transparent_96%)]">
            {cerca && <Suspense fallback={null}><Esfera modo="camino" tema={tema} avance={avance} quieta={reduce} /></Suspense>}
            <div className="relative z-10 h-[1em] w-full font-display text-[clamp(7rem,11.5vw,10rem)] leading-none">
              <AnimatePresence initial={false}>
                <motion.p key={anio} initial={reduce ? false : { y: "55%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={reduce ? undefined : { y: "-55%", opacity: 0 }} transition={{ duration: 0.45, ease }}
                  className="num absolute inset-0 text-center font-extrabold tracking-[-0.06em]">{anio}</motion.p>
              </AnimatePresence>
            </div>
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
    <section id="sobre-mi" className="scroll-mt-0 pb-24">
      <div className="relative lg:grid lg:min-h-svh lg:items-center">
        <Retrato />
        <div className="relative mx-auto mt-8 w-full max-w-7xl px-5 md:px-10 lg:mt-0 lg:py-24">
          <div className="lg:ml-auto lg:w-[46%]">
            <Revelar><h2 className="mb-5 text-[17px] text-tenue">{t(TEXTOS.sobreMi.titulo)}</h2></Revelar>
            <FraseViva texto={t(TEXTOS.sobreMi.frase)} />
            <div className="mt-8 max-w-[56ch] space-y-5 text-[17px] leading-relaxed text-tenue">
              {TEXTOS.sobreMi.parrafos.map((p, i) => <Revelar key={i} delay={i * 0.08}><p><Mezcla texto={t(p)} /></p></Revelar>)}
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-5 md:px-10">
      <div className="-mx-5 mt-10 md:-mx-10"><Numeros /></div>
      <Camino />
      </div>
    </section>
  );
}
