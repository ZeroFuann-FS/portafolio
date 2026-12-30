/* Inicio de sesión del panel, con la misma cuenta de Brío. */
import { useState, type FormEvent } from "react";
import { sb } from "../../lib/panel";
import { Logo } from "../Nav";
import { campo } from "../formularios";
import { primario, secundario } from "./comunes";

export function Entrar() {
  const [correo, setCorreo] = useState("");
  const [aviso, setAviso] = useState("");
  const google = () => sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${location.origin}/admin` } });
  const enlace = async (e: FormEvent) => {
    e.preventDefault();
    const { error } = await sb.auth.signInWithOtp({ email: correo.trim(), options: { emailRedirectTo: `${location.origin}/admin`, shouldCreateUser: false } });
    setAviso(error ? "No se pudo enviar. Revisa que sea el correo de tu cuenta de Brío." : "Te mandé un enlace a tu correo. Ábrelo en este navegador.");
  };
  return (
    <main className="mx-auto flex min-h-svh max-w-[1400px] flex-col px-5 py-7 md:px-10">
      <Logo />
      <div className="my-auto w-full max-w-md py-16">
        <h1 className="font-display text-5xl font-bold tracking-[-0.045em] md:text-6xl">Tu panel<span className="text-ac">.</span></h1>
        <p className="mt-4 text-lg text-suave">Entra con tu cuenta de Brío. Solo tú puedes ver los mensajes.</p>
        <button onClick={google} className={`${primario} mt-9 w-full`}>Continuar con Google</button>
        <form onSubmit={enlace} className="mt-9">
          <input className={campo} type="email" required aria-label="Correo" placeholder="O escribe tu correo" autoComplete="email" value={correo} onChange={(e) => setCorreo(e.target.value)} />
          <button className={`${secundario} mt-5 w-full`}>Mandarme un enlace</button>
        </form>
        <p role="status" className="mt-4 min-h-6 text-base text-suave">{aviso}</p>
      </div>
    </main>
  );
}
