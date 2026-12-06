/* Aviso de privacidad: corto, claro y sin texto de abogado. Aplica al portafolio y a la página de servicios. */
import { useEffect, type JSX } from "react";
import { PERFIL } from "../data/contenido";
import { Logo } from "../components/Nav";

const ACTUALIZADO = "5 de diciembre de 2026";

const APARTADOS: { t: string; p: (string | JSX.Element)[] }[] = [
  {
    t: "Quién recibe tus datos",
    p: [
      `${PERFIL.nombreCompleto}, desarrollador web independiente en México, es el responsable de los datos que envías desde este sitio.`,
      <>Para cualquier duda sobre tus datos me escribes a <a href={`mailto:${PERFIL.correo}`} className="text-ac underline-offset-4 hover:underline">{PERFIL.correo}</a>.</>,
    ],
  },
  {
    t: "Qué datos pido",
    p: [
      "Solo lo que tú escribes en los formularios: tu nombre, tu correo o WhatsApp, el nombre de tu negocio o empresa si lo pones, y tu mensaje.",
      "En el libro de visitas pido tu nombre, tu puesto si quieres ponerlo, tu calificación y tu comentario.",
      "No pido datos sensibles ni bancarios, y no uso cookies ni herramientas de rastreo.",
    ],
  },
  {
    t: "Para qué los uso",
    p: [
      "Para contestarte, darte una cotización y darle seguimiento a lo que me pidas. Nada más.",
      "No te voy a mandar publicidad ni te voy a agregar a listas de correo.",
    ],
  },
  {
    t: "El libro de visitas es público",
    p: [
      "Lo que escribes en el libro de visitas (nombre, puesto, calificación y comentario) se muestra en el portafolio para que otras personas lo lean. Si no quieres que se vea tu nombre completo, puedes poner solo el nombre o un apodo.",
    ],
  },
  {
    t: "Dónde se guardan",
    p: [
      "Los mensajes se guardan en una base de datos de Supabase y también me llegan por correo a través de FormSubmit. El sitio está alojado en Vercel.",
      "Estos servicios solo guardan o transportan la información para que yo la reciba. No vendo, no rento y no comparto tus datos con nadie más.",
    ],
  },
  {
    t: "Tus derechos",
    p: [
      "Puedes pedirme en cualquier momento ver qué datos tengo tuyos, corregirlos, borrarlos o dejar de usarlos. Estos son tus derechos ARCO (acceso, rectificación, cancelación y oposición).",
      <>Solo mándame un correo a <a href={`mailto:${PERFIL.correo}`} className="text-ac underline-offset-4 hover:underline">{PERFIL.correo}</a> diciendo qué quieres hacer. Te respondo en un plazo máximo de 20 días hábiles.</>,
    ],
  },
  {
    t: "Cambios a este aviso",
    p: ["Si cambio algo de este aviso, lo vas a ver actualizado en esta misma página con la fecha nueva."],
  },
];

export default function Privacidad() {
  useEffect(() => { document.title = "Aviso de privacidad | ZeroFuann"; }, []);
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 py-6 md:px-10">
        <Logo />
        <button onClick={() => (history.length > 1 ? history.back() : (location.href = "/"))} className="text-sm font-medium text-suave transition hover:text-tx">← Volver</button>
      </header>

      <main className="mx-auto max-w-3xl px-5 pb-24 pt-10 md:px-10 md:pt-16">
        <p className="lab">Aviso de privacidad</p>
        <h1 className="mt-3 font-display text-[clamp(2rem,5vw,3.2rem)] font-bold leading-[1.05] tracking-[-0.03em]">Tus datos, en claro<span className="text-ac">.</span></h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-suave">
          Cuando me escribes desde este sitio me compartes algunos datos. Aquí te explico qué hago con ellos, sin letras chiquitas.
        </p>
        <p className="num mt-4 text-sm text-tenue">Última actualización: {ACTUALIZADO}</p>

        <ol className="mt-14 border-t border-borde">
          {APARTADOS.map((a, i) => (
            <li key={a.t} className="grid gap-3 border-b border-borde py-8 md:grid-cols-[56px_1fr]">
              <span className="num font-mono text-[11px] uppercase tracking-[0.14em] text-ac md:pt-1.5">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h2 className="font-display text-lg font-bold tracking-[-0.02em]">{a.t}</h2>
                {a.p.map((x, j) => <p key={j} className="mt-3 leading-relaxed text-suave">{x}</p>)}
              </div>
            </li>
          ))}
        </ol>

        <p className="mt-10 text-sm leading-relaxed text-tenue">
          Este aviso sigue lo que pide la Ley Federal de Protección de Datos Personales en Posesión de los Particulares.
        </p>
      </main>
    </div>
  );
}
