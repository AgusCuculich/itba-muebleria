import { Boton } from "../../components/Boton/Boton";
import "../../components/auth/AuthForm.css";

export function Forbidden() {
  return (
    <main>
      <section className="auth-seccion">
        <div className="auth-encabezado">
          <h1>Acceso denegado</h1>
          <p className="auth-subtitulo">
            No tenés permisos para ingresar a esta sección.
          </p>
        </div>

        <div className="flex justify-center mt-2">
          <Boton to="/" className="inline-block focus-visible:ring-2 focus-visible:ring-siena">
            Volver al inicio
          </Boton>
        </div>
      </section>
    </main>
  );
}
