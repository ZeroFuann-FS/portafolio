/* Libro de visitas: se firma completando una frase, y las reseñas aprobadas se leen como citas. */
import { useEffect, useState, type FormEvent } from "react";
import { TEXTOS } from "../data/contenido";
import { useEstado, useT } from "../lib/estado";
import { enviarComentario, leerComentarios, type Comentario } from "../lib/servicios-externos";
import { Encabezado, Revelar } from "./efectos";
import { Enviando, NotaPrivacidad, PalomitaDibujada, boton } from "./formularios";

const MIN_PROMEDIO = 3; // con 1 o 2 reseñas el promedio no dice nada

function Estrellas({ valor, onCambio, tam = 18 }: { valor: number; onCambio?: (n: number) => void; tam?: number }) {
  const [hover, setHover] = useState(0);
  const v = hover || valor;
  const estrella = (n: number) => (
    <svg width={tam} height={tam} viewBox="0 0 24 24" aria-hidden className={n <= v ? "fill-ac text-ac" : "fill-transparent text-borde"} stroke="currentColor" strokeWidth="1.6">
      <path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2 6.4 20.2l1.1-6.3L2.9 9.5l6.3-.9z" strokeLinejoin="round" />
    </svg>
  );
  if (!onCambio) return <span role="img" aria-label={`${valor} / 5`} className="inline-flex gap-1">{[1, 2, 3, 4, 5].map((n) => <span key={n}>{estrella(n)}</span>)}</span>;
  return (
    <span className="-ml-1.5 inline-flex" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" onClick={() => onCambio(n)} onMouseEnter={() => setHover(n)} aria-pressed={n === valor} aria-label={`${n} / 5`} className="grid h-11 w-11 place-items-center transition hover:scale-110">{estrella(n)}</button>)}
    </span>
  );
}

const VACIO = { nombre: "", rol: "", mensaje: "", estrellas: 5, web: "" };
// El hueco crece con lo que escribes
const hueco = "max-w-full border-0 border-b-2 border-borde bg-transparent px-1 py-0 text-tx outline-none transition [field-sizing:content] placeholder:text-tenue/70 hover:border-tenue focus:border-ac";

export default function Visitas() {
  const t = useT();
  const { idioma } = useEstado();
  const x = TEXTOS.visitas;
  const [lista, setLista] = useState<Comentario[] | null>(null);
  const [f, setF] = useState(VACIO);
  const [estado, setEstado] = useState<"idle" | "enviando" | "ok" | "error">("idle");
  useEffect(() => { leerComentarios().then(setLista).catch(() => setLista([])); }, []);
  const notas = (lista ?? []).flatMap((c) => c.estrellas ?? []);
  const promedio = notas.reduce((a, n) => a + n, 0) / (notas.length || 1);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (f.web) return; // trampa para bots
    if (!f.nombre.trim() || f.mensaje.trim().length < 3) return;
    setEstado("enviando");
    try { await enviarComentario(f); setEstado("ok"); setF(VACIO); }
    catch { setEstado("error"); }
  };

  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-10 lg:py-32">
      <Encabezado titulo={t(x.titulo)} sub={t(x.sub)} />
      {estado === "ok" ? (
        <div role="status" className="min-h-[280px]">
          <PalomitaDibujada />
          <p className="mt-6 max-w-[22ch] font-display text-3xl font-extrabold leading-tight tracking-[-0.035em] md:text-5xl">{t(x.gracias)}</p>
        </div>
      ) : (
        <Revelar>
          <form onSubmit={enviar}>
            <p className="max-w-[1050px] text-[1.65rem] font-semibold leading-[1.75] tracking-[-0.02em] text-tenue md:text-[2.6rem] md:leading-[1.6]">
              {t(x.soy)} <input className={`${hueco} min-w-[7.500ch]`} aria-label={t(x.nombre)} placeholder={t(x.nombre)} value={f.nombre} maxLength={60} autoComplete="name" onChange={(e) => setF({ ...f, nombre: e.target.value })} required />{" "}
              {t(x.quiero)} <textarea rows={1} className={`${hueco} min-w-[9ch] resize-none align-bottom`} aria-label={t(x.mensaje)} placeholder={t(x.mensaje)} value={f.mensaje} minLength={3} maxLength={500} onChange={(e) => setF({ ...f, mensaje: e.target.value })} required />{" "}
              {t(x.dedico)} <input className={`${hueco} min-w-[7ch]`} aria-label={t(x.rol)} placeholder={t(x.opcional)} value={f.rol} maxLength={60} onChange={(e) => setF({ ...f, rol: e.target.value })} />
            </p>
            <input className="hidden" tabIndex={-1} autoComplete="off" value={f.web} onChange={(e) => setF({ ...f, web: e.target.value })} aria-hidden />
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
              <Estrellas valor={f.estrellas} onCambio={(n) => setF({ ...f, estrellas: n })} tam={28} />
              <button disabled={estado === "enviando"} className={boton}>{estado === "enviando" ? <Enviando /> : t(x.enviar)}</button>
              <NotaPrivacidad />
            </div>
            {estado === "error" && <p role="alert" className="mt-4 text-base text-red-400">{t(x.error)}</p>}
          </form>
        </Revelar>
      )}

      {lista === null && <div className="mt-20 space-y-3" aria-hidden><div className="esqueleto h-7 w-full rounded" /><div className="esqueleto h-7 w-3/4 rounded" /></div>}
      {lista?.length === 0 && <p className="mt-14 text-lg text-tenue">{t(x.vacio)}</p>}
      {!!lista?.length && (
        <div className="mt-24">
          {notas.length >= MIN_PROMEDIO && (
            <p className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-1"><span className="num font-display text-5xl font-extrabold tracking-[-0.04em]">{promedio.toFixed(1)}</span><span className="text-lg text-tenue">{t(x.promedio).replace("{n}", String(notas.length))}</span></p>
          )}
          <div className="grid gap-x-16 border-t border-borde md:grid-cols-2">
            {lista.map((c, i) => (
              <Revelar key={c.id} delay={(i % 2) * 0.08} className="border-b border-borde">
                <figure className="py-9">
                  {c.estrellas ? <Estrellas valor={c.estrellas} tam={16} /> : null}
                  <blockquote className="mt-3 text-2xl font-semibold leading-snug tracking-[-0.015em] [overflow-wrap:anywhere]">“{c.mensaje}”</blockquote>
                  <figcaption className="mt-4 text-base text-tenue"><span className="text-suave">{c.nombre}</span>{c.rol && `, ${c.rol}`}, {new Date(c.creado).toLocaleDateString(idioma === "es" ? "es-MX" : "en-US", { month: "long", year: "numeric" })}</figcaption>
                </figure>
              </Revelar>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
