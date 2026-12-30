/* Bandeja de mensajes: lista a la izquierda y el mensaje completo a la derecha. En celular se abre debajo de cada renglón. */
import { useState } from "react";
import type { DatosPanel, Mensaje } from "../../lib/panel";
import { BotonCopiar } from "../formularios";
import { IcoCorreo, IcoWhatsApp } from "../iconos";
import { Borrar, Filtros, Vacio, cuando, primario, secundario } from "./comunes";

type Filtro = "nuevos" | "atendidos";
const esTelefono = (c: string) => /^[+\d\s()-]{8,}$/.test(c.trim());
const motivo = (m: Mensaje) => m.tipo ?? (m.origen === "servicios" ? "Cotización" : "Mensaje");

function Detalle({ m, panel }: { m: Mensaje; panel: DatosPanel }) {
  const tel = esTelefono(m.contacto);
  const responder = tel
    ? `https://wa.me/${m.contacto.replace(/\D/g, "").replace(/^(?!52)(\d{10})$/, "52$1")}`
    : `mailto:${encodeURIComponent(m.contacto).replace(/%40/g, "@")}?subject=${encodeURIComponent("Re: tu mensaje en mi portafolio")}`;
  return (
    <article>
      <p className="text-base text-tenue">{motivo(m)}, {cuando(m.creado).toLowerCase()}</p>
      <h2 className="mt-2 break-words font-display text-3xl font-bold leading-tight tracking-[-0.03em] md:text-4xl">{m.nombre}</h2>
      {m.empresa && <p className="mt-1 text-xl text-suave">{m.empresa}</p>}
      <p className="mt-6 max-w-[58ch] whitespace-pre-wrap break-words text-xl leading-relaxed">{m.mensaje}</p>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 border-t border-linea pt-3 text-lg">
        <span className="break-all text-suave">{m.contacto}</span>
        <BotonCopiar texto={m.contacto} />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <a href={responder} {...(tel && { target: "_blank", rel: "noreferrer" })} className={primario}>
          {tel ? <IcoWhatsApp size={18} /> : <IcoCorreo size={18} />}{tel ? "Responder por WhatsApp" : "Responder por correo"}
        </a>
        <button disabled={panel.ocupado} onClick={() => void panel.atender(m, !m.atendido)} className={secundario}>{m.atendido ? "Regresar a nuevos" : "Ya lo atendí"}</button>
        <Borrar key={m.id} ocupado={panel.ocupado} borrar={() => void panel.borrar("portafolio_mensajes", m.id)} />
      </div>
    </article>
  );
}

export function Mensajes({ panel }: { panel: DatosPanel }) {
  const nuevos = panel.mensajes.filter((m) => !m.atendido);
  const atendidos = panel.mensajes.filter((m) => m.atendido);
  const [filtro, setFiltro] = useState<Filtro>("nuevos");
  const [elegido, setElegido] = useState<number | null>(null);
  const lista = filtro === "nuevos" ? nuevos : atendidos;
  const abierto = lista.find((m) => m.id === elegido);
  const enGrande = abierto ?? lista[0]; // en compu siempre hay uno a la vista

  return (
    <>
      <Filtros valor={filtro} cambiar={(f) => { setFiltro(f); setElegido(null); }} opciones={[["nuevos", "Nuevos", nuevos.length], ["atendidos", "Atendidos", atendidos.length]]} />
      {!lista.length ? (
        <Vacio titulo={filtro === "nuevos" ? "Nada por contestar." : "Todavía no hay atendidos."}>
          {filtro === "nuevos" ? "Cuando alguien te escriba desde la página, aparece aquí." : "Cuando contestes un mensaje, márcalo con «Ya lo atendí» y se guarda aquí."}
        </Vacio>
      ) : (
        <div className="mt-3 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] lg:gap-16">
          <ul className="border-t border-linea">
            {lista.map((m) => (
              <li key={m.id} className="border-b border-linea">
                <button onClick={() => setElegido(m.id === elegido ? null : m.id)} aria-expanded={m.id === abierto?.id}
                  className={`group block w-full py-5 text-left transition lg:pr-4 ${m.id === enGrande.id ? "" : "lg:opacity-60 lg:hover:opacity-100"}`}>
                  <span className="flex items-baseline justify-between gap-4">
                    <span className="flex min-w-0 items-center gap-3 text-xl font-semibold">
                      {!m.atendido && <span className="h-2 w-2 shrink-0 rounded-full bg-ac" />}<span className="truncate">{m.nombre}</span>
                    </span>
                    <span className="shrink-0 text-base text-tenue">{cuando(m.creado)}</span>
                  </span>
                  <span className="mt-1 block truncate text-base text-suave">{motivo(m)}{m.empresa && `, ${m.empresa}`}</span>
                  <span className="mt-1 block truncate text-base text-tenue">{m.mensaje}</span>
                </button>
                {m.id === abierto?.id && <div className="pb-10 pt-3 lg:hidden"><Detalle m={m} panel={panel} /></div>}
              </li>
            ))}
          </ul>
          <div className="hidden lg:block"><div className="sticky top-8 pt-5"><Detalle m={enGrande} panel={panel} /></div></div>
        </div>
      )}
    </>
  );
}
