/* Stack: los anillos de la esfera se abren y cada uno es un nivel, de lo que más uso a lo que estudio. */
import { useEffect, useRef, useState, type JSX } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { PROYECTOS, STACK, TEXTOS, type Idioma, type Tecnologia } from "../data/contenido";
import { useEstado, useT } from "../lib/estado";

const NIVEL = {
  es: ["Lo que más uso", "Uso frecuente", "Lo he usado", "Estudiándolo ahora"],
  en: ["My core stack", "Use often", "Have used", "Studying it now"],
};

/* Íconos sencillos para lo que no tiene logo oficial */
const SIMBOLOS: Record<string, JSX.Element> = {
  ia: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />,
  prompt: <path d="M4 6h16v10H8l-4 4zM8 10h8M8 13h5" />,
  vision: <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />,
  motion: <path d="M3 17c3 0 3-10 6-10s3 10 6 10 3-10 6-10" />,
  pwa: <path d="M8 3h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM11 18h2M9 8l3 3 3-3" />,
  scrum: <path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v4h-4" />,
  negocio: <path d="M3 20h18M6 16V9M11 16V5M16 16v-5M21 16v-8" />,
  datos: <path d="M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />,
  flujo: <path d="M4 5h6v5H4zM14 14h6v5h-6zM7 10v4a2 2 0 0 0 2 2h5M17 14V9a2 2 0 0 0-2-2h-5" />,
  clientes: <path d="M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 11a3 3 0 1 0 0-6M18 14c2.4.6 4 2.9 4 6" />,
};
function Icono({ s, size = 40 }: { s: Tecnologia; size?: number }) {
  if (s.icono) return <img src={s.icono} alt="" style={{ width: size, height: size }} />;
  return (
    <span className="grid place-items-center rounded-[22%] bg-chip text-suave" style={{ width: size, height: size }}>
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{SIMBOLOS[s.simbolo ?? "ia"]}</svg>
    </span>
  );
}

const proyectosDe = (s: Tecnologia) => {
  const clave = s.n.toLowerCase().split(" ")[0].replace(".js", "");
  return PROYECTOS.filter((p) => p.tec.some((x) => x.toLowerCase().startsWith(clave)));
};

/** En las órbitas va el nombre corto: sin lo que está entre paréntesis */
const corto = (s: Tecnologia, idioma: Idioma) => nombre(s, idioma).replace(/ \(.*\)/, "");
const nombre = (s: Tecnologia, idioma: Idioma) => (idioma === "en" && s.en) || s.n;
/* Segundos que tarda una vuelta. El anillo elegido se va hasta afuera y crece; los demás esperan adentro */
const ANILLOS = [{ vuelta: 170 }, { vuelta: 190 }, { vuelta: 260 }, { vuelta: 200 }];
const ADENTRO = [0.58, 0.68, 0.78];

/** Escritorio: los anillos llegan cerrados como esfera y se abren en órbitas. En el centro se lee el detalle. */
function Orbitas() {
  const t = useT();
  const { idioma, tema } = useEstado();
  const quieta = useReducedMotion() ?? false;
  const caja = useRef<HTMLDivElement>(null);
  const escena = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const iconos = useRef(new Map<string, HTMLButtonElement>());
  const [nivel, setNivel] = useState(0);
  const [sel, setSel] = useState<Tecnologia | null>(null);
  const vivo = useRef({ nivel: 0, pausa: false }); // lo que lee la animación sin volver a montarse
  useEffect(() => { vivo.current = { nivel, pausa: !!sel }; }, [nivel, sel]);
  const { scrollYProgress } = useScroll({ target: caja, offset: ["start 75%", "end end"] });
  const centro = useTransform(() => (quieta ? 1 : Math.max(0, Math.min(1, scrollYProgress.get() * 5 - 2.6))));

  useEffect(() => {
    const c = lienzo.current!, ctx = c.getContext("2d")!, zona = escena.current!;
    const filas = NIVEL.es.map((_, k) => STACK.filter((s) => s.nivel === k));
    const giro = ANILLOS.map((_, k) => k * 0.7), enfoque = ANILLOS.map((_, k) => (k ? 0 : 1)), radios = [1, ...ADENTRO];
    const raton = { x: 0, y: 0 }, meta = { x: 0, y: 0 };
    let w = 0, h = 0, id = 0, visible = false, antes = 0, marcha = 1;
    const medir = () => { const d = Math.min(devicePixelRatio, 2); w = zona.clientWidth; h = zona.clientHeight; c.width = w * d; c.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    const pintar = (ms: number) => {
      const dt = Math.min(0.05, (ms - antes) / 1000); antes = ms;
      const v = vivo.current;
      marcha += ((v.pausa ? 0 : 1) - marcha) * 0.1;
      raton.x += (meta.x - raton.x) * 0.05; raton.y += (meta.y - raton.y) * 0.05;
      const p = quieta ? 1 : Math.min(1, scrollYProgress.get() * 1.7), a = p * p * (3 - 2 * p);
      const RX = Math.min(w * 0.44, 720), RY = Math.min(h * 0.325, RX * 0.5) * (1 + raton.y * 0.05), bola = h * 0.27;
      const claro = tema === "claro";
      ctx.clearRect(0, 0, w, h);
      ANILLOS.forEach((an, k) => {
        enfoque[k] += ((v.nivel === k ? 1 : 0) - enfoque[k]) * (quieta ? 1 : 0.1);
        const meta2 = v.nivel === k ? 1 : ADENTRO[k > v.nivel ? k - 1 : k];
        radios[k] += (meta2 - radios[k]) * (quieta ? 1 : 0.07);
        if (!quieta) giro[k] += (dt * marcha * Math.PI * 2) / an.vuelta;
        // Cerrados: cuatro cortes de una esfera. Abiertos: órbitas una dentro de otra
        const f = 0.75 - k * 0.5, corte = bola * Math.sqrt(1 - f * f);
        const rx = corte + (radios[k] * RX - corte) * a, ry = corte * 0.3 + (radios[k] * RY - corte * 0.3) * a;
        const cx = w / 2, cy = h * 0.485 + f * bola * (1 - a), ladea = raton.x * 0.03 - 0.05 * (1 - a), cs = Math.cos(ladea), sn = Math.sin(ladea);
        const metal = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
        [[0, 0.25], [0.3, 0.9], [0.5, 0.35], [0.75, 1], [1, 0.3]].forEach(([q, b]) => { const n = claro ? 40 + (1 - b) * 130 : 60 + b * 175; metal.addColorStop(q, `rgb(${n},${n},${n + 4})`); });
        ctx.strokeStyle = metal; ctx.lineWidth = 1 + enfoque[k] * 1.4 + (1 - a) * 2.4; ctx.globalAlpha = 0.28 + enfoque[k] * 0.62 + (1 - a) * 0.5 * (1 - enfoque[k]);
        ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, ladea, 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
        const lugar = (an2: number) => { const x = Math.cos(an2) * rx, y = Math.sin(an2) * ry; return [cx + x * cs - y * sn, cy + x * sn + y * cs]; };
        // Se reparten por distancia y no por ángulo, para que no se amontonen en las orillas
        filas[k].forEach((s, i) => {
          const el = iconos.current.get(s.id); if (!el) return;
          const an2 = giro[k] + (i / filas[k].length) * Math.PI * 2, z = Math.sin(an2);
          const corr = an2 + 0.24 * Math.sin(2 * an2) * a, [x, y] = lugar(corr);
          const nace = Math.max(0, Math.min(1, (a - 0.35) * 2.2 - (i / filas[k].length) * 0.35));
          el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-30px) scale(${((0.5 + enfoque[k] * 0.42 + z * 0.1) * (0.5 + nace * 0.5)).toFixed(3)})`;
          el.style.opacity = String(nace * (0.5 + enfoque[k] * 0.5) * (0.86 + z * 0.14));
          el.style.zIndex = String(z > 0 ? 20 + k : 5);
          el.style.pointerEvents = nace > 0.6 ? "auto" : "none";
        });
        if (enfoque[k] > 0.02) { // el punto morado va en el anillo elegido
          const [x, y] = lugar(-giro[k] * 3 + 2.4);
          ctx.globalAlpha = enfoque[k]; ctx.fillStyle = getComputedStyle(c).getPropertyValue("--ac"); ctx.beginPath(); ctx.arc(x, y, 6 + (1 - a) * 5, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
        }
      });
    };
    const ciclo = (ms: number) => { pintar(ms); id = visible ? requestAnimationFrame(ciclo) : 0; };
    const mira = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !id) { antes = performance.now(); id = requestAnimationFrame(ciclo); } });
    const tam = new ResizeObserver(medir);
    const mover = (e: PointerEvent) => { if (!quieta && e.pointerType === "mouse") { meta.x = (e.clientX / innerWidth) * 2 - 1; meta.y = (e.clientY / innerHeight) * 2 - 1; } };
    medir(); mira.observe(zona); tam.observe(zona); addEventListener("pointermove", mover, { passive: true });
    return () => { visible = false; cancelAnimationFrame(id); mira.disconnect(); tam.disconnect(); removeEventListener("pointermove", mover); };
  }, [quieta, tema, scrollYProgress]);

  // Solo los proyectos que la descripción no menciona ya
  const usados = sel ? proyectosDe(sel).filter((p) => !t(sel.uso).includes(p.nombre)) : [];
  return (
    <div ref={caja} className={`relative hidden lg:block ${quieta ? "h-svh" : "h-[190svh]"}`}>
      <div ref={escena} className="sticky top-0 h-svh overflow-hidden">
        <canvas ref={lienzo} aria-hidden className="absolute inset-0 h-full w-full" />
        <motion.div style={{ opacity: centro }} aria-live="polite" className="pointer-events-none absolute left-1/2 top-[48.5%] z-10 w-[min(36vw,580px)] -translate-x-1/2 -translate-y-1/2 text-center">
          <p className="font-display text-[clamp(2rem,3.5vw,3.5rem)] font-extrabold leading-[1.05] tracking-[-0.035em]">{sel ? nombre(sel, idioma) : NIVEL[idioma][nivel]}</p>
          <p className="mt-3 text-[clamp(1rem,1.4vw,1.25rem)] leading-snug text-suave">{sel ? t(sel.uso) : t(TEXTOS.stack.sub)}</p>
          {usados.length > 0 && <p className="mt-2 text-lg font-semibold text-tx">{usados.map((p) => p.nombre).join(", ")}</p>}
        </motion.div>
        {STACK.map((s) => {
          const on = sel?.id === s.id;
          return (
            <button key={s.id} ref={(el) => { if (el) iconos.current.set(s.id, el); else iconos.current.delete(s.id); }} style={{ opacity: 0 }}
              onClick={() => setNivel(s.nivel)} onPointerEnter={() => setSel(s)} onPointerLeave={() => setSel(null)} onFocus={() => { setNivel(s.nivel); setSel(s); }} onBlur={() => setSel(null)}
              aria-label={`${nombre(s, idioma)}. ${t(s.uso)}`} className="absolute left-0 top-0 flex w-[150px] flex-col items-center gap-2 outline-none will-change-transform">
              <span className={`rounded-[15px] transition duration-300 ${on ? "scale-110" : "grayscale"}`}><Icono s={s} size={64} /></span>
              <span className={`whitespace-nowrap text-[18px] font-medium leading-tight transition duration-300 ${s.nivel === nivel ? "opacity-100" : "opacity-0"} ${on ? "text-ac" : "text-tx"}`}>{corto(s, idioma)}</span>
            </button>
          );
        })}
        <div className="pointer-events-none absolute inset-x-0 inset-y-0 z-30 mx-auto flex max-w-7xl flex-col justify-between px-10 pb-[3svh] pt-[max(9svh,84px)]">
          <h2 className="font-display text-7xl font-extrabold tracking-[-0.045em]">{t(TEXTOS.stack.titulo)}</h2>
          <div className="pointer-events-auto flex gap-x-10 self-center">
            {NIVEL[idioma].map((n, k) => (
              <button key={n} onClick={() => setNivel(k)} aria-pressed={k === nivel} className={`flex items-center gap-2.5 py-2 text-lg outline-none transition-colors focus-visible:text-ac ${k === nivel ? "font-semibold text-tx" : "text-tenue hover:text-suave"}`}>
                <span aria-hidden className={`h-2 w-2 rounded-full transition ${k === nivel ? "bg-ac" : "scale-50 bg-tenue"}`} />{n}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Celular: los mismos niveles en lista, que se lee mejor en una pantalla angosta. */
function Listado() {
  const t = useT();
  const { idioma } = useEstado();
  const [sel, setSel] = useState<string | null>(null);
  return (
    <div className="px-5 py-20 md:px-10 lg:hidden">
      <h2 className="font-display text-5xl font-extrabold tracking-[-0.04em] md:text-7xl">{t(TEXTOS.stack.titulo)}</h2>
      <p className="mt-4 text-[17px] text-tenue">{t(TEXTOS.stack.subCelular)}</p>
      {NIVEL[idioma].map((n, k) => {
        const fila = STACK.filter((s) => s.nivel === k), abierto = fila.find((s) => s.id === sel);
        return (
          <div key={n} className="mt-10 border-t border-linea pt-6">
            <h3 className="font-display text-xl font-bold tracking-[-0.025em]">{n}</h3>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
              {fila.map((s) => (
                <button key={s.id} onClick={() => setSel(sel === s.id ? null : s.id)} aria-expanded={sel === s.id} className={`inline-flex min-h-12 items-center gap-3 text-[17px] transition-colors ${sel === s.id ? "font-semibold text-tx" : "text-suave"}`}>
                  <span className={sel === s.id ? "" : "grayscale"}><Icono s={s} size={34} /></span>{corto(s, idioma)}
                </button>
              ))}
            </div>
            <AnimatePresence initial={false}>
              {abierto && (
                <motion.p key={abierto.id} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden text-[17px] leading-relaxed text-tenue">
                  <span className="block pt-3">{t(abierto.uso)}</span>
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

export default function Stack() {
  return (
    <section className="relative">
      {/* El menú llega aquí: con los anillos ya abiertos */}
      <div id="stack" aria-hidden className="absolute top-0 lg:top-[62svh] lg:motion-reduce:top-0" />
      <Orbitas /><Listado />
    </section>
  );
}
