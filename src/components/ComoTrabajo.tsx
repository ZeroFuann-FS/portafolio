/* Cómo trabajo: una persona en su escritorio y, en el monitor, un proyecto real que avanza conforme bajas. */
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { TEXTOS } from "../data/contenido";
import { useT } from "../lib/estado";
import { Mezcla, Revelar, ease } from "./efectos";

/** De perfil, con audífonos. Las manos teclean más rápido o más lento según el paso. */
const RITMO = ["0.46s", "0.34s", "0.19s", "0s"];
function Persona({ paso, className = "", caja }: { paso: number; className?: string; caja: string }) {
  const linea = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
  const mano = (retraso: string) => ({ animationDuration: RITMO[paso], animationDelay: retraso });
  return (
    <svg viewBox={caja} aria-hidden className={`persona ${className}`}>
      {/* Silla */}
      <g {...linea} stroke="var(--p-silla)">
        <path d="M366 338 C356 400 362 470 378 536" strokeWidth="13" /><path d="M376 546 H498" strokeWidth="17" />
        <path d="M432 552 V604" strokeWidth="11" /><path d="M378 632 C392 610 472 610 486 632" strokeWidth="10" />
      </g>
      {/* Brazo de atrás */}
      <path d="M452 350 L506 430 L612 436" {...linea} stroke="var(--p-atras)" strokeWidth="30" />
      <g className="teclea" style={mano("-0.11s")}><path d="M618 436 L650 440" {...linea} stroke="var(--p-piel2)" strokeWidth="17" /></g>
      {/* Piernas y tenis */}
      <g {...linea}>
        <path d="M424 510 L572 508 L590 606" stroke="var(--p-atras)" strokeWidth="44" />
        <path d="M418 512 L556 510 L548 604" stroke="var(--p-pantalon)" strokeWidth="52" />
        <path d="M584 624 H622" stroke="var(--p-silla)" strokeWidth="19" /><path d="M540 624 H584" stroke="var(--tx)" strokeWidth="21" />
      </g>
      <g className="respira">
        <path d="M386 526 C366 446 374 366 402 326 C424 300 462 304 476 332 C490 384 482 462 474 532 Z" fill="var(--p-ropa)" />
        <g className="asiente" style={{ transform: `rotate(${[5, 8, 3, -5][paso]}deg)` }}>
          <path d="M438 322 L450 286" {...linea} stroke="var(--p-piel2)" strokeWidth="30" />
          <path d="M424 250 C424 214 446 204 466 206 C488 208 497 226 497 244 L506 262 C507 267 503 269 498 269 C498 288 490 300 470 299 C442 298 424 282 424 250 Z" fill="var(--p-piel)" />
          <path d="M432 282 C410 268 404 226 426 204 C446 184 490 184 503 212 C506 222 502 230 497 232 C482 224 468 226 462 236 C458 252 454 262 448 270 C444 278 440 284 432 282 Z" fill="var(--p-pelo)" />
          <path d="M448 254 C438 214 446 186 466 180" {...linea} stroke="var(--p-silla)" strokeWidth="8" />
          <ellipse cx="449" cy="258" rx="13" ry="18" fill="var(--ac)" />
        </g>
        <path d="M430 350 L472 434" {...linea} stroke="var(--p-manga)" strokeWidth="42" />
      </g>
      {/* Escritorio, teclado y taza */}
      <path d="M548 459 H1290" stroke="var(--p-mesa)" strokeWidth="12" strokeLinecap="round" />
      <path d="M1130 466 L1146 636" stroke="var(--p-silla)" strokeWidth="10" strokeLinecap="round" />
      <path d="M596 449 H716" stroke="var(--p-silla)" strokeWidth="8" strokeLinecap="round" />
      <g {...linea}>
        <path d="M758 420 V442 C758 449 762 452 768 452 H786 C792 452 796 449 796 442 V420 Z" fill="var(--tx)" /><path d="M797 426 C812 424 812 444 797 443" stroke="var(--tx)" strokeWidth="5" />
        <path className="vapor lg:hidden" d="M770 408 C764 400 776 394 770 384" stroke="var(--tenue)" strokeWidth="3" /><path className="vapor lg:hidden" style={{ animationDelay: "-1.4s" }} d="M784 408 C778 400 790 394 784 384" stroke="var(--tenue)" strokeWidth="3" />
      </g>
      {/* Brazo de enfrente */}
      <path d="M474 436 L584 433" {...linea} stroke="var(--p-manga)" strokeWidth="33" />
      <g className="teclea" style={mano("0s")}><path d="M592 432 L616 434 L632 442" {...linea} stroke="var(--p-piel)" strokeWidth="18" /></g>
    </svg>
  );
}

function Codigo() {
  const quieta = useReducedMotion() ?? false;
  const texto = TEXTOS.ia.caso.codigo;
  const [n, setN] = useState(quieta ? texto.length : 0);
  useEffect(() => {
    if (quieta) return;
    const id = setInterval(() => setN((x) => { if (x >= texto.length) clearInterval(id); return Math.min(texto.length, x + 1); }), 24);
    return () => clearInterval(id);
  }, [quieta, texto]);
  return (
    <pre className="h-full whitespace-pre-wrap px-[6%] py-[4.5%] font-mono text-[max(10.5px,3.3cqw)] leading-[1.5] text-[#d4d4d8]">
      {texto.slice(0, n).split(/(\b(?:const|await|if|return)\b|"[^"]*"?|\/\/.*)/).map((x, i) => <span key={i} className={/^(const|await|if|return)$/.test(x) ? "text-[#a78bfa]" : /^"/.test(x) ? "text-white" : /^\/\//.test(x) ? "text-[#77777f]" : ""}>{x}</span>)}
      <span className="ml-[2px] inline-block h-[1.1em] w-[0.5em] translate-y-[0.2em] bg-[#a78bfa]" />
    </pre>
  );
}

/** Lo que se ve en el monitor en cada paso. */
function Pantalla({ paso }: { paso: number }) {
  const t = useT();
  const quieta = useReducedMotion() ?? false;
  const c = TEXTOS.ia.caso;
  const traza = (d: number) => ({ initial: { pathLength: quieta ? 1 : 0 }, animate: { pathLength: 1 }, transition: { duration: 0.9, delay: d, ease } });
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={paso} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="absolute inset-0">
        {paso === 0 && (
          <div className="flex h-full flex-col justify-center gap-[5%] px-[7%]">
            {c.mensajes.map((m, i) => (
              <motion.p key={i} initial={quieta ? false : { opacity: 0, y: 16, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ delay: 0.15 + i * 0.4, duration: 0.4, ease }}
                className="w-fit origin-left rounded-[1.1em] rounded-bl-[0.25em] bg-[#2b2b30] px-[1em] py-[0.55em] text-[max(14px,5cqw)] leading-tight text-[#f4f4f5]">{t(m)}</motion.p>
            ))}
          </div>
        )}
        {paso === 1 && (
          <svg viewBox="0 0 610 370" className="h-full w-full" fill="none" stroke="#d4d4d8" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <motion.path {...traza(0)} d="M58 70 h92 a14 14 0 0 1 14 14 v178 a14 14 0 0 1 -14 14 h-92 a14 14 0 0 1 -14 -14 v-178 a14 14 0 0 1 14 -14 z" />
            <motion.path {...traza(0.3)} d="M64 100 h80 M64 124 h32 v32 h-32 z M112 124 h32 v32 h-32 z M64 178 h80 M64 196 h50 M64 232 h80 v24 h-80 z" stroke="#77777f" />
            <motion.path {...traza(0.7)} d="M182 173 h50 M222 163 l10 10 l-10 10" stroke="#a78bfa" />
            <motion.path {...traza(0.9)} d="M252 88 h100 v160 l-12.5 12 l-12.5 -12 l-12.5 12 l-12.5 -12 l-12.5 12 l-12.5 -12 l-12.5 12 l-12.5 -12 z" />
            <motion.path {...traza(1.1)} d="M270 114 h64 M270 138 h40 M270 162 h52 M270 200 h64" stroke="#77777f" />
            <motion.path {...traza(1.5)} d="M370 173 h42 M402 163 l10 10 l-10 10" stroke="#a78bfa" />
            <motion.path {...traza(1.7)} d="M432 92 h134 v166 h-134 z M466 92 v166" />
            <motion.path {...traza(1.9)} d="M482 236 v-40 M504 236 v-76 M526 236 v-54 M548 236 v-104" stroke="#77777f" strokeWidth="8" />
            <g fill="#f4f4f5" stroke="none" fontSize="18" fontWeight="600" textAnchor="middle">{c.dibujo.map((x, i) => <text key={i} x={[104, 302, 499][i]} y="312">{t(x)}</text>)}</g>
          </svg>
        )}
        {paso === 2 && <Codigo />}
        {paso === 3 && <motion.img src="/img/alitas-panel.webp" alt={t(c.panel)} initial={quieta ? false : { scale: 1.06 }} animate={{ scale: 1 }} transition={{ duration: 0.9, ease }} className="h-full w-full object-cover object-top" />}
      </motion.div>
    </AnimatePresence>
  );
}

export default function ComoTrabajo() {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const pasos = TEXTOS.ia.pasos;
  const [paso, setPaso] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => setPaso(Math.min(pasos.length - 1, Math.max(0, Math.floor(v * pasos.length)))));
  const p = pasos[paso];
  const monitor = (
    <div className="relative aspect-[610/370] w-full overflow-hidden rounded-[14px] bg-[#0f0f12] shadow-[0_0_110px_-20px_rgba(200,200,215,.28)] ring-[7px] ring-[#26262a] [container-type:inline-size] lg:rounded-[18px] lg:ring-[10px]"><Pantalla paso={paso} /></div>
  );
  return (
    <section className="pt-20 lg:pt-28">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <Revelar>
          <h2 className="font-display text-5xl font-extrabold tracking-[-0.04em] md:text-7xl">{t(TEXTOS.ia.titulo)}</h2>
          <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-tenue md:text-xl"><Mezcla texto={t(TEXTOS.ia.sub)} /></p>
        </Revelar>
      </div>
      <div ref={ref} className="relative h-[400svh]">
        <div className="sticky top-0 flex h-svh items-center overflow-hidden lg:pt-14">
          <div className="mx-auto flex w-full max-w-7xl flex-col px-5 md:px-10 lg:max-w-[1580px]">
            <div className="relative mx-auto w-full [container-type:inline-size] lg:aspect-[2/1] lg:max-w-[calc((100svh-90px)*2)]">
              <div className="relative z-10 min-h-[205px] lg:absolute lg:left-0 lg:top-[2%] lg:min-h-0 lg:w-[45%]">
                <div className="flex w-32 gap-1.5" aria-hidden>{pasos.map((_, i) => <span key={i} className={`h-[3px] flex-1 rounded-full transition-colors duration-500 ${i <= paso ? "bg-ac" : "bg-borde"}`} />)}</div>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={paso} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.28, ease }}>
                    <h3 style={{ whiteSpace: "nowrap" }} className="mt-4 font-display text-[min(2.6rem,9.6cqw)] font-extrabold leading-none tracking-[-0.045em] lg:text-[4.4cqw]">{t(p.t)}</h3>
                    <p className="mt-4 text-[17px] leading-relaxed text-tenue lg:text-[max(15px,1.55cqw)] lg:leading-normal"><Mezcla texto={t(p.d)} /></p>
                  </motion.div>
                </AnimatePresence>
              </div>
              {/* Monitor con su base */}
              <div className="lg:absolute lg:left-[50.5%] lg:top-[5%] lg:w-[48%]">{monitor}
                <div aria-hidden className="absolute left-1/2 top-full hidden h-[3.9cqw] w-[5%] -translate-x-1/2 bg-[#26262a] lg:block" />
              </div>
              <Persona paso={paso} caja="0 0 1280 640" className="hidden lg:absolute lg:inset-0 lg:block lg:h-full lg:w-full" />
              <Persona paso={paso} caja="330 170 500 475" className="mx-auto mt-5 h-[30svh] lg:hidden" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
