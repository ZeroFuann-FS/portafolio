/* Experiencia (el nombre de cada lugar se llena al bajar), certificaciones agrupadas y reconocimientos. */
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { CERTIFICADOS, EXPERIENCIA, RECONOCIMIENTOS, TEXTOS } from "../data/contenido";
import { useT } from "../lib/estado";
import { Encabezado, Mezcla, Relleno, Revelar, ease } from "./efectos";
import { IcoExterno } from "./iconos";

type Certificado = (typeof CERTIFICADOS)[number];
const POR_LUGAR = [...new Set(CERTIFICADOS.map((c) => c.e))].map((e) => ({ e, lista: CERTIFICADOS.filter((c) => c.e === e) }));

function Lugar({ e }: { e: (typeof EXPERIENCIA)[number] }) {
  const t = useT();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 88%", "start 38%"] });
  return (
    <article ref={ref} className="border-t border-borde py-12 md:py-16">
      <h3 className="font-display text-[clamp(2.3rem,5.4vw,5rem)] font-extrabold leading-[1.02] tracking-[-0.045em]"><Relleno texto={t(e.lugar)} avance={scrollYProgress} /></h3>
      <div className="mt-7 grid gap-x-12 gap-y-6 md:grid-cols-[1fr_1.9fr]">
        <Revelar>
          <p className="text-xl font-semibold leading-snug">{t(e.puesto)}</p>
          <p className="num mt-1.5 text-lg text-tenue">{t(e.fecha)}</p>
        </Revelar>
        <Revelar delay={0.08}>
          <p className="max-w-[60ch] text-lg leading-relaxed text-tenue md:text-[1.35rem]"><Mezcla texto={t(e.d)} /></p>
          <ul className="mt-6 grid gap-x-10 gap-y-3 text-[17px] leading-snug text-suave lg:grid-cols-2">
            {e.puntos.map((x, i) => <li key={i} className="flex gap-3"><span aria-hidden className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-tenue" />{t(x)}</li>)}
          </ul>
          <p className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-base text-tenue">{e.tec.map((x) => <span key={t(x)}>{t(x)}</span>)}</p>
        </Revelar>
      </div>
    </article>
  );
}

function Certificaciones() {
  const t = useT();
  const quieta = useReducedMotion() ?? false;
  const [asoma, setAsoma] = useState<Certificado | null>(null); // el que sigue al mouse
  const [ver, setVer] = useState<Certificado | null>(null); // el que se abre en grande
  const cerrar = useRef<HTMLButtonElement>(null);
  const x = useSpring(0, { stiffness: 260, damping: 28 }), y = useSpring(0, { stiffness: 260, damping: 28 });
  const giro = useSpring(useTransform(useVelocity(x), [-1400, 1400], [-16, 16]), { stiffness: 180, damping: 20 });
  const lugar = (e: PointerEvent) => [Math.min(e.clientX + 36, innerWidth - 400), Math.min(Math.max(e.clientY - 130, 16), innerHeight - 380)];
  const entra = (c: Certificado, e: PointerEvent) => {
    if (e.pointerType !== "mouse" || !c.img || quieta) return;
    if (!asoma) { const [a, b] = lugar(e); x.jump(a); y.jump(b); }
    setAsoma(c);
  };
  useEffect(() => {
    if (!ver) return;
    const antes = document.activeElement as HTMLElement | null;
    cerrar.current?.focus();
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") setVer(null); };
    addEventListener("keydown", tecla);
    return () => { removeEventListener("keydown", tecla); antes?.focus(); };
  }, [ver]);

  const nombre = (c: Certificado) => <>{c.n}{c.curso && <span className="text-tenue"> ({t(TEXTOS.experiencia.curso)})</span>}</>;
  const fila = "group flex w-full items-baseline justify-between gap-5 py-1.5 text-left text-lg leading-snug transition hover:text-ac md:text-xl";
  const anio = (c: Certificado) => <span className="num flex shrink-0 items-center gap-2 text-base text-tenue">{!c.img && <IcoExterno size={14} />}{c.f}</span>;
  return (
    <div className="mt-20" onPointerMove={(e) => { if (asoma) { const [a, b] = lugar(e); x.set(a); y.set(b); } }} onPointerLeave={() => setAsoma(null)}>
      <Revelar><h3 className="mb-8 font-display text-3xl font-extrabold tracking-[-0.035em] md:text-5xl">{t(TEXTOS.experiencia.certTitulo)}</h3></Revelar>
      <div className="border-b border-borde">
        {POR_LUGAR.map(({ e, lista }) => (
          <div key={e} className="grid gap-x-12 gap-y-1 border-t border-borde py-4 md:grid-cols-[1fr_1.9fr]">
            <p className="py-1.5 text-lg text-tenue md:text-xl">{e}</p>
            <ul>
              {lista.map((c) => (
                <li key={c.n} onPointerEnter={(ev) => (c.img ? entra(c, ev) : setAsoma(null))}>
                  {c.img
                    ? <button onClick={() => { setAsoma(null); setVer(c); }} className={fila}><span>{nombre(c)}</span>{anio(c)}</button>
                    : <a href={c.url} target="_blank" rel="noreferrer" aria-label={`${c.n}. ${t(TEXTOS.experiencia.verificar)}`} className={fila}><span>{nombre(c)}</span>{anio(c)}</a>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* El certificado sigue al mouse y se ladea con la velocidad */}
      <AnimatePresence>
        {asoma?.img && (
          <motion.div aria-hidden style={{ x, y, rotate: giro }} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ duration: 0.25, ease }}
            className="pointer-events-none fixed left-0 top-0 z-50 grid h-[360px] w-[360px] place-items-start">
            <img key={asoma.img} src={asoma.img} alt="" className="max-h-full max-w-full rounded-lg shadow-2xl" />
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {ver?.img && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setVer(null)}
            className="fixed inset-0 z-[80] grid place-items-center bg-black/85 p-5" role="dialog" aria-modal="true" aria-label={ver.n}>
            <motion.div initial={{ scale: 0.94, y: 16 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96 }} transition={{ duration: 0.3, ease }} onClick={(e) => e.stopPropagation()} className="w-full max-w-3xl">
              <img src={ver.img} alt={`${ver.n}, ${ver.e}`} className="mx-auto max-h-[76svh] w-auto max-w-full rounded-lg bg-white" />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-base text-white/75">
                <p><span className="font-semibold text-white">{ver.n}</span>, {ver.e}, {ver.f}</p>
                <p className="flex items-center gap-6">
                  {ver.url && <a href={ver.url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 hover:text-white">{t(TEXTOS.experiencia.verificar)} <IcoExterno size={14} /></a>}
                  <button ref={cerrar} onClick={() => setVer(null)} className="min-h-11 font-semibold text-white">{t(TEXTOS.experiencia.cerrar)}</button>
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Experiencia() {
  const t = useT();
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-10 lg:py-32">
      <Encabezado titulo={t(TEXTOS.experiencia.titulo)} />
      {EXPERIENCIA.map((e) => <Lugar key={e.lugar.es} e={e} />)}
      <Certificaciones />
      <div className="mt-20">
        <Revelar><h3 className="mb-8 font-display text-3xl font-extrabold tracking-[-0.035em] md:text-5xl">{t(TEXTOS.experiencia.reconocimientos)}</h3></Revelar>
        <ul className="border-b border-borde">
          {RECONOCIMIENTOS.map((r) => (
            <li key={r.f} className="flex items-baseline justify-between gap-5 border-t border-borde py-5">
              <p className="text-lg leading-snug md:text-xl">{t(r.n)}<span className="mt-1 block text-base text-tenue">{t(r.e)}</span></p>
              <span className="num shrink-0 text-base text-tenue">{r.f}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
