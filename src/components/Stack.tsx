/* Stack: un renglón por nivel (de lo que más uso a lo que estudio), filtro por categoría y una franja con el detalle. */
import { useState, type JSX } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PROYECTOS, STACK, TEXTOS, type CategoriaStack, type Tecnologia } from "../data/contenido";
import { useEstado, useT } from "../lib/estado";
import { Encabezado, Revelar } from "./efectos";
import { IcoFlecha } from "./iconos";


const CATEGORIAS: { id: "todo" | CategoriaStack; t: Record<"es" | "en", string> }[] = [
  { id: "todo", t: { es: "Todo", en: "All" } },
  { id: "lenguajes", t: { es: "Lenguajes", en: "Languages" } },
  { id: "frontend", t: { es: "Frontend", en: "Frontend" } },
  { id: "backend", t: { es: "Backend y datos", en: "Backend & data" } },
  { id: "ia", t: { es: "IA y visión", en: "AI & vision" } },
  { id: "herramientas", t: { es: "Herramientas", en: "Tools" } },
  { id: "metodo", t: { es: "Método y negocio", en: "Method & business" } },
];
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
    <span className="grid place-items-center rounded-[22%] bg-chip text-ac" style={{ width: size, height: size }}>
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{SIMBOLOS[s.simbolo ?? "ia"]}</svg>
    </span>
  );
}

const proyectosDe = (s: Tecnologia) => {
  const clave = s.n.toLowerCase().split(" ")[0].replace(".js", "");
  return PROYECTOS.filter((p) => p.tec.some((x) => x.toLowerCase().startsWith(clave)));
};

export default function Stack() {
  const t = useT();
  const { idioma } = useEstado();
  const [cat, setCat] = useState<"todo" | CategoriaStack>("todo");
  const [sel, setSel] = useState<Tecnologia>(STACK.find((s) => s.id === "react")!);
  const usados = proyectosDe(sel);
  const enCat = (s: Tecnologia) => cat === "todo" || s.cat === cat;

  return (
    <section id="stack" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-24 md:px-10">
      <Encabezado n="03" titulo={t(TEXTOS.stack.titulo)} sub={t(TEXTOS.stack.sub)} />

      {/* Filtro: texto con subrayado; lo que no es de la categoría se apaga, no desaparece */}
      <div className="mb-12 flex flex-wrap items-center gap-x-5 gap-y-2 text-[15px] font-medium md:gap-x-0">
        {CATEGORIAS.map((c, i) => (
          <span key={c.id} className="flex items-center">
            {i > 0 && <span aria-hidden className="mx-3 hidden text-tenue/60 md:inline">/</span>}
            <button onClick={() => setCat(c.id)} aria-pressed={cat === c.id} className={`relative py-1 transition ${cat === c.id ? "text-ac" : "text-suave hover:text-tx"}`}>
              {c.t[idioma]}
              <span aria-hidden className={`absolute inset-x-0 -bottom-0.5 h-[2px] origin-left rounded-full bg-ac transition-transform duration-300 ${cat === c.id ? "scale-x-100" : "scale-x-0"}`} />
            </button>
          </span>
        ))}
      </div>

      {/* Un renglón por nivel: así se lee de un vistazo qué domino y qué estoy aprendiendo */}
      <div className="border-t border-borde">
        {NIVEL[idioma].map((nombreNivel, nivel) => {
          const fila = STACK.filter((s) => s.nivel === nivel);
          if (!fila.length) return null;
          return (
            <Revelar key={nivel} delay={nivel * 0.06}>
              <div className="grid gap-x-10 gap-y-4 border-b border-borde py-7 md:grid-cols-[200px_1fr]">
                <div className="flex items-baseline gap-3 md:block">
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-ac">{String(nivel + 1).padStart(2, "0")}</p>
                  <p className="font-display text-lg font-bold tracking-[-0.02em] md:mt-1.5">{nombreNivel}</p>
                </div>
                <div className="flex flex-wrap gap-x-6 gap-y-4">
                  {fila.map((s) => {
                    const on = sel.id === s.id;
                    const apagado = !enCat(s);
                    return (
                      <button key={s.id} onClick={() => setSel(s)} onMouseEnter={() => setSel(s)} onFocus={() => setSel(s)}
                        className={`group inline-flex items-center gap-2.5 transition duration-300 ${apagado ? "opacity-20" : "opacity-100"}`}>
                        <span className={`transition duration-300 group-hover:-translate-y-1 ${on ? "-translate-y-1" : ""} ${nivel === 3 ? "opacity-70" : ""}`}><Icono s={s} size={30} /></span>
                        <span className={`relative text-[15px] transition ${on ? "text-ac" : "text-suave group-hover:text-tx"}`}>
                          {s.n}
                          <span aria-hidden className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-ac transition-transform duration-300 ${on ? "scale-x-100" : "scale-x-0"}`} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </Revelar>
          );
        })}
      </div>

      {/* Detalle de la tecnología elegida: una franja, sin tarjeta */}
      <div className="mt-8 min-h-[92px]">
        <AnimatePresence mode="wait">
          <motion.div key={sel.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}
            className="flex flex-col gap-4 md:flex-row md:items-center md:gap-8">
            <div className="flex shrink-0 items-center gap-4">
              <Icono s={sel} size={48} />
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-tenue">{NIVEL[idioma][sel.nivel]}</p>
                <h3 className="font-display text-2xl font-bold tracking-[-0.03em]">{sel.n}</h3>
              </div>
            </div>
            <p className="text-lg leading-snug text-suave md:max-w-[52ch]">{t(sel.uso)}</p>
            {usados.length > 0 && (
              <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm md:ml-auto">
                {usados.map((p) => <a key={p.id} href="#proyectos" className="group inline-flex items-center gap-1 text-tx underline decoration-borde underline-offset-[6px] transition hover:decoration-ac">{p.nombre} <IcoFlecha size={13} className="transition group-hover:translate-x-0.5" /></a>)}
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
