/* Panel privado (/admin): contestar mensajes y aprobar reseñas. Entra con tu cuenta de Brío; solo funciona para administradores. */
import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { AnimatePresence, motion } from "motion/react";
import { BotonTema, Logo } from "../components/Nav";
import { Entrar } from "../components/admin/Entrar";
import { Mensajes } from "../components/admin/Mensajes";
import { Resenas } from "../components/admin/Resenas";
import { secundario } from "../components/admin/comunes";
import { sb, usePanel } from "../lib/panel";

type Seccion = "mensajes" | "resenas";
const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

const cargando = <div className="grid min-h-svh place-items-center text-lg text-tenue">Cargando…</div>;

function Panel({ correo }: { correo?: string }) {
  const panel = usePanel();
  const [elegida, setElegida] = useState<Seccion | null>(null);
  const nuevos = panel.mensajes.filter((m) => !m.atendido).length;
  const pendientes = panel.resenas.filter((r) => !r.aprobado).length;
  // Abre en lo que está pendiente
  const seccion: Seccion = elegida ?? (!nuevos && pendientes ? "resenas" : "mensajes");
  const titulo = nuevos ? `Tienes ${plural(nuevos, "mensaje nuevo", "mensajes nuevos")}` : pendientes ? `Tienes ${plural(pendientes, "firma por aprobar", "firmas por aprobar")}` : "Todo al día";

  useEffect(() => { document.title = `${nuevos + pendientes ? `(${nuevos + pendientes}) ` : ""}Panel · ZeroFuann`; }, [nuevos, pendientes]);

  if (!panel.listo) return panel.error ? <div className="grid min-h-svh place-items-center px-5 text-center text-lg text-suave">{panel.error}</div> : cargando;
  return (
    <main className="mx-auto min-h-svh max-w-[1400px] px-5 pb-32 pt-7 md:px-10">
      <header className="flex items-center justify-between gap-4">
        <Logo />
        <div className="flex items-center gap-5 text-base text-suave">
          <a href="/" className="hidden transition hover:text-tx sm:inline">Ver la página</a>
          <button onClick={() => void sb.auth.signOut()} title={correo} className="min-h-11 transition hover:text-tx">Salir</button>
          <BotonTema />
        </div>
      </header>

      <h1 className="mt-10 font-display text-[clamp(2.4rem,4.8vw,4.25rem)] font-bold leading-none tracking-[-0.045em] md:mt-12">{titulo}<span className="text-ac">.</span></h1>

      <nav aria-label="Secciones" className="mt-9 flex gap-8 border-b border-borde md:mt-10 md:gap-12">
        {([["mensajes", "Mensajes", nuevos], ["resenas", "Reseñas", pendientes]] as const).map(([id, texto, n]) => (
          <button key={id} onClick={() => setElegida(id)} aria-current={seccion === id ? "page" : undefined}
            className={`relative flex items-start gap-2 pb-4 font-display text-2xl font-bold tracking-[-0.03em] transition md:text-3xl ${seccion === id ? "text-tx" : "text-tenue hover:text-tx"}`}>
            {texto}{n > 0 && <span className="num text-base font-semibold tracking-normal text-ac" aria-label={`${n} por atender`}>{n}</span>}
            {seccion === id && <motion.span layoutId="seccion-panel" className="absolute inset-x-0 -bottom-px h-0.5 bg-ac" />}
          </button>
        ))}
      </nav>

      <div className="mt-3">
        {panel.error && <p role="alert" className="mb-4 text-lg font-medium">{panel.error}</p>}
        {seccion === "mensajes" ? <Mensajes panel={panel} /> : <Resenas panel={panel} />}
      </div>

      <div role="status" className="pointer-events-none fixed inset-x-0 top-5 z-10 flex justify-center px-5">
        <AnimatePresence>
          {panel.aviso && (
            <motion.p initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }} className="pointer-events-auto flex items-center gap-5 rounded-full bg-tx px-6 py-3 text-base text-bg">
              {panel.aviso.texto}{panel.aviso.deshacer && <button onClick={panel.aviso.deshacer} className="font-semibold underline underline-offset-4">Deshacer</button>}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

export default function Admin() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [admin, setAdmin] = useState<boolean | null>(null);
  const usuario = session?.user.id;
  useEffect(() => {
    document.title = "Panel · ZeroFuann";
    const meta = document.createElement("meta"); meta.name = "robots"; meta.content = "noindex, nofollow"; document.head.appendChild(meta);
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => { data.subscription.unsubscribe(); meta.remove(); };
  }, []);
  useEffect(() => {
    if (!usuario) { setAdmin(null); return; }
    sb.rpc("es_admin").then(({ data, error }) => setAdmin(!error && data === true));
  }, [usuario]);

  if (session === undefined || (session && admin === null)) return cargando;
  if (!session) return <Entrar />;
  if (!admin) return (
    <main className="grid min-h-svh place-items-center px-5 text-center">
      <div>
        <h1 className="font-display text-4xl font-bold tracking-[-0.03em]">Sin acceso<span className="text-ac">.</span></h1>
        <p className="mt-3 text-lg text-suave">La cuenta {session.user.email} no puede ver este panel.</p>
        <button onClick={() => void sb.auth.signOut()} className={`${secundario} mt-7`}>Entrar con otra cuenta</button>
      </div>
    </main>
  );
  return <Panel correo={session.user.email} />;
}
