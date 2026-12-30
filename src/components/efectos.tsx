/* Piezas de animación reutilizables. Todas respetan "reducir movimiento". */
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { animate, motion, useInView, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { TACTIL } from "../lib/aparato";

export const ease = [0.22, 1, 0.36, 1] as const;

/** Aparece al entrar en pantalla (sube y se desvanece). */
export function Revelar({ children, delay = 0, className = "", y = 18 }: { children: ReactNode; delay?: number; className?: string; y?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} initial={reduce ? false : { opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }} transition={{ duration: 0.6, delay, ease }}>
      {children}
    </motion.div>
  );
}

/** Texto que aparece palabra por palabra, desde abajo, como si saliera de una ranura. */
export function TextoDividido({ texto, className = "", delay = 0, cada = 0.06 }: { texto: string; className?: string; delay?: number; cada?: number }) {
  const reduce = useReducedMotion();
  return (
    <span className={className} aria-label={texto}>
      {texto.split(" ").map((p, i) => (
        <span key={`${p}-${i}`} className="inline-block overflow-hidden pb-[0.12em] align-bottom" aria-hidden>
          <motion.span className="inline-block" initial={reduce ? false : { y: "110%" }} animate={{ y: 0 }}
            transition={{ duration: 0.9, delay: delay + i * cada, ease }}>
            {p}&nbsp;
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/** Número que cuenta hasta su valor al aparecer. */
export function Contador({ valor, sufijo = "", sinAnimar = false }: { valor: number; sufijo?: string; sinAnimar?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const visto = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [v, setV] = useState(sinAnimar || reduce ? valor : 0);
  useEffect(() => {
    if (!visto || sinAnimar || reduce) return;
    const c = animate(0, valor, { duration: 1.6, ease, onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [visto, valor, sinAnimar, reduce]);
  return <span ref={ref} className="num">{v}{sufijo}</span>;
}

/** Encabezado de sección. */
export function Encabezado({ titulo, sub }: { titulo: string; sub?: string }) {
  return (
    <Revelar className="mb-12 md:mb-16">
      <h2 className="font-display text-5xl font-extrabold tracking-[-0.045em] md:text-7xl">{titulo}</h2>
      {sub && <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-tenue md:text-xl">{sub}</p>}
    </Revelar>
  );
}

/** Texto apagado que se llena de izquierda a derecha según el avance (0 a 1). */
export function Relleno({ texto, avance }: { texto: string; avance: MotionValue<number> }) {
  const quieta = useReducedMotion() ?? false;
  const lleno = useTransform(avance, [0, 1], ["0% 100%", "100% 100%"]);
  const luz = useTransform(avance, (v) => Math.min(1, Math.max(0, v)));
  if (quieta) return <>{texto}</>;
  // En celular se enciende completo: llenarlo letra por letra obliga a redibujar el texto en cada cuadro
  if (TACTIL) return (
    <span className="relative inline-block text-borde">{texto}
      <motion.span aria-hidden style={{ opacity: luz }} className="absolute inset-0 text-tx will-change-[opacity]">{texto}</motion.span>
    </span>
  );
  return (
    <motion.span className="bg-clip-text bg-no-repeat pb-[0.12em] pr-[0.06em] text-transparent [box-decoration-break:clone]"
      style={{ backgroundColor: "var(--borde)", backgroundImage: "linear-gradient(var(--tx), var(--tx))", backgroundSize: lleno }}>{texto}</motion.span>
  );
}

/** Texto en gris con lo importante en blanco: lo que va entre *asteriscos*. */
export function Mezcla({ texto }: { texto: string }) {
  return <>{texto.split("*").map((p, i) => (i % 2 ? <strong key={i} className="font-semibold text-tx [word-spacing:0.08em]">{p}</strong> : p))}</>;
}

/** Cuándo crear una esfera 3D: al acercarse. En celular se adelanta mientras se lee la portada, para que no dé un tirón a media bajada. */
export function useCerca(ref: RefObject<Element | null>, espera: number) {
  const cerca = useInView(ref, { once: true, margin: "600px" });
  const [antes, setAntes] = useState(false);
  useEffect(() => {
    if (!TACTIL) return;
    let id = 0;
    const contar = () => { clearTimeout(id); id = window.setTimeout(() => setAntes(true), espera); }; // cada movimiento lo aplaza
    contar(); addEventListener("scroll", contar, { passive: true });
    return () => { clearTimeout(id); removeEventListener("scroll", contar); };
  }, [espera]);
  return cerca || antes;
}
