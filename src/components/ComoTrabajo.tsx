/* Cómo trabajo: una persona en su escritorio y, en el monitor, un proyecto real que avanza conforme bajas. */
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { TEXTOS } from "../data/contenido";
import { irAlPaso } from "../lib/desplazar";
import { useT } from "../lib/estado";
import { Mezcla, Revelar, ease } from "./efectos";

/** De perfil, con audífonos. Las manos teclean más rápido o más lento según el paso. */
const RITMO = ["0.46s", "0.19s", "0.4s", "0s"];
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
        <g className="asiente" style={{ transform: `rotate(${[7, 3, 0, -5][paso]}deg)` }}>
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
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={paso} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="absolute inset-0">
        {paso === 0 && (
          <div className="flex h-full flex-col px-[6%] pb-[2%] pt-[4%] text-[max(12.5px,3.9cqw)] text-[#f4f4f5]">
            <p className="flex items-center gap-[0.6em] border-b border-[#2b2b30] pb-[0.7em] font-semibold">{t(c.bandeja)}
              <motion.span initial={quieta ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.7, type: "spring", stiffness: 320, damping: 16 }} className="num grid h-[1.6em] min-w-[1.6em] place-items-center rounded-full bg-[#7c3aed] px-[0.4em] text-[0.8em]">{c.mensajes.length}</motion.span>
            </p>
            {c.mensajes.map((m, i) => (
              <motion.p key={i} initial={quieta ? false : { opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + i * 0.3, duration: 0.4, ease }}
                className="flex flex-1 items-center gap-[0.8em] border-b border-[#1d1d20] leading-none last:border-0">
                <svg viewBox="0 0 24 24" className="h-[1.9em] w-[1.9em] shrink-0 rounded-full bg-[#2b2b30]" fill="#77777f"><circle cx="12" cy="9.5" r="4" /><path d="M4.5 22c0-4.6 3.2-7 7.500-7s7.500 2.400 7.500 7z" /></svg>{t(m)}
              </motion.p>
            ))}
          </div>
        )}
        {paso === 1 && <Codigo />}
        {paso === 2 && <motion.img src="/img/alitas-orden.webp" alt={t(c.pagina)} initial={{ y: "0%" }} animate={quieta ? undefined : { y: "-40%" }} transition={{ duration: 7, delay: 0.7, ease: "easeInOut" }} className="w-full bg-white" />}
        {paso === 3 && <motion.img src="/img/alitas-panel.webp" alt={t(c.panel)} initial={quieta ? false : { scale: 1.06 }} animate={{ scale: 1 }} transition={{ duration: 0.9, ease }} className="h-full w-full object-cover object-top" />}
      </motion.div>
    </AnimatePresence>
  );
}

/** Celular: el caso se ve en un teléfono, a un tamaño que se alcanza a leer. Se corta con el borde de abajo. */
function Telefono({ paso }: { paso: number }) {
  const t = useT();
  const quieta = useReducedMotion() ?? false;
  const c = TEXTOS.ia.caso;
  const captura = "absolute inset-x-0 top-5 w-full will-change-transform";
  return (
    <div className="mx-auto h-[130%] w-[min(82%,340px)] rounded-[44px] bg-[#1a1a1d] p-[9px] ring-1 ring-white/20">
      <div className={`relative h-full overflow-hidden rounded-[36px] ${paso ? "bg-white" : "bg-[#0f0f12]"}`}>
        {paso === 0 && (
          <div className="flex flex-col items-start gap-3 px-4 pt-7 text-base text-[#f4f4f5]">
            <p className="mb-1 flex items-center gap-2.5 text-lg font-semibold">{t(c.bandeja)}<span className="num grid h-7 min-w-7 place-items-center rounded-full bg-[#7c3aed] px-2 text-sm">{c.mensajes.length}</span></p>
            {c.mensajes.map((m, i) => (
              <motion.p key={i} initial={quieta ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.3, duration: 0.35, ease }}
                className="rounded-[18px] rounded-bl-[5px] bg-[#26262b] px-4 py-2.5 leading-snug">{t(m)}</motion.p>
            ))}
          </div>
        )}
        {paso === 2 && <>
          <img src="/img/alitas-celular.webp" alt={t(c.pagina)} loading="lazy" className={captura} />
          <motion.img src="/img/alitas-cel-ticket.webp" alt="" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: quieta ? 0 : 2.4, duration: 0.5 }} className={captura} />
        </>}
        {paso === 3 && <motion.img src="/img/alitas-cel-panel.webp" alt={t(c.panel)} initial={{ y: "0%" }} animate={quieta ? undefined : { y: "-24%" }} transition={{ delay: 1.6, duration: 2.6, ease: "easeInOut" }} className={captura} />}
      </div>
    </div>
  );
}

export default function ComoTrabajo() {
  const t = useT();
  const ref = useRef<HTMLDivElement>(null);
  const pasos = TEXTOS.ia.pasos;
  const [paso, setPaso] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => setPaso(Math.min(pasos.length - 1, Math.max(0, Math.floor(v * pasos.length)))));
  const ir = (k: number) => irAlPaso(ref.current!, k, pasos.length);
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
      <div ref={ref} className="relative h-[320svh] max-lg:flex max-lg:flex-col lg:h-[400svh]">
        <div className="sticky top-0 flex h-svh shrink-0 items-center overflow-hidden lg:pb-10 lg:pt-14">
          <div className="mx-auto flex w-full max-w-7xl flex-col px-5 max-lg:h-full max-lg:pt-20 md:px-10 lg:max-w-[1580px]">
            <div className="relative mx-auto w-full [container-type:inline-size] max-lg:flex max-lg:h-full max-lg:flex-col lg:aspect-[2/1] lg:max-w-[calc((100svh-150px)*2)]">
              <div className="relative z-10 min-h-[180px] pb-5 lg:pb-0 lg:absolute lg:left-0 lg:top-0 lg:min-h-0 lg:w-[45%]">
                <p className="mb-3 text-[15px] text-tenue lg:text-[max(14px,1.25cqw)]">{t(TEXTOS.ia.caso.nombre)}</p>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={paso} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.08 } }} transition={{ duration: 0.28, ease }}>
                    <h3 style={{ whiteSpace: "nowrap" }} className="mt-4 font-display text-[min(2.4rem,8.8cqw)] font-extrabold leading-none tracking-[-0.045em] lg:text-[4.1cqw]">{t(p.t)}</h3>
                    <p className="mt-4 text-[17px] leading-relaxed text-tenue lg:text-[max(15px,1.55cqw)] lg:leading-normal"><Mezcla texto={t(p.d)} /></p>
                  </motion.div>
                </AnimatePresence>
              </div>
              {/* Monitor con su base */}
              <div className="hidden lg:absolute lg:left-[50.5%] lg:block lg:top-[5%] lg:w-[48%]">{monitor}
                <div aria-hidden className="absolute left-1/2 top-full hidden h-[3.9cqw] w-[5%] -translate-x-1/2 bg-[#26262a] lg:block" />
              </div>
              <Persona paso={paso} caja="0 0 1280 640" className="hidden lg:absolute lg:inset-0 lg:block lg:h-full lg:w-full" />
              {/* Celular: el teléfono de quien usa la página y, cuando toca programar, el escritorio */}
              <div className="relative min-h-0 flex-1 lg:hidden">
                {/* Sin esperar a que salga el anterior: al bajar rápido se quedaba vacío */}
                  <motion.div key={paso} initial={{ opacity: 0.4, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease }} className="absolute inset-0">
                    {paso === 1 ? <>{monitor}<Persona paso={paso} caja="330 170 500 475" className="mx-auto mt-4 h-[23svh]" /></> : <Telefono paso={paso} />}
                  </motion.div>
              </div>
            </div>
          </div>
          {/* Compu: clic para ir directo a cualquier paso */}
          <div className="absolute inset-x-0 bottom-[2.5svh] z-30 hidden justify-center gap-x-10 lg:flex">
            {pasos.map((x, i) => (
              <button key={i} onClick={() => ir(i)} aria-pressed={i === paso} className={`flex min-h-11 items-center gap-2.5 text-lg outline-none transition-colors focus-visible:text-ac ${i === paso ? "font-semibold text-tx" : "text-tenue hover:text-suave"}`}>
                <span aria-hidden className={`h-2 w-2 rounded-full transition ${i === paso ? "bg-ac" : "scale-50 bg-tenue"}`} />{t(x.t)}
              </button>
            ))}
          </div>
        </div>
        {/* Celular: la misma barra de Proyectos, para brincar a cualquier paso */}
        <nav aria-label={t(TEXTOS.ia.caso.nombre)} className="sticky bottom-0 z-40 mt-auto flex h-14 shrink-0 justify-between border-t border-linea bg-bg2 px-3 lg:hidden">
          {TEXTOS.ia.cortos.map((x, i) => (
            <button key={i} onClick={() => ir(i)} aria-pressed={i === paso} className={`flex items-center gap-2 px-2 text-[17px] outline-none transition-colors focus-visible:text-ac ${i === paso ? "font-semibold text-tx" : "text-tenue"}`}>
              <span aria-hidden className={`h-2 w-2 rounded-full transition ${i === paso ? "bg-ac" : "scale-50 bg-tenue"}`} />{t(x)}
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
