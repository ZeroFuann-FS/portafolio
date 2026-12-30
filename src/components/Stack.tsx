/* Stack: un anillo por nivel, de lo que más uso a lo que estudio. Se dibujan uno por uno conforme bajas. */
import { useEffect, useRef, useState, type JSX } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { PROYECTOS, STACK, TEXTOS, type Idioma, type Tecnologia } from "../data/contenido";
import { irAlPaso } from "../lib/desplazar";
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
/* Segundos que tarda una vuelta de cada anillo */
const VUELTA = [170, 190, 260, 200];
const TODOS = 4; // último paso: los cuatro anillos a la vez

/** Escritorio: al bajar, cada nivel dibuja su anillo y salen solo sus íconos. Al final se ven todos juntos. */
function Orbitas() {
  const t = useT();
  const { idioma, tema } = useEstado();
  const quieta = useReducedMotion() ?? false;
  const caja = useRef<HTMLDivElement>(null);
  const escena = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const titulo = useRef<HTMLHeadingElement>(null);
  const iconos = useRef(new Map<string, HTMLButtonElement>());
  const [paso, setPaso] = useState(0);
  const [sel, setSel] = useState<Tecnologia | null>(null);
  const vivo = useRef({ paso: 0, pausa: false }); // lo que lee la animación sin volver a montarse
  useEffect(() => { vivo.current = { paso, pausa: !!sel }; }, [paso, sel]);
  const { scrollYProgress } = useScroll({ target: caja, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => setPaso(Math.min(TODOS, Math.max(0, Math.floor(v * (TODOS + 1))))));
  const ir = (k: number) => irAlPaso(caja.current!, k, TODOS + 1);

  useEffect(() => {
    const c = lienzo.current!, ctx = c.getContext("2d")!, zona = escena.current!;
    const filas = NIVEL.es.map((_, k) => STACK.filter((s) => s.nivel === k));
    const giro = VUELTA.map((_, k) => k * 0.7), traza = [0, 0, 0, 0], radios = [1, 1, 1, 1], muestra = [0, 0, 0, 0];
    let limX = 0, limY = 0, chico = 0, w = 0, h = 0, id = 0, visible = false, antes = 0, marcha = 1;
    const medir = () => { const d = Math.min(devicePixelRatio, 2); w = zona.clientWidth; h = zona.clientHeight; c.width = w * d; c.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      const r = titulo.current!.getBoundingClientRect(), z = zona.getBoundingClientRect(); limX = r.right - z.left; limY = r.bottom - z.top; };
    const pintar = (ms: number) => {
      const dt = Math.min(0.05, (ms - antes) / 1000); antes = ms;
      const { paso: p, pausa } = vivo.current, fin = p === TODOS;
      const hacia = (v: number, meta: number, vel: number) => (quieta ? meta : v + (meta - v) * (1 - Math.exp(-dt * vel)));
      marcha = hacia(marcha, pausa ? 0 : 1, 7); chico = hacia(chico, fin ? 1 : 0, 4);
      const RX = Math.min(w * 0.44, 720), RY = Math.min(h * 0.325, RX * 0.5), cx = w / 2, cy = h * 0.485, talla = Math.min(1, w / 1366, h / 768);
      const css = getComputedStyle(c), ac = css.getPropertyValue("--ac"), claro = tema === "claro";
      ctx.clearRect(0, 0, w, h);
      filas.forEach((fila, k) => {
        const activo = p === k, ya = k <= p;
        // El anillo se dibuja solo, en poco más de un segundo; al regresar se borra
        traza[k] = quieta ? (ya ? 1 : 0) : Math.max(0, Math.min(1, traza[k] + (ya ? dt / 1.5 : -dt / 0.5)));
        muestra[k] = hacia(muestra[k], activo || fin ? 1 : 0, 6);
        // El que se lee va afuera; los anteriores se guardan adentro, solo como línea. Al final se reparten
        radios[k] = hacia(radios[k], fin ? 0.46 + k * 0.18 : ya ? 1 - (p - k) * 0.1 : 1, 4);
        if (!quieta) giro[k] += (dt * marcha * Math.PI * 2) / VUELTA[k];
        if (!traza[k]) { fila.forEach((s) => { const el = iconos.current.get(s.id); if (el) { el.style.opacity = "0"; el.style.pointerEvents = "none"; } }); return; }
        const q = 1 - Math.pow(1 - traza[k], 2.2), rx = radios[k] * RX, ry = radios[k] * RY, ini = -Math.PI * 0.75, punta = ini + q * Math.PI * 2;
        const metal = ctx.createLinearGradient(cx - rx, cy - ry, cx + rx, cy + ry);
        [[0, 0.25], [0.3, 0.9], [0.5, 0.35], [0.75, 1], [1, 0.3]].forEach(([d, b]) => { const n = claro ? 40 + (1 - b) * 130 : 60 + b * 175; metal.addColorStop(d, `rgb(${n},${n},${n + 4})`); });
        ctx.strokeStyle = metal; ctx.lineWidth = 1.2 + muestra[k] * (fin ? 0.4 : 1.4); ctx.globalAlpha = 0.16 + muestra[k] * (fin ? 0.34 : 0.76);
        ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, ini, punta); ctx.stroke();
        fila.forEach((s, i) => {
          const el = iconos.current.get(s.id); if (!el) return;
          const a = giro[k] + (i / fila.length) * Math.PI * 2, corr = a + 0.24 * Math.sin(2 * a), z = Math.sin(corr);
          // Cada ícono nace cuando la punta del trazo pasa por su lugar
          const falta = ((((corr - ini) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2);
          const nace = traza[k] >= 1 ? 1 : Math.max(0, Math.min(1, (q - falta) * 9)), ve = nace * muestra[k];
          // Al pasar por detrás del título se apaga, para que no se encimen
          const px = cx + Math.cos(corr) * rx, py = cy + Math.sin(corr) * ry, libre = Math.max(0, Math.min(1, Math.max((px - limX - 34) / 50, (py - limY - 20) / 40)));
          el.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) translate(-50%,-32px) scale(${(talla * (0.96 + z * 0.1 - chico * 0.25) * (0.4 + ve * 0.6)).toFixed(3)})`;
          el.style.opacity = (ve * libre * (0.88 + z * 0.12)).toFixed(3);
          el.style.zIndex = String(z > 0 ? 20 + k : 5);
          el.style.pointerEvents = ve * libre > 0.6 ? "auto" : "none";
        });
        if (activo) { // el punto morado dibuja el anillo y luego lo recorre
          const v = traza[k] < 1 ? punta : ini - giro[k] * 3 + k * 2.1;
          ctx.globalAlpha = 1; ctx.fillStyle = ac; ctx.beginPath(); ctx.arc(cx + Math.cos(v) * rx, cy + Math.sin(v) * ry, 7, 0, 7); ctx.fill();
          if (traza[k] >= 1 && !quieta) giro[k] = giro[k] % (Math.PI * 200);
        }
        ctx.globalAlpha = 1;
      });
    };
    const ciclo = (ms: number) => { pintar(ms); id = visible ? requestAnimationFrame(ciclo) : 0; };
    const mira = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !id) { antes = performance.now(); id = requestAnimationFrame(ciclo); } }, { threshold: 0.35 });
    const tam = new ResizeObserver(medir);
    medir(); mira.observe(zona); tam.observe(zona);
    return () => { visible = false; cancelAnimationFrame(id); mira.disconnect(); tam.disconnect(); };
  }, [quieta, tema]);

  const usados = sel ? proyectosDe(sel).filter((p) => !t(sel.uso).includes(p.nombre)) : []; // los que la descripción no menciona ya
  const fin = paso === TODOS, titulos = [...NIVEL[idioma], t(TEXTOS.stack.todos)];
  return (
    <div ref={caja} className="relative hidden h-[480svh] lg:block">
      <div ref={escena} className="sticky top-0 h-svh overflow-hidden">
        <canvas ref={lienzo} aria-hidden className="absolute inset-0 h-full w-full" />
        <div aria-live="polite" className={`pointer-events-none absolute left-1/2 top-[48.5%] z-10 -translate-x-1/2 -translate-y-1/2 text-center transition-[width] duration-500 ${fin ? "w-[min(26vw,390px)]" : "w-[min(42vw,640px)]"}`}>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={sel ? sel.id : paso} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
              <p className={`font-display font-extrabold leading-[1.03] tracking-[-0.04em] ${fin ? "text-[clamp(1.6rem,2.4vw,2.5rem)]" : "text-[clamp(2.4rem,4.4vw,4.6rem)]"}`}>{sel ? nombre(sel, idioma) : titulos[paso]}</p>
              <p className={`mt-3 leading-snug text-suave ${fin ? "text-[clamp(.95rem,1.15vw,1.1rem)]" : "text-[clamp(1.05rem,1.5vw,1.4rem)]"}`}>{sel ? t(sel.uso) : t(TEXTOS.stack.niveles[paso])}</p>
              {usados.length > 0 && !fin && <p className="mt-2 text-lg font-semibold text-tx">{usados.map((p) => p.nombre).join(", ")}</p>}
            </motion.div>
          </AnimatePresence>
        </div>
        {STACK.map((s) => {
          const on = sel?.id === s.id;
          return (
            <button key={s.id} ref={(el) => { if (el) iconos.current.set(s.id, el); else iconos.current.delete(s.id); }} style={{ opacity: 0, pointerEvents: "none" }} tabIndex={fin || s.nivel === paso ? 0 : -1}
              onPointerEnter={() => setSel(s)} onPointerLeave={() => setSel(null)} onFocus={() => setSel(s)} onBlur={() => setSel(null)}
              aria-label={`${nombre(s, idioma)}. ${t(s.uso)}`} className={`absolute left-0 top-0 flex flex-col items-center gap-2 outline-none will-change-transform ${fin ? "w-[76px]" : "w-[150px]"}`}>
              <span className={`rounded-[15px] transition duration-300 ${on ? "scale-110" : "grayscale"}`}><Icono s={s} size={64} /></span>
              <span className={`whitespace-nowrap text-[18px] font-medium leading-tight transition duration-300 ${fin ? "opacity-0" : ""} ${on ? "text-ac" : "text-tx"}`}>{corto(s, idioma)}</span>
            </button>
          );
        })}
        <div className="pointer-events-none absolute inset-0 z-30 mx-auto flex max-w-7xl flex-col justify-between px-10 pb-[3svh] pt-[max(9svh,84px)]">
          <h2 ref={titulo} className="w-fit font-display text-[min(4.5rem,5.2vw)] font-extrabold tracking-[-0.045em]">{t(TEXTOS.stack.titulo)}</h2>
          <div className="pointer-events-auto flex gap-x-10 self-center">
            {titulos.map((n, k) => (
              <button key={n} onClick={() => ir(k)} aria-pressed={k === paso} className={`flex items-center gap-2.5 py-2 text-lg outline-none transition-colors focus-visible:text-ac ${k === paso ? "font-semibold text-tx" : "text-tenue hover:text-suave"}`}>
                <span aria-hidden className={`h-2 w-2 rounded-full transition ${k === paso ? "bg-ac" : "scale-50 bg-tenue"}`} />{n}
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
      {/* El menú llega aquí, con el primer anillo dibujándose */}
      <div id="stack" aria-hidden className="absolute top-0 lg:top-[110px]" />
      <Orbitas /><Listado />
    </section>
  );
}
