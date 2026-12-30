/* Libro de visitas: decidir qué firmas se ven en la página. */
import { useState } from "react";
import type { DatosPanel } from "../../lib/panel";
import { Borrar, Filtros, Vacio, cuando, primario, secundario } from "./comunes";

type Filtro = "pendientes" | "publicadas";

export function Resenas({ panel }: { panel: DatosPanel }) {
  const pendientes = panel.resenas.filter((r) => !r.aprobado);
  const publicadas = panel.resenas.filter((r) => r.aprobado);
  const [filtro, setFiltro] = useState<Filtro>(pendientes.length ? "pendientes" : "publicadas");
  const lista = filtro === "pendientes" ? pendientes : publicadas;

  return (
    <>
      <Filtros valor={filtro} cambiar={setFiltro} opciones={[["pendientes", "Por aprobar", pendientes.length], ["publicadas", "En la página", publicadas.length]]} />
      {!lista.length ? (
        <Vacio titulo={filtro === "pendientes" ? "Nada por aprobar." : "Todavía no hay firmas publicadas."}>
          {filtro === "pendientes" ? "Las firmas nuevas llegan aquí y nadie las ve hasta que las publiques." : "Publica una de «Por aprobar» y sale en tu página."}
        </Vacio>
      ) : (
        <ul className="mt-3 border-t border-linea">
          {lista.map((r) => (
            <li key={r.id} className="grid gap-6 border-b border-linea py-9 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-16">
              <div>
                <p className="max-w-[40ch] break-words text-2xl font-medium leading-snug md:text-3xl">“{r.mensaje}”</p>
                <p className="mt-4 text-lg text-suave"><span className="font-semibold text-tx">{r.nombre}</span>{r.rol && `, ${r.rol}`}</p>
                <p className="mt-1 text-base text-tenue">{cuando(r.creado)}{r.estrellas ? `, ${r.estrellas} de 5 estrellas` : ""}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button disabled={panel.ocupado} onClick={() => void panel.publicar(r, !r.aprobado)} className={r.aprobado ? secundario : primario}>{r.aprobado ? "Quitar de la página" : "Publicar"}</button>
                <Borrar ocupado={panel.ocupado} borrar={() => void panel.borrar("portafolio_comentarios", r.id)} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
